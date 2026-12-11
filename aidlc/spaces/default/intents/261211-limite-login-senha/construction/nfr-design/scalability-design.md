# Desenho de escalabilidade

A aplicação continua sendo um único processo Node.js com tudo na memória. Os contadores do limite ficam nesse processo e somem ao reiniciar, como as sessões.

## Decisões

- **Um processo só:** um segundo processo teria contadores próprios, e o limite valeria por processo. A aplicação continua rodando num processo só, por decisão do projeto.
- **Memória dos contadores:**
  - **tabela por número:** no máximo 10 000 entradas. Cada uma tem um texto de 8 caracteres e dois números, então o teto fica em cerca de 1 MB;
  - **contador global:** um objeto só;
  - **uso real:** fica abaixo de 300 entradas, porque o global trava em 20 falhas por minuto e cada entrada vive no máximo 15 minutos (`security-design.md`, seção 1).
- **Sem limite por IP:** o servidor escuta só em `127.0.0.1`, então um limite por IP seria igual ao global (A3).

## Fora do escopo

Contadores compartilhados entre processos, Redis e limites por IP.
