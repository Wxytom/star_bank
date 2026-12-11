import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";
import { createAccount } from "./account-creation-service.js";
import {
  findAccountById,
  findAccountByNumber,
  getPasswordHash,
  resetAccountStore,
  setAccountNumberDrawer,
  toAccountView,
} from "./account-service.js";
import { verifyPassword } from "./password-hasher.js";

const UUID_V4 =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const PASSWORD = "frase de teste do caixa!";
const OTHER_PASSWORD = "outra frase do caixa?";

function input(overrides: Partial<Parameters<typeof createAccount>[0]> = {}) {
  return {
    holderName: "Ana",
    initialBalanceCents: 10000,
    password: PASSWORD,
    passwordConfirmation: PASSWORD,
    ...overrides,
  };
}

async function codeOf(promise: Promise<unknown>): Promise<unknown> {
  try {
    await promise;
  } catch (error) {
    return (error as { code?: unknown }).code;
  }
  return undefined;
}

/** Roda as recusas com número fixo e confere que nenhuma conta foi guardada. */
async function expectNothingStored(
  refusals: () => Promise<void>,
): Promise<void> {
  setAccountNumberDrawer(() => "10000001");
  try {
    await refusals();
    assert.equal(findAccountByNumber("10000001"), undefined);
  } finally {
    setAccountNumberDrawer();
  }
}

