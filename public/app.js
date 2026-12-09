// Monta o caixa eletrônico simulado: telas, sessão em memória, contas,
// saldo, transferência com revisão e comprovante, extrato e criação de conta.
// Todo texto vindo da API entra na página só por textContent, new Option ou setAttribute.

import { accountLabels } from "./account-labels.js";
import {
  activeAccounts,
  closeScreenState,
  displayLabel,
  isClosed,
  sessionMenu,
} from "./account-status.js";
import { addToAmountText } from "./amount-input.js";
import { receiptLines, statementLine } from "./atm-format.js";
import { request } from "./api-client.js";
import { formatCents, parseReaisToCents } from "./money.js";
import { errorDialogFor } from "./error-dialogs.js";
import { transferDestinations } from "./transfer-accounts.js";
import { createTransferAttempts } from "./transfer-attempt.js";

const MSG_ACCOUNTS_FIRST = "Carregue as contas primeiro";
const MSG_NO_DESTINATION = "Não há outra conta ativa para receber";
const MSG_NOT_FOUND = "Conta não encontrada";
const MSG_NEW_BALANCE_UNAVAILABLE = "Novo saldo indisponível no momento";
const MSG_SOURCE_BALANCE_UNAVAILABLE = "Saldo indisponível no momento";
const SOURCE_BALANCE_HIDDEN = "R$ ••••••";

const dateFormatter = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "medium",
});

const $ = (id) => document.getElementById(id);

const accountsStatus = $("accounts-status");
const accountsRetry = $("accounts-retry");
const accountsList = $("accounts-list");
const createForm = $("create-form");
const createSubmit = $("create-submit");
const createMessage = $("create-message");
const createResult = $("create-result");
const transferForm = $("transfer-form");
const fromSelect = $("from-account");
const toSelect = $("to-account");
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
const startCreate = $("start-create");
const createHome = $("create-home");
const accountsNotice = $("accounts-notice");
const startClose = $("start-close");
const closeForm = $("close-form");
const closeSelect = $("close-account");
const closeBalance = $("close-balance");
const closeEmpty = $("close-empty");
const closeSubmit = $("close-submit");
const closeMessage = $("close-message");
const closeHome = $("close-home");
const closeConfirmDialog = $("close-confirm-dialog");
const closeConfirmText = $("close-confirm-text");
const closeConfirmOk = $("close-confirm-ok");
const closeConfirmCancel = $("close-confirm-cancel");
const menuClosedNote = $("menu-closed-note");

// Cenário de erro (FR8.5) para cada código da API em "Confirmar"; os outros viram E8.
const TRANSFER_ERROR_SCENARIOS = {
  INSUFFICIENT_BALANCE: "E4",
  SAME_ACCOUNT: "E5",
  ACCOUNT_NOT_FOUND: "E6",
  BALANCE_LIMIT_EXCEEDED: "E7",
  ACCOUNT_CLOSED: "E21",
};

// Chave de foco de errorDialogFor para o elemento que recebe o foco ao fechar o popup.
const FOCUS_TARGETS = {
  from: () => fromSelect,
  to: () => toSelect,
  amount: () => amountInput,
  confirm: () => transferConfirm,
  holder: () => $("holder-name"),
  balance: () => $("initial-balance"),
  "retry-accounts": () => accountsRetry,
  "retry-balance": () => balanceRetry,
  "retry-history": () => historyRetry,
  "close-submit": () => closeSubmit,
  "close-account": () => closeSelect,
  "menu-balance": () =>
    document.querySelector('#screen-balance [data-nav="menu"]'),
};

const SCREENS = [
  "start",
  "accounts",
  "menu",
  "balance",
  "transfer",
  "history",
  "create",
  "close",
];

const attempts = createTransferAttempts();

let accounts = [];
let labels = new Map(); // id da conta para rótulo visível (sem UUID)
let accountsReady = false;
let accountsState = "loading"; // loading, ready, empty ou error
let accountsRequestCounter = 0;
let historyRequestCounter = 0;
let selectedHistory = null;
let chosenFrom = "";
let chosenTo = "";
let creating = false;
let transferring = false;
let closing = false;
let pendingClose = null; // conta em confirmação de encerramento
let sessionAccount = null; // { id, name }, só em memória
let pendingTransfer = null; // dados em revisão
let sourceBalanceVisible = false;
let dialogFocus = ""; // chave de FOCUS_TARGETS do popup aberto
let dialogBackToForm = false; // true: ao fechar, a transferência volta ao formulário

