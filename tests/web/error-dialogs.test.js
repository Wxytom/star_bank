import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { errorDialogFor } from "../../public/error-dialogs.js";

const AMOUNT_TEXT =
  "Informe o valor em reais com até duas casas depois da vírgula, por exemplo 123,45.";

describe("errorDialogFor", () => {
  it("E1: número de destino inválido, com foco no destino", () => {
    const result = errorDialogFor("E1");
    assert.equal(
      result.message,
      "Informe o número da conta de destino, com 8 dígitos.",
    );
    assert.equal(result.focus, "to");
    assert.equal(
      errorDialogFor("E1", { apiMessage: "texto da API" }).message,
      "texto da API",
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

  it("E5: destino igual à origem, com a mensagem de D7 e foco no destino", () => {
    const result = errorDialogFor("E5");
    assert.equal(
      result.message,
      "A conta de destino deve ser diferente da origem.",
    );
    assert.equal(result.focus, "to");
  });

  it("E6: destino indisponível (inexistente ou encerrado, mesma mensagem), foco no destino", () => {
    const result = errorDialogFor("E6");
    assert.equal(result.message, "Conta de destino indisponível.");
    assert.equal(result.focus, "to");
    assert.equal(
      errorDialogFor("E6", { apiMessage: "Conta de destino indisponível." })
        .message,
      "Conta de destino indisponível.",
    );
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

  it("E11 com caracteres de controle: mensagem nova do nome, com foco no titular", () => {
    const result = errorDialogFor("E11", { reason: "CONTROL_CHARACTERS" });
    assert.equal(
      result.message,
      "O campo holderName não pode ter caracteres de controle, como quebra de linha ou tabulação.",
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

  it("E13: cadastro não confirmado não manda conferir uma lista de contas", () => {
    const result = errorDialogFor("E13");
    assert.equal(
      result.message,
      "Não foi possível confirmar o cadastro. Tente criar a conta de novo.",
    );
    assert.equal(result.focus, "holder");
  });

  it("E14 e E15: foco no botão certo e título do contexto", () => {
    assert.equal(
      errorDialogFor("E14", { apiMessage: "x", screen: "balance" }).focus,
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
  });

  it("nenhum cenário cita seletor de conta, UUID ou contas de exemplo (FR9.5)", () => {
    for (let number = 1; number <= 27; number++) {
      const { message, title } = errorDialogFor(`E${number}`);
      const text = `${title} ${message}`.toLowerCase();
      assert.ok(!text.includes("uuid"), `E${number}`);
      assert.ok(!text.includes("conta de exemplo"), `E${number}`);
      assert.ok(!text.includes("lista de contas"), `E${number}`);
      assert.ok(!text.includes("escolha uma conta"), `E${number}`);
    }
  });
});

describe("errorDialogFor: cadastro, login e sessão (FR8.4, D7)", () => {
  it("E22: senha fora do formato, com foco na senha", () => {
    const result = errorDialogFor("E22");
    assert.equal(
      result.message,
      "A senha precisa ter de 12 a 64 caracteres e pelo menos um símbolo de pontuação, como ! ? . , @ ou #.",
    );
    assert.equal(result.focus, "password");
  });

  it("E23: confirmação diferente, com foco na confirmação", () => {
    const result = errorDialogFor("E23");
    assert.equal(
      result.message,
      "A confirmação da senha é diferente da senha.",
    );
    assert.equal(result.focus, "password-confirmation");
  });

  it("E24: credenciais inválidas, com a mensagem genérica e foco no número da conta", () => {
    const result = errorDialogFor("E24");
    assert.equal(result.title, "Não foi possível entrar");
    assert.equal(result.message, "Número da conta ou senha inválidos.");
    assert.equal(result.focus, "login-number");
    assert.equal(
      errorDialogFor("E24", {
        apiMessage: "Número da conta ou senha inválidos.",
      }).message,
      "Número da conta ou senha inválidos.",
    );
  });

  it("E27: limite de tentativas de login, com foco no número da conta", () => {
    const result = errorDialogFor("E27");
    assert.equal(result.title, "Não foi possível entrar");
    assert.equal(
      result.message,
      "Muitas tentativas de entrar. Aguarde alguns minutos e tente de novo.",
    );
    assert.equal(result.focus, "login-number");
  });
  it("E25: falha de comunicação no login", () => {
    const result = errorDialogFor("E25");
    assert.match(result.message, /Não foi possível falar com a API/);
    assert.equal(result.focus, "login-number");
  });

  it("E26: falha ao sair mantém a pessoa na tela, com foco no botão Sair", () => {
    const result = errorDialogFor("E26");
    assert.equal(result.title, "Não foi possível sair");
    assert.equal(result.focus, "logout");
  });

  it("E21: conta da sessão encerrada leva o foco à origem", () => {
    const result = errorDialogFor("E21", {
      apiMessage:
        "A conta da sessão está encerrada. Ela só consulta saldo e extrato.",
    });
    assert.equal(result.focus, "from");
    assert.equal(
      errorDialogFor("E21").message,
      "A conta da sessão está encerrada. Ela só consulta saldo e extrato.",
    );
  });
});
