# Decisões de Tecnologia — U1 `u1-transfer-core`

## Sources

- [requirements](../../../inception/requirements-analysis/requirements.md): NFR6, NFR7
- [team-practices](../../../inception/practices-discovery/team-practices.md): TypeScript `strict`, ESLint com `@typescript-eslint/recommended`, Prettier com os defaults, camadas routes, controllers, services e models
- [functional-spec](../functional-design/functional-spec.md): Express e `public/`, decididos no Functional Design
- Respostas Q2, Q3 e Q7 em `nfr-requirements-questions.md` [Q2] [Q3] [Q7]

## Decisões

| ID | Item | Escolha | Por quê |
|---|---|---|---|
| NFR6.2 | Ambiente de execução | Node.js 22 LTS ou mais novo [Q3] | Versão com suporte longo; traz `crypto.randomUUID` e `node:test` prontos |
| NFR6.3 | Linguagem | TypeScript em modo `strict`, compilado com `tsc` para rodar com `node`; `tsx` só no desenvolvimento [Q3] | Prática da equipe; `tsx` evita compilar a cada mudança |
| NFR6.4 | Servidor HTTP | Express | Decidido no Functional Design: roteador, leitura de JSON com limite e arquivos estáticos prontos |
| NFR6.5 | Geração de UUID | `crypto.randomUUID` do Node.js, sem biblioteca | Nada a instalar |
| NFR6.6 | Qualidade do código | ESLint com `@typescript-eslint/recommended` e Prettier com os defaults | Prática da equipe |
| NFR6.1 | Organização | Camadas routes, controllers, services e models | Prática da equipe (NFR6) |
| NFR7.1 | Testes opcionais | `node:test`, o executor do próprio Node.js; sem cobertura mínima e sem CI [Q7] | Nada a instalar |
| NFR1.5 | Configuração | Porta 3000 ou a variável `PORT`; nenhum `.env` obrigatório [Q2] | Prática de `.env` opcional |

## Alternativas consideradas

- Node.js 20 LTS: suporte mais curto; a pessoa escolheu 22.
- Jest: exigiria instalar e configurar uma dependência a mais; a pessoa escolheu `node:test`.
- Biblioteca de UUID: desnecessária com `crypto.randomUUID`.

## Assumptions & Open Questions

None.
