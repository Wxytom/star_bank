# Requisitos de Observabilidade — U2 `u2-accounts`

## Sources

- [requirements](../../../inception/requirements-analysis/requirements.md): NFR8, FR5.5
- [team-practices](../../../inception/practices-discovery/team-practices.md): `console.log`, `console.warn` e `console.error`, sem biblioteca de registro

## Requisitos

| ID | Requisito | Como verificar |
|---|---|---|
| NFR8.6 | NFR8 pede registro em console das transferências; U2 não cria transferências e não acrescenta linhas próprias. A causa de um erro inesperado em `POST /accounts` vai para `console.error` pelo tratamento central de U1. | Revisão do código de U2. |

## Fora do escopo

- Registro de cada conta criada: os requisitos não pedem, e `GET /accounts` já mostra as contas.

## Assumptions & Open Questions

None.
