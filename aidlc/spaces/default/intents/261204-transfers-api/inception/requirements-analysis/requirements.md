# Requisitos — API de Transferências Bancárias Simulada

## Sources

- Initial description: pedido inicial em `project-description.json` (regras de valor em centavos, saldo, contas iguais, atomicidade, reenvio sem duplicar, histórico, execução local sem bancos reais) [desc]
- Workflow-selected scope: `feature` [scope]
- [intent-statement](../../ideation/intent-capture/intent-statement.md): objetivo acadêmico, API sem login, só BRL, dados em memória, Node.js com TypeScript
- [scope-document](../../ideation/scope-definition/scope-document.md): capacidades no escopo, formato de erro `{ error, code }`, seed, README e OpenAPI, itens fora do escopo
- [team-practices](../practices-discovery/team-practices.md): camadas routes, controllers, services e models; testes opcionais; validação manual. CORS não é habilitado neste escopo, porque a interface e a API usam o mesmo servidor (FR7.1); ele só seria configurado, limitado à origem local da interface, se no futuro as duas usassem origens locais diferentes
- Interface web simples de demonstração (PU-08), incluída pela pessoa durante Practices Discovery
- Respostas Q1 a Q8 em `requirements-analysis-questions.md` [Q1] [Q2] [Q3] [Q4] [Q5] [Q6] [Q7] [Q8]
- Correções pedidas pela pessoa ao revisar os requisitos: reutilização da chave na interface (FR7.11), ordem fixa de verificação (FR2.9), chaves de tentativas recusadas (FR3.5), IDs fixos e formato de IDs (FR1.6, FR1.7, FR6.3), entrada de valores em reais (FR7.6), soma com `BigInt` (NFR4), desempate da lista de contas pelo ID (FR1.4), erros de valor `VALIDATION_ERROR` e `INVALID_AMOUNT` (FR1.3, FR2.2), desempate das transferências pela inserção mais recente (FR4.4) e formatos aceitos e recusados na interface (FR7.6)
- Mudança de escopo registrada como D-24 em [decision-log](../../ideation/approval-handoff/decision-log.md)

## Intent Analysis

A pessoa quer demonstrar, num exercício acadêmico, que sabe implementar as regras centrais de uma transferência financeira: valor válido, saldo suficiente, contas distintas, débito e crédito juntos e reenvio sem duplicar. Tudo roda localmente com dados fictícios. O resultado é avaliado pelo código no GitHub, pela documentação (README e OpenAPI) e por uma demonstração local, agora também por uma interface web simples. O risco principal está na correção das regras, não em volume ou desempenho.

Tipo: funcionalidade nova, greenfield. Abrangência: um serviço local com API e páginas estáticas. Complexidade: padrão.

## Functional Requirements

### FR1 — Contas

- **FR1.1** A API deve criar uma conta a partir do nome do titular e do saldo inicial em centavos, gerar um identificador único e a data de criação, e responder HTTP 201 com a conta criada. [Q4]
- **FR1.2** O nome do titular é obrigatório: texto não vazio depois de remover espaços das pontas, com no máximo 100 caracteres. Caso contrário, a API responde HTTP 400 com código `VALIDATION_ERROR`. [Q4]
- **FR1.3** O saldo inicial deve ser um número JSON inteiro entre 0 e `Number.MAX_SAFE_INTEGER`. Um valor que não seja número JSON (por exemplo `"100"`) recebe HTTP 400 com código `VALIDATION_ERROR`; um número não inteiro, negativo ou acima de `Number.MAX_SAFE_INTEGER` recebe HTTP 400 com código `INVALID_AMOUNT`. [Q4] [Q6] [desc]
- **FR1.4** A API deve listar todas as contas, com saldo, ordenadas por data de criação, da mais antiga para a mais recente; em caso de empate, pelo identificador em ordem crescente. Sem paginação. [Q7]
- **FR1.5** A API deve devolver uma conta pelo identificador, com o saldo atual. Se o identificador estiver bem formado mas a conta não existir, responde HTTP 404 com código `ACCOUNT_NOT_FOUND`.
- **FR1.6** Nomes de titular repetidos são permitidos; duas contas com o mesmo nome são contas distintas, separadas pelo identificador.
- **FR1.7** Todo identificador de conta ou de transferência é um UUID. Um identificador mal formado, na rota ou no corpo do pedido, recebe HTTP 400 com código `INVALID_ID`; um identificador bem formado que não existe recebe HTTP 404.