// FR8.1: todo erro aparece neste popup. Se já está aberto, só troca o texto (FR8.5).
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

// Rótulo visível de uma conta: nunca mostra o id.
// Conta encerrada ganha " (encerrada)" (FR4.2, FR6.1).
function labelOf(id) {
  const base = labels.get(id);
  if (base === undefined) return MSG_NOT_FOUND;
  return displayLabel(
    base,
    accounts.find((account) => account.id === id),
  );
}

// Rótulo da conta da sessão; se a lista não carregou, cai no nome já conhecido.
function sessionLabel(account) {
  const base = labels.get(account.id) ?? account.name;
  return displayLabel(
    base,
    accounts.find((item) => item.id === account.id),
  );
}

// FR6.2: a conta da sessão está encerrada segundo a última lista carregada.
function sessionIsClosed() {
  return (
    sessionAccount !== null &&
    isClosed(accounts.find((account) => account.id === sessionAccount.id))
  );
}

// FR6.2: sessão com conta encerrada só tem saldo e extrato.
function updateMenuMode() {
  const closed = sessionIsClosed();
  const visible = sessionMenu(
    sessionAccount === null
      ? undefined
      : accounts.find((account) => account.id === sessionAccount.id),
  );
  for (const key of ["balance", "transfer", "history", "create", "close"]) {
    $(`menu-${key}`).hidden = !visible.includes(key);
  }
  menuClosedNote.hidden = !closed;
  if (sessionAccount !== null) {
    menuAccount.textContent = `Conta: ${sessionLabel(sessionAccount)}`;
  }
}

function isAccount(item) {
  return (
    typeof item === "object" &&
    item !== null &&
    typeof item.id === "string" &&
    typeof item.holderName === "string" &&
    Number.isSafeInteger(item.balanceCents)
  );
}

