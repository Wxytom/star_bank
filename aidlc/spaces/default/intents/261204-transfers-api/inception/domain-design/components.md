# Componentes — API de Transferências Bancárias Simulada

## Sources

- [requirements](../requirements-analysis/requirements.md): FR1 a FR8 (em especial FR2.7 e FR2.9) e NFR1 a NFR9
- [stories](../user-stories/stories.md): US1.1 a US8.2
- [team-practices](../practices-discovery/team-practices.md): camadas routes, controllers, services e models; formato de erro `{ error, code }`; dados só em memória
- Respostas Q1 a Q5 em `domain-design-questions.md` [Q1] [Q2] [Q3] [Q4] [Q5]
- Ajustes pedidos pela pessoa na revisão do Domain Design: IDs de conta do corpo validados por Transfers no passo 5; regras de criação de conta em Accounts; registro em console atribuído a Transfers e HttpApi; referência interna entre IdempotencyRecord e Transfer mantida

## Catálogo (fonte de verdade)

```yaml
components:
  - name: HttpApi
    summary: Recebe os pedidos HTTP, valida o formato da entrada, chama os componentes de negócio e devolve as respostas e os erros no formato aprovado.
    behaviour: >
      Lê o corpo JSON e recusa corpo inválido com INVALID_JSON (FR2.9 passo 1). Valida tipos,
      campos obrigatórios e campos desconhecidos com VALIDATION_ERROR (passo 2). Extrai o
      cabeçalho Idempotency-Key e recusa a chave ausente com IDEMPOTENCY_KEY_REQUIRED e a chave
      vazia ou com mais de 255 caracteres com VALIDATION_ERROR (passo 3). Não valida o formato dos
      IDs de conta enviados no corpo da transferência: isso fica com Transfers, no passo 5. Valida
      com INVALID_ID apenas os identificadores que vêm no caminho da rota (por exemplo
      /accounts/{id}). Só repassa ao domínio dados com o tipo certo. Converte cada erro de domínio
      no código HTTP e no corpo { error, code } aprovados. Um erro inesperado vira 500
      INTERNAL_ERROR sem stack trace nem caminho de arquivo na resposta, e a causa é registrada com
      console.error. Responde 404 NOT_FOUND para rotas inexistentes. Serve os arquivos estáticos da
      WebUi no mesmo endereço, sem habilitar CORS. Não tem login.
    responsibilities:
      - Rotas e controllers de contas e transferências
      - Validação de formato do JSON, dos campos e da Idempotency-Key (FR2.9, passos 1 a 3)
      - Validação do formato dos identificadores no caminho da rota
      - Conversão dos erros de domínio para HTTP e para { error, code }
      - Registro em console.error da causa de erros inesperados que geram HTTP 500 (FR5.5)
      - Entrega dos arquivos estáticos da interface web
    depends_on:
      - component: Accounts
        interaction: criar, listar e consultar contas
        style: sync
      - component: Transfers
        interaction: executar transferências e consultar o histórico
        style: sync
    dependents:
      - component: WebUi
        interaction: chama a API pelo navegador no mesmo endereço
    external_dependencies: []
    entities: []

  - name: Accounts
    summary: Dono das contas fictícias e dos saldos em centavos inteiros, incluindo as contas de exemplo.
    behaviour: >
      Recebe nome do titular e saldo inicial já com o tipo certo (validado por HttpApi) e aplica
      as regras de negócio da criação: nome não vazio depois de remover espaços das pontas e com
      no máximo 100 caracteres, senão VALIDATION_ERROR (FR1.2); saldo inicial inteiro, não
      negativo e no máximo Number.MAX_SAFE_INTEGER, senão INVALID_AMOUNT (FR1.3). Gera UUID e
      createdAt com a data real. Permite nomes repetidos. Lista as contas por createdAt crescente
      e desempata pelo UUID crescente. Ao iniciar, carrega as contas de exemplo com UUIDs fixos e o
      mesmo createdAt fixo em UTC. Expõe operações síncronas de débito e crédito para Transfers,
      que recusam saldo negativo e saldo acima de Number.MAX_SAFE_INTEGER. Guarda tudo em memória;
      os dados voltam às contas de exemplo quando a aplicação reinicia.
    responsibilities:
      - Ciclo de vida das contas e dos saldos
      - Regras de negócio da criação de conta (FR1.2, FR1.3)
      - Contas de exemplo (FR6)
      - Débito e crédito síncronos usados pela transferência
    depends_on: []
    dependents:
      - component: HttpApi
        interaction: criar, listar e consultar contas
      - component: Transfers
        interaction: ler saldos, debitar e creditar dentro do trecho sem pausas
    external_dependencies:
      - name: Memória do processo Node.js
        kind: other
        purpose: guardar as contas enquanto a aplicação roda
    entities:
      - name: Account
        identifier: id
        attributes: [id, holderName, balanceCents, createdAt]

  - name: Transfers
    summary: Executa as transferências com idempotência e guarda o histórico das transferências concluídas.
    behaviour: >
      Recebe pedidos com JSON, campos e chave já validados quanto ao formato e aplica FR2.9 a partir
      do passo 4. Primeiro verifica a Idempotency-Key e compara os dados: se a chave já está ligada a
      uma transferência concluída com os mesmos dados, devolve a transferência original sem
      revalidar IDs, contas nem saldo; com dados diferentes, recusa com IDEMPOTENCY_KEY_CONFLICT. Só
      para uma chave nova valida o formato dos IDs de conta do corpo (INVALID_ID) e confere contas existentes (ACCOUNT_NOT_FOUND),
      origem diferente do destino (SAME_ACCOUNT), valor válido (INVALID_AMOUNT), saldo suficiente
      (INSUFFICIENT_BALANCE) e limite do destino (BALANCE_LIMIT_EXCEEDED). Então, num único trecho
      sem await, debita e credita por Accounts, registra a transferência e liga a chave a ela.
      Uma tentativa recusada não registra a chave nem entra no histórico. Registra com console.log
      cada transferência concluída e com console.warn cada transferência recusada, só com dados
      fictícios (NFR8). Lista o histórico do mais recente para o mais antigo, desempatando pela
      ordem de inserção mais recente.
    responsibilities:
      - Regras de transferência (FR2), incluindo a validação dos IDs de conta do corpo no passo 5
      - Idempotência (FR3)
      - Histórico de transferências concluídas (FR4)
      - Registro em console das transferências concluídas e recusadas (NFR8)
    depends_on:
      - component: Accounts
        interaction: ler saldos, debitar e creditar dentro do trecho sem pausas
        style: sync
    dependents:
      - component: HttpApi
        interaction: executar transferências e consultar o histórico
    external_dependencies:
      - name: Memória do processo Node.js
        kind: other
        purpose: guardar transferências e chaves enquanto a aplicação roda
    entities:
      - name: Transfer
        identifier: id
        attributes: [id, fromAccountId, toAccountId, amountCents, createdAt, insertionOrder]
        references:
          - entity: Account
            owned_by: Accounts
            relationship: cada transferência debita uma conta de origem e credita uma conta de destino
      - name: IdempotencyRecord
        identifier: key
        attributes: [key, fromAccountId, toAccountId, amountCents, transferId]
        references:
          - entity: Transfer
            owned_by: Transfers
            relationship: cada chave registrada aponta para exatamente uma transferência concluída; as duas entidades são internas de Transfers, e a referência fica registrada de propósito para deixar o vínculo explícito

  - name: WebUi
    summary: Interface web simples de demonstração, servida pelo mesmo servidor da API.
    behaviour: >
      Tem três partes: contas (criar e listar com saldos em reais), histórico de uma conta e
      transferência. Um pequeno cliente da API converte o texto digitado em reais para centavos
      sem ponto flutuante e recusa formatos inválidos com INVALID_AMOUNT sem chamar a API. Gera
      uma Idempotency-Key para cada novo pedido de transferência, reutiliza a mesma chave ao
      repetir depois de falha de comunicação e gera outra quando os dados mudam ou chega uma
      resposta definitiva. Desativa o botão até a resposta chegar. Mostra estados distintos de
      carregando, lista vazia e erro de comunicação, e mostra a mensagem error devolvida pela API
      mantendo os campos preenchidos. As regras continuam sendo validadas pela API.
    responsibilities:
      - Telas de contas, histórico e transferência
      - Conversão de reais para centavos e formatação em reais
      - Controle da Idempotency-Key do lado do navegador
    depends_on:
      - component: HttpApi
        interaction: chama a API pelo navegador no mesmo endereço
        style: sync
    dependents: []
    external_dependencies:
      - name: Navegador
        kind: other
        purpose: executar a interface e guardar em memória a chave da tentativa em andamento
    entities: []
```

