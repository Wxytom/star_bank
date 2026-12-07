// Textos do comprovante e do extrato do caixa eletrônico simulado.
// Funções puras: sem página e sem rede.

import { formatCents } from "./money.js";

/**
 * FR5.5: linhas do comprovante de uma transferência concluída.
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
 * FR6.1: uma linha do extrato, vista da conta indicada.
 * "Enviada para" quando a conta é a origem; senão, "Recebida de".
 */
export function statementLine({ transfer, accountId, otherLabel, dateText }) {
  const sent = transfer.fromAccountId === accountId;
  const direction = sent ? "Enviada para" : "Recebida de";
  return `${direction} ${otherLabel}: ${formatCents(transfer.amountCents)} em ${dateText}`;
}
