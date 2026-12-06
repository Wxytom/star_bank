// UI7: guarda, só em memória, a tentativa de transferência mais recente
// e decide se a próxima Idempotency-Key é nova ou reutilizada.

export function createTransferAttempts() {
  let atual = null;

  return {
    keyFor({ fromAccountId, toAccountId, amountCents }) {
      const reutiliza =
        atual !== null &&
        atual.communicationFailure &&
        atual.fromAccountId === fromAccountId &&
        atual.toAccountId === toAccountId &&
        atual.amountCents === amountCents;

      if (!reutiliza) {
        atual = {
          key: crypto.randomUUID(),
          fromAccountId,
          toAccountId,
          amountCents,
          communicationFailure: false,
        };
      }
      return atual.key;
    },

    markDefinitive() {
      atual = null;
    },

    markCommunicationFailure() {
      if (atual !== null) atual.communicationFailure = true;
    },
  };
}
