# Regras — U5 `u5-docs`

## Sources

- [requirements](../../../inception/requirements-analysis/requirements.md): FR8.1, FR8.2, FR6.3, FR7.1, NFR1, NFR7
- [stories](../../../inception/user-stories/stories.md): US8.1 (AC8.1.1 a AC8.1.3) e US8.2 (AC8.2.1 a AC8.2.3)
- [contract-summary](../../../inception/contract-design/contract-summary.md): C1, C2, C3 e as regras de propriedade ("o OpenAPI do repositório é cópia fiel de C1, C2 e C3")
- Código aprovado de U1 a U4: `package.json` (Node.js 22 ou mais novo, scripts `dev`, `build`, `start`, `lint`, `check:concurrency`), `src/config/port.ts` (porta 3000 ou `PORT`), `src/server.ts` (escuta em `127.0.0.1`), contas de exemplo, comandos dos testes opcionais
- Respostas Q1 a Q4 em `functional-design-questions.md` [Q1] [Q2] [Q3] [Q4]

## Regras (fonte de verdade)

```yaml
rules:
  - id: BR1.1
    statement: A especificação fica em docs/openapi.yaml, em YAML OpenAPI 3.0.3, e é cópia fiel do bloco OpenAPI de C1, C2 e C3.
    category: constraint
    applies_to: OpenApiSpec
    trigger: criação e toda mudança de contrato
    logic: >
      Copiar o bloco YAML do contrato aprovado sem mudar caminhos, operationId, x-owner-unit,
      parâmetros, corpos, esquemas, status nem códigos de erro. A única diferença permitida é a
      frase de BR1.4 acrescentada a info.description, que não muda nenhuma operação. SE o
      contrato mudar no futuro ENTÃO a especificação muda junto, e a frase de BR1.4 é revista.
    violation: a especificação diverge do contrato
    source: FR8.2
  - id: BR1.2
    statement: A especificação descreve todos os endpoints, com corpo do pedido, corpo da resposta e códigos de erro de cada um.
    category: constraint
    applies_to: OpenApiSpec
    trigger: criação
    logic: >
      As sete operações (GET e POST /accounts, GET /accounts/{id}, GET /accounts/{id}/transfers,
      GET e POST /transfers, GET /transfers/{id}) aparecem, cada uma com requestBody quando há
      corpo e respostas de sucesso e de erro com os esquemas Account, AccountList, Transfer,
      TransferList e Error.
    violation: endpoint, corpo ou código de erro faltando
    source: FR8.2
  - id: BR1.3
    statement: Em POST /transfers, o cabeçalho Idempotency-Key aparece como obrigatório.
    category: constraint
    applies_to: OpenApiSpec
    trigger: criação
    logic: O parâmetro IdempotencyKey fica com in header e required true, com minLength 1 e maxLength 255, como no contrato.
    violation: cabeçalho opcional ou ausente na especificação
    source: FR8.2, FR3
  - id: BR1.4
    statement: A especificação e o README registram que um caminho com codificação percentual inválida recebe 404 NOT_FOUND.
    category: policy
    applies_to: OpenApiSpec, Readme
    trigger: criação
    logic: >
      Acrescentar uma frase em info.description e no README: um id com codificação percentual
      inválida no caminho (por exemplo /transfers/%zz) é recusado antes de chegar à API e recebe
      404 NOT_FOUND, como as rotas inexistentes. Nenhuma operação muda.
    violation: comportamento real sem registro
    source: FR5.4, FR1.7
  - id: BR1.5
    statement: O README explica, a partir de um clone novo, como instalar e iniciar a aplicação localmente.
    category: policy
    applies_to: Readme
    trigger: criação
    logic: >
      Listar Node.js 22 ou mais novo e npm; os comandos npm install, npm run dev (e npm run build
      seguido de npm start); o endereço http://127.0.0.1:3000; como mudar a porta com PORT em Bash
      (PORT=4000 npm run dev) e em PowerShell ($env:PORT=4000 e depois npm run dev); que a
      aplicação escuta só em 127.0.0.1; que os dados ficam em memória e voltam às contas de exemplo ao reiniciar.
    violation: um clone novo não consegue rodar seguindo só o README
    source: FR8.1, NFR1
  - id: BR1.6
    statement: O README lista todos os endpoints e traz exemplos de curl que funcionam com os UUIDs fixos das contas de exemplo.
    category: policy
    applies_to: Readme
    trigger: criação
    logic: >
      Uma tabela com as sete operações, o que cada uma faz e o link para docs/openapi.yaml.
      As contas de exemplo com nome, UUID e saldo. Um exemplo de curl por endpoint, cada um em
      Bash e em PowerShell com curl.exe, usando os UUIDs fixos. Os exemplos formam um roteiro
      numerado para rodar em ordem, a partir da aplicação recém-iniciada: listar contas, consultar
      Ana, criar uma conta, transferir de Ana para Bruno, buscar essa transferência, ver o histórico
      de Bruno, listar todas as transferências e uma recusa (transferir de Carla, que tem saldo 0,
      e receber 422 INSUFFICIENT_BALANCE). Cada exemplo diz o status esperado e um trecho do
      corpo esperado, com os saldos que resultam dos passos anteriores. O id da transferência
      criada é guardado numa variável (em Bash com jq ou copiando da resposta; em PowerShell com
      Invoke-RestMethod ou copiando da resposta) para o exemplo de busca.
    violation: endpoint sem exemplo ou exemplo que falha copiado como está
    source: FR8.1, FR6.3
  - id: BR1.7
    statement: O README mostra uma transferência com Idempotency-Key e o reenvio com a mesma chave.
    category: policy
    applies_to: Readme
    trigger: criação
    logic: >
      Um exemplo de POST /transfers com uma chave, o mesmo pedido repetido com a mesma chave
      (mesma resposta, sem nova transferência) e a mesma chave com outro valor
      (409 IDEMPOTENCY_KEY_CONFLICT), em Bash e em PowerShell.
    violation: uso da chave sem exemplo de reenvio
    source: FR8.1, FR3
  - id: BR1.8
    statement: O README tem uma seção curta sobre a interface web e outra sobre os testes opcionais.
    category: policy
    applies_to: Readme
    trigger: criação
    logic: >
      Interface: abrir http://127.0.0.1:3000/ e o que fazem as seções Contas, Transferência e
      Histórico, incluindo valores em reais no formato brasileiro. Testes: os comandos dos testes
      unitários opcionais de U1 a U4 e do roteiro de envios simultâneos (npm run check:concurrency,
      com a aplicação já rodando em outro terminal), dizendo que são opcionais,
      sem cobertura mínima nem CI.
    violation: seção ausente
    source: FR7.1, NFR7
```

## Resumo

| Regra | O que garante |
|---|---|
| BR1.1 | `docs/openapi.yaml` é cópia fiel do contrato |
| BR1.2 | todos os endpoints, corpos e códigos de erro na especificação |
| BR1.3 | `Idempotency-Key` obrigatório na especificação |
| BR1.4 | nota sobre codificação percentual inválida (404 `NOT_FOUND`) |
| BR1.5 | instalar e rodar a partir de um clone novo |
| BR1.6 | lista de endpoints e exemplos de curl em Bash e PowerShell |
| BR1.7 | transferência e reenvio com a mesma chave |
| BR1.8 | seções da interface web e dos testes opcionais |

## Assumptions & Open Questions

None.
