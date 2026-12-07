import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { receiptLines, statementLine } from "../../public/atm-format.js";

const ANA = "11111111-1111-4111-8111-111111111111";
const BRUNO = "22222222-2222-4222-8222-222222222222";
const DATA = "05/12/2026 15:11:00";

describe("receiptLines", () => {
  it("mostra valor formatado, origem, destino e data", () => {
    assert.deepEqual(
      receiptLines({
        amountCents: 2500,
        fromLabel: "Ana Souza (11111111)",
        toLabel: "Bruno Lima (22222222)",
        dateText: DATA,
      }),
      [
        "Valor: R$ 25,00",
        "Origem: Ana Souza (11111111)",
        "Destino: Bruno Lima (22222222)",
        `Data: ${DATA}`,
      ],
    );
  });

  it("mantém a precisão no maior valor seguro", () => {
    const lines = receiptLines({
      amountCents: 9007199254740991,
      fromLabel: "A",
      toLabel: "B",
      dateText: DATA,
    });
    assert.equal(lines[0], "Valor: R$ 90.071.992.547.409,91");
  });
});

describe("statementLine", () => {
  const transfer = {
    id: "t1",
    fromAccountId: ANA,
    toAccountId: BRUNO,
    amountCents: 2500,
    createdAt: "2026-12-05T18:11:00.000Z",
  };

  it("usa 'Enviada para' quando a conta é a origem", () => {
    assert.equal(
      statementLine({
        transfer,
        accountId: ANA,
        otherLabel: "Bruno Lima (22222222)",
        dateText: DATA,
      }),
      `Enviada para Bruno Lima (22222222): R$ 25,00 em ${DATA}`,
    );
  });

  it("usa 'Recebida de' quando a conta é o destino", () => {
    assert.equal(
      statementLine({
        transfer,
        accountId: BRUNO,
        otherLabel: "Ana Souza (11111111)",
        dateText: DATA,
      }),
      `Recebida de Ana Souza (11111111): R$ 25,00 em ${DATA}`,
    );
  });

  it("caso de borda: conta que não é a origem cai em 'Recebida de'", () => {
    const line = statementLine({
      transfer,
      accountId: "outra-conta",
      otherLabel: "X",
      dateText: DATA,
    });
    assert.ok(line.startsWith("Recebida de X"));
  });
});