## Component Diagram

```mermaid
graph TD
  WebUi -->|chama a API no mesmo endereço| HttpApi
  HttpApi -->|criar, listar e consultar contas| Accounts
  HttpApi -->|transferir e consultar histórico| Transfers
  Transfers -->|ler saldos, debitar e creditar| Accounts
```

Texto alternativo: a WebUi chama a HttpApi. A HttpApi chama Accounts e Transfers. Transfers chama Accounts. Não há ciclos.

## Component Summary

| Component | Purpose | Depends On | Dependents | Entities Owned |
|---|---|---|---|---|
| HttpApi | Recebe pedidos HTTP, valida o formato, chama o domínio e formata respostas e erros | Accounts, Transfers | WebUi | nenhuma |
| Accounts | Contas, saldos e contas de exemplo | nenhum | HttpApi, Transfers | Account |
| Transfers | Transferências, idempotência e histórico | Accounts | HttpApi | Transfer, IdempotencyRecord |
| WebUi | Interface web de demonstração | HttpApi | nenhum | nenhuma |

## Entity Ownership

| Entity | Owning Component | Identifier | Attributes | References |
|---|---|---|---|---|
| Account | Accounts | id | id, holderName, balanceCents, createdAt | nenhuma |
| Transfer | Transfers | id | id, fromAccountId, toAccountId, amountCents, createdAt, insertionOrder | Account (origem e destino), em Accounts |
| IdempotencyRecord | Transfers | key | key, fromAccountId, toAccountId, amountCents, transferId | Transfer, em Transfers (as duas entidades são internas de Transfers; a referência é mantida para deixar o vínculo explícito) |

