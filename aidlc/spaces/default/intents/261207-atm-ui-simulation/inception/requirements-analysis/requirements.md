# Requisitos — Caixa eletrônico simulado (só interface)

## Sources

- Initial description: pedido da pessoa em `project-description.json` [desc] e a mensagem seguinte no chat ("Quero transformar apenas a apresentação da interface atual em um caixa eletrônico simulado...").
- Workflow-selected scope: express, profundidade Minimal [scope]
- Respostas Q1 a Q3 em `requirements-analysis-questions.md` (escolhidas pelo conductor a pedido da pessoa: "escolha a solução mais simples e não acrescente funcionalidades") [Q1] [Q2] [Q3]
- Revisão visual pedida pela pessoa no Build and Test (Request Changes de 2026-12-07): marca Star Bank, etiqueta "Demonstração acadêmica" no rodapé no lugar da faixa superior, acabamento visual mais trabalhado [rev1]
- Segunda revisão pedida pela pessoa no Build and Test (Request Changes de 2026-12-07): destaque nos títulos ao clicar, UUIDs nas telas, frase da tela inicial, cartões em 320 px, larguras de 320 a 1280 px [rev2]
- Terceira revisão pedida pela pessoa no Build and Test (Request Changes de 2026-12-07): popup de saldo insuficiente, saldo da origem com botão de olho, valores rápidos que somam, botão "Limpar" [rev3]
- Quarta revisão pedida pela pessoa no Build and Test (Request Changes de 2026-12-07): contas iguais, botão R$ 20, posição do "Limpar", criar conta sem sessão, cartão de saldo em telas estreitas, foco preso nos popups [rev4]
- Quinta revisão pedida pela pessoa no Build and Test (Request Changes de 2026-12-07): rótulo "Saldo disponível" quebrando em 320 e 375 px, favicon Star Bank [rev5]
- Sexta revisão pedida pela pessoa no Build and Test (Request Changes de 2026-12-07): escolha de conta sem saldos, todos os erros em popups Star Bank, mensagem de valor inválido sem `INVALID_AMOUNT`, foco devolvido ao campo do erro [rev6]
- Código atual: [business-overview](../../../../codekb/transferencias-api/business-overview.md), [architecture](../../../../codekb/transferencias-api/architecture.md), [code-structure](../../../../codekb/transferencias-api/code-structure.md)

## Análise da intenção

A pessoa quer mudar só a apresentação da interface web atual (`public/`) para uma simulação visual de caixa eletrônico, para uma apresentação acadêmica. As quatro funções da tela atual continuam: consultar saldo, criar conta fictícia, transferir e ver extrato, usando a API existente no mesmo endereço [desc]. O fluxo é: início, escolher conta fictícia, menu, operação, confirmação e comprovante [desc]. Nada muda no backend, nos endpoints, nos contratos, nas dependências nem nas regras de negócio [desc].

## Requisitos funcionais

### FR1 — Tela inicial

- **FR1.1**: A tela inicial mostra o título "Caixa eletrônico Star Bank", a logo do Star Bank, um botão "Iniciar" e um botão "Criar conta" (FR7.3) [desc] [rev1] [rev4].
- **FR1.2**: O contexto acadêmico aparece só numa etiqueta pequena e discreta no rodapé, "Demonstração acadêmica"; a faixa superior de aviso sai, e a tela inicial não tem a frase "Os valores e as contas não são reais" [rev1] [rev2].

### FR2 — Escolha da conta (início da sessão simulada)

- **FR2.1**: Depois de "Iniciar", a pessoa escolhe uma das contas fictícias já cadastradas, numa lista que mostra só o rótulo de cada conta (o nome, ou "Nome — Conta N" para nomes repetidos), sem o saldo. O saldo continua nas telas "Consultar saldo" e "Transferência", esta com o botão de mostrar e ocultar [desc] [Q2] [rev6].
- **FR2.2**: A tela não pede número de cartão, senha nem dado real; não há login [desc].
- **FR2.3**: Enquanto as contas carregam, a tela mostra "carregando"; se a lista vier vazia, diz isso; se o carregamento falhar, o erro aparece no popup de FR8 e a tela mantém o botão "Tentar de novo" [desc] [rev6].