### FR2 — Transferências

- **FR2.1** A API deve executar uma transferência a partir da conta de origem, da conta de destino e do valor em centavos, debitando a origem e creditando o destino, e responder HTTP 201 com a transferência registrada (identificador, contas, valor e data). [desc]
- **FR2.2** O valor deve ser um número JSON inteiro maior que zero e no máximo `Number.MAX_SAFE_INTEGER`. Um valor que não seja número JSON (por exemplo `"100"`) recebe HTTP 400 com código `VALIDATION_ERROR` (FR2.9, passo 2); um número não inteiro (por exemplo `10.5`), negativo, zero ou acima de `Number.MAX_SAFE_INTEGER` recebe HTTP 400 com código `INVALID_AMOUNT` (FR2.9, passo 5). [desc] [Q6]
- **FR2.3** Se a origem e o destino forem a mesma conta, a API responde HTTP 422 com código `SAME_ACCOUNT`. [desc]
- **FR2.4** Se o saldo da origem for menor que o valor, a API responde HTTP 422 com código `INSUFFICIENT_BALANCE`. [desc]
- **FR2.5** Se a origem ou o destino não existir, a API responde HTTP 404 com código `ACCOUNT_NOT_FOUND`.
- **FR2.6** Se o crédito deixar o saldo do destino acima de `Number.MAX_SAFE_INTEGER`, a API responde HTTP 422 com código `BALANCE_LIMIT_EXCEEDED`. [Q6]
- **FR2.7** A verificação de saldo, o débito, o crédito, o registro no histórico e a ligação da `Idempotency-Key` à transferência acontecem juntos, num único trecho sem pausas (sem `await` no meio). Nenhuma outra operação observa um estado em que só o débito ou só o crédito tenha acontecido. [desc] [Q3]
- **FR2.8** Uma transferência recusada não altera nenhum saldo e não entra no histórico. [Q8]
- **FR2.9** A API avalia um pedido de transferência sempre nesta ordem e devolve o erro da primeira verificação que falhar:
  1. Corpo em JSON válido (FR5.2).
  2. Campos obrigatórios presentes, com tipos corretos e sem campos desconhecidos (FR5.3).
  3. Cabeçalho `Idempotency-Key` presente e válido (FR3.1, FR3.2).
  4. Chave já ligada a uma transferência concluída: com os mesmos dados, devolve a resposta original sem revalidar contas nem saldo (FR3.3); com dados diferentes, responde HTTP 409 `IDEMPOTENCY_KEY_CONFLICT` (FR3.4).
  5. Para uma chave nova: identificadores bem formados (FR1.7), contas existentes (FR2.5), origem diferente do destino (FR2.3), valor válido (FR2.2), saldo suficiente (FR2.4) e saldo do destino dentro do limite (FR2.6).
  6. Só então, numa única operação atômica (FR2.7): débito, crédito, registro no histórico e ligação da chave à transferência.

### FR3 — Idempotência

- **FR3.1** Todo pedido de transferência deve trazer o cabeçalho `Idempotency-Key`. Sem ele, a API responde HTTP 400 com código `IDEMPOTENCY_KEY_REQUIRED`. [Q2]
- **FR3.2** A `Idempotency-Key` deve ser um texto não vazio de até 255 caracteres. Caso contrário, a API responde HTTP 400 com código `VALIDATION_ERROR`.
- **FR3.3** Um pedido com uma chave já usada numa transferência concluída e com os mesmos dados (origem, destino e valor) recebe de volta a transferência original, com o mesmo status e o mesmo corpo, sem criar nova transferência nem alterar saldos. [desc]
- **FR3.4** Um pedido com uma chave já usada numa transferência concluída, mas com dados diferentes, recebe HTTP 409 com código `IDEMPOTENCY_KEY_CONFLICT`, sem criar transferência nem alterar saldos. [Q1]
- **FR3.5** Só uma transferência concluída fica ligada à sua chave. Uma tentativa recusada (por qualquer verificação de FR2.9) não registra a chave: ela continua livre e pode ser reutilizada num novo pedido, com os mesmos dados ou com dados corrigidos.

### FR4 — Histórico

