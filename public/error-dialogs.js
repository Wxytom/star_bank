// Mapa dos cenários de erro (E1 a E16, FR8.5) para o popup Star Bank.
// Função pura: sem página e sem rede. O foco é uma chave que o app.js liga a um elemento.

export const MSG_COMMUNICATION =
  "Não foi possível falar com a API. Confira se o servidor está rodando.";
export const MSG_INVALID_AMOUNT =
  "Informe o valor em reais com até duas casas depois da vírgula, por exemplo 123,45.";
export const MSG_CHOOSE_ACCOUNTS = "Escolha a conta de origem e a de destino.";
export const MSG_TRANSFER_UNCONFIRMED =
  "Não foi possível confirmar a transferência. Tente de novo; ela não será duplicada.";
export const MSG_CREATE_UNCONFIRMED =
  "Não foi possível confirmar a criação. Confira a lista de contas antes de enviar de novo, porque a conta pode ter sido criada.";
export const MSG_INSUFFICIENT_BALANCE =
  "Saldo insuficiente na conta de origem.";
export const MSG_SAME_ACCOUNT =
  "A conta de origem e a de destino devem ser diferentes.";
export const MSG_HOLDER_NAME =
  "Informe o nome do titular, com até 100 caracteres.";
export const MSG_ACCOUNT_NOT_FOUND = "Conta não encontrada.";

const TITLE_CHECK = "Confira os dados";
const TITLE_TRANSFER = "Não foi possível transferir";
const TITLE_CREATE = "Não foi possível criar a conta";
const TITLE_ACCOUNTS = "Não foi possível carregar as contas";
const TITLE_HISTORY = "Não foi possível carregar o extrato";
const TITLE_BALANCE = "Não foi possível carregar o saldo";

function apiText(detail, fallback) {
  const text = detail?.apiMessage;
  return typeof text === "string" && text !== "" ? text : fallback;
}

// Devolve { title, message, focus } do cenário; cenário desconhecido cai num erro genérico.
export function errorDialogFor(scenario, detail = {}) {
  switch (scenario) {
    case "E1":
      return {
        title: TITLE_CHECK,
        message: MSG_CHOOSE_ACCOUNTS,
        focus: detail.fromEmpty === true ? "from" : "to",
      };
    case "E2":
    case "E3":
      return {
        title: TITLE_CHECK,
        message: MSG_INVALID_AMOUNT,
        focus: "amount",
      };
    case "E4":
      return {
        title: TITLE_TRANSFER,
        message: MSG_INSUFFICIENT_BALANCE,
        focus: "amount",
      };
    case "E5":
      return { title: TITLE_TRANSFER, message: MSG_SAME_ACCOUNT, focus: "to" };
    case "E6": {
      const message = apiText(detail, MSG_ACCOUNT_NOT_FOUND);
      return {
        title: TITLE_TRANSFER,
        message,
        focus: message.toLowerCase().includes("destino") ? "to" : "from",
      };
    }
    case "E7":
    case "E8":
      return {
        title: TITLE_TRANSFER,
        message: apiText(detail, MSG_TRANSFER_UNCONFIRMED),
        focus: "amount",
      };
    case "E9":
      return {
        title: TITLE_TRANSFER,
        message: MSG_TRANSFER_UNCONFIRMED,
        focus: "confirm",
      };
    case "E10":
      return {
        title: TITLE_CHECK,
        message: MSG_INVALID_AMOUNT,
        focus: "balance",
      };
    case "E11":
      return { title: TITLE_CREATE, message: MSG_HOLDER_NAME, focus: "holder" };
    case "E12":
      return {
        title: TITLE_CREATE,
        message: apiText(detail, MSG_CREATE_UNCONFIRMED),
        focus: "holder",
      };
    case "E13":
      return {
        title: TITLE_CREATE,
        message: MSG_CREATE_UNCONFIRMED,
        focus: "holder",
      };
    case "E14":
      return {
        title: TITLE_ACCOUNTS,
        message: apiText(detail, MSG_COMMUNICATION),
        focus: detail.screen === "balance" ? "retry-balance" : "retry-accounts",
      };
    case "E15":
      return {
        title: TITLE_HISTORY,
        message: apiText(detail, MSG_COMMUNICATION),
        focus: "retry-history",
      };
    case "E16":
      return {
        title: TITLE_BALANCE,
        message: MSG_ACCOUNT_NOT_FOUND,
        focus: "menu-balance",
      };
    default:
      return {
        title: TITLE_TRANSFER,
        message: apiText(detail, MSG_COMMUNICATION),
        focus: "amount",
      };
  }
}
