// Monta o caixa eletrônico simulado: login e cadastro, menu, saldo, transferência
// por número da conta com revisão e comprovante, extrato e encerramento da conta.
// A sessão é do servidor (cookie HttpOnly): a interface não guarda senha nem
// identificador de sessão em lugar nenhum, e o estado em memória só decide qual
// tela mostrar. Todo texto vindo da API entra na página só por textContent,
// new Option ou setAttribute.

import { accountLine } from "./account-labels.js";
import { displayLabel, isClosed, sessionMenu } from "./account-status.js";
import { addToAmountText } from "./amount-input.js";
import { receiptLines, statementLine } from "./atm-format.js";
import { request } from "./api-client.js";
import { formatCents, parseReaisToCents } from "./money.js";
import {
  MSG_COMMUNICATION,
  MSG_SESSION_ENDED,
  errorDialogFor,
} from "./error-dialogs.js";
import { holderNameProblem } from "./holder-name-rules.js";
import { passwordProblem } from "./password-rules.js";
import { cleanAccountNumber, isAccountNumber } from "./transfer-accounts.js";
import { createTransferAttempts } from "./transfer-attempt.js";

const MSG_NEW_BALANCE_UNAVAILABLE = "Novo saldo indisponível no momento";
const MSG_SOURCE_BALANCE_UNAVAILABLE = "Saldo indisponível no momento";
const SOURCE_BALANCE_HIDDEN = "R$ ••••••";

const dateFormatter = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "medium",
});
const todayFormatter = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
});

const $ = (id) => document.getElementById(id);

const loginNotice = $("login-notice");
const loginForm = $("login-form");
const loginNumber = $("login-number");
const loginPassword = $("login-password");
const loginSubmit = $("login-submit");
const loginCreate = $("login-create");
const registerForm = $("register-form");
const registerSubmit = $("register-submit");
const registerBack = $("register-back");
const holderNameInput = $("holder-name");
const initialBalanceInput = $("initial-balance");
const registerPassword = $("register-password");
const registerConfirmation = $("register-password-confirmation");
const registerOpenedOn = $("register-opened-on");
const transferForm = $("transfer-form");
const fromAccountText = $("from-account");
const toAccountInput = $("to-account");
const amountInput = $("amount");
const transferSubmit = $("transfer-submit");
const transferMessage = $("transfer-message");
const transferReview = $("transfer-review");
const reviewLines = $("review-lines");
const transferConfirm = $("transfer-confirm");
const transferCancel = $("transfer-cancel");
const transferReceipt = $("transfer-receipt");
const receiptList = $("receipt-lines");
const historyAccount = $("history-account");
const historyStatus = $("history-status");
const historyRetry = $("history-retry");
const historyList = $("history-list");
const menuAccount = $("menu-account");
const menuClosedNote = $("menu-closed-note");
const balanceStatus = $("balance-status");
const balanceValue = $("balance-value");
const balanceRetry = $("balance-retry");
const sourceBalanceValue = $("source-balance-value");
const sourceBalanceToggle = $("source-balance-toggle");
const sourceBalanceToggleText = $("source-balance-toggle-text");
const sourceBalanceToggleIcon = $("source-balance-toggle-icon");
const amountClear = $("amount-clear");
const insufficientDialog = $("insufficient-dialog");
const insufficientClose = $("insufficient-close");
const insufficientText = $("insufficient-text");
const insufficientTitle = $("insufficient-title");
const closeForm = $("close-form");
const closeAccountText = $("close-account");
const closeBalance = $("close-balance");
const closeSubmit = $("close-submit");
const closeMessage = $("close-message");
const closeConfirmDialog = $("close-confirm-dialog");
const closeConfirmText = $("close-confirm-text");
const closeConfirmOk = $("close-confirm-ok");
const closeConfirmCancel = $("close-confirm-cancel");

// Cenário de erro (FR8.4, FR9.5) para cada código da API em "Confirmar"; os outros viram E8.
const TRANSFER_ERROR_SCENARIOS = {
  INSUFFICIENT_BALANCE: "E4",
  SAME_ACCOUNT: "E5",
  DESTINATION_UNAVAILABLE: "E6",
  INVALID_ACCOUNT_NUMBER: "E1",
  BALANCE_LIMIT_EXCEEDED: "E7",
  ACCOUNT_CLOSED: "E21",
};

