# Instruções de Teste — Caixa eletrônico simulado

## Postura

Testes unitários, simples e opcionais, só da regra nova que não depende da página: os textos do comprovante e do extrato em `public/atm-format.js` (regra do projeto). Não há testes de integração HTTP nem de navegador, não há cobertura mínima e não há CI. A validação principal é manual, no navegador.

## Ferramenta

- Executor de testes do próprio Node.js (`node:test`), sem `tsx`, porque os arquivos são JavaScript simples, como os testes atuais da interface.
- Nenhuma dependência nova.

## Como rodar os testes desta etapa

Da raiz do projeto, só o arquivo novo:

```bash
node --test tests/web/atm-format.test.js
```

E os testes existentes da interface, que precisam continuar passando sem mudança:

```bash
node --test tests/web/money.test.js tests/web/transfer-attempt.test.js
```

## Testes

| Arquivo | Regras | Testes |
|---|---|---|
| `tests/web/atm-format.test.js` | FR5.5 (linhas do comprovante), FR6.1 (linha do extrato enviada e recebida) | cerca de 5 |
| `tests/web/money.test.js`, `tests/web/transfer-attempt.test.js` | já existentes, sem mudança | 13 |

## Revisão visual (Step 7)

A revisão visual muda só HTML, CSS e o indicador de etapa em `app.js`; não há regra nova sem página para testar no Node.js. Os mesmos dois comandos acima continuam valendo e precisam passar sem mudança nos testes. A verificação da aparência é manual, no navegador.

## Rótulos de conta (Step 8)

Arquivo novo, só da função pura `accountLabels` de `public/account-labels.js` (NFR8):

```bash
node --test tests/web/account-labels.test.js
```

Cerca de 4 testes: nomes únicos, nomes repetidos com "Conta 1" e "Conta 2", nenhum rótulo com o id, lista vazia. Os testes existentes não mudam e continuam passando com os dois comandos acima.

## Soma dos valores rápidos (Step 9)

Arquivo novo, só da função pura `addToAmountText` de `public/amount-input.js` (FR5.7):

```bash
node --test tests/web/amount-input.test.js
```

Cerca de 6 testes: R$ 100 duas vezes dá `200,00`; R$ 100 e depois R$ 50 dá `150,00`; valor digitado `12,5` mais R$ 10 dá `22,50`; campo vazio (ou só espaços) conta como zero; texto inválido (`abc`, `1.000`) recusa com `INVALID_AMOUNT`; soma acima de 9007199254740991 centavos recusa. Os testes existentes não mudam e continuam passando.

## Opções de destino e R$ 20 (Step 10)

Arquivo novo, só da função pura `destinationAccounts` de `public/transfer-accounts.js` (FR5.1):

```bash
node --test tests/web/transfer-accounts.test.js
```

Quatro casos: tira a conta de origem e mantém a ordem das outras; sem origem devolve todas as contas; origem que não está na lista devolve todas; lista vazia devolve lista vazia. Em `tests/web/amount-input.test.js` entra mais um caso (FR5.7): R$ 20 e depois R$ 10 dá `30,00`. Os testes existentes não mudam e continuam passando.

## Mapa de erros (Step 11)

Arquivo novo, só da função pura `errorDialogFor` de `public/error-dialogs.js` (FR8.1, FR8.2, FR8.5):

```bash
node --test tests/web/error-dialogs.test.js
```

Nove casos: E1 com foco na origem se vazia e no destino se só ele falta; E2, E3 e E10 com a mensagem de valor sem `INVALID_AMOUNT` e foco no valor (E10, no saldo inicial); E4 com a frase exata e foco no valor; E5 com a frase exata e foco no destino; E6 com foco no destino ou na origem conforme o texto da API; E9 com foco em "Confirmar"; E11 com a mensagem do nome e foco no titular; E7, E8 e E12 repassando o texto da API; E14 a E16 com o foco no botão certo. Os testes existentes não mudam e continuam passando.

## Metas de cobertura

Nenhuma. A regra do projeto não define cobertura mínima.

## Dublês e dados de teste

- Nada a simular: `atm-format.js` não usa a página nem a rede.
- Dados fixos: ids e nomes das contas de exemplo (Ana Souza, Bruno Lima) e valores em centavos inteiros, incluindo 9007199254740991.