function isTransfer(item) {
  return (
    typeof item === "object" &&
    item !== null &&
    typeof item.id === "string" &&
    typeof item.fromAccountId === "string" &&
    typeof item.toAccountId === "string" &&
    Number.isSafeInteger(item.amountCents) &&
    typeof item.createdAt === "string"
  );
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

function formatDate(texto) {
  const data = new Date(texto);
  return Number.isNaN(data.getTime()) ? texto : dateFormatter.format(data);
}

// ---------- Telas ----------

// Indicador de etapa: marca a etapa atual com aria-current="step".
const stepItems = document.querySelectorAll("#steps [data-step]");

const STEP_BY_SCREEN = {
  start: "start",
  accounts: "account",
  menu: "menu",
  balance: "operation",
  transfer: "operation",
  history: "operation",
  create: "operation",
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
  accountsNotice.hidden = true;
  accountsNotice.textContent = "";
  if (name === "create") updateCreateNav();
  if (name === "close") updateCloseNav();
  const title = $(`screen-${name}`).querySelector("[tabindex='-1']");
  if (title !== null) title.focus();
}

// FR7.3: sem sessão, a tela "Criar conta" oferece só "Voltar ao início".
function updateCreateNav() {
  const hasSession = sessionAccount !== null;
  $("create-menu-back").hidden = !hasSession;
  $("create-end-button").hidden = !hasSession;
  createHome.hidden = hasSession;
}

// Sem sessão, a tela "Encerrar conta" oferece só "Voltar ao início".
function updateCloseNav() {
  const hasSession = sessionAccount !== null;
  $("close-menu-back").hidden = !hasSession;
  $("close-end-button").hidden = !hasSession;
  closeHome.hidden = hasSession;
}

function showMenu() {
  if (sessionAccount === null) {
    showScreen("start");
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

function endSession() {
  sessionAccount = null;
  pendingTransfer = null;
  chosenFrom = "";
  chosenTo = "";
  amountInput.value = "";
  createForm.reset();
  showMessage(createMessage, "", false);
  showMessage(transferMessage, "", false);
  createResult.hidden = true;
  clearChildren(createResult);
  chosenClose = "";
  showMessage(closeMessage, "", false);
  clearChildren(reviewLines);
  clearChildren(receiptList);
  showTransferView("form");

  historyRequestCounter++;
  selectedHistory = null;
  historyAccount.textContent = "";
  historyStatus.textContent = "";
  historyRetry.hidden = true;
  clearChildren(historyList);

  menuAccount.textContent = "";
  renderBalance();
  renderSelects();
  showScreen("start");
}

// Enquanto uma criação ou transferência está em andamento, a pessoa não sai da tela.
function updateBusy() {
  const busy = transferring || creating || closing;
  for (const button of document.querySelectorAll("[data-nav]")) {
    button.disabled = busy;
  }
  createHome.disabled = busy;
  closeHome.disabled = busy;
}

// ---------- Transferência: estado dos controles ----------

function updateTransferControls() {
  toSelect.disabled = !accountsReady;
  transferSubmit.disabled = !accountsReady || transferring;
  transferConfirm.disabled = transferring;
  transferCancel.disabled = transferring;
  updateBusy();
}

function fillSelect(select, chosen, options) {
  clearChildren(select);
  if (!accountsReady) {
    select.append(new Option(MSG_ACCOUNTS_FIRST, ""));
    return;
  }
  select.append(new Option("Escolha uma conta", ""));
  for (const account of options) {
    select.append(new Option(labelOf(account.id), account.id));
  }
  select.value = chosen;
}

function renderSelects() {
  // FR6.3: só contas ativas nas caixas de origem e de destino.
  const active = activeAccounts(accounts);
  if (accountsReady) {
    const ids = new Set(active.map((account) => account.id));
    if (!ids.has(chosenFrom)) chosenFrom = "";
    if (!ids.has(chosenTo)) chosenTo = "";
  }
  // FR5.1: a origem não aparece entre as opções de destino.
  if (chosenTo !== "" && chosenTo === chosenFrom) chosenTo = "";
  // FR6.1: a origem é só texto, sempre a conta da sessão.
  fromSelect.textContent = !accountsReady
    ? MSG_ACCOUNTS_FIRST
    : chosenFrom === ""
      ? ""
      : labelOf(chosenFrom);
  const destinations = transferDestinations(active, chosenFrom);
  if (accountsReady && destinations.length === 0) {
    // FR6.4: sem outra conta ativa, só esta opção, com valor vazio.
    clearChildren(toSelect);
    toSelect.append(new Option(MSG_NO_DESTINATION, ""));
    chosenTo = "";
  } else {
    fillSelect(toSelect, chosenTo, destinations);
  }
  updateTransferControls();
  renderSourceBalance();
}

// FR5.11: saldo da origem vem da lista já carregada; oculto por padrão.
function renderSourceBalance() {
  const origin = accountsReady
    ? accounts.find((account) => account.id === chosenFrom)
    : undefined;
  if (!accountsReady || (chosenFrom !== "" && origin === undefined)) {
    sourceBalanceValue.textContent = MSG_SOURCE_BALANCE_UNAVAILABLE;
  } else if (origin === undefined) {
    sourceBalanceValue.textContent = SOURCE_BALANCE_HIDDEN;
  } else {
    sourceBalanceValue.textContent = sourceBalanceVisible
      ? formatCents(origin.balanceCents)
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

toSelect.addEventListener("change", () => {
  chosenTo = toSelect.value;
});

// ---------- Contas e saldo ----------

function startSession(account) {
  sessionAccount = { id: account.id, name: account.holderName };
  showMenu();
}

function renderAccountsList() {
  clearChildren(accountsList);
  accounts.forEach((account, index) => {
    const item = document.createElement("li");

    const text = document.createElement("span");
    text.textContent = labelOf(account.id);
    if (isClosed(account)) {
      const tag = document.createElement("span");
      tag.className = "closed-tag";
      tag.textContent = "Encerrada";
      text.append(" ", tag);
    }

    const button = document.createElement("button");
    button.type = "button";
    button.className = "btn btn-outline-primary";
    button.textContent = "Usar esta conta";
    button.setAttribute("aria-label", `Usar a conta de ${labelOf(account.id)}`);
    button.setAttribute("data-testid", `use-account-${index + 1}`);
    button.addEventListener("click", () => {
      startSession(account);
    });

    item.append(text, document.createElement("br"), button);
    accountsList.append(item);
  });
}

function renderBalance() {
  balanceRetry.hidden = true;
  balanceValue.textContent = "";
  if (sessionAccount === null) {
    balanceStatus.textContent = "";
    return;
  }
  if (accountsState === "loading") {
    balanceStatus.textContent = "Carregando saldo…";
    return;
  }
  if (accountsState === "ready") {
    const current = accounts.find(
      (account) => account.id === sessionAccount.id,
    );
    if (current === undefined) {
      balanceStatus.textContent = ""; // E16: o aviso vai para o popup (loadAccounts)
    } else {
      balanceStatus.textContent = `Saldo de ${labelOf(current.id)}:`;
      balanceValue.textContent = formatCents(current.balanceCents);
    }
    return;
  }
  balanceStatus.textContent = accountsStatus.textContent;
  balanceRetry.hidden = false;
}

async function loadAccounts() {
  const requestNumber = ++accountsRequestCounter;

  accountsReady = false;
  accountsState = "loading";
  accountsRetry.hidden = true;
  clearChildren(accountsList);
  accountsStatus.textContent = "Carregando contas…";
  renderSelects();
  renderCloseSelect();
  renderBalance();

  const result = await request("GET", "/accounts");
  if (requestNumber !== accountsRequestCounter) return;

  if (
    result.kind === "success" &&
    Array.isArray(result.data.items) &&
    result.data.items.every(isAccount)
  ) {
    accounts = result.data.items;
    labels = accountLabels(accounts);
    if (accounts.length === 0) {
      accountsState = "empty";
      accountsStatus.textContent = "Nenhuma conta cadastrada.";
    } else {
      accountsState = "ready";
      accountsStatus.textContent = "";
      accountsReady = true;
      renderAccountsList();
    }
  } else {
    accounts = [];
    labels = new Map();
    accountsState = "error";
    accountsStatus.textContent = "";
    accountsRetry.hidden = false;
  }
  renderSelects();
  renderCloseSelect();
  renderBalance();
  if (isVisible("menu")) updateMenuMode();

  // E14 e E16: só com a escolha de conta ou o saldo na tela; em segundo plano, sem popup.
  if (
    accountsState === "error" &&
    (isVisible("accounts") || isVisible("balance"))
  ) {
    showErrorDialog(
      errorDialogFor("E14", {
        apiMessage: result.kind === "api-error" ? result.error : "",
        screen: isVisible("balance") ? "balance" : "accounts",
      }),
    );
  } else if (
    accountsState === "ready" &&
    sessionAccount !== null &&
    isVisible("balance") &&
    !accounts.some((account) => account.id === sessionAccount.id)
  ) {
    showErrorDialog(errorDialogFor("E16"));
  }
}

accountsRetry.addEventListener("click", () => {
  loadAccounts();
});

balanceRetry.addEventListener("click", () => {
  loadAccounts();
});

// ---------- Extrato ----------

function renderHistory(account, transfers) {
  clearChildren(historyList);
  for (const transfer of transfers) {
    const sent = transfer.fromAccountId === account.id;
    const otherId = sent ? transfer.toAccountId : transfer.fromAccountId;

    const item = document.createElement("li");
    item.textContent = statementLine({
      transfer,
      accountId: account.id,
      otherLabel: labelOf(otherId),
      dateText: formatDate(transfer.createdAt),
    });
    historyList.append(item);
  }
}

async function loadHistory(account) {
  const requestNumber = ++historyRequestCounter;
  selectedHistory = account;

  historyAccount.textContent = `Conta: ${sessionLabel(account)}`;
  historyRetry.hidden = true;
  clearChildren(historyList);
  historyStatus.textContent = "Carregando extrato…";

  const result = await request(
    "GET",
    `/accounts/${encodeURIComponent(account.id)}/transfers`,
  );
  if (requestNumber !== historyRequestCounter) return;

  if (
    result.kind === "success" &&
    Array.isArray(result.data.items) &&
    result.data.items.every(isTransfer)
  ) {
    if (result.data.items.length === 0) {
      historyStatus.textContent = "Esta conta ainda não tem transferências.";
    } else {
      historyStatus.textContent = "";
      renderHistory(account, result.data.items);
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
  if (selectedHistory !== null) loadHistory(selectedHistory);
});

// ---------- Criar conta ----------

createForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (creating) return;
  showMessage(createMessage, "", false);
  createResult.hidden = true;
  clearChildren(createResult);

  const holderName = $("holder-name").value;
  const balance = parseReaisToCents($("initial-balance").value, {
    allowZero: true,
  });
  if (!balance.ok) {
    showErrorDialog(errorDialogFor("E10"));
    return;
  }

  creating = true;
  createSubmit.disabled = true;
  updateBusy();
  try {
    const result = await request("POST", "/accounts", {
      body: { holderName, initialBalanceCents: balance.cents },
    });

    if (result.kind === "success") {
      if (sessionAccount === null) {
        // FR7.3: sem sessão, vai para a escolha de conta com um aviso no topo.
        const notice = isAccount(result.data)
          ? `Conta criada: ${result.data.holderName}, saldo ${formatCents(result.data.balanceCents)}`
          : "Conta criada.";
        createForm.reset();
        showMessage(createMessage, "", false);
        showScreen("accounts");
        accountsNotice.textContent = notice;
        accountsNotice.hidden = false;
        loadAccounts();
      } else {
        showMessage(createMessage, "Conta criada.", false);
        if (isAccount(result.data)) {
          fillLines(createResult, [
            `Titular: ${result.data.holderName}`,
            `Saldo: ${formatCents(result.data.balanceCents)}`,
          ]);
          createResult.hidden = false;
        }
        createForm.reset();
        loadAccounts();
      }
    } else if (result.kind === "api-error") {
      showErrorDialog(
        errorDialogFor(result.code === "VALIDATION_ERROR" ? "E11" : "E12", {
          apiMessage: result.error,
        }),
      );
    } else {
      showErrorDialog(errorDialogFor("E13"));
      loadAccounts();
    }
  } finally {
    creating = false;
    createSubmit.disabled = false;
    updateBusy();
    if (!insufficientDialog.open) createSubmit.focus();
  }
});

// ---------- Transferir: revisar, confirmar ou cancelar ----------

function openTransfer() {
  pendingTransfer = null;
  showMessage(transferMessage, "", false);
  amountInput.value = "";
  chosenFrom = sessionAccount === null ? "" : sessionAccount.id;
  chosenTo = "";
  sourceBalanceVisible = false;
  showTransferView("form");
  showScreen("transfer");
  if (accountsReady) {
    renderSelects();
  } else {
    renderSourceBalance();
    loadAccounts();
  }
}

transferForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (transferring || !accountsReady) return;
  showMessage(transferMessage, "", false);

  const fromAccountId = chosenFrom;
  const toAccountId = toSelect.value;
  if (fromAccountId === "" || toAccountId === "") {
    showErrorDialog(errorDialogFor("E1", { fromEmpty: fromAccountId === "" }));
    return;
  }

  const amount = parseReaisToCents(amountInput.value, { allowZero: false });
  if (!amount.ok) {
    showErrorDialog(errorDialogFor("E2"));
    return;
  }

  pendingTransfer = { fromAccountId, toAccountId, amountCents: amount.cents };
  fillLines(reviewLines, [
    `Origem: ${labelOf(fromAccountId)}`,
    `Destino: ${labelOf(toAccountId)}`,
    `Valor: ${formatCents(amount.cents)}`,
  ]);
  showTransferView("review");
  $("review-title").focus();
});

transferCancel.addEventListener("click", () => {
  if (transferring) return;
  pendingTransfer = null;
  showMessage(transferMessage, "", false);
  showTransferView("form");
  amountInput.focus();
});

transferConfirm.addEventListener("click", async () => {
  if (transferring || pendingTransfer === null) return;
  showMessage(transferMessage, "", false);

  const { fromAccountId, toAccountId, amountCents } = pendingTransfer;
  const fromLabel = labelOf(fromAccountId);
  const toLabel = labelOf(toAccountId);

  const idempotencyKey = attempts.keyFor({
    fromAccountId,
    toAccountId,
    amountCents,
  });

  transferring = true;
  updateTransferControls();
  let focusTarget = transferConfirm;
  try {
    // FR6.6: a origem fixa na conta da sessão é só regra da interface. A API não tem autenticação nesta versão e aceita qualquer fromAccountId numa chamada direta.
    const result = await request("POST", "/transfers", {
      body: { fromAccountId, toAccountId, amountCents },
      idempotencyKey,
    });

    if (result.kind === "success") {
      attempts.markDefinitive();
      pendingTransfer = null;
      const createdAt =
        typeof result.data.createdAt === "string"
          ? result.data.createdAt
          : new Date().toISOString();
      fillLines(
        receiptList,
        receiptLines({
          amountCents,
          fromLabel,
          toLabel,
          dateText: formatDate(createdAt),
        }),
      );
      showMessage(transferMessage, "Transferência concluída.", false);
      showTransferView("receipt");
      focusTarget = $("receipt-title");
      if (selectedHistory !== null) loadHistory(selectedHistory);
      await loadAccounts();
      appendNewBalance(fromAccountId);
    } else if (result.kind === "api-error") {
      attempts.markDefinitive();
      const scenario = TRANSFER_ERROR_SCENARIOS[result.code] ?? "E8";
      // E6 e E21: a lista recarrega antes do popup, para o foco cair numa caixa já pronta.
      if (scenario === "E6" || scenario === "E21") await loadAccounts();
      showErrorDialog(errorDialogFor(scenario, { apiMessage: result.error }), {
        backToForm: true,
      });
      focusTarget = insufficientClose;
    } else {
      // E9: continua na revisão; "Confirmar" reutiliza a mesma Idempotency-Key.
      attempts.markCommunicationFailure();
      showErrorDialog(errorDialogFor("E9"));
      focusTarget = insufficientClose;
    }
  } finally {
    transferring = false;
    updateTransferControls();
    focusTarget.focus();
  }
});

// FR5.8: o novo saldo vem da lista recarregada por loadAccounts, sem chamada nova.
function appendNewBalance(fromAccountId) {
  const origin =
    accountsState === "ready"
      ? accounts.find((account) => account.id === fromAccountId)
      : undefined;
  const item = document.createElement("li");
  item.textContent =
    origin === undefined
      ? MSG_NEW_BALANCE_UNAVAILABLE
      : `Novo saldo da origem: ${formatCents(origin.balanceCents)}`;
  receiptList.append(item);
}

// Fecha o popup (botão, Enter, Espaço ou Esc), sem limpar nenhum campo.
insufficientClose.addEventListener("click", () => {
  insufficientDialog.close();
});

// FR5.10: Tab e Shift+Tab ficam dentro do popup.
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
  if (target) target.focus();
});