// Chave de foco de errorDialogFor para o elemento que recebe o foco ao fechar o popup.
const FOCUS_TARGETS = {
  from: () => fromAccountText,
  to: () => toAccountInput,
  amount: () => amountInput,
  confirm: () => transferConfirm,
  holder: () => holderNameInput,
  balance: () => initialBalanceInput,
  password: () => registerPassword,
  "password-confirmation": () => registerConfirmation,
  "login-number": () => loginNumber,
  "retry-balance": () => balanceRetry,
  "retry-history": () => historyRetry,
  "close-submit": () => closeSubmit,
  logout: () =>
    document.querySelector('.screen-card:not([hidden]) [data-nav="end"]'),
};

const SCREENS = [
  "login",
  "register",
  "menu",
  "balance",
  "transfer",
  "history",
  "close",
];

const attempts = createTransferAttempts();

let account = null; // conta da sessão (AccountView da API), só em memória
let balanceRequestCounter = 0;
let historyRequestCounter = 0;
let loggingIn = false;
let registering = false;
let checking = false; // busca do titular de destino em andamento
let transferring = false;
let closing = false;
let pendingClose = false; // confirmação de encerramento aberta
let pendingTransfer = null; // dados em revisão
let sourceBalanceVisible = false;
let dialogFocus = ""; // chave de FOCUS_TARGETS do popup aberto
let dialogBackToForm = false; // true: ao fechar, a transferência volta ao formulário

// FR8.4: todo erro aparece neste popup. Se já está aberto, só troca o texto.
function showErrorDialog(
  { title, message, focus },
  { backToForm = false } = {},
) {
  insufficientTitle.textContent = title;
  insufficientText.textContent = message;
  dialogFocus = focus;
  dialogBackToForm = backToForm;
  if (!insufficientDialog.open) insufficientDialog.showModal();
}

function isVisible(screen) {
  return !$(`screen-${screen}`).hidden;
}

// ---------- Validação do que vem da API ----------

function isText(value) {
  return typeof value === "string";
}

function isAccountView(item) {
  return (
    typeof item === "object" &&
    item !== null &&
    isText(item.accountNumber) &&
    isText(item.agency) &&
    isText(item.holderName) &&
    isText(item.status) &&
    Number.isSafeInteger(item.balanceCents)
  );
}

function isCounterparty(item) {
  return (
    typeof item === "object" &&
    item !== null &&
    isText(item.holderName) &&
    isText(item.agency) &&
    isText(item.accountNumber)
  );
}

function isTransferView(item) {
  return (
    typeof item === "object" &&
    item !== null &&
    isText(item.id) &&
    (item.direction === "sent" || item.direction === "received") &&
    Number.isSafeInteger(item.amountCents) &&
    isText(item.createdAt) &&
    isCounterparty(item.counterparty)
  );
}

// ---------- Textos e utilitários ----------

// Rótulo da conta da sessão: nome e número, nunca o UUID. Encerrada ganha " (encerrada)".
function sessionLabel() {
  return displayLabel(accountLine(account), account);
}

function showMessage(element, text, isError) {
  element.textContent = text;
  element.classList.toggle("error", isError);
}

function clearChildren(element) {
  element.replaceChildren();
}

function fillLines(list, lines) {
  clearChildren(list);
  for (const line of lines) {
    const item = document.createElement("li");
    item.textContent = line;
    list.append(item);
  }
}

function formatDate(text) {
  const date = new Date(text);
  return Number.isNaN(date.getTime()) ? text : dateFormatter.format(date);
}

// ---------- Mostrar e ocultar senha ----------

function bindPasswordToggle(button, inputs) {
  const icon = button.querySelector("i");
  const text = button.querySelector("span");
  function render(visible) {
    for (const input of inputs) input.type = visible ? "text" : "password";
    button.setAttribute("aria-pressed", visible ? "true" : "false");
    text.textContent = visible ? "Ocultar senha" : "Mostrar senha";
    icon.className = visible ? "bi bi-eye-slash" : "bi bi-eye";
  }
  button.addEventListener("click", () => {
    render(button.getAttribute("aria-pressed") !== "true");
  });
  return () => render(false);
}