### FR3 — Menu

- **FR3.1**: Com a conta escolhida, um menu mostra o nome da conta da sessão e as opções: consultar saldo, fazer transferência, ver extrato e criar conta fictícia [desc].
- **FR3.2**: Toda tela de operação tem um botão para voltar ao menu, e o menu e as operações têm um botão para encerrar a sessão, que volta à tela inicial [desc].

### FR4 — Consultar saldo

- **FR4.1**: Mostra o saldo atual da conta da sessão em reais (`R$ 1.234,56`), lido da API no momento da consulta [desc].

### FR5 — Transferência

- **FR5.1**: A origem já vem preenchida com a conta da sessão e pode ser trocada; a pessoa escolhe o destino entre as contas cadastradas, exceto a conta de origem, que não aparece nas opções de destino. Se a origem mudar para a conta que estava no destino, o destino fica em branco para a pessoa escolher outra [desc] [Q1] [rev4].
- **FR5.13**: Se `POST /transfers` ainda responder `SAME_ACCOUNT`, abre o mesmo popup Star Bank de FR5.10, com ícone de exclamação e a mensagem exata "A conta de origem e a de destino devem ser diferentes.", em vez do texto na tela [rev4].
- **FR5.2**: A pessoa digita o valor em reais (por exemplo `25,00`); a conversão para centavos é a de `money.js`, sem ponto flutuante, com as mesmas recusas de hoje e sem chamar a API quando o valor é inválido [desc].
- **FR5.3**: Antes de enviar, uma tela de revisão mostra origem, destino e valor, com os botões "Confirmar" e "Cancelar"; "Cancelar" não chama a API e volta ao formulário com os dados mantidos [desc].
- **FR5.4**: "Confirmar" envia `POST /transfers` com a `Idempotency-Key` de `transfer-attempt.js`; depois de uma falha de comunicação, um novo envio com a mesma origem, o mesmo destino e o mesmo valor reutiliza a mesma chave [desc].
- **FR5.5**: Ao concluir, mostra um comprovante com valor, origem, destino e data e hora no fuso do navegador [desc].
- **FR5.7**: Na transferência, botões de valores rápidos "R$ 10", "R$ 20", "R$ 50" e "R$ 100" [rev4] somam o valor ao que já está no campo, digitado ou vindo de outro botão (campo vazio conta como zero; R$ 100 duas vezes dá `200,00`; R$ 100 e depois R$ 50 dá `150,00`). A soma é em centavos inteiros, com a conversão de `money.js`, sem ponto flutuante. Se o campo tiver um texto inválido ou a soma passar do limite, o campo não muda e aparece a mensagem de valor inválido de hoje. Os botões só alteram o campo: Revisar e Confirmar continuam obrigatórios [rev2] [rev3].
- **FR5.10**: Quando `POST /transfers` responde `INSUFFICIENT_BALANCE`, abre um popup modal no estilo Star Bank (não o alerta padrão do navegador), com ícone de exclamação e a mensagem exata "Saldo insuficiente na conta de origem.", em texto normal, sem sublinhado nem linhas decorativas. O popup tem um botão "Fechar"; abre com o foco no botão e fecha com Enter ou Espaço no botão e com Esc. Com qualquer popup aberto, Tab e Shift+Tab mantêm o foco dentro dele (não vai para a página nem para a barra do navegador). Ao fechar, o foco volta ao campo ligado ao erro (para saldo insuficiente, o campo de valor; os outros casos estão em FR8.5) e os dados do formulário (origem, destino e valor) continuam preenchidos [rev3] [rev4] [rev6].
- **FR5.11**: O formulário mostra o saldo disponível da conta de origem selecionada, lido da lista de contas já carregada (`GET /accounts`), e o atualiza quando a origem muda e quando a lista recarrega. O saldo começa oculto a cada vez que a transferência abre; um botão de olho alterna entre mostrar e ocultar, com o rótulo acessível "Mostrar saldo" ou "Ocultar saldo" conforme o estado [rev3].
- **FR5.12**: Um botão "Limpar", abaixo dos valores rápidos e centralizado (não ao lado deles), deixa o campo de valor em branco e devolve o foco ao campo; não chama a API e não dispensa Revisar e Confirmar [rev3] [rev4].
- **FR5.8**: O comprovante mostra o novo saldo da conta de origem, lido da lista de contas que a interface já recarrega depois da transferência, sem chamada nova à API [rev2].
- **FR5.9**: O comprovante tem um botão "Ver extrato" que abre o extrato da conta da sessão [rev2].
- **FR5.6**: Um erro aparece no popup de FR8 (cenários E1 a E9 de FR8.5), e a pessoa pode corrigir ou voltar ao menu [desc] [rev3] [rev6].

