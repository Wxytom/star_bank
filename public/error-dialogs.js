// Mapa dos cenários de erro (E1 a E26, FR8.4, FR9.5) para o popup Star Bank.
// Função pura: sem página e sem rede. O foco é uma chave que o app.js liga a um elemento.

export const MSG_COMMUNICATION =
  "Não foi possível falar com a API. Confira se o servidor está rodando.";
export const MSG_INVALID_AMOUNT =
  "Informe o valor em reais com até duas casas depois da vírgula, por exemplo 123,45.";
export const MSG_CHOOSE_DESTINATION =
  "Informe o número da conta de destino, com 8 dígitos.";
export const MSG_TRANSFER_UNCONFIRMED =
  "Não foi possível confirmar a transferência. Tente de novo; ela não será duplicada.";
export const MSG_REGISTER_UNCONFIRMED =
  "Não foi possível confirmar o cadastro. Tente criar a conta de novo.";
export const MSG_INSUFFICIENT_BALANCE =
  "Saldo insuficiente na conta de origem.";
export const MSG_SAME_ACCOUNT =
  "A conta de destino deve ser diferente da origem.";
export const MSG_DESTINATION_UNAVAILABLE = "Conta de destino indisponível.";
export const MSG_HOLDER_NAME =
  "Informe o nome do titular, com até 100 caracteres.";
export const MSG_HOLDER_NAME_CONTROL =
  "O campo holderName não pode ter caracteres de controle, como quebra de linha ou tabulação.";
export const MSG_INVALID_PASSWORD =
  "A senha precisa ter de 12 a 64 caracteres e pelo menos um símbolo de pontuação, como ! ? . , @ ou #.";
export const MSG_TOO_MANY_LOGIN_ATTEMPTS =
  "Muitas tentativas de entrar. Aguarde alguns minutos e tente de novo.";
export const MSG_PASSWORD_MISMATCH =
  "A confirmação da senha é diferente da senha.";
export const MSG_INVALID_CREDENTIALS = "Número da conta ou senha inválidos.";
export const MSG_SESSION_ENDED = "Sua sessão terminou. Entre de novo.";
export const MSG_LOGOUT_FAILED =
  "Não foi possível encerrar a sessão. Tente de novo.";

const TITLE_CHECK = "Confira os dados";
const TITLE_TRANSFER = "Não foi possível transferir";
const TITLE_REGISTER = "Não foi possível criar a conta";
const TITLE_LOGIN = "Não foi possível entrar";
const TITLE_ACCOUNT = "Não foi possível carregar a conta";
const TITLE_HISTORY = "Não foi possível carregar o extrato";
const TITLE_LOGOUT = "Não foi possível sair";

export const MSG_BALANCE_NOT_ZERO =
  "A conta só pode ser encerrada com saldo zero. Transfira o saldo antes de encerrar.";
export const MSG_ALREADY_CLOSED = "Esta conta já está encerrada.";
export const MSG_CLOSE_UNCONFIRMED =
  "Não foi possível confirmar o encerramento. Confira o estado da conta antes de tentar de novo.";
export const MSG_ACCOUNT_CLOSED =
  "A conta da sessão está encerrada. Ela só consulta saldo e extrato.";

const TITLE_CLOSE = "Não foi possível encerrar a conta";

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
        message: apiText(detail, MSG_CHOOSE_DESTINATION),
        focus: "to",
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
    case "E6":
      return {
        title: TITLE_TRANSFER,
        message: apiText(detail, MSG_DESTINATION_UNAVAILABLE),
        focus: "to",
      };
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
      return {
        title: TITLE_REGISTER,
        message:
          detail.reason === "CONTROL_CHARACTERS"
            ? MSG_HOLDER_NAME_CONTROL
            : MSG_HOLDER_NAME,
        focus: "holder",
      };
    case "E12":
      return {
        title: TITLE_REGISTER,
        message: apiText(detail, MSG_REGISTER_UNCONFIRMED),
        focus: "holder",
      };
    case "E13":
      return {
        title: TITLE_REGISTER,
        message: MSG_REGISTER_UNCONFIRMED,
        focus: "holder",
      };
    case "E14":
      return {
        title: TITLE_ACCOUNT,
        message: apiText(detail, MSG_COMMUNICATION),
        focus: detail.screen === "balance" ? "retry-balance" : "to",
      };
    case "E15":
      return {
        title: TITLE_HISTORY,
        message: apiText(detail, MSG_COMMUNICATION),
        focus: "retry-history",
      };
    case "E17":
      return {
        title: TITLE_CLOSE,
        message: MSG_BALANCE_NOT_ZERO,
        focus: "close-submit",
      };
    case "E18":
      return {
        title: TITLE_CLOSE,
        message: apiText(detail, MSG_ALREADY_CLOSED),
        focus: "close-submit",
      };
    case "E19":
      return {
        title: TITLE_CLOSE,
        message: apiText(detail, MSG_CLOSE_UNCONFIRMED),
        focus: "close-submit",
      };
    case "E20":
      return {
        title: TITLE_CLOSE,
        message: MSG_CLOSE_UNCONFIRMED,
        focus: "close-submit",
      };
    case "E21": {
      const message = apiText(detail, MSG_ACCOUNT_CLOSED);
      return {
        title: TITLE_TRANSFER,
        message,
        focus: message.toLowerCase().includes("destino") ? "to" : "from",
      };
    }
    case "E22":
      return {
        title: TITLE_CHECK,
        message: MSG_INVALID_PASSWORD,
        focus: "password",
      };
    case "E23":
      return {
        title: TITLE_CHECK,
        message: MSG_PASSWORD_MISMATCH,
        focus: "password-confirmation",
      };
    case "E24":
      return {
        title: TITLE_LOGIN,
        message: apiText(detail, MSG_INVALID_CREDENTIALS),
        focus: "login-number",
      };
    case "E25":
      return {
        title: TITLE_LOGIN,
        message: MSG_COMMUNICATION,
        focus: "login-number",
      };
    case "E27":
      return {
        title: TITLE_LOGIN,
        message: MSG_TOO_MANY_LOGIN_ATTEMPTS,
        focus: "login-number",
      };
    case "E26":
      return {
        title: TITLE_LOGOUT,
        message: MSG_LOGOUT_FAILED,
        focus: "logout",
      };
    default:
      return {
        title: TITLE_TRANSFER,
        message: apiText(detail, MSG_COMMUNICATION),
        focus: "amount",
      };
  }
}