const resetLoginToggle = bindPasswordToggle($("login-password-toggle"), [
  loginPassword,
]);
const resetRegisterToggle = bindPasswordToggle($("register-password-toggle"), [
  registerPassword,
  registerConfirmation,
]);

// FR2.7: depois de cada envio, os campos de senha são limpos e voltam a ficar ocultos.
function clearLoginPassword() {
  loginPassword.value = "";
  resetLoginToggle();
}

function clearRegisterPasswords() {
  registerPassword.value = "";
  registerConfirmation.value = "";
  resetRegisterToggle();
}

// ---------- Telas ----------

// Indicador de etapa: marca a etapa atual com aria-current="step".
const stepItems = document.querySelectorAll("#steps [data-step]");

const STEP_BY_SCREEN = {
  login: "login",
  register: "login",
  menu: "menu",
  balance: "operation",
  transfer: "operation",
  history: "operation",
  close: "operation",
};

function setStep(step) {
  for (const item of stepItems) {
    if (item.getAttribute("data-step") === step) {
      item.setAttribute("aria-current", "step");
    } else {
      item.removeAttribute("aria-current");
    }
  }
}

function showScreen(name) {
  for (const screen of SCREENS) {
    $(`screen-${screen}`).hidden = screen !== name;
  }
  setStep(STEP_BY_SCREEN[name]);
  const title = $(`screen-${name}`).querySelector("[tabindex='-1']");
  if (title !== null) title.focus();
}

function showLoginNotice(text, isError) {
  loginNotice.textContent = text;
  loginNotice.classList.toggle("error", isError);
  loginNotice.hidden = text === "";
}

// FR3.2: o menu mostra a conta da sessão; conta encerrada só tem saldo e extrato (FR7.3).
function updateMenuMode() {
  if (account === null) return;
  const visible = sessionMenu(account);
  for (const key of ["balance", "transfer", "history", "close"]) {
    $(`menu-${key}`).hidden = !visible.includes(key);
  }
  menuClosedNote.hidden = !isClosed(account);
  menuAccount.textContent = `${sessionLabel()}, agência ${account.agency}`;
}

function showMenu() {
  if (account === null) {
    goToLogin();
    return;
  }
  updateMenuMode();
  showScreen("menu");
}

function showTransferView(view) {
  transferForm.hidden = view !== "form";
  transferReview.hidden = view !== "review";
  transferReceipt.hidden = view !== "receipt";
  setStep(view === "receipt" ? "receipt" : "operation");
}

// Volta ao login e apaga tudo o que a interface sabia da conta anterior.
function goToLogin({ notice = "", isError = false } = {}) {
  account = null;
  pendingTransfer = null;
  pendingClose = false;
  sourceBalanceVisible = false;
  balanceRequestCounter++;
  historyRequestCounter++;

  loginForm.reset();
  clearLoginPassword();
  registerForm.reset();
  clearRegisterPasswords();
  transferForm.reset();
  showMessage(transferMessage, "", false);
  showMessage(closeMessage, "", false);
  clearChildren(reviewLines);
  clearChildren(receiptList);
  showTransferView("form");

  historyAccount.textContent = "";
  historyStatus.textContent = "";
  historyRetry.hidden = true;
  clearChildren(historyList);

  menuAccount.textContent = "";
  balanceStatus.textContent = "";
  balanceValue.textContent = "";
  balanceRetry.hidden = true;
  fromAccountText.textContent = "";
  closeAccountText.textContent = "";
  closeBalance.textContent = "";

  showLoginNotice(notice, isError);
  showScreen("login");
}

// FR4.2: 401 UNAUTHENTICATED em qualquer chamada leva ao login com a mensagem de D7.
function handleSessionEnded() {
  if (insufficientDialog.open) {
    dialogBackToForm = false;
    dialogFocus = "";
    insufficientDialog.close();
  }
  if (closeConfirmDialog.open) closeConfirmDialog.close();
  goToLogin({ notice: MSG_SESSION_ENDED, isError: true });
}

// Chamada autenticada: se a sessão terminou, já leva ao login e marca `sessionEnded`.
async function authorized(method, path, options) {
  const result = await request(method, path, options);
  if (result.kind === "api-error" && result.unauthenticated) {
    handleSessionEnded();
    return { ...result, sessionEnded: true };
  }
  return result;
}

