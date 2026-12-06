# Decisões de Tecnologia — U3 `u3-history`

## Sources

- [requirements](../../../inception/requirements-analysis/requirements.md): NFR6, NFR7
- Decisões já aprovadas no U1: `construction/u1-transfer-core/nfr-requirements/tech-stack-decisions.md` (Node.js 22 ou mais novo, TypeScript `strict`, Express, `tsx`, `node:test`, ESLint, Prettier)
- Regra do projeto em `memory/project.md`: só testes unitários opcionais das regras centrais, sem testes de integração HTTP, sem cobertura mínima e sem CI

## Decisões

| ID | Item | Escolha | Por quê |
|---|---|---|---|
| NFR6.10 | Tecnologia de U3 | A mesma de U1, sem dependência nova | U3 roda no mesmo processo e usa os contratos de U1 |
| NFR6.11 | Organização | Rotas em `routes/`, controladores em `controllers/` e as consultas em `services/`, nas camadas da prática | Prática da equipe (NFR6) |
| NFR7.3 | Testes opcionais | `node:test`, só testes unitários das consultas (busca por id e filtro do histórico); sem testes de integração HTTP | Regra do projeto |

## Assumptions & Open Questions

None.