## External Dependencies

| Component | Dependency | Kind | Purpose |
|---|---|---|---|
| Accounts | Memória do processo Node.js | other | Guardar as contas enquanto a aplicação roda |
| Transfers | Memória do processo Node.js | other | Guardar transferências e chaves enquanto a aplicação roda |
| WebUi | Navegador | other | Executar a interface e guardar a chave da tentativa em andamento |

## Rationale

| Component | Por que é um bloco separado |
|---|---|
| HttpApi | Preocupação distinta: protocolo HTTP, JSON e formato de erro valem para todos os endpoints; mantém o domínio sem dependência de HTTP [Q2] [Q5] |
| Accounts | Dono distinto dos dados de conta e saldo; muda por motivos diferentes das regras de transferência (ex.: dados de exemplo, nome do titular) [Q1] [Q4] |
| Transfers | Concentra as regras centrais e o risco do exercício (FR2, FR3, FR4); a chave e o histórico mudam junto com a transferência, por isso ficam no mesmo componente [Q1] |
| WebUi | Ciclo de vida distinto (roda no navegador), prioridade Should Have e pode ser entregue separada [Q3] |

**Alternatives Rejected:** dividir em `Ledger` e `WebUi` (concentra regras demais num só bloco) e em quatro componentes com `Idempotency` separado (a operação atômica passaria por três componentes) [Q1]; rotas e validação dentro de cada componente de negócio [Q2] [Q5]; um componente por tela [Q3]; um componente `Seed` próprio [Q4]. Os detalhes estão em [decisions](decisions.md).

## Assumptions & Open Questions

None.
