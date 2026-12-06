// Monta a página: contas, criação de conta, transferência e histórico.
// Todo texto vindo da API entra na página só por textContent, new Option ou setAttribute.

import { request } from "./api-client.js";
import { formatCents, parseReaisToCents } from "./money.js";
import { createTransferAttempts } from "./transfer-attempt.js";

const MSG_COMMUNICATION =
  "Não foi possível falar com a API. Confira se o servidor está rodando.";
const MSG_CREATE_UNCONFIRMED =
  "Não foi possível confirmar a criação. Confira a lista de contas antes de enviar de novo, porque a conta pode ter sido criada.";
const MSG_TRANSFER_UNCONFIRMED =
  "Não foi possível confirmar a transferência. Tente de novo; ela não será duplicada.";
const MSG_INVALID_AMOUNT =
  "INVALID_AMOUNT: informe o valor em reais com até duas casas depois da vírgula, por exemplo 123,45.";
const MSG_CHOOSE_ACCOUNTS = "Escolha a conta de origem e a de destino.";
const MSG_ACCOUNTS_FIRST = "Carregue as contas primeiro";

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
const transferForm = $("transfer-form");
const fromSelect = $("from-account");
const toSelect = $("to-account");
const amountInput = $("amount");
const transferSubmit = $("transfer-submit");
const transferMessage = $("transfer-message");
const historyAccount = $("history-account");
const historyStatus = $("history-status");
const historyRetry = $("history-retry");
const historyList = $("history-list");

const attempts = createTransferAttempts();

let accounts = [];
let accountsReady = false;
let accountsRequestCounter = 0;
let historyRequestCounter = 0;
let selectedHistory = null;
let chosenFrom = "";
let chosenTo = "";
let creating = false;
let transferring = false;

function shortId(id) {
  return id.slice(0, 8);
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

function accountLabel(account) {
  return `${account.holderName} (${shortId(account.id)})`;
}

function formatDate(texto) {
  const data = new Date(texto);
  return Number.isNaN(data.getTime()) ? texto : dateFormatter.format(data);
}

// ---------- Transferência: estado dos controles (UI6, UI10) ----------

function updateTransferControls() {
  fromSelect.disabled = !accountsReady;
  toSelect.disabled = !accountsReady;
  transferSubmit.disabled = !accountsReady || transferring;
}

function fillSelect(select, chosen) {
  clearChildren(select);
  if (!accountsReady) {
    select.append(new Option(MSG_ACCOUNTS_FIRST, ""));
    return;
  }
  select.append(new Option("Escolha uma conta", ""));
  for (const account of accounts) {
    select.append(new Option(accountLabel(account), account.id));
  }
  select.value = chosen;
}

function renderSelects() {
  if (accountsReady) {
    const ids = new Set(accounts.map((account) => account.id));
    if (!ids.has(chosenFrom)) chosenFrom = "";
    if (!ids.has(chosenTo)) chosenTo = "";
  }
  fillSelect(fromSelect, chosenFrom);
  fillSelect(toSelect, chosenTo);
  updateTransferControls();
}

fromSelect.addEventListener("change", () => {
  chosenFrom = fromSelect.value;
});
toSelect.addEventListener("change", () => {
  chosenTo = toSelect.value;
});

// ---------- Contas (UI4, UI8) ----------

function renderAccountsList() {
  clearChildren(accountsList);
  for (const account of accounts) {
    const item = document.createElement("li");

    const text = document.createElement("span");
    text.textContent = `${accountLabel(account)}: ${formatCents(account.balanceCents)}`;

    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "Ver histórico";
    button.setAttribute("aria-label", `Ver histórico de ${account.holderName}`);
    button.addEventListener("click", () => {
      loadHistory({ id: account.id, name: account.holderName });
    });

    item.append(text, button);
    accountsList.append(item);
  }
}

async function loadAccounts() {
  const requestNumber = ++accountsRequestCounter;

  accountsReady = false;
  accountsRetry.hidden = true;
  clearChildren(accountsList);
  accountsStatus.textContent = "Carregando contas…";
  renderSelects();

  const result = await request("GET", "/accounts");
  if (requestNumber !== accountsRequestCounter) return;

  if (
    result.kind === "success" &&
    Array.isArray(result.data.items) &&
    result.data.items.every(isAccount)
  ) {
    accounts = result.data.items;
    if (accounts.length === 0) {
      accountsStatus.textContent = "Nenhuma conta cadastrada.";
    } else {
      accountsStatus.textContent = "";
      accountsReady = true;
      renderAccountsList();
    }
  } else {
    accounts = [];
    accountsStatus.textContent =
      result.kind === "api-error" ? result.error : MSG_COMMUNICATION;
    accountsRetry.hidden = false;
  }
  renderSelects();
}

accountsRetry.addEventListener("click", () => {
  loadAccounts();
});

// ---------- Histórico (UI4, UI8) ----------

function otherAccountText(id) {
  const known = accounts.find((account) => account.id === id);
  return known ? accountLabel(known) : shortId(id);
}

function renderHistory(account, transfers) {
  clearChildren(historyList);
  for (const transfer of transfers) {
    const sent = transfer.fromAccountId === account.id;
    const direction = sent ? "Enviada para" : "Recebida de";
    const otherId = sent ? transfer.toAccountId : transfer.fromAccountId;

    const item = document.createElement("li");
    item.textContent = `${direction} ${otherAccountText(otherId)}: ${formatCents(
      transfer.amountCents,
    )} em ${formatDate(transfer.createdAt)}`;
    historyList.append(item);
  }
}

async function loadHistory(account) {
  const requestNumber = ++historyRequestCounter;
  selectedHistory = account;

  historyAccount.textContent = `Conta: ${account.name}`;
  historyRetry.hidden = true;
  clearChildren(historyList);
  historyStatus.textContent = "Carregando histórico…";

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
  } else if (result.kind === "api-error") {
    historyStatus.textContent = result.error;
  } else {
    historyStatus.textContent = MSG_COMMUNICATION;
    historyRetry.hidden = false;
  }
}

