# Requisitos de Observabilidade — U3 `u3-history`

## Sources

- [requirements](../../../inception/requirements-analysis/requirements.md): NFR8, FR5.5
- [team-practices](../../../inception/practices-discovery/team-practices.md): `console.log`, `console.warn` e `console.error`, sem biblioteca de registro

## Requisitos

| ID | Requisito | Como verificar |
|---|---|---|
| NFR8.7 | NFR8 pede registro em console das transferências; U3 só lê e não acrescenta linhas próprias. A causa de um erro inesperado nas consultas vai para `console.error` pelo tratamento central de U1. | Revisão do código de U3. |

## Fora do escopo

- Registro de cada consulta: os requisitos não pedem, e encheria o console durante a demonstração.

## Assumptions & Open Questions

None.
