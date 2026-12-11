// Textos do comprovante e do extrato do caixa eletrônico simulado.
// Funções puras: sem página e sem rede.

import { formatCents } from "./money.js";

/**
 * FR6.4: linhas do comprovante de uma transferência concluída.
 */
export function receiptLines({ amountCents, fromLabel, toLabel, dateText }) {
  return [
    `Valor: ${formatCents(amountCents)}`,
    `Origem: ${fromLabel}`,
    `Destino: ${toLabel}`,
    `Data: ${dateText}`,
  ];
}

/**
 * FR7.2: uma linha do extrato, vista da conta da sessão.
 * "Enviada para" quando a conta é a origem (direction "sent"); senão, "Recebida de".
 */
export function statementLine({ transfer, otherLabel, dateText }) {
  const direction =
    transfer.direction === "sent" ? "Enviada para" : "Recebida de";
  return `${direction} ${otherLabel}: ${formatCents(transfer.amountCents)} em ${dateText}`;
}