// Enquanto uma operação está em andamento, a pessoa não sai da tela.
function updateBusy() {
  const busy = transferring || checking || registering || closing || loggingIn;
  for (const button of document.querySelectorAll("[data-nav]")) {
    button.disabled = busy;
  }
  registerBack.disabled = busy;
  loginCreate.disabled = busy;
}

// ---------- Conta da sessão ----------

// Atualiza a conta da sessão com GET /me. Devolve o resultado da chamada.
async function refreshAccount() {
  const result = await authorized("GET", "/me");
  if (
    result.kind === "success" &&
    isAccountView(result.data) &&
    account !== null
  ) {
    account = result.data;
    if (isVisible("menu")) updateMenuMode();
  }
  return result;
}

function accountLoaded(result) {
  return result.kind === "success" && isAccountView(result.data);
}

// ---------- Login ----------

bindLogin();

function bindLogin() {
  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (loggingIn) return;
    showLoginNotice("", false);

    const accountNumber = cleanAccountNumber(loginNumber.value);
    const password = loginPassword.value;
    // FR2.4: o login não aplica a regra do cadastro; só confere que a senha não está vazia.
    if (password === "") {
      showErrorDialog(errorDialogFor("E24"));
      return;
    }

    loggingIn = true;
    loginSubmit.disabled = true;
    updateBusy();
    try {
      const result = await request("POST", "/session", {
        body: { accountNumber, password },
      });
      if (result.kind === "success" && isAccountView(result.data)) {
        account = result.data;
        loginForm.reset();
        showMenu();
      } else if (result.kind === "api-error") {
        // FR3.12: a 429 abre o popup do limite e devolve o foco ao número da conta.
        const scenario =
          result.code === "TOO_MANY_LOGIN_ATTEMPTS" ? "E27" : "E24";
        showErrorDialog(errorDialogFor(scenario, { apiMessage: result.error }));
      } else {
        showErrorDialog(errorDialogFor("E25"));
      }
    } finally {
      // FR2.7: a senha não fica no campo depois do envio, com ou sem sucesso.
      clearLoginPassword();
      loggingIn = false;
      loginSubmit.disabled = false;
      updateBusy();
    }
  });

  loginCreate.addEventListener("click", () => {
    if (loggingIn) return;
    registerForm.reset();
    clearRegisterPasswords();
    registerOpenedOn.textContent = `Data de abertura: ${todayFormatter.format(new Date())}`;
    showLoginNotice("", false);
    showScreen("register");
  });
}

// ---------- Cadastro ----------

registerBack.addEventListener("click", () => {
  if (registering) return;
  clearRegisterPasswords();
  showScreen("login");
});

registerForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (registering) return;

  const holderName = holderNameInput.value;
  const nameProblem = holderNameProblem(holderName);
  if (nameProblem !== null) {
    showErrorDialog(errorDialogFor("E11", { reason: nameProblem }));
    return;
  }
  const balance = parseReaisToCents(initialBalanceInput.value, {
    allowZero: true,
  });
  if (!balance.ok) {
    showErrorDialog(errorDialogFor("E10"));
    return;
  }
  const password = registerPassword.value;
  const passwordConfirmation = registerConfirmation.value;
  const problem = passwordProblem(password, passwordConfirmation);
  if (problem !== null) {
    showErrorDialog(
      errorDialogFor(problem === "INVALID_PASSWORD" ? "E22" : "E23"),
    );
    return;
  }

  registering = true;
  registerSubmit.disabled = true;
  updateBusy();
  try {
    const result = await request("POST", "/accounts", {
      body: {
        holderName,
        initialBalanceCents: balance.cents,
        password,
        passwordConfirmation,
      },
    });

    if (result.kind === "success" && isAccountView(result.data)) {
      // FR2.7: mostra o número e a agência e volta ao login. A conta não abre sessão (FR2.8).
      registerForm.reset();
      loginForm.reset();
      loginNumber.value = result.data.accountNumber;
      showLoginNotice(
        `Conta criada. Número da conta: ${result.data.accountNumber}. Agência: ${result.data.agency}. Entre com a senha que você escolheu.`,
        false,
      );
      showScreen("login");
      loginPassword.focus();
    } else if (result.kind === "api-error") {
      const scenario =
        result.code === "VALIDATION_ERROR" &&
        result.error.includes("holderName")
          ? "E11"
          : result.code === "INVALID_AMOUNT"
            ? "E10"
            : result.code === "INVALID_PASSWORD"
              ? "E22"
              : result.code === "PASSWORD_MISMATCH"
                ? "E23"
                : "E12";
      showErrorDialog(
        errorDialogFor(scenario, {
          apiMessage: result.error,
          reason: result.error.includes("caracteres de controle")
            ? "CONTROL_CHARACTERS"
            : undefined,
        }),
      );
    } else {
      showErrorDialog(errorDialogFor("E13"));
    }
  } finally {
    clearRegisterPasswords();
    registering = false;
    registerSubmit.disabled = false;
    updateBusy();
  }
});