historyRetry.addEventListener("click", () => {
  if (selectedHistory !== null) loadHistory(selectedHistory);
});

// ---------- Criar conta (UI1, UI5, UI6) ----------

createForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (creating) return;
  showMessage(createMessage, "", false);

  const holderName = $("holder-name").value;
  const balance = parseReaisToCents($("initial-balance").value, {
    allowZero: true,
  });
  if (!balance.ok) {
    showMessage(createMessage, MSG_INVALID_AMOUNT, true);
    return;
  }

  creating = true;
  createSubmit.disabled = true;
  try {
    const result = await request("POST", "/accounts", {
      body: { holderName, initialBalanceCents: balance.cents },
    });

    if (result.kind === "success") {
      showMessage(createMessage, "Conta criada.", false);
      createForm.reset();
      loadAccounts();
    } else if (result.kind === "api-error") {
      showMessage(createMessage, result.error, true);
    } else {
      showMessage(createMessage, MSG_CREATE_UNCONFIRMED, true);
      loadAccounts();
    }
  } finally {
    creating = false;
    createSubmit.disabled = false;
    createSubmit.focus();
  }
});

// ---------- Transferir (UI1, UI5, UI6, UI7, UI10) ----------

transferForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (transferring || !accountsReady) return;
  showMessage(transferMessage, "", false);

  const fromAccountId = fromSelect.value;
  const toAccountId = toSelect.value;
  if (fromAccountId === "" || toAccountId === "") {
    showMessage(transferMessage, MSG_CHOOSE_ACCOUNTS, true);
    return;
  }

  const amount = parseReaisToCents(amountInput.value, { allowZero: false });
  if (!amount.ok) {
    showMessage(transferMessage, MSG_INVALID_AMOUNT, true);
    return;
  }

  const idempotencyKey = attempts.keyFor({
    fromAccountId,
    toAccountId,
    amountCents: amount.cents,
  });

  transferring = true;
  updateTransferControls();
  try {
    const result = await request("POST", "/transfers", {
      body: { fromAccountId, toAccountId, amountCents: amount.cents },
      idempotencyKey,
    });

    if (result.kind === "success") {
      attempts.markDefinitive();
      showMessage(
        transferMessage,
        `Transferência concluída: ${formatCents(amount.cents)}`,
        false,
      );
      if (selectedHistory !== null) loadHistory(selectedHistory);
      await loadAccounts();
    } else if (result.kind === "api-error") {
      attempts.markDefinitive();
      showMessage(transferMessage, result.error, true);
      if (result.code === "ACCOUNT_NOT_FOUND") await loadAccounts();
    } else {
      attempts.markCommunicationFailure();
      showMessage(transferMessage, MSG_TRANSFER_UNCONFIRMED, true);
    }
  } finally {
    transferring = false;
    updateTransferControls();
    transferSubmit.focus();
  }
});

// ---------- Início ----------

loadAccounts();