### FR6 — Extrato

- **FR6.1**: Mostra as transferências enviadas e recebidas da conta da sessão, cada uma com "Enviada para" ou "Recebida de", a outra conta, o valor e a data, como no histórico atual [desc].
- **FR6.2**: O extrato de outra conta se vê encerrando a sessão e escolhendo essa conta [Q2].

### FR7 — Criar conta fictícia

- **FR7.1**: A pessoa informa o nome do titular e o saldo inicial em reais, com as mesmas regras da tela atual (zero permitido) [desc].
- **FR7.2**: Com uma sessão ativa, ao criar, mostra a conta criada (nome e saldo, sem id) e oferece voltar ao menu da sessão atual; a conta nova aparece na escolha de conta e no destino da transferência [Q3] [rev2].
- **FR7.3**: A tela "Criar conta" também abre da tela inicial, sem sessão e sem escolher conta antes; nesse caso, a tela oferece "Voltar ao início" no lugar de "Voltar ao menu" e "Encerrar sessão". Ao criar sem sessão, a interface vai para a escolha de conta, com a lista recarregada (incluindo a conta nova) e uma confirmação no topo: "Conta criada: <nome>, saldo <valor>". Com sessão ativa, vale FR7.2 [rev4].

### FR8 — Mensagens de erro em popups

- **FR8.1**: Toda mensagem de erro mostrada à pessoa aparece no popup Star Bank de FR5.10 (o mesmo `<dialog>`, `role="alertdialog"`, ícone de exclamação, texto normal, botão "Fechar"), não em texto na tela nem no alerta do navegador. O título do popup diz o contexto ("Confira os dados", "Não foi possível transferir", "Não foi possível criar a conta", "Não foi possível carregar as contas", "Não foi possível carregar o extrato"). Os cenários e as mensagens estão na tabela de FR8.5 [rev6].
- **FR8.2**: O erro de valor vazio ou inválido (na transferência, nos valores rápidos e no saldo inicial de criar conta) mostra "Informe o valor em reais com até duas casas depois da vírgula, por exemplo 123,45.", sem o prefixo `INVALID_AMOUNT` [rev6].
- **FR8.3**: Enquanto o popup está aberto, Tab e Shift+Tab ficam dentro dele. Ao fechar (botão "Fechar", Enter, Espaço ou Esc), o foco volta ao campo ou botão ligado ao erro (coluna "Foco ao fechar" de FR8.5) e os dados já preenchidos continuam [rev6].
- **FR8.4**: Mensagens de sucesso e avisos informativos não viram erro e continuam na tela como hoje: "Carregando contas…", "Carregando saldo…", "Carregando extrato…", "Nenhuma conta cadastrada.", "Esta conta ainda não tem transferências.", "Transferência concluída.", "Conta criada.", o aviso "Conta criada: <nome>, saldo <valor>", "Saldo indisponível no momento", "Novo saldo indisponível no momento", "Carregue as contas primeiro" (nas caixas de seleção) e "Conta não encontrada" usado como rótulo de uma conta que saiu da lista [rev6].
- **FR8.5**: Cenários de erro (mensagem atual, como será mostrada e foco ao fechar):