- **FR4.1** A API deve listar todas as transferências concluídas, da mais recente para a mais antiga, sem paginação. [desc] [Q7] [Q8]
- **FR4.2** A API deve devolver uma transferência pelo identificador. Se ela não existir, responde HTTP 404 com código `TRANSFER_NOT_FOUND`.
- **FR4.3** A API deve listar as transferências concluídas de uma conta, como origem ou como destino, da mais recente para a mais antiga. Se a conta não existir, responde HTTP 404 com código `ACCOUNT_NOT_FOUND`. [Q7]
- **FR4.4** As listas de transferências (FR4.1 e FR4.3) seguem a data de criação, da mais recente para a mais antiga. Em caso de empate de data, a transferência inserida por último aparece primeiro.

### FR5 — Erros

- **FR5.1** Toda resposta de erro usa o formato `{ error, code }`: `error` é uma mensagem em português e `code` é um código em UPPER_SNAKE_CASE. Mudar esse formato exige aprovação da pessoa.
- **FR5.2** Um corpo que não seja JSON válido recebe HTTP 400 com código `INVALID_JSON`.
- **FR5.3** Um campo com tipo errado, um campo obrigatório ausente ou um campo desconhecido recebe HTTP 400 com código `VALIDATION_ERROR`, e a mensagem nomeia o campo.
- **FR5.4** Uma rota inexistente recebe HTTP 404 com código `NOT_FOUND`.
- **FR5.5** Um erro inesperado recebe HTTP 500 com código `INTERNAL_ERROR`, sem stack trace nem caminho de arquivo na resposta. A causa é registrada no console.

### FR6 — Dados iniciais

- **FR6.1** Ao iniciar, a aplicação carrega contas de exemplo com nomes e saldos fictícios.
- **FR6.3** As contas de exemplo têm identificadores UUID fixos, iguais a cada reinício, para que os comandos do README continuem válidos. Todas as contas de exemplo usam o mesmo `createdAt` fixo em UTC, igual a cada reinício (incluído a pedido da pessoa durante User Stories, para que o desempate de FR1.4 seja verificável). Contas criadas pela API recebem UUIDs novos, gerados pelo servidor, e o `createdAt` com a data real da criação.
- **FR6.2** Todos os dados ficam só em memória e voltam ao estado das contas de exemplo quando a aplicação reinicia.

### FR7 — Interface web de demonstração (PU-08)

- **FR7.1** O mesmo servidor da API serve páginas HTML, CSS e JavaScript simples, no mesmo endereço local. O CORS não é habilitado. [Q5]
- **FR7.2** A interface permite criar uma conta fictícia informando nome e saldo inicial.
- **FR7.3** A interface lista as contas com o saldo de cada uma.
- **FR7.4** A interface mostra o histórico de transferências de uma conta escolhida.
- **FR7.5** A interface permite fazer uma transferência escolhendo origem, destino e valor.
- **FR7.6** A interface aceita valores em reais no formato brasileiro, depois de remover espaços no início e no fim:
  - Aceitos: um ou mais dígitos sem vírgula, ou um ou mais dígitos seguidos de vírgula e de 1 ou 2 casas decimais (por exemplo `123`, `123,4`, `123,45`, `007` e `0,50`). Zeros à esquerda são aceitos.
  - Recusados: valor vazio, `,50` (sem dígito antes da vírgula), `123,` (vírgula sem decimais), mais de duas casas decimais, pontos, separadores de milhar, espaços internos, o prefixo `R$`, sinal negativo, zero numa transferência e valor acima de `Number.MAX_SAFE_INTEGER` centavos.
  - A conversão vai direto do texto para centavos inteiros, sem ponto flutuante. Um valor recusado é mostrado perto do campo com o código `INVALID_AMOUNT`, sem chamar a API. Os valores devolvidos pela API aparecem formatados em reais. A API continua recebendo só centavos inteiros (FR1.3, FR2.2).
- **FR7.7** A interface desativa o botão de envio até a resposta chegar, para que um clique duplo não crie duas transferências.
- **FR7.11** A interface gera uma `Idempotency-Key` para cada novo pedido de transferência. Quando não recebe resposta por falha de comunicação, a repetição do mesmo pedido reutiliza a mesma chave. Ela gera outra chave quando a pessoa muda origem, destino ou valor, ou quando a tentativa anterior recebeu uma resposta definitiva (sucesso ou erro da API).
- **FR7.8** Quando a API devolve um erro, a interface mostra a mensagem `error` perto do formulário e mantém os valores digitados.
- **FR7.9** A interface mostra estados distintos para carregando, lista vazia e erro de comunicação.
- **FR7.10** Todas as regras continuam sendo validadas pela API; a validação na interface é só uma ajuda.

