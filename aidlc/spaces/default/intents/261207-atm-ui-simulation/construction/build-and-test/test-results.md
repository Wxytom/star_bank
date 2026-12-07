# Resultados de Build e Teste — Caixa eletrônico Star Bank

Executado em 2026-12-07, no Windows, PowerShell 5.1. Sétima execução, depois do Step 11 pedido pela pessoa (escolha de conta sem saldos e todos os erros em popups Star Bank). O que a pessoa já conferiu foi verificado de novo como regressão.

## Sources

- [unit-test-instructions](../code-generation/unit-test-instructions.md), [code-generation-plan](../code-generation/code-generation-plan.md) (Testing Contract: test-after, Minimal, manter a suíte existente verde), [code-summary](../code-generation/code-summary.md)
- [requirements](../../inception/requirements-analysis/requirements.md) (revisão 6: FR2.1, FR2.3, FR5.6, FR5.10, FR8.1 a FR8.5)

## Build

| Comando | Código | Resultado |
|---|---|---|
| `npm run build` | 0 | sem erros |
| `npm run lint` | 0 | sem erros |
| `npx prettier --check` (13 arquivos da mudança) | 0 | todos no estilo |

## Testes unitários

| Comando | Total | Passaram | Falharam |
|---|---|---|---|
| `node --test` nos 7 arquivos de `tests/web` | 42 | 42 | 0 |
| Suíte do backend (4 arquivos de `src/services/`), para confirmar que nada mudou | 22 | 22 | 0 |

Dos 42 testes da interface, 9 são novos, de `errorDialogFor`: E1 com foco na origem ou no destino; E2, E3 e E10 com a mensagem nova, sem `INVALID_AMOUNT`; E4 e E5 com as frases exatas e o foco no valor e no destino; E6 com o foco no destino quando o texto da API fala do destino; E9 com foco em "Confirmar"; E11 com a mensagem do nome; E7, E8 e E12 repassando o texto da API; E14 a E16 com o botão e o título certos. Os testes rodam no Node.js, não num navegador.

## Só a interface mudou

`git status`: alterados `public/app.js`, `public/index.html`, `public/styles.css`; novos `public/atm-format.js`, `public/account-labels.js`, `public/amount-input.js`, `public/transfer-accounts.js`, `public/error-dialogs.js`, `public/favicon.svg` e os cinco testes em `tests/web/`. Nada em `src/`, `docs/`, `package.json`, `eslint.config.js`, `api-client.js`, `money.js`, `transfer-attempt.js` nem nos testes que existiam antes desta tarefa. Os demais itens são registros do AI-DLC em `aidlc/`.

## Verificação com a aplicação no ar (script descartável)

Contra o servidor da porta 3000 (não iniciado por esta etapa e deixado como estava). O script (apagado depois) fez 31 verificações, e todas passaram. Ele só mandou recusas à API, sem criar dados.

- Os 13 endereços servidos (`/`, `/favicon.svg`, os 10 arquivos JS e CSS de `public/` e `/accounts`) com 200.
- Step 11: a escolha de conta não monta o saldo; os 16 cenários estão no mapa de erros; a mensagem de valor inválido é a nova e `INVALID_AMOUNT:` não aparece mais; nenhum erro vai para texto na tela; um só `<dialog>`, aberto com `showModal()`, com Tab preso e sem `alert()`; ao fechar, o foco vai ao campo do cenário; sucessos e avisos continuam; os 49 ids que `app.js` usa existem.
- Regressão: título, rodapé, sete telas e favicon; nenhum UUID, recurso externo ou campo de senha; R$ 10, 20, 50 e 100 em ordem e "Limpar" abaixo; cartão de saldo com o olho e os mesmos ids; criar conta sem sessão; destino sem a origem.
- API: E4 `INSUFFICIENT_BALANCE`, E5 `SAME_ACCOUNT`, E6 `ACCOUNT_NOT_FOUND` com "A conta de destino não foi encontrada." e E11 `VALIDATION_ERROR`; nenhum saldo mudou e nenhuma conta foi criada.
- O servidor da porta 3000 agora tem só as 3 contas de exemplo: ele foi reiniciado depois da rodada anterior, e as contas e transferências deixadas por verificações antigas sumiram.

## Não verificado

- E7 (`BALANCE_LIMIT_EXCEEDED`) não pode ser provocado pela API com os dados fictícios: a API confere o saldo da origem antes do limite do destino. Fica coberto pelo código e pelo teste unitário.
- E9, E13, E14 e E15 (falha de comunicação e erros ao carregar) dependem de derrubar o servidor ou da rede; não foram provocados.
- Nenhum teste rodou num navegador real: a abertura dos popups, o texto de cada cenário, o foco ao fechar e a escolha de conta sem saldos ficam para a conferência da pessoa.

## Falhas

Nenhuma.

## Target Verification Matrix

| Target ID | Source | Expected | Actual | Evidence | Owning Stage | Verdict |
|---|---|---|---|---|---|---|
| TC-SUITE | Testing Contract, `scope_floor` | suíte existente verde | 13 de 13 (interface) e 22 de 22 (backend) | comandos acima | build-and-test | Met |
| TC-UNIT | Testing Contract, `strategy_volume` | testes das regras novas passando | 29 de 29 | `node --test` | build-and-test | Met |
| BUILD | build-instructions | build, lint e Prettier sem erros | código 0 | tabela Build | build-and-test | Met |
| NFR1 / NFR2 / NFR5 / NFR6 | requirements | mesmos endpoints, limite de 10 s, texto seguro, nada novo | só `public/` mudou; API igual | git status e script | build-and-test | Met |
| FR2.1 | requirements rev6 | escolha de conta sem saldos | `renderAccountsList` sem saldo | script | build-and-test | Met no código; tela pendente |
| FR8.1 / FR8.2 / FR8.5 | requirements rev6 | 16 cenários em popup, mensagem nova de valor | mapa testado; nenhum erro em texto; API devolve E4, E5, E6 e E11 | testes e script | build-and-test | Met no código; E7, E9, E13 a E15 sem provocação real |
| FR8.3 | requirements rev6 | foco preso e devolvido ao campo do erro | tratador de Tab e `close` com o campo do cenário | script e código | build-and-test | Met no código; teclado no navegador pendente |
| FR8.4 | requirements rev6 | sucessos e avisos sem popup | textos mantidos | script | build-and-test | Met |
| Regressão FR1 a FR7, NFR4, NFR7 a NFR9 | requirements rev1 a rev5 | o que a pessoa já conferiu continua | verificações de regressão passaram | script | build-and-test | Met |
| UI-BROWSER | requirements FR1 a FR8, NFR3, NFR4, NFR7 | telas, popups e teclado no navegador | não executado num navegador real | só Node.js e HTML/CSS servidos | build-and-test | Unverified (só falta a execução num navegador real) |