| # | Tela e momento | Causa | Mensagem atual (onde aparece) | No popup | Foco ao fechar |
|---|---|---|---|---|---|
| E1 | Transferência, Revisar | origem ou destino não escolhido | "Escolha a conta de origem e a de destino." (texto abaixo do formulário) | a mesma | caixa de origem, se vazia; senão a de destino |
| E2 | Transferência, Revisar | valor vazio ou inválido | "INVALID_AMOUNT: informe o valor em reais com até duas casas depois da vírgula, por exemplo 123,45." (texto) | mensagem de FR8.2 | campo de valor |
| E3 | Transferência, valor rápido | campo com texto inválido ou soma acima do limite | a mesma de E2 (texto) | mensagem de FR8.2 | campo de valor |
| E4 | Transferência, Confirmar | API `INSUFFICIENT_BALANCE` | "Saldo insuficiente na conta de origem." (popup) | a mesma | campo de valor |
| E5 | Transferência, Confirmar | API `SAME_ACCOUNT` | "A conta de origem e a de destino devem ser diferentes." (popup) | a mesma | caixa de destino |
| E6 | Transferência, Confirmar | API `ACCOUNT_NOT_FOUND` (conta apagada entre a revisão e o envio) | "A conta de origem não foi encontrada." ou "A conta de destino não foi encontrada." (texto, vindo da API) | a mesma, da API; a lista de contas recarrega | caixa de origem ou de destino, conforme a mensagem |
| E7 | Transferência, Confirmar | API `BALANCE_LIMIT_EXCEEDED` | "O saldo da conta de destino passaria do limite de 9007199254740991 centavos." (texto, da API) | a mesma | campo de valor |
| E8 | Transferência, Confirmar | outro erro da API (`INVALID_AMOUNT`, `INVALID_ID`, `VALIDATION_ERROR`, `IDEMPOTENCY_KEY_CONFLICT`, `INTERNAL_ERROR` e outros) | o texto da API (texto) | o texto da API | campo de valor |
| E9 | Transferência, Confirmar | falha de comunicação ou mais de 10 s | "Não foi possível confirmar a transferência. Tente de novo; ela não será duplicada." (texto) | a mesma; a tela continua na revisão, para "Confirmar" reutilizar a mesma `Idempotency-Key` | botão "Confirmar" |
| E10 | Criar conta, Criar | saldo inicial vazio ou inválido | mensagem de E2 com `INVALID_AMOUNT` (texto) | mensagem de FR8.2 | campo de saldo inicial |
| E11 | Criar conta, Criar | API `VALIDATION_ERROR` (nome vazio ou com mais de 100 caracteres) | "O campo holderName não pode ficar vazio nem ter mais de 100 caracteres." (texto, da API) | "Informe o nome do titular, com até 100 caracteres." | campo de nome |
| E12 | Criar conta, Criar | outro erro da API | o texto da API (texto) | o texto da API | campo de nome |
| E13 | Criar conta, Criar | falha de comunicação ou mais de 10 s | "Não foi possível confirmar a criação. Confira a lista de contas antes de enviar de novo, porque a conta pode ter sido criada." (texto) | a mesma | campo de nome |
| E14 | Escolha de conta ou Consultar saldo, ao carregar | erro da API ou falha de comunicação em `GET /accounts` | o texto da API ou "Não foi possível falar com a API. Confira se o servidor está rodando." (linha de status) | a mesma; o botão "Tentar de novo" continua na tela | botão "Tentar de novo" da tela |
| E15 | Extrato, ao carregar | erro da API ou falha de comunicação em `GET /accounts/{id}/transfers` | o texto da API ou a mensagem de comunicação de E14 (linha de status) | a mesma; "Tentar de novo" continua | botão "Tentar de novo" do extrato |
| E16 | Consultar saldo | a conta da sessão não está mais na lista | "Conta não encontrada." (linha de status) | a mesma | botão "Voltar ao menu" |

Uma falha ao recarregar as contas em segundo plano, com outra tela aberta (transferência, comprovante, criar conta), não abre popup: a transferência continua com "Carregue as contas primeiro" nas caixas e o comprovante com "Novo saldo indisponível no momento", como hoje. Com o popup aberto, um segundo erro troca o texto do mesmo popup em vez de abrir outro [rev6].

## Requisitos não funcionais