// ---------- Saldo ----------

function renderBalance() {
  balanceRetry.hidden = true;
  balanceValue.textContent = "";
  if (account === null) {
    balanceStatus.textContent = "";
    return;
  }
  balanceStatus.textContent = `Saldo de ${sessionLabel()}:`;
  balanceValue.textContent = formatCents(account.balanceCents);
}

async function loadBalance() {
  const requestNumber = ++balanceRequestCounter;
  balanceRetry.hidden = true;
  balanceValue.textContent = "";
  balanceStatus.textContent = "Carregando saldo…";

  const result = await refreshAccount();
  if (result.sessionEnded || requestNumber !== balanceRequestCounter) return;

  if (accountLoaded(result)) {
    renderBalance();
  } else {
    balanceStatus.textContent = "";
    balanceRetry.hidden = false;
    if (isVisible("balance")) {
      showErrorDialog(
        errorDialogFor("E14", {
          apiMessage: result.kind === "api-error" ? result.error : "",
          screen: "balance",
        }),
      );
    }
  }
}

balanceRetry.addEventListener("click", () => {
  loadBalance();
});

// ---------- Extrato ----------

function renderHistory(transfers) {
  clearChildren(historyList);
  for (const transfer of transfers) {
    const item = document.createElement("li");
    item.textContent = statementLine({
      transfer,
      otherLabel: accountLine(transfer.counterparty),
      dateText: formatDate(transfer.createdAt),
    });
    historyList.append(item);
  }
}

async function loadHistory() {
  const requestNumber = ++historyRequestCounter;

  historyAccount.textContent = `Conta: ${sessionLabel()}`;
  historyRetry.hidden = true;
  clearChildren(historyList);
  historyStatus.textContent = "Carregando extrato…";

  const result = await authorized("GET", "/me/transfers");
  if (result.sessionEnded || requestNumber !== historyRequestCounter) return;

  if (
    result.kind === "success" &&
    Array.isArray(result.data.items) &&
    result.data.items.every(isTransferView)
  ) {
    if (result.data.items.length === 0) {
      historyStatus.textContent = "Esta conta ainda não tem transferências.";
    } else {
      historyStatus.textContent = "";
      renderHistory(result.data.items);
    }
  } else {
    // E15: o erro vai para o popup e "Tentar de novo" continua na tela.
    historyStatus.textContent = "";
    historyRetry.hidden = false;
    if (isVisible("history")) {
      showErrorDialog(
        errorDialogFor("E15", {
          apiMessage: result.kind === "api-error" ? result.error : "",
        }),
      );
    }
  }
}

historyRetry.addEventListener("click", () => {
  loadHistory();
});

// ---------- Transferência: estado dos controles ----------

function updateTransferControls() {
  transferSubmit.disabled = transferring || checking;
  transferConfirm.disabled = transferring;
  transferCancel.disabled = transferring;
  updateBusy();
}

// FR7.1: o saldo da origem vem da conta da sessão; oculto por padrão.
function renderSourceBalance() {
  if (account === null) {
    sourceBalanceValue.textContent = MSG_SOURCE_BALANCE_UNAVAILABLE;
  } else {
    sourceBalanceValue.textContent = sourceBalanceVisible
      ? formatCents(account.balanceCents)
      : SOURCE_BALANCE_HIDDEN;
  }
  sourceBalanceToggle.setAttribute(
    "aria-label",
    sourceBalanceVisible ? "Ocultar saldo" : "Mostrar saldo",
  );
  sourceBalanceToggle.setAttribute(
    "aria-pressed",
    sourceBalanceVisible ? "true" : "false",
  );
  sourceBalanceToggleText.textContent = sourceBalanceVisible
    ? "Ocultar saldo"
    : "Mostrar saldo";
  sourceBalanceToggleIcon.className = sourceBalanceVisible
    ? "bi bi-eye-slash"
    : "bi bi-eye";
}

