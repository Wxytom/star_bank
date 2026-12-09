import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { errorDialogFor } from "../../public/error-dialogs.js";

const AMOUNT_TEXT =
  "Informe o valor em reais com até duas casas depois da vírgula, por exemplo 123,45.";

describe("errorDialogFor", () => {
  it("E1: foco na origem se vazia, senão no destino", () => {
    assert.equal(errorDialogFor("E1", { fromEmpty: true }).focus, "from");
    assert.equal(errorDialogFor("E1", { fromEmpty: false }).focus, "to");
    assert.equal(
      errorDialogFor("E1", { fromEmpty: true }).message,
      "Escolha a conta de origem e a de destino.",
    );
    // FR6.4: só o destino faltando, com a origem fixa na sessão.
    assert.equal(
      errorDialogFor("E1", { fromEmpty: false }).message,
      "Escolha uma conta de destino.",
    );
  });

  it("E2, E3 e E10: mensagem de valor sem INVALID_AMOUNT", () => {
    const e2 = errorDialogFor("E2");
    const e10 = errorDialogFor("E10");
    assert.equal(e2.message, AMOUNT_TEXT);
    assert.equal(e2.focus, "amount");
    assert.equal(errorDialogFor("E3").message, AMOUNT_TEXT);
    assert.equal(e10.message, AMOUNT_TEXT);
    assert.equal(e10.focus, "balance");
    assert.ok(!e2.message.includes("INVALID_AMOUNT"));
  });

  it("E4: saldo insuficiente com foco no valor", () => {
    const result = errorDialogFor("E4");
    assert.equal(result.message, "Saldo insuficiente na conta de origem.");
    assert.equal(result.focus, "amount");
  });

  it("E5: contas iguais com foco no destino", () => {
    const result = errorDialogFor("E5");
    assert.equal(
      result.message,
      "A conta de origem e a de destino devem ser diferentes.",
    );
    assert.equal(result.focus, "to");
  });

  it("E6: foco no destino quando o texto da API fala do destino, senão na origem", () => {
    const destino = errorDialogFor("E6", {
      apiMessage: "A conta de destino não foi encontrada.",
    });
    const origem = errorDialogFor("E6", {
      apiMessage: "A conta de origem não foi encontrada.",
    });
    assert.equal(destino.focus, "to");
    assert.equal(origem.focus, "from");
    assert.equal(destino.message, "A conta de destino não foi encontrada.");
  });

  it("E9: foco no botão Confirmar", () => {
    const result = errorDialogFor("E9");
    assert.equal(result.focus, "confirm");
    assert.match(result.message, /ela não será duplicada/);
  });

  it("E11: mensagem do nome com foco no titular", () => {
    const result = errorDialogFor("E11", { apiMessage: "texto da API" });
    assert.equal(
      result.message,
      "Informe o nome do titular, com até 100 caracteres.",
    );
    assert.equal(result.focus, "holder");
  });

  it("E7, E8 e E12 repassam o texto da API", () => {
    assert.equal(
      errorDialogFor("E7", { apiMessage: "limite" }).message,
      "limite",
    );
    assert.equal(
      errorDialogFor("E8", { apiMessage: "erro x" }).message,
      "erro x",
    );
    assert.equal(
      errorDialogFor("E12", { apiMessage: "erro y" }).message,
      "erro y",
    );
    assert.equal(
      errorDialogFor("E8", { apiMessage: "erro x" }).focus,
      "amount",
    );
  });

  it("E14 a E16: foco no botão certo e título do contexto", () => {
    assert.equal(
      errorDialogFor("E14", { apiMessage: "x", screen: "accounts" }).focus,
      "retry-accounts",
    );
    assert.equal(
      errorDialogFor("E14", { screen: "balance" }).focus,
      "retry-balance",
    );
    assert.match(
      errorDialogFor("E14").message,
      /Não foi possível falar com a API/,
    );
    assert.equal(errorDialogFor("E15").focus, "retry-history");
    assert.equal(
      errorDialogFor("E15").title,
      "Não foi possível carregar o extrato",
    );
    assert.equal(errorDialogFor("E16").focus, "menu-balance");
    assert.equal(errorDialogFor("E16").message, "Conta não encontrada.");
  });
});
