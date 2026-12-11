# Resumo do Build and Test

## Situação geral

- **Build:** sucesso. `npm run build` e `npm run lint` terminaram com código 0, sem erros e sem avisos.
- **Testes unitários:** todos passaram. Foram 163 de 163 no servidor e 108 de 108 na interface.
- **Verificação HTTP:** 25 de 25 verificações OK, com a aplicação rodando localmente.
- **Roteiro de concorrência:** OK.
- **Navegador real (Edge headless, Chromium):** 11 de 11 verificações OK.
- **Pré-requisitos:** Node.js 22 ou mais novo e `npm install`. Nenhuma dependência nova.

## Tipos de teste gerados

| Tipo | Onde | Situação |
|---|---|---|
| Unitário, servidor | `src/**/*.test.ts` | rodado, 163 passando |
| Unitário, interface | `tests/web/*.test.js` | rodado, 108 passando |
| Rota, com objetos simulados | `src/app.test.ts` | rodado, faz parte dos 163 |
| Integração manual (HTTP e concorrência) | `integration-test-instructions.md` | rodada com roteiro temporário |
| Interface em navegador real | `integration-test-instructions.md`, seção "Interface no navegador" | rodada no Edge headless |

A estratégia é Standard. Não foram geradas instruções de desempenho nem de segurança, porque essas instruções só existem na estratégia Comprehensive. Os alvos de desempenho e de segurança desta mudança estão na matriz abaixo.

## Cobertura esperada

Não há meta de cobertura: a prática da equipe e a memória do projeto não definem uma. A tarefa não tem Units, então não há metas por Unit.

## Target Verification Matrix

| Target ID | Source | Expected | Actual | Evidence | Owning Stage | Verdict |
|---|---|---|---|---|---|---|
| NFR1 | requirements.md NFR1 | `no-store` em toda resposta de `POST /session` (400, 401, 429, 200) | `no-store` nas respostas 200, 400, 401 e 429 | test-results.md, verificação HTTP; teste de `app.test.ts` | build-and-test | Met |
| NFR2 | requirements.md NFR2 | número existente e inexistente indistinguíveis na 401 e na 429 | mesmo corpo; `Retry-After` 900 nos dois; 401 idênticos | test-results.md, verificação HTTP; testes de `login-throttle` e `app` | build-and-test | Met |
| NFR3 | requirements.md NFR3 | Argon2id inalterado; tentativa bloqueada não roda hash | m=19456, t=2, p=1, salt de 16 bytes; bloqueada não chama `verify` | testes de `password-hasher` e `auth-service` | build-and-test | Met |
| NFR4 | requirements.md NFR4 | tabela de no máximo 10 000 entradas; nenhuma entrada vive mais de 15 min | evicção e travas com capacidade reduzida, expiração antes de inserir | testes de `login-throttle` | build-and-test | Met |
| NFR5 | requirements.md NFR5 | nenhum log novo com senha, número, cookie ou sessão | log só com `{"code":...}` | log do servidor em test-results.md; teste de `app.test.ts` | build-and-test | Met |
| NFR6 | requirements.md NFR6 | testes e verificações atuais continuam passando | base de 92 e 78 mantida dentro de 163 e 108; concorrência OK | test-results.md | build-and-test | Met |
| NFR7 | requirements.md NFR7 | nenhuma dependência nova nem serviço externo | `package.json` sem mudança (`git status`) | test-results.md | build-and-test | Met |
| PERF-429 | nfr-design/performance-design.md, Orçamento | 429 sem nenhum Argon2id | `verify` não é chamado na tentativa bloqueada | teste "a tentativa bloqueada não chama verify" | build-and-test | Met |
| PERF-LOGIN | nfr-design/performance-design.md, Orçamento | login com reserva abaixo de 1 s | Argon2id abaixo de 1 s; suíte do servidor em 1,6 s no total | teste de `password-hasher` (NFR1 anterior); test-results.md | build-and-test | Met |
| PERF-CONC | nfr-design/performance-design.md, Verificação | 10 erradas simultâneas: só 5 `verify`; 21 corretas: a 21ª recebe 429 e as vagas voltam | como esperado | testes de `auth-service` | build-and-test | Met |
| SEC-ADR001 | nfr-design/security-design.md, ADR-001 e ticket | reserva antes do Argon2id; liquidação só na mesma janela; idempotente | casos de ticket antigo, janelas vencidas, sem entrada e liquidação repetida passando | testes de `login-throttle` e `auth-service` | build-and-test | Met |
| SEC-ORDER | contract-summary.md, E1 e E2 | 400 antes da 429; 429 sem `Set-Cookie` e sem mexer em sessão | como esperado | verificação HTTP; teste de `app.test.ts` | build-and-test | Met |
| REL-UNDO | nfr-design/reliability-design.md | erro interno desfaz a reserva | reserva desfeita | teste "um erro interno do verificador desfaz a reserva" | build-and-test | Met |
| UI-E27 | requirements.md FR3.12 | popup E27, foco no número, senha limpa, em navegador | como esperado, no Edge headless (Chromium) | test-results.md, verificação no navegador real | build-and-test | Met |
| UI-RULES | requirements.md FR1.8, FR2.4, FR4.4 | interface com a mesma regra no cadastro e sem regra no login | E22, E11 e E24 como esperado, no Edge headless | test-results.md, verificação no navegador real | build-and-test | Met |
| TC-COVERAGE | code-generation-plan.md, Testing Contract | nenhuma meta de cobertura definida | sem meta | Testing Contract (`team.md`, `project.md`) | build-and-test | N/A: o Testing Contract não define meta de cobertura |
| TC-CI | code-generation-plan.md, Testing Contract | CI antes do merge | sem CI | `aidlc-state.md` não executa `ci-pipeline` | build-and-test | N/A: o plano não roda CI Pipeline |

## Prontidão

- **Build:** pronto.
- **Testes:** prontos.
- **Entrega:** pronta para revisão e commit pela pessoa. Não há deploy (prática da equipe). Nada foi commitado nem enviado.

## Limitações e pendências

- A volta do número ao normal depois de 15 minutos foi testada só com relógio simulado; a volta da janela global foi conferida em tempo real.
- `docs/openapi.yaml` não foi validado por um parser de YAML, porque não há biblioteca para isso no projeto. Ele foi revisado só pela leitura.
- O tamanho da senha no login é limitado só pelo limite de 100 kB do corpo (FR2.1, achado R-01 da Geração de Código, aceito como risco).
- `prettier --check` acusa o fim de linha CRLF em quase todo o repositório, um problema anterior a esta mudança. Os arquivos novos estão em LF.