sourceBalanceToggle.addEventListener("click", () => {
  sourceBalanceVisible = !sourceBalanceVisible;
  renderSourceBalance();
});

function openTransfer() {
  pendingTransfer = null;
  showMessage(transferMessage, "", false);
  transferForm.reset();
  sourceBalanceVisible = false;
  fromAccountText.textContent = sessionLabel();
  showTransferView("form");
  showScreen("transfer");
  updateTransferControls();
  renderSourceBalance();
  // Saldo atualizado em segundo plano; a tela já está pronta para uso.
  refreshAccount().then((result) => {
    if (result.sessionEnded || account === null) return;
    fromAccountText.textContent = sessionLabel();
    renderSourceBalance();
  });
}

// ---------- Transferir: revisar, confirmar ou cancelar ----------

function transferErrorScenario(code) {
  return TRANSFER_ERROR_SCENARIOS[code] ?? "E8";
}

transferForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (transferring || checking || account === null) return;
  showMessage(transferMessage, "", false);

  const toAccountNumber = cleanAccountNumber(toAccountInput.value);
  if (!isAccountNumber(toAccountNumber)) {
    showErrorDialog(errorDialogFor("E1"));
    return;
  }
  const amount = parseReaisToCents(amountInput.value, { allowZero: false });
  if (!amount.ok) {
    showErrorDialog(errorDialogFor("E2"));
    return;
  }

  // FR6.3: pede ao servidor o titular do destino antes de mostrar a revisão.
  checking = true;
  updateTransferControls();
  try {
    const result = await authorized(
      "GET",
      `/destination-accounts/${encodeURIComponent(toAccountNumber)}`,
    );
    if (result.sessionEnded) return;
    if (result.kind === "success" && isCounterparty(result.data)) {
      pendingTransfer = {
        toAccountNumber,
        amountCents: amount.cents,
        counterparty: result.data,
      };
      fillLines(reviewLines, [
        `Origem: ${sessionLabel()}`,
        `Titular do destino: ${result.data.holderName}`,
        `Agência: ${result.data.agency}`,
        `Conta de destino: ${result.data.accountNumber}`,
        `Valor: ${formatCents(amount.cents)}`,
      ]);
      showTransferView("review");
      $("review-title").focus();
    } else if (result.kind === "api-error") {
      showErrorDialog(
        errorDialogFor(transferErrorScenario(result.code), {
          apiMessage: result.error,
        }),
      );
    } else {
      showErrorDialog(errorDialogFor("E8", { apiMessage: MSG_COMMUNICATION }));
    }
  } finally {
    checking = false;
    updateTransferControls();
  }
});

transferCancel.addEventListener("click", () => {
  if (transferring) return;
  pendingTransfer = null;
  showMessage(transferMessage, "", false);
  showTransferView("form");
  amountInput.focus();
});