// FR5.7: valores rápidos somam ao campo; Revisar e Confirmar continuam obrigatórios.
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

// FR5.12: "Limpar" apaga o campo e a mensagem de valor.
amountClear.addEventListener("click", () => {
  amountInput.value = "";
  showMessage(transferMessage, "", false);
  amountInput.focus();
});

$("transfer-again").addEventListener("click", () => {
  openTransfer();
});

// ---------- Encerrar conta ----------

let chosenClose = "";

// FR5.2: só contas ativas e o saldo da conta escolhida.
function renderCloseSelect() {
  clearChildren(closeSelect);
  if (!accountsReady) {
    closeSelect.append(new Option(MSG_ACCOUNTS_FIRST, ""));
    closeSelect.disabled = true;
    closeSubmit.disabled = true;
    closeBalance.textContent = "";
    closeEmpty.hidden = true;
    return;
  }
  const active = activeAccounts(accounts);
  // FR5.6: sem conta ativa, estado vazio e nada a escolher nem a encerrar.
  if (closeScreenState(accounts).empty) {
    chosenClose = "";
    closeSelect.disabled = true;
    closeSubmit.disabled = true;
    closeBalance.textContent = "";
    closeEmpty.hidden = false;
    return;
  }
  closeEmpty.hidden = true;
  if (!active.some((account) => account.id === chosenClose)) chosenClose = "";
  closeSelect.append(new Option("Escolha uma conta", ""));
  for (const account of active) {
    closeSelect.append(new Option(labelOf(account.id), account.id));
  }
  closeSelect.value = chosenClose;
  closeSelect.disabled = closing;
  closeSubmit.disabled = closing;
  const chosen = active.find((account) => account.id === chosenClose);
  closeBalance.textContent =
    chosen === undefined ? "" : `Saldo: ${formatCents(chosen.balanceCents)}`;
}

