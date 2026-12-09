import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { errorDialogFor } from "../../public/error-dialogs.js";

describe("popups de encerramento", () => {
  it("E17: saldo diferente de zero, com foco no botão Encerrar", () => {
    const dialog = errorDialogFor("E17");
    assert.equal(dialog.title, "Não foi possível encerrar a conta");
    assert.equal(
      dialog.message,
      "A conta só pode ser encerrada com saldo zero. Transfira o saldo antes de encerrar.",
    );
    assert.equal(dialog.focus, "close-submit");
  });

  it("E21: conta de destino encerrada leva o foco ao destino", () => {
    const dialog = errorDialogFor("E21", {
      apiMessage: "A conta de destino está encerrada.",
    });
    assert.equal(dialog.title, "Não foi possível transferir");
    assert.equal(dialog.message, "A conta de destino está encerrada.");
    assert.equal(dialog.focus, "to");
  });
});