### FR8 — Documentação

- **FR8.1** O README explica como instalar e rodar localmente, lista os endpoints e traz exemplos com curl, incluindo o uso do cabeçalho `Idempotency-Key`.
- **FR8.2** Uma especificação OpenAPI descreve todos os endpoints, os corpos de pedido e resposta e os códigos de erro.

## Non-Functional Requirements

- **NFR1 — Execução local** A aplicação roda só na máquina local, sem chamadas a serviços externos, sem bancos reais, sem dinheiro real e sem credenciais. Verificação: a aplicação inicia e atende todos os endpoints com a rede externa desligada.
- **NFR2 — Sem autenticação** Nenhum endpoint exige login ou token nesta versão.
- **NFR3 — Dinheiro em centavos** Todo valor monetário é guardado, calculado e trafegado na API como inteiro de centavos; nenhum cálculo de saldo usa ponto flutuante. Verificação: nenhum valor da API tem parte decimal.
- **NFR4 — Consistência sob simultaneidade** Com N transferências enviadas ao mesmo tempo entre contas existentes, a soma de todos os saldos permanece igual à soma antes dos envios, e nenhum saldo fica negativo. Verificação: enviar 100 pedidos simultâneos e comparar as somas calculadas com `BigInt`, nunca com `Number`, porque a soma pode passar de `Number.MAX_SAFE_INTEGER`.
- **NFR5 — Respostas JSON** Toda resposta da API tem `Content-Type: application/json`, exceto as páginas da interface.
- **NFR6 — Organização do código** O código segue as camadas routes, controllers, services e models, em TypeScript no modo `strict`, formatado com Prettier e verificado pelo ESLint com `@typescript-eslint/recommended`.
- **NFR7 — Testes opcionais** Testes unitários das regras de negócio são exemplos opcionais. Não há cobertura mínima nem CI. A validação principal é manual, com Postman, curl ou a interface web.
- **NFR8 — Registro em console** Transferências concluídas e recusadas são registradas com `console.log`, `console.warn` e `console.error`, sem dados reais, porque todos os dados são fictícios.
- **NFR9 — Navegador** A interface funciona na versão atual do Chrome, do Firefox e do Edge, e todas as ações podem ser feitas pelo teclado.

## Constraints

- Node.js com TypeScript (decidido em Intent Capture).
- Só BRL; sem conversão de moedas.
- Armazenamento só em memória; sem banco de dados.
- Formato de erro `{ error, code }`.
- Sem rate limiting, `helmet` ou threat modelling nesta versão.
- O desenho visual da interface fica para uma etapa posterior; estes requisitos definem só o comportamento.

## Assumptions & Open Questions

- A pessoa não escolhe o número da conta (ver Q4); o formato dos identificadores está em FR1.7 e FR6.3, definidos pela pessoa na revisão dos requisitos.
- [assumption] Um reenvio idempotente (FR3.3) devolve o mesmo status 201 e o mesmo corpo da transferência original, para que o cliente não precise distinguir a primeira resposta da repetição.
- [assumption] A chave de idempotência vale enquanto a aplicação estiver rodando; ao reiniciar, as chaves somem junto com os dados (FR6.2).
- [assumption] As datas são instantes em UTC no formato ISO 8601; a interface mostra no fuso do navegador.
- [assumption] O limite de 100 caracteres para o nome e de 255 para a `Idempotency-Key` são valores razoáveis definidos aqui, sem pedido específico da pessoa.
- Pergunta para a etapa de arquitetura: nomes de pastas, scripts npm e framework web (a prática registrada cita Express) ainda são propostas.

## Out of Scope

- Login, autenticação e autorização.
- Persistência em banco de dados.
- Endpoint administrativo de reset.
- Limites diários e limite de valor de negócio.
- Categorização de transferências.
- Conversão de moedas.
- Integrações externas e bancos reais.
- Paginação das listas.
- Registro de transferências recusadas no histórico.
- Edição e exclusão de contas.
- CI, cobertura mínima e testes de integração HTTP.
