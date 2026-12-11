import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { receiptLines, statementLine } from "../../public/atm-format.js";

const DATA = "05/12/2026 15:11:00";

describe("receiptLines", () => {
  it("mostra valor formatado, origem, destino e data", () => {
    assert.deepEqual(
      receiptLines({
        amountCents: 2500,
        fromLabel: "Ana Souza (conta 11111111)",
        toLabel: "Bruno Lima (conta 22222222)",
        dateText: DATA,
      }),
      [
        "Valor: R$ 25,00",
        "Origem: Ana Souza (conta 11111111)",
        "Destino: Bruno Lima (conta 22222222)",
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
    amountCents: 2500,
    createdAt: "2026-12-05T18:11:00.000Z",
  };

  it("usa 'Enviada para' quando a direção é sent", () => {
    assert.equal(
      statementLine({
        transfer: { ...transfer, direction: "sent" },
        otherLabel: "Bruno Lima (conta 22222222)",
        dateText: DATA,
      }),
      `Enviada para Bruno Lima (conta 22222222): R$ 25,00 em ${DATA}`,
    );
  });

  it("usa 'Recebida de' quando a direção é received", () => {
    assert.equal(
      statementLine({
        transfer: { ...transfer, direction: "received" },
        otherLabel: "Ana Souza (conta 11111111)",
        dateText: DATA,
      }),
      `Recebida de Ana Souza (conta 11111111): R$ 25,00 em ${DATA}`,
    );
  });

  it("caso de borda: direção desconhecida cai em 'Recebida de'", () => {
    const line = statementLine({
      transfer: { ...transfer, direction: "outra" },
      otherLabel: "X",
      dateText: DATA,
    });
    assert.ok(line.startsWith("Recebida de X"));
  });
});