- **NFR1**: Interface e API no mesmo endereço; a interface usa só os endpoints que já usa (`GET /accounts`, `POST /accounts`, `POST /transfers`, `GET /accounts/{id}/transfers`), sem mudar caminhos nem formatos [desc].
- **NFR2**: Toda chamada à API continua com o limite de 10 segundos de `api-client.js`; depois disso, a tela mostra falha de comunicação [desc].
- **NFR3**: Todos os controles funcionam só com o teclado, com foco visível e rótulos; as áreas de mensagem usam `aria-live` [desc].
- **NFR4**: Textos legíveis (pelo menos 16 px), botões de pelo menos 48 px de altura, nas larguras de 320, 375, 768 e 1280 px: no celular, cartões e ações empilhados quando necessário, sem palavras quebradas letra por letra; no computador, espaço usado de modo equilibrado; em todas, todas as ações disponíveis e nenhuma rolagem horizontal. Em telas estreitas (até 480 px), o cartão "Saldo disponível" mantém o rótulo, o valor e o botão de olho alinhados e legíveis, sem sobreposição e sem cortar o valor, e o botão de olho continua com pelo menos 48 por 48 px. Em 320 e 375 px, o rótulo "Saldo disponível" fica numa linha só, o saldo aparece inteiro e o botão de olho não sobrepõe nada [desc] [rev2] [rev4] [rev5].
- **NFR5**: Texto vindo da API entra na tela só como texto (`textContent`, `new Option`), nunca como HTML [desc].
- **NFR7**: Identidade visual original do Star Bank: logo com uma estrela geométrica e o nome Star Bank; cores fortes com bom contraste; moldura de caixa eletrônico trabalhada, cabeçalho com a marca, painéis com profundidade, ícones simples, indicador da etapa atual e botões de ação destacados; os espaços vazios ganham hierarquia e composição, sem enfeites nem controles sem função. Itaú, Bradesco e Nubank são só referência de acabamento: nada de logos, telas, textos ou elementos de marca deles. A página tem um favicon original do Star Bank, em `public/`, com a estrela geométrica da logo nas cores da identidade (âmbar sobre azul-noite), referenciado em `index.html` [rev1] [rev5].
- **NFR8**: Nenhuma tela mostra UUID nem pedaço de UUID (escolha de conta, transferência, saldo, extrato, comprovante, criar conta); a tela mostra o nome do titular e, na transferência e no comprovante, o papel da conta (origem ou destino). Titulares com o mesmo nome recebem rótulos amigáveis, por exemplo "Ana Souza — Conta 1" e "Ana Souza — Conta 2". Os UUIDs ficam só internos, para as chamadas à API [rev2].
- **NFR9**: Clicar numa tela não deixa destaque de seleção ou de foco em títulos e textos não interativos; o foco visível continua em botões e campos durante a navegação por teclado [rev2].
- **NFR6**: Nenhuma biblioteca, dependência ou etapa de build nova; nenhum teste de integração; os testes existentes de `money.js` e `transfer-attempt.js` continuam passando sem mudança [desc].

## Restrições

- A mudança fica em `public/` (por exemplo `index.html`, `styles.css`, `app.js`). `money.js`, `transfer-attempt.js` e `api-client.js` mantêm o comportamento e as funções exportadas [desc].
- O lint atual só permite estes globais do navegador em `public/`: `AbortController`, `clearTimeout`, `crypto`, `document`, `fetch`, `Option` e `setTimeout`. A interface usa só esses, para não mudar `eslint.config.js`.
- Nada muda em `src/`, `docs/`, `package.json`, `eslint.config.js` nem nos contratos.

## Assumptions & Open Questions

- [assumption] Sessão simulada só em memória da página: recarregar a página volta à tela inicial, e nada vai para `localStorage`, `sessionStorage` ou cookies, como hoje.
- [assumption] As telas são seções da mesma página, mostradas uma por vez; a página não muda de endereço.

## Fora do escopo

- Cartão, senha, login, saque, depósito, dinheiro real [desc].
- Qualquer mudança no backend, endpoints, contratos, dependências ou regras de negócio [desc].
- Funcionalidade nova além das quatro operações atuais, por exemplo "ver todas as contas" no menu [Q2].
- Testes de integração ou de navegador automatizados [desc].