describe("account-creation-service", () => {
  beforeEach(() => {
    resetAccountStore();
  });

  it("cria conta válida com número de 8 dígitos, agência, data e hash guardado", async () => {
    const before = Date.now();
    const account = await createAccount(input({ holderName: "  Ana  " }));
    assert.match(account.id, UUID_V4);
    assert.match(account.accountNumber, /^[0-9]{8}$/);
    assert.equal(account.agency, "000-1");
    assert.match(account.openedOn, /^\d{4}-\d{2}-\d{2}$/);
    assert.equal(account.holderName, "Ana");
    assert.equal(account.balanceCents, 10000);
    const created = Date.parse(account.createdAt);
    assert.ok(created >= before && created <= Date.now());
    assert.equal(findAccountById(account.id)?.id, account.id);
    assert.ok(getPasswordHash(account.id)?.startsWith("$argon2id$"));
  });

  it("a resposta do cadastro não tem senha nem hash (FR5.2)", async () => {
    const account = await createAccount(input());
    const text = JSON.stringify(toAccountView(account));
    assert.ok(!text.includes(PASSWORD));
    assert.ok(!text.includes("argon2"));
    assert.ok(!text.includes("password"));
  });

  it("aceita nome repetido e gera outra conta com outro número", async () => {
    const first = await createAccount(input());
    const second = await createAccount(input());
    assert.notEqual(first.id, second.id);
    assert.notEqual(first.accountNumber, second.accountNumber);
  });

  it("recusa nome só com espaços e nome com 101 caracteres", async () => {
    assert.equal(
      await codeOf(createAccount(input({ holderName: "   " }))),
      "VALIDATION_ERROR",
    );
    assert.equal(
      await codeOf(createAccount(input({ holderName: "a".repeat(101) }))),
      "VALIDATION_ERROR",
    );
  });

  it("recusa saldo fracionário, negativo e acima do limite seguro", async () => {
    for (const initialBalanceCents of [10.5, -1, Number.MAX_SAFE_INTEGER + 1]) {
      assert.equal(
        await codeOf(createAccount(input({ initialBalanceCents }))),
        "INVALID_AMOUNT",
      );
    }
  });

  it("aceita saldo 0 e guarda -0 como 0", async () => {
    const zero = await createAccount(input({ initialBalanceCents: 0 }));
    assert.equal(zero.balanceCents, 0);
    const negativeZero = await createAccount(
      input({ initialBalanceCents: -0 }),
    );
    assert.ok(Object.is(negativeZero.balanceCents, 0));
  });

  it("recusa senha curta, longa, sem símbolo e vazia (FR1)", async () => {
    for (const password of [
      "curta!",
      `${"a".repeat(64)}!`,
      "frase sem simbolo",
      "",
    ]) {
      assert.equal(
        await codeOf(
          createAccount(input({ password, passwordConfirmation: password })),
        ),
        "INVALID_PASSWORD",
      );
    }
  });

  it("a mensagem de INVALID_PASSWORD é a de FR1.7", async () => {
    await assert.rejects(
      createAccount(input({ password: "curta!", passwordConfirmation: "curta!" })),
      {
        code: "INVALID_PASSWORD",
        message:
          "A senha precisa ter de 12 a 64 caracteres e pelo menos um símbolo de pontuação, como ! ? . , @ ou #.",
      },
    );
  });

  it("recusa a senha antiga de 14 letras ou números no cadastro", async () => {
    const legacy = "Teste123Senha4";
    assert.equal(
      await codeOf(
        createAccount(
          input({ password: legacy, passwordConfirmation: legacy }),
        ),
      ),
      "INVALID_PASSWORD",
    );
  });

  it("aceita senha com espaço e acento", async () => {
    const password = "ação rápida, sem pressa!";
    const account = await createAccount(
      input({ password, passwordConfirmation: password }),
    );
    assert.ok(findAccountById(account.id));
  });

  it("recusa senha com U+2028 e com U+2029, sem guardar conta", async () => {
    await expectNothingStored(async () => {
      for (const separator of ["\u2028", "\u2029"]) {
        const password = `frase de teste${separator}do caixa!`;
        assert.equal(
          await codeOf(
            createAccount(input({ password, passwordConfirmation: password })),
          ),
          "INVALID_PASSWORD",
        );
      }
    });
  });

  it("recusa confirmação diferente da senha", async () => {
    assert.equal(
      await codeOf(
        createAccount(input({ passwordConfirmation: OTHER_PASSWORD })),
      ),
      "PASSWORD_MISMATCH",
    );
  });

  it("a confirmação é comparada depois do NFC e o hash é da forma normalizada", async () => {
    const nfc = "caf\u00e9 do caixa!";
    const nfd = nfc.normalize("NFD");
    const account = await createAccount(
      input({ password: nfc, passwordConfirmation: nfd }),
    );
    const hash = getPasswordHash(account.id) as string;
    assert.equal(await verifyPassword(hash, nfc), true);
  });

  it("senha em NFD completada até 12 caracteres é aceita e entra com a forma NFC", async () => {
    // "café!" em NFD tem 6 pontos de código; a senha só chega a 12 depois do NFC.
    const nfc = "caf\u00e9!1234567"; // 12 caracteres em NFC
    const nfd = nfc.normalize("NFD"); // 13 pontos de código em NFD
    assert.equal([...nfd].length, 13);
    const account = await createAccount(
      input({ password: nfd, passwordConfirmation: nfd }),
    );
    assert.equal(
      await verifyPassword(getPasswordHash(account.id) as string, nfc),
      true,
    );
    // Uma senha de 11 em NFC recusada mesmo com 12 pontos em NFD.
    const short = "caf\u00e9!123456".normalize("NFD");
    assert.equal([...short].length, 12);
    assert.equal(
      await codeOf(
        createAccount(input({ password: short, passwordConfirmation: short })),
      ),
      "INVALID_PASSWORD",
    );
  });

  it("recusa nome com quebra de linha no meio e na ponta, com a mensagem nova", async () => {
    for (const holderName of ["Ana\nSilva", "Ana\n", "\tAna"]) {
      await assert.rejects(createAccount(input({ holderName })), {
        code: "VALIDATION_ERROR",
        message:
          "O campo holderName não pode ter caracteres de controle, como quebra de linha ou tabulação.",
      });
    }
  });

  it("o nome só com quebra de linha recebe a mensagem de tamanho", async () => {
    await assert.rejects(createAccount(input({ holderName: "\n" })), {
      code: "VALIDATION_ERROR",
      message:
        "O campo holderName não pode ficar vazio nem ter mais de 100 caracteres.",
    });
  });

  it("recusa nome com U+2028 e com U+2029, sem guardar conta", async () => {
    await expectNothingStored(async () => {
      for (const holderName of [
        "Ana\u2028Silva",
        "Ana\u2029Silva",
        "Ana\u2028",
      ]) {
        assert.equal(
          await codeOf(createAccount(input({ holderName }))),
          "VALIDATION_ERROR",
        );
      }
    });
  });

  it("aceita os nomes de FR4.3", async () => {
    for (const holderName of [
      "José da Silva-Araújo",
      "Maria D'Ávila",
      "Ana O\u2019Neil",
      "J. R. Souza, Jr.",
      "Zoë Ñúñez",
    ]) {
      const account = await createAccount(input({ holderName }));
      assert.equal(account.holderName, holderName);
    }
  });

  it("segue a ordem de D8: nome, saldo, formato da senha e confirmação", async () => {
    const bad = {
      holderName: "",
      initialBalanceCents: -1,
      password: "curta",
      passwordConfirmation: "outra",
    };
    assert.equal(await codeOf(createAccount(bad)), "VALIDATION_ERROR");
    assert.equal(
      await codeOf(createAccount({ ...bad, holderName: "Ana" })),
      "INVALID_AMOUNT",
    );
    assert.equal(
      await codeOf(
        createAccount({ ...bad, holderName: "Ana", initialBalanceCents: 0 }),
      ),
      "INVALID_PASSWORD",
    );
    assert.equal(
      await codeOf(
        createAccount({
          ...bad,
          holderName: "Ana",
          initialBalanceCents: 0,
          password: PASSWORD,
        }),
      ),
      "PASSWORD_MISMATCH",
    );
  });

  it("uma recusa não guarda conta", async () => {
    await codeOf(createAccount(input({ holderName: "" })));
    await codeOf(createAccount(input({ passwordConfirmation: "x" })));
    const ok = await createAccount(input());
    assert.ok(findAccountById(ok.id));
  });
});
