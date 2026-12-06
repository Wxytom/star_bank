# Decisões de Tecnologia — U2 `u2-accounts`

## Sources

- [requirements](../../../inception/requirements-analysis/requirements.md): NFR6, NFR7
- Decisões já aprovadas no U1: `construction/u1-transfer-core/nfr-requirements/tech-stack-decisions.md` (Node.js 22 ou mais novo, TypeScript `strict`, Express, `tsx`, `node:test`, ESLint, Prettier)
- Regra do projeto em `memory/project.md`: só testes unitários opcionais das regras centrais, sem testes de integração HTTP, sem cobertura mínima e sem CI

## Decisões

| ID | Item | Escolha | Por quê |
|---|---|---|---|
| NFR6.7 | Tecnologia de U2 | A mesma de U1, sem dependência nova | U2 roda no mesmo processo e usa os contratos de U1 |
| NFR6.8 | Organização | Rota em `routes/`, controlador em `controllers/` e regras de criação em `services/`, nas camadas da prática | Prática da equipe (NFR6) |
| NFR6.9 | Geração de UUID | `crypto.randomUUID` do Node.js, como em U1 | Nada a instalar |
| NFR7.2 | Testes opcionais | `node:test`, só testes unitários das regras de criação; sem testes de integração HTTP | Regra do projeto |

## Assumptions & Open Questions

None.