transferConfirm.addEventListener("click", async () => {
  if (transferring || pendingTransfer === null || account === null) return;
  showMessage(transferMessage, "", false);

  const { toAccountNumber, amountCents, counterparty } = pendingTransfer;
  const fromLabel = sessionLabel();

  // A origem é sempre a conta da sessão: aqui o número da conta só identifica a
  // tentativa para reaproveitar a Idempotency-Key. O corpo não leva origem (FR6.1).
  const idempotencyKey = attempts.keyFor({
    fromAccountId: account.accountNumber,
    toAccountId: toAccountNumber,
    amountCents,
  });

  transferring = true;
  updateTransferControls();
  let focusTarget = transferConfirm;
  try {
    const result = await authorized("POST", "/transfers", {
      body: { toAccountNumber, amountCents },
      idempotencyKey,
    });
    if (result.sessionEnded) {
      focusTarget = null;
      return;
    }

    if (result.kind === "success" && isTransferView(result.data)) {
      attempts.markDefinitive();
      pendingTransfer = null;
      fillLines(
        receiptList,
        receiptLines({
          amountCents,
          fromLabel,
          toLabel: accountLine(counterparty),
          dateText: formatDate(result.data.createdAt),
        }),
      );
      showMessage(transferMessage, "Transferência concluída.", false);
      showTransferView("receipt");
      focusTarget = $("receipt-title");
      const refreshed = await refreshAccount();
      if (refreshed.sessionEnded) {
        focusTarget = null;
        return;
      }
      appendNewBalance();
    } else if (result.kind === "api-error") {
      attempts.markDefinitive();
      showErrorDialog(
        errorDialogFor(transferErrorScenario(result.code), {
          apiMessage: result.error,
        }),
        { backToForm: true },
      );
      focusTarget = insufficientClose;
      const refreshed = await refreshAccount();
      if (refreshed.sessionEnded) {
        focusTarget = null;
        return;
      }
      renderSourceBalance();
    } else {
      // E9: continua na revisão; "Confirmar" reutiliza a mesma Idempotency-Key.
      attempts.markCommunicationFailure();
      showErrorDialog(errorDialogFor("E9"));
      focusTarget = insufficientClose;
    }
  } finally {
    transferring = false;
    if (account !== null) updateTransferControls();
    if (focusTarget !== null) focusTarget.focus();
  }
});

// FR6.4: o novo saldo vem da conta recarregada por GET /me.
function appendNewBalance() {
  const item = document.createElement("li");
  item.textContent =
    account === null
      ? MSG_NEW_BALANCE_UNAVAILABLE
      : `Novo saldo da origem: ${formatCents(account.balanceCents)}`;
  receiptList.append(item);
  renderSourceBalance();
}

// Fecha o popup (botão, Enter, Espaço ou Esc), sem limpar nenhum campo.
insufficientClose.addEventListener("click", () => {
  insufficientDialog.close();
});

// Tab e Shift+Tab ficam dentro do popup.
insufficientDialog.addEventListener("keydown", (event) => {
  if (event.key !== "Tab") return;
  const focusable = [
    ...insufficientDialog.querySelectorAll("button, a[href], input, select"),
  ].filter((element) => !element.disabled);
  if (focusable.length === 0) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  const active = document.activeElement;
  if (focusable.length === 1) {
    event.preventDefault();
    first.focus();
  } else if (event.shiftKey && active === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && active === last) {
    event.preventDefault();
    first.focus();
  }
});

insufficientDialog.addEventListener("close", () => {
  // Erros de "Confirmar" (E4 a E8) voltam ao formulário preenchido; E9 fica na revisão.
  if (dialogBackToForm) {
    pendingTransfer = null;
    showTransferView("form");
  }
  dialogBackToForm = false;
  const target = FOCUS_TARGETS[dialogFocus]?.();
  dialogFocus = "";
  if (target && !target.closest("[hidden]")) target.focus();
});

// Valores rápidos somam ao campo; Revisar e Confirmar continuam obrigatórios.
for (const button of document.querySelectorAll("[data-quick-amount]")) {
  button.addEventListener("click", () => {
    const result = addToAmountText(
      amountInput.value,
      button.getAttribute("data-quick-amount"),
    );
    if (result.ok) {
      amountInput.value = result.text;
      showMessage(transferMessage, "", false);
      amountInput.focus();
    } else {
      showErrorDialog(errorDialogFor("E3"));
    }
  });
}

// "Limpar" apaga o campo de valor e a mensagem.
amountClear.addEventListener("click", () => {
  amountInput.value = "";
  showMessage(transferMessage, "", false);
  amountInput.focus();
});

$("transfer-again").addEventListener("click", () => {
  openTransfer();
});

// ---------- Encerrar conta ----------

function renderClose() {
  if (account === null) return;
  closeAccountText.textContent = sessionLabel();
  closeBalance.textContent = `Saldo: ${formatCents(account.balanceCents)}`;
  closeSubmit.disabled = closing || isClosed(account);
}

async function openClose() {
  showMessage(closeMessage, "", false);
  renderClose();
  showScreen("close");
  const result = await refreshAccount();
  if (result.sessionEnded || account === null) return;
  renderClose();
}

closeForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (closing || account === null) return;
  showMessage(closeMessage, "", false);

  // FR7.3: saldo diferente de zero nunca chega à API.
  if (account.balanceCents !== 0) {
    showErrorDialog(errorDialogFor("E17"));
    return;
  }

  pendingClose = true;
  closeConfirmText.textContent = `Encerrar a conta ${sessionLabel()}? Ela não poderá mais enviar nem receber transferências. O extrato continua disponível.`;
  closeConfirmDialog.showModal();
  closeConfirmCancel.focus();
});

closeConfirmCancel.addEventListener("click", () => {
  pendingClose = false;
  closeConfirmDialog.close();
});

// Esc fecha a confirmação sem enviar nada.
closeConfirmDialog.addEventListener("cancel", () => {
  pendingClose = false;
});

// Tab e Shift+Tab ficam dentro da confirmação.
closeConfirmDialog.addEventListener("keydown", (event) => {
  if (event.key !== "Tab") return;
  const focusable = [...closeConfirmDialog.querySelectorAll("button")].filter(
    (element) => !element.disabled,
  );
  if (focusable.length === 0) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  const active = document.activeElement;
  if (event.shiftKey && active === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && active === last) {
    event.preventDefault();
    first.focus();
  }
});

// Ao fechar (Confirmar, Cancelar ou Esc), o foco volta ao botão "Encerrar".
closeConfirmDialog.addEventListener("close", () => {
  if (!insufficientDialog.open && isVisible("close")) closeSubmit.focus();
});

closeConfirmOk.addEventListener("click", async () => {
  if (closing || !pendingClose || account === null) return;
  pendingClose = false;
  closing = true;
  closeConfirmDialog.close();
  updateBusy();
  closeSubmit.disabled = true;
  try {
    const result = await authorized("POST", "/me/close");
    if (result.sessionEnded) return;
    if (result.kind === "success" && isAccountView(result.data)) {
      account = result.data;
      showMessage(closeMessage, "Conta encerrada.", false);
    } else if (result.kind === "api-error") {
      const scenario =
        result.code === "BALANCE_NOT_ZERO"
          ? "E17"
          : result.code === "ACCOUNT_ALREADY_CLOSED"
            ? "E18"
            : "E19";
      showErrorDialog(errorDialogFor(scenario, { apiMessage: result.error }));
      const refreshed = await refreshAccount();
      if (refreshed.sessionEnded) return;
    } else {
      showErrorDialog(errorDialogFor("E20"));
      const refreshed = await refreshAccount();
      if (refreshed.sessionEnded) return;
    }
  } finally {
    closing = false;
    if (account !== null) {
      updateBusy();
      renderClose();
      if (!insufficientDialog.open) closeSubmit.focus();
    }
  }
});

// ---------- Sair ----------

// FR4.3: apaga a sessão no servidor e o cookie no navegador. Se o servidor não
// respondeu, a pessoa continua na tela e pode tentar de novo.
async function logout() {
  loggingIn = true; // reaproveita o bloqueio de navegação durante a chamada
  updateBusy();
  try {
    const result = await request("DELETE", "/session");
    if (result.kind === "success" || result.kind === "api-error") {
      goToLogin();
    } else {
      showErrorDialog(errorDialogFor("E26"));
    }
  } finally {
    loggingIn = false;
    updateBusy();
  }
}

// ---------- Navegação ----------

$("menu-balance").addEventListener("click", () => {
  showScreen("balance");
  renderBalance();
  loadBalance();
});

$("menu-transfer").addEventListener("click", () => {
  openTransfer();
});

function openHistory() {
  if (account === null) return;
  showScreen("history");
  loadHistory();
}

$("menu-history").addEventListener("click", openHistory);

$("menu-close").addEventListener("click", () => {
  openClose();
});

for (const button of document.querySelectorAll("[data-nav]")) {
  button.addEventListener("click", () => {
    if (transferring || checking || registering || closing || loggingIn) return;
    const target = button.getAttribute("data-nav");
    if (target === "end") {
      logout();
    } else if (target === "history") {
      openHistory();
    } else {
      showMenu();
    }
  });
}

// ---------- Início ----------

// Se o cookie ainda vale (por exemplo, depois de recarregar a página), vai direto ao menu.
// Sem sessão, a tela de login já está na página; nenhuma mensagem de erro aqui.
async function start() {
  const result = await request("GET", "/me");
  if (result.kind === "success" && isAccountView(result.data)) {
    account = result.data;
    showMenu();
  }
}

start();