closeSelect.addEventListener("change", () => {
  chosenClose = closeSelect.value;
  showMessage(closeMessage, "", false);
  renderCloseSelect();
});

function openClose() {
  showMessage(closeMessage, "", false);
  // FR5.1: com sessão ativa, a conta da sessão já vem escolhida.
  chosenClose =
    sessionAccount !== null && !sessionIsClosed() ? sessionAccount.id : "";
  showScreen("close");
  if (accountsReady) {
    renderCloseSelect();
  } else {
    renderCloseSelect();
    loadAccounts();
  }
}

closeForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (closing || !accountsReady) return;
  showMessage(closeMessage, "", false);

  const account = activeAccounts(accounts).find(
    (item) => item.id === closeSelect.value,
  );
  if (account === undefined) {
    showErrorDialog(
      errorDialogFor("E19", {
        apiMessage: "Escolha a conta que será encerrada.",
        focus: "close-account",
      }),
    );
    return;
  }
  // FR5.3: saldo diferente de zero nunca chega à API.
  if (account.balanceCents !== 0) {
    showErrorDialog(errorDialogFor("E17"));
    return;
  }

  pendingClose = account;
  closeConfirmText.textContent = `Encerrar a conta ${labelOf(account.id)}? Ela não poderá mais enviar nem receber transferências. O extrato continua disponível.`;
  closeConfirmDialog.showModal();
  closeConfirmCancel.focus();
});

