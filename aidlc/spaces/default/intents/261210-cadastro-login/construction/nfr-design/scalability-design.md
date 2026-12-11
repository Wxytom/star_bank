# Desenho de escalabilidade

A aplicação continua sendo um único processo Node.js com tudo na memória (FR1.2). Não há meta de escala além do uso local de uma pessoa e do roteiro de concorrência.

## Decisões

- **Um processo só:** a tabela de sessões, as contas, os hashes e as chaves de idempotência ficam na memória desse processo. Um segundo processo não veria as sessões do primeiro, então a aplicação não roda em mais de um processo. Isso é intencional e está fora do escopo.
- **Crescimento da memória:**
  - uma sessão por conta, no máximo (FR4.6);
  - sessões vencidas são apagadas quando alguém tenta usá-las e a cada login (`security-design.md`, seção 2);
  - contas e transferências crescem como hoje, sem limite, até o processo reiniciar.
- **Números de conta:** o sorteio usa 100 milhões de números de 8 dígitos. Com o uso local, as colisões são raras e o novo sorteio resolve (FR2.5). O sorteio desiste depois de 1000 tentativas seguidas e responde 500 `INTERNAL_ERROR`, para nunca entrar num laço sem fim.
- **Cadastros e logins em massa:** sem limite de tentativas (A11, RA2). Muitos pedidos ao mesmo tempo ficam na fila do pool de threads, e a memória fica limitada a 4 hashes simultâneos.

## Fora do escopo

Balanceamento de carga, sessões compartilhadas entre processos, Redis e banco de dados (FR1.2).
