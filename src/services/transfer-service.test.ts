import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it, mock } from "node:test";
import { DomainError } from "../errors/domain-error.js";
import type { Account } from "../models/account.js";
import { closeAccount } from "./account-closing-service.js";
import { createAccount } from "./account-creation-service.js";
import { findAccountById, resetAccountStore } from "./account-service.js";
import { logTransferRefused } from "./logger.js";
import {
  findDestination,
  listTransfers,
  resetTransferStore,
  toTransferView,
  transfer,
} from "./transfer-service.js";

const PASSWORD = "frase de teste do caixa!";

let ana: Account;
let bruno: Account;
let carla: Account;

function newAccount(holderName: string, initialBalanceCents: number) {
  return createAccount({
    holderName,
    initialBalanceCents,
    password: PASSWORD,
    passwordConfirmation: PASSWORD,
  });
}

function balance(id: string): number | undefined {
  return findAccountById(id)?.balanceCents;
}

function codeOf(fn: () => unknown): string {
  try {
    fn();
  } catch (error) {
    if (error instanceof DomainError) return error.code;
    throw error;
  }
  return "NO_ERROR";
}

describe("transfer-service", () => {
  beforeEach(async () => {
    resetAccountStore();
    resetTransferStore();
    ana = await newAccount("Ana", 100000);
    bruno = await newAccount("Bruno", 50000);
    carla = await newAccount("Carla", 0);
  });

  afterEach(() => {
    mock.restoreAll();
  });

  it("conclui a transferência por número, muda os dois saldos e aparece no histórico", () => {
    const created = transfer({
      idempotencyKey: "k1",
      fromAccountId: ana.id,
      toAccountNumber: bruno.accountNumber,
      amountCents: 2500,
    });
    assert.equal(balance(ana.id), 97500);
    assert.equal(balance(bruno.id), 52500);
    assert.deepEqual(listTransfers(), [created]);
  });

  it("devolve a original num reenvio com os mesmos dados, sem mudar saldos (FR6.6)", () => {
    const input = {
      idempotencyKey: "k1",
      fromAccountId: ana.id,
      toAccountNumber: bruno.accountNumber,
      amountCents: 2500,
    };
    const first = transfer(input);
    const again = transfer({ ...input, fromAccountId: ana.id.toUpperCase() });
    assert.deepEqual(again, first);
    assert.equal(balance(ana.id), 97500);
    assert.equal(listTransfers().length, 1);
  });

  it("recusa com conflito um reenvio com dados diferentes (FR6.6)", () => {
    const input = {
      idempotencyKey: "k1",
      fromAccountId: ana.id,
      toAccountNumber: bruno.accountNumber,
      amountCents: 2500,
    };
    transfer(input);
    assert.equal(
      codeOf(() => transfer({ ...input, amountCents: 2600 })),
      "IDEMPOTENCY_KEY_CONFLICT",
    );
    assert.equal(
      codeOf(() =>
        transfer({ ...input, toAccountNumber: carla.accountNumber }),
      ),
      "IDEMPOTENCY_KEY_CONFLICT",
    );
    assert.equal(balance(ana.id), 97500);
  });

  it("a chave de outra conta é uma chave nova e não devolve a transferência alheia (A8)", () => {
    const first = transfer({
      idempotencyKey: "k1",
      fromAccountId: ana.id,
      toAccountNumber: carla.accountNumber,
      amountCents: 1000,
    });
    const other = transfer({
      idempotencyKey: "k1",
      fromAccountId: bruno.id,
      toAccountNumber: carla.accountNumber,
      amountCents: 1000,
    });
    assert.notEqual(other.id, first.id);
    assert.equal(other.fromAccountId, bruno.id);
    assert.equal(balance(carla.id), 2000);
  });

  it("segue a ordem de D5: SAME_ACCOUNT vem antes de INSUFFICIENT_BALANCE", () => {
    assert.equal(
      codeOf(() =>
        transfer({
          idempotencyKey: "k1",
          fromAccountId: carla.id,
          toAccountNumber: carla.accountNumber,
          amountCents: 999999,
        }),
      ),
      "SAME_ACCOUNT",
    );
  });

  it("número com formato inválido dá INVALID_ACCOUNT_NUMBER", () => {
    for (const toAccountNumber of ["123", "1234567a", "123456789", ""]) {
      assert.equal(
        codeOf(() =>
          transfer({
            idempotencyKey: "k1",
            fromAccountId: ana.id,
            toAccountNumber,
            amountCents: 100,
          }),
        ),
        "INVALID_ACCOUNT_NUMBER",
      );
    }
  });

  it("destino inexistente e destino encerrado dão resposta idêntica (FR6.3)", () => {
    closeAccount(carla.id);
    const run = (toAccountNumber: string) => {
      try {
        transfer({
          idempotencyKey: "k1",
          fromAccountId: ana.id,
          toAccountNumber,
          amountCents: 100,
        });
      } catch (error) {
        const { code, message } = error as DomainError;
        return { code, message };
      }
      return undefined;
    };
    const missing = run("00000000");
    const closed = run(carla.accountNumber);
    assert.equal(missing?.code, "DESTINATION_UNAVAILABLE");
    assert.deepEqual(closed, missing);
    assert.equal(balance(ana.id), 100000);
    assert.equal(listTransfers().length, 0);
  });

  it("uma recusa não muda saldos nem registra a chave", () => {
    const refused = {
      idempotencyKey: "k1",
      fromAccountId: carla.id,
      toAccountNumber: ana.accountNumber,
      amountCents: 100,
    };
    assert.equal(
      codeOf(() => transfer(refused)),
      "INSUFFICIENT_BALANCE",
    );
    assert.equal(balance(carla.id), 0);
    assert.equal(balance(ana.id), 100000);
    assert.equal(listTransfers().length, 0);
    // A chave continua livre: os mesmos dados, agora de uma conta com saldo, passam.
    const ok = transfer({
      ...refused,
      fromAccountId: ana.id,
      toAccountNumber: carla.accountNumber,
    });
    assert.equal(ok.amountCents, 100);
  });

  it("recusa valor inválido", () => {
    for (const amountCents of [0, -5, 1.5, Number.MAX_SAFE_INTEGER + 1]) {
      assert.equal(
        codeOf(() =>
          transfer({
            idempotencyKey: "k1",
            fromAccountId: ana.id,
            toAccountNumber: bruno.accountNumber,
            amountCents,
          }),
        ),
        "INVALID_AMOUNT",
      );
    }
  });

  it("recusa quando o destino passaria do limite seguro", async () => {
    const quase = await newAccount(
      "Quase no limite",
      Number.MAX_SAFE_INTEGER - 5,
    );
    assert.equal(
      codeOf(() =>
        transfer({
          idempotencyKey: "k1",
          fromAccountId: ana.id,
          toAccountNumber: quase.accountNumber,
          amountCents: 10,
        }),
      ),
      "BALANCE_LIMIT_EXCEEDED",
    );
    assert.equal(balance(ana.id), 100000);
  });

  it("conta encerrada não transfere (FR7.3)", () => {
    closeAccount(carla.id);
    assert.equal(
      codeOf(() =>
        transfer({
          idempotencyKey: "k1",
          fromAccountId: carla.id,
          toAccountNumber: ana.accountNumber,
          amountCents: 100,
        }),
      ),
      "ACCOUNT_CLOSED",
    );
    assert.equal(balance(ana.id), 100000);
    assert.equal(listTransfers().length, 0);
  });

  it("findDestination devolve só titular, agência e número de um destino ativo (D4)", () => {
    assert.deepEqual(findDestination(ana.id, bruno.accountNumber), {
      holderName: "Bruno",
      agency: "000-1",
      accountNumber: bruno.accountNumber,
    });
  });

  it("findDestination segue a ordem de D4", () => {
    assert.equal(
      codeOf(() => findDestination(ana.id, "12")),
      "INVALID_ACCOUNT_NUMBER",
    );
    assert.equal(
      codeOf(() => findDestination(ana.id, ana.accountNumber)),
      "SAME_ACCOUNT",
    );
    assert.equal(
      codeOf(() => findDestination(ana.id, "00000000")),
      "DESTINATION_UNAVAILABLE",
    );
    closeAccount(carla.id);
    assert.equal(
      codeOf(() => findDestination(ana.id, carla.accountNumber)),
      "DESTINATION_UNAVAILABLE",
    );
    assert.equal(
      codeOf(() => findDestination(carla.id, ana.accountNumber)),
      "ACCOUNT_CLOSED",
    );
  });

  it("toTransferView mostra a outra parte pelo nome e número, sem UUID (D6)", () => {
    const created = transfer({
      idempotencyKey: "k1",
      fromAccountId: ana.id,
      toAccountNumber: bruno.accountNumber,
      amountCents: 700,
    });
    const sent = toTransferView(created, ana.id);
    const received = toTransferView(created, bruno.id);
    assert.equal(sent.direction, "sent");
    assert.equal(sent.counterparty.holderName, "Bruno");
    assert.equal(received.direction, "received");
    assert.equal(received.counterparty.accountNumber, ana.accountNumber);
    assert.ok(!JSON.stringify(sent).includes(ana.id));
    assert.ok(!JSON.stringify(sent).includes(bruno.id));
  });

  it("a linha de recusa no console.warn tem só code e amountCents (D5)", () => {
    const warn = mock.method(console, "warn", () => undefined);
    logTransferRefused("INSUFFICIENT_BALANCE", 500);
    logTransferRefused("VALIDATION_ERROR", null);
    const lines = warn.mock.calls.map((call) => String(call.arguments[0]));
    assert.equal(lines.length, 2);
    const first = JSON.parse(lines[0]?.replace(/^[^{]*/, "") ?? "{}");
    assert.deepEqual(Object.keys(first).sort(), ["amountCents", "code"]);
    assert.equal(first.amountCents, 500);
    const second = JSON.parse(lines[1]?.replace(/^[^{]*/, "") ?? "{}");
    assert.equal(second.amountCents, null);
  });

  it("a linha de transferência concluída tem só o id e o valor", () => {
    const log = mock.method(console, "log", () => undefined);
    const created = transfer({
      idempotencyKey: "chave-secreta-1",
      fromAccountId: ana.id,
      toAccountNumber: bruno.accountNumber,
      amountCents: 100,
    });
    const line = String(log.mock.calls[0]?.arguments[0]);
    const entry = JSON.parse(line.replace(/^[^{]*/, ""));
    assert.deepEqual(Object.keys(entry).sort(), ["amountCents", "id"]);
    assert.equal(entry.id, created.id);
    assert.ok(!line.includes("chave-secreta-1"));
    assert.ok(!line.includes(ana.id));
    assert.ok(!line.includes(bruno.accountNumber));
  });
});