closeConfirmCancel.addEventListener("click", () => {
  pendingClose = null;
  closeConfirmDialog.close();
});

// Esc fecha a confirmação sem enviar nada.
closeConfirmDialog.addEventListener("cancel", () => {
  pendingClose = null;
});

// FR5.5: Tab e Shift+Tab ficam dentro da confirmação.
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
  if (!insufficientDialog.open) closeSubmit.focus();
});

closeConfirmOk.addEventListener("click", async () => {
  if (closing || pendingClose === null) return;
  const account = pendingClose;
  pendingClose = null;
  closing = true;
  closeConfirmDialog.close();
  updateBusy();
  closeSubmit.disabled = true;
  closeSelect.disabled = true;
  const name = labelOf(account.id);
  try {
    const result = await request(
      "POST",
      `/accounts/${encodeURIComponent(account.id)}/close`,
    );
    if (result.kind === "success") {
      chosenClose = "";
      showMessage(closeMessage, `Conta encerrada: ${name}.`, false);
      closing = false;
      await loadAccounts();
    } else if (result.kind === "api-error") {
      closing = false;
      const scenario =
        result.code === "BALANCE_NOT_ZERO"
          ? "E17"
          : result.code === "ACCOUNT_ALREADY_CLOSED"
            ? "E18"
            : "E19";
      showErrorDialog(errorDialogFor(scenario, { apiMessage: result.error }));
      await loadAccounts();
    } else {
      closing = false;
      showErrorDialog(errorDialogFor("E20"));
      await loadAccounts();
    }
  } finally {
    closing = false;
    updateBusy();
    renderCloseSelect();
    if (!insufficientDialog.open) closeSubmit.focus();
  }
});

