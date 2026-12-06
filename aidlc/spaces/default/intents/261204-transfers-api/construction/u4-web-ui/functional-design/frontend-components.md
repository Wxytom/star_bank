# Componentes da Interface — U4 `u4-web-ui`

## Sources

- [functional-spec](functional-spec.md): regras UI1 a UI9 e fluxos desta etapa
- [contract-summary](../../../inception/contract-design/contract-summary.md): C1, C2, C3 (endpoints e corpos) e C6 (pasta `public/`)
- [requirements](../../../inception/requirements-analysis/requirements.md): FR7.1 a FR7.11, NFR9
- Respostas Q1 a Q6 em `functional-design-questions.md` [Q1] [Q2] [Q3] [Q4] [Q5] [Q6]

## Hierarquia

```mermaid
flowchart TD
  P["index.html: página única"] --> C["Seção Contas"]
  P --> T["Seção Transferência"]
  P --> H["Seção Histórico"]
  C --> CL["Lista de contas, com Ver histórico por linha"]
  C --> CF["Formulário Criar conta"]
  T --> TF["Formulário Transferir"]
  H --> HL["Lista do histórico da conta escolhida"]
  CL -. contas carregadas .-> TF
  CL -. conta escolhida .-> HL
  TF -. sucesso recarrega .-> CL
  TF -. sucesso recarrega .-> HL
  CF -. sucesso recarrega .-> CL
```

Texto alternativo: a página tem as seções Contas, Transferência e Histórico. A lista de contas alimenta as caixas da transferência e escolhe a conta do histórico; criar conta recarrega a lista; uma transferência concluída recarrega a lista e o histórico aberto.

## Módulos (JavaScript simples em `public/`) [Q2]

| Módulo | Responsabilidade | Regras |
|---|---|---|
| `money.js` | `parseReaisToCents(texto, { allowZero })` devolve os centavos ou o erro `INVALID_AMOUNT`; `formatCents(centavos)` devolve `R$ 1.234,56`. Sem acesso à página, para os testes opcionais o importarem direto. | UI1, UI2 |
| `api-client.js` | `request(método, caminho, { body, idempotencyKey })` com tempo limite de 10 segundos; envia `Content-Type: application/json` em todo pedido com corpo; devolve sucesso, erro da API (`{ status, error, code }`) ou falha de comunicação. | UI3 |
| `transfer-attempt.js` | Guarda a tentativa atual (chave, origem, destino, centavos, se é definitiva) e decide se a próxima chave é nova ou reutilizada. Sem acesso à página, para os testes opcionais. | UI7 |
| `app.js` | Monta a página: carrega contas, liga os formulários e o histórico, mostra os estados e as mensagens; descarta respostas antigas; desativa a transferência sem contas prontas. | UI4, UI5, UI6, UI8, UI9, UI10 |
| `index.html` e `styles.css` | Marcação com rótulos e áreas `aria-live`; estilo mínimo e legível (o desenho visual fica para depois). | UI9 |

## Estado de cada componente

| Componente | Estado | Entradas | Saídas |
|---|---|---|---|
| Lista de contas | `carregando`, `itens`, `vazia` ou `erro`; número da última requisição | `GET /accounts` | contas para as caixas da transferência e para os nomes do histórico |
| Formulário Criar conta | campos `holderName` e `saldo`; `enviando`; mensagem | texto digitado | `POST /accounts`; recarregar a lista |
| Formulário Transferir | `origem`, `destino`, `valor`; `enviando`; mensagem; tentativa atual (UI7) | contas carregadas, texto digitado | `POST /transfers` com `Idempotency-Key`; recarregar a lista e o histórico |
| Histórico | conta escolhida; `carregando`, `itens`, `vazia` ou `erro`; número da última requisição | botão "Ver histórico" | `GET /accounts/{id}/transfers` |

As caixas de origem e destino mostram cada conta como "Nome (início do UUID)" e começam sem escolha. Ao recarregar a lista, a escolha atual é mantida se a conta ainda existir; senão, deixa de estar escolhida. Enquanto a lista não tem contas prontas, as caixas e o botão ficam desativados (UI10). [Q4]

## Validação de formulário

| Campo | Na tela | Na API |
|---|---|---|
| Nome do titular | nenhuma; vai como digitado | BR1.3 de U2 (`VALIDATION_ERROR`) |
| Saldo inicial | UI1, aceitando `0` (`INVALID_AMOUNT` sem chamar a API) | BR1.4 de U2 |
| Origem e destino | escolha obrigatória numa caixa de seleção | FR2.9 de U1 (`SAME_ACCOUNT`, `ACCOUNT_NOT_FOUND`) |
| Valor da transferência | UI1, recusando `0` | FR2.9 de U1 |

## Integração com a API

| Ação | Chamada | Resposta usada |
|---|---|---|
| Carregar contas | `GET /accounts` | `{ items: Account[] }` |
| Criar conta | `POST /accounts` | `201 Account` ou `{ error, code }` |
| Transferir | `POST /transfers` com `Idempotency-Key` | `201 Transfer` ou `{ error, code }` |
| Histórico | `GET /accounts/{id}/transfers` | `{ items: Transfer[] }` ou `{ error, code }` |

## Assumptions & Open Questions

- [assumption] Os nomes dos módulos e das funções acima são uma proposta de organização; a Geração de Código pode ajustá-los sem mudar as regras.