// ---------- Navegação ----------

$("start-button").addEventListener("click", () => {
  showScreen("accounts");
  loadAccounts();
});

function openCreate() {
  showMessage(createMessage, "", false);
  createResult.hidden = true;
  clearChildren(createResult);
  showScreen("create");
}

startCreate.addEventListener("click", openCreate);

startClose.addEventListener("click", openClose);

$("menu-close").addEventListener("click", openClose);

closeHome.addEventListener("click", () => {
  if (closing) return;
  showScreen("start");
});

createHome.addEventListener("click", () => {
  if (creating) return;
  showScreen("start");
});

$("menu-balance").addEventListener("click", () => {
  showScreen("balance");
  loadAccounts();
});

$("menu-transfer").addEventListener("click", () => {
  openTransfer();
});

function openHistory() {
  if (sessionAccount === null) return;
  showScreen("history");
  loadHistory({ id: sessionAccount.id, name: sessionAccount.name });
}

$("menu-history").addEventListener("click", openHistory);

$("menu-create").addEventListener("click", openCreate);

for (const button of document.querySelectorAll("[data-nav]")) {
  button.addEventListener("click", () => {
    if (transferring || creating || closing) return;
    const target = button.getAttribute("data-nav");
    if (target === "end") {
      endSession();
    } else if (target === "history") {
      openHistory();
    } else {
      showMenu();
    }
  });
}

// ---------- Início ----------

loadAccounts();
