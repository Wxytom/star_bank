# Requisitos: cadastro de contas, login e sessão no caixa eletrônico Star Bank

## Análise da intenção

A pessoa quer que o caixa eletrônico Star Bank funcione como um caixa de verdade, ainda dentro de uma simulação acadêmica local:
- cada pessoa cria a sua conta fictícia com senha e entra nela com número da conta e senha;
- todas as operações da conta passam a exigir uma sessão validada pelo servidor;
- a transferência sai da conta da sessão para uma conta informada pelo número, com confirmação do nome do titular antes do envio.

Isso substitui a decisão anterior de não ter autenticação. A memória do projeto (`aidlc/spaces/default/memory/project.md`) foi atualizada a pedido da pessoa: a autenticação foi autorizada só para esta mudança acadêmica local, com contas e senhas fictícias em memória, e a proibição de credenciais reais, dinheiro real e serviços bancários reais continua.

- **Tipo:** mudança funcional em interface, API e backend (brownfield).
- **Complexidade:** moderada, porque envolve segurança.
- **Profundidade:** Minimal.

Fontes:
- o pedido da pessoa (`project-description.json`) e as restrições do plano;
- a base de conhecimento do código (`aidlc/spaces/default/codekb/transferencias-api/`);
- o código atual de `src/`, lido diretamente.

O trabalho de encerramento de conta (`261209-account-closing`) e a renovação visual (`261209-atm-ui-refresh`) são preservados. O que muda neles está dito em FR6, FR7 e FR8.

## Requisitos funcionais

### FR1. Armazenamento e início vazio

- **FR1.1** A aplicação começa sem nenhuma conta. Não há contas de exemplo, contas de demonstração nem credenciais padrão. As contas de exemplo atuais (`src/models/seed-accounts.ts`) deixam de ser carregadas.
  - Verificação: com o servidor recém-iniciado, nenhuma conta está cadastrada; o login com qualquer número e senha falha; o cadastro funciona.
- **FR1.2** Contas, saldos, hashes de senha, sessões, transferências e chaves de idempotência ficam só na memória do processo Node.js, sem banco de dados, Redis, arquivo ou serviço externo. Reiniciar o servidor apaga tudo.
  - Verificação: criar uma conta, reiniciar o servidor e confirmar que o login dela falha.

### FR2. Cadastro de conta

- **FR2.1** O cadastro pede o nome do titular, o saldo inicial em reais, a senha e a confirmação da senha. A agência `000-1` e a data de abertura aparecem como informação, mas não são campos editáveis.
- **FR2.2** O nome do titular segue a regra atual: de 1 a 100 caracteres depois de remover espaços das pontas.
- **FR2.3** O saldo inicial digitado em reais é convertido para centavos inteiros sem ponto flutuante, com a regra atual (`parseReaisToCents` com zero permitido). O valor vai de 0 até 9007199254740991 centavos.
- **FR2.4** A senha tem exatamente 14 caracteres, todos letras de A a Z (maiúsculas ou minúsculas) ou dígitos de 0 a 9. A confirmação precisa ser igual à senha.
  - A interface confere a confirmação antes de enviar.
  - O servidor confere o formato da senha e recusa quando ela não tem exatamente 14 caracteres alfanuméricos.
  - Maiúsculas e minúsculas fazem diferença.
- **FR2.5** O servidor gera o número da conta: um texto de 8 dígitos (A1), sorteado com gerador criptográfico, sem relação com o UUID interno. Se o número sorteado já existir, sorteia de novo até achar um livre.
  - Verificação: teste unitário com um sorteador simulado que devolve primeiro um número repetido.
- **FR2.6** O servidor preenche a agência com o valor fixo `000-1` e a data de abertura com a data de hoje no fuso do servidor (A2). Os valores enviados pelo cliente para esses campos são recusados como campos desconhecidos.
- **FR2.7** Depois do cadastro, a interface mostra com destaque o número da conta e a agência, e volta à tela de login. A senha nunca é mostrada, devolvida pela API nem guardada na interface depois do envio; os campos de senha são limpos.
- **FR2.8** O cadastro não abre sessão. Para entrar, a pessoa faz login com o número recebido.

### FR3. Login

- **FR3.1** A tela inicial é o login. Ela tem:
  - o campo do número da conta;
  - o campo da senha, com um botão para mostrar ou ocultar a senha;
  - o botão "Entrar";
  - a agência `000-1` como informação fixa;
  - o link "Não tem conta? Criar conta", que abre o cadastro, inclusive quando ainda não existe nenhuma conta.
- **FR3.2** O servidor confere a senha com o hash guardado (FR5.1). Com número e senha corretos, cria uma sessão ligada à conta (FR4.1) e a interface mostra o menu da conta.
- **FR3.3** Com número inexistente, senha errada ou formato inválido, a resposta é a mesma: status 401, o mesmo código de erro e a mesma mensagem genérica, "Número da conta ou senha inválidos." A resposta não indica se o número existe.
  - Os três casos de falha percorrem uma verificação de hash Argon2id equivalente, com os mesmos parâmetros, para que o tempo de resposta não os distinga (decisão da pessoa sobre R-05; A3):
    - número ou senha com formato inválido: verificação contra um hash simulado;
    - número inexistente: verificação contra um hash simulado;
    - senha incorreta: verificação contra o hash real.
  - Verificação: teste que compara o corpo e o status das respostas nos três casos (formato inválido, número inexistente, senha incorreta) e confere que a verificação de hash rodou em cada um.
- **FR3.4** Uma conta encerrada consegue entrar, em modo somente leitura (FR7.3).

### FR4. Sessão

- **FR4.1** A sessão é criada e guardada pelo servidor. O navegador recebe só um identificador de sessão aleatório (pelo menos 256 bits, gerador criptográfico) num cookie `HttpOnly` e `SameSite=Strict`, com `Path=/` (A4).
  - A interface não guarda credenciais nem a sessão em `localStorage`, `sessionStorage` ou variáveis como prova de identidade.
  - O estado da interface só decide que tela mostrar; o servidor é quem autoriza.
- **FR4.2** Toda operação da conta exige uma sessão válida: saldo e dados da conta, extrato, transferências, busca do titular de destino, encerramento e sair. Sem sessão, ou com uma sessão inválida ou expirada, a resposta é 401 com código próprio (A5), e a interface volta ao login com a mensagem "Sua sessão terminou. Entre de novo."
- **FR4.3** "Sair" (antes "Encerrar sessão") apaga a sessão no servidor e o cookie no navegador. Depois de sair, o mesmo identificador de sessão não funciona mais.
  - Verificação: teste unitário que sai e depois tenta usar o mesmo identificador (resposta 401), e verificação manual com curl reaproveitando o cookie depois de "Sair".
- **FR4.4** A sessão expira no servidor depois de 15 minutos sem uso e, de qualquer forma, 8 horas depois de criada (A6). Uma sessão expirada é apagada e tratada como inexistente.
  - Verificação: testes unitários com relógio simulado:
    - 14 min 59 s sem uso ainda vale e 15 min não vale;
    - uso a cada 10 minutos deixa de valer ao chegar a 8 horas desde o login;
    - uma sessão expirada é apagada da memória.
- **FR4.6** Só há uma sessão ativa por conta (decisão da pessoa sobre R-02).
  - Um novo login na mesma conta invalida a sessão anterior no servidor; quem usava a sessão anterior recebe 401 na próxima operação e volta ao login.
  - Abas do mesmo navegador compartilham a mesma sessão, porque compartilham o cookie.
  - Os limites de FR4.4 continuam: 15 minutos sem uso e 8 horas no total.
  - Verificação: teste unitário que entra duas vezes na mesma conta e confere que o primeiro identificador passa a dar 401 e o segundo funciona.
- **FR4.5** A conta da sessão é sempre a do identificador guardado no servidor. Nenhuma operação aceita um id ou número de conta enviado pelo cliente como prova de quem a pessoa é.

### FR5. Senhas

- **FR5.1** O servidor guarda só um hash próprio para senhas, com salt único por conta, feito com Argon2id (A7). A senha em texto nunca é guardada.
- **FR5.2** A senha, a confirmação, o hash e o identificador de sessão nunca aparecem em logs, respostas da API, mensagens de erro, histórico ou documentação de exemplo.
  - Os logs de recusa de transferência continuam, sem dados de autenticação.
  - Verificação: revisão dos pontos de log e um teste que confere que a resposta do cadastro não tem senha nem hash.

### FR6. Transferência

- **FR6.1** A origem é sempre a conta da sessão autenticada. A interface não tem seletor de origem, e o servidor não aceita `fromAccountId`, nem qualquer campo de origem, vindo do cliente. Um campo de origem no corpo é recusado como campo desconhecido.
- **FR6.2** A pessoa informa o número da conta de destino (8 dígitos). A agência `000-1` aparece fixa ao lado.
- **FR6.3** Antes de enviar, a interface pede ao servidor o titular do destino pelo número. O servidor só responde para uma sessão válida e devolve o nome do titular e a agência de um destino ativo.
  - Número inexistente e conta encerrada recebem a mesma resposta genérica de conta indisponível, com o mesmo status, código e mensagem (decisão da pessoa sobre R-03). A interface mostra essa resposta num popup.
  - A própria conta da sessão como destino recebe um erro próprio, "A conta de destino deve ser diferente da origem."
  - A busca não devolve saldo, UUID nem dados além do nome e da agência.
  - Verificação: teste que compara as respostas para número inexistente e para conta encerrada.
- **FR6.4** A revisão mostra:
  - a origem (nome e número da conta da sessão);
  - o nome do titular de destino;
  - a agência;
  - o número da conta de destino;
  - o valor.

  "Confirmar" envia e "Cancelar" volta ao formulário. Nenhum saldo muda antes de confirmar.
- **FR6.5** Na confirmação, o servidor valida de novo, dentro da mesma operação atômica:
  - o destino existe e está ativo;
  - o destino é diferente da origem;
  - a origem está ativa;
  - o valor é válido;
  - há saldo suficiente;
  - o destino não passa do limite.

  Só então debita e credita. Nada muda numa recusa.
- **FR6.6** A `Idempotency-Key` continua obrigatória, com o comportamento aprovado:
  - um reenvio com a mesma chave e os mesmos dados devolve a transferência original sem mudar saldos;
  - a mesma chave com dados diferentes é recusada;
  - depois de uma falha de comunicação, a interface reenvia com a mesma chave.

  A chave vale por conta de origem (A8): a mesma chave usada por outra conta não devolve a transferência alheia.
- **FR6.7** Os erros de transferência continuam em popups Star Bank, com foco acessível:
  - destino indisponível (inexistente ou encerrado, com a mesma mensagem, FR6.3) foca o número de destino;
  - destino igual à origem foca o número de destino;
  - saldo insuficiente foca o valor;
  - sessão expirada leva ao login.

### FR7. Conta, extrato e encerramento

- **FR7.1** O saldo e os dados da conta (titular, agência, número, data de abertura, situação) vêm só da conta da sessão.
- **FR7.2** O extrato mostra só as transferências em que a conta da sessão é origem ou destino. A outra parte aparece pelo nome e número da conta, sem UUID. Uma transferência por id só é devolvida se a conta da sessão fizer parte dela.
- **FR7.3** Encerramento: a regra aprovada continua (só com saldo zero; encerramento lógico; histórico preservado; confirmação antes).
  - Agora só se encerra a conta da sessão; a tela não oferece seletor de conta.
  - Encerrar não pede a senha de novo. Exige sessão válida e a confirmação que já existe na interface (decisão da pessoa sobre R-04).
  - Depois de encerrar, a sessão continua em modo somente leitura (A9).
  - Uma conta encerrada só consulta saldo e extrato e sai. Ela não transfere nem encerra de novo; o servidor recusa as duas coisas mesmo numa chamada direta.
- **FR7.4** Nenhuma rota permite consultar ou alterar uma conta arbitrária por UUID (decisão da pessoa sobre R-01):
  - as listas públicas de todas as contas (`GET /accounts`) e de todas as transferências (`GET /transfers`) saem;
  - as rotas por UUID de conta (`GET /accounts/{id}`, `GET /accounts/{id}/transfers`, `POST /accounts/{id}/close`) saem;
  - saldo, extrato e encerramento passam a valer só para a conta da sessão;
  - o detalhe de uma transferência só devolve uma transferência de que a conta autenticada faça parte. Para qualquer outra, a resposta é a mesma de uma transferência inexistente.

  Contract Design define os caminhos exatos.
  - Verificação: chamada direta (curl) a cada rota antiga, que já não existe (404), e às rotas novas sem sessão (401); detalhe de uma transferência de outras contas com a sessão de uma terceira (mesma resposta de inexistente).

### FR8. Interface

- **FR8.1** As telas passam a ser:
  - login (inicial);
  - cadastro;
  - menu;
  - saldo;
  - transferência (formulário, revisão, comprovante);
  - extrato;
  - encerrar conta.

  A tela de escolha de conta (`screen-accounts`) sai, porque o login a substitui. O cadastro continua acessível só a partir do login (A10).
- **FR8.2** O visual aprovado na renovação continua:
  - Bootstrap 5.3.9 e Bootstrap Icons locais, cartões e botões nos mesmos papéis;
  - anel de foco âmbar de 3 px com halos;
  - alvos de 48 px, sem rolagem horizontal de 320 a 1280 px;
  - contraste AA e movimento reduzido.

  As telas novas usam os mesmos estilos.
- **FR8.3** Os campos de senha usam `type="password"`, com `autocomplete="current-password"` no login e `autocomplete="new-password"` no cadastro. O botão de mostrar ou ocultar a senha tem texto visível e `aria-pressed`, como o botão do olho do saldo.
- **FR8.4** Os erros de cadastro e login aparecem em popups Star Bank, com o foco devolvido ao campo certo:
  - nome ou saldo inválido;
  - senha fora do formato;
  - confirmação diferente;
  - credenciais inválidas;
  - falha de comunicação.

### FR9. Documentação e roteiros

- **FR9.1** O `docs/openapi.yaml` descreve as rotas novas e alteradas, o cookie de sessão, os códigos de erro novos e as respostas 401.
- **FR9.2** O README explica:
  - como rodar com a aplicação vazia;
  - como criar contas fictícias e entrar;
  - que tudo se perde ao reiniciar;
  - a regra da senha;
  - as rotas.

  As menções às contas de exemplo saem.
- **FR9.3** O roteiro de concorrência (`scripts/concurrency-check.ts`, `npm run check:concurrency`) cria as próprias contas pela API, entra nelas e dispara as transferências com sessões. Ele continua conferindo que a soma dos saldos não muda e que não há saldo negativo.
- **FR9.4** Os testes que dependem das contas de exemplo passam a criar os próprios dados fictícios.
- **FR9.5** As mensagens de erro são revisadas para esta mudança (decisão da pessoa sobre R-06):
  - as mensagens novas de cadastro, login, sessão terminada, destino indisponível e destino igual à origem ficam nos popups Star Bank, na tabela de erros do README e no OpenAPI;
  - as mensagens que citavam seletor de conta, UUID ou contas de exemplo saem ou são reescritas;
  - os testes de `error-dialogs.test.js` cobrem os textos novos.
  - Verificação: revisão do catálogo de mensagens (`public/error-dialogs.js`, `src/errors/domain-error.ts`, README e OpenAPI) contra esta lista, mais os testes dos textos.
- **FR9.6** Verificações obrigatórias desta mudança (decisão da pessoa sobre R-06). Cada uma vira um teste unitário com `node:test` ou um passo de verificação manual, sem CI e sem cobertura mínima:
  - cadastro;
  - login com sucesso e com falha nos três casos (FR3.3);
  - logout (FR4.3);
  - expiração da sessão com relógio simulado (FR4.4);
  - sessão única por conta (FR4.6);
  - acesso a todas as rotas protegidas sem sessão, com sessão inválida e com sessão de outra conta (NFR3);
  - rotas antigas por UUID removidas (FR7.4);
  - busca de destino indisponível (FR6.3);
  - transferência com revisão, confirmação, cancelamento e reenvio idempotente (FR6.4 a FR6.6);
  - encerramento e modo somente leitura (FR7.3);
  - mensagens de erro atualizadas (FR9.5).

## Requisitos não funcionais

- **NFR1 (custo do hash)** O Argon2id usa parâmetros dentro das recomendações da OWASP para Argon2id, no mínimo 19 MiB de memória, 2 iterações e paralelismo 1, com salt aleatório de pelo menos 16 bytes. O tempo de um hash na máquina local fica abaixo de 1 segundo.
  - Verificação: teste que confere os parâmetros codificados no hash e mede um hash.
- **NFR2 (sessão)** O identificador de sessão tem pelo menos 256 bits de um gerador criptográfico. O cookie tem `HttpOnly`, `SameSite=Strict` e `Path=/`. O servidor troca a sessão a cada login, sem reaproveitar um identificador anterior.
  - Verificação: inspeção do cabeçalho `Set-Cookie` e teste unitário do gerador.
- **NFR3 (autorização)** Toda rota da conta, do extrato, da transferência, da busca de destino e do encerramento responde 401 sem sessão válida, e nunca devolve dados de outra conta.
  - Verificação: uma chamada direta (curl) a cada rota sem cookie, com cookie inválido, com cookie expirado e com uma sessão de outra conta.
- **NFR4 (mensagem genérica)** O login com número inexistente e com senha errada produz respostas idênticas em status, código e corpo (FR3.3).
- **NFR5 (sem segredos em log)** Nenhuma linha de log contém a senha, a confirmação, o hash ou o identificador de sessão (FR5.2).
- **NFR6 (preservação)** Os testes e verificações que valem para o visual e o encerramento continuam passando, ajustados só no que esta mudança troca (seletores de conta, contas de exemplo): rolagem, alvos, foco, contraste, movimento reduzido, regras de encerramento e idempotência.
- **NFR7 (tipo do corpo)** Todo endpoint que recebe corpo JSON exige o cabeçalho `Content-Type: application/json`. Isso inclui cadastro, login, busca de destino se ela usar corpo e transferência; Contract Design dá a lista final.
  - Um pedido sem esse cabeçalho, ou com um tipo incompatível (por exemplo `text/plain`, `application/x-www-form-urlencoded` ou `multipart/form-data`), é recusado antes de qualquer efeito, com o comportamento atual do leitor de corpo (`jsonBody`): 400 `INVALID_JSON`, no formato `{ error, code }`.
  - Os endpoints sem corpo mantêm o comportamento explicitamente definido: não exigem `Content-Type` e ignoram um corpo enviado, como o encerramento faz hoje. Contract Design marca cada endpoint como "com corpo JSON" ou "sem corpo".
  - Esta exigência é uma das camadas contra requisições forjadas de outros sites (A4), não uma proteção completa sozinha.
  - Verificação: teste unitário e chamada direta (curl) a cada endpoint com corpo, enviando sem `Content-Type`, com `text/plain` e com `application/x-www-form-urlencoded`. Todas as chamadas devem receber 400 `INVALID_JSON`, sem conta criada, sessão aberta ou saldo alterado. Uma chamada a um endpoint sem corpo, enviando um corpo qualquer, deve seguir o comportamento definido para ele.

## Restrições

- Só dados fictícios e dinheiro simulado. Nada de banco real, pagamento real, credenciais reais ou serviços bancários reais (memória do projeto).
- Dados só na memória do processo Node.js. Sem banco de dados, Redis, arquivos de dados ou serviços externos.
- Sem CI, sem cobertura mínima e sem deploy (prática da equipe). Testes unitários simples com `node:test` mais verificações manuais.
- Formato de erro `{ error, code }` em todas as respostas de erro.
- Valores em centavos inteiros. Débito e crédito atômicos. `Idempotency-Key` obrigatória. Recusa de saldo insuficiente e de origem igual ao destino (memória do projeto).
- CORS continua desligado: interface e API na mesma origem.
- Sem React ou Vue: a interface continua em módulos ES servidos de `public/`, com o visual aprovado.
- Sem commit e sem push.

## Suposições

- **A1. Número da conta com 8 dígitos**, como a pessoa sugeriu. Pode começar com zero, por exemplo `04815162`, porque é texto.
- **A2. Data de abertura** no formato `AAAA-MM-DD`, calculada no fuso do servidor. O instante exato continua guardado em `createdAt`, em UTC.
- **A3. Verificação de hash simulada no login**, para que o tempo de resposta não revele se a conta existe. Vale para formato inválido, número inexistente e senha incorreta (FR3.3, decisão da pessoa sobre R-05). É uma medida simples, sem garantia contra medições finas.
- **A4. Sessão em cookie, sem `Secure`.** O cookie não usa `Secure`, porque a aplicação roda só em `http://127.0.0.1`; o README avisa que um uso fora da máquina local exigiria HTTPS e `Secure`. A proteção contra requisições forjadas de outros sites (CSRF) combina várias camadas: o cookie com `SameSite=Strict`, interface e API na mesma origem e sem CORS, e a exigência de `Content-Type: application/json` nos endpoints com corpo JSON (NFR7). Nenhuma dessas camadas sozinha é proteção completa contra CSRF, e o cabeçalho de `Content-Type` em particular não é.
- **A5. Códigos de erro novos** como `UNAUTHENTICATED` (401, sem sessão ou sessão expirada), `INVALID_CREDENTIALS` (401, login) e `INVALID_PASSWORD` (400, formato da senha). Os nomes finais ficam para Contract Design.
- **A6. Expiração da sessão:** 15 minutos sem uso e 8 horas no máximo. A pessoa não deu valores.
- **A7. Argon2id por biblioteca.** O Node.js 22, exigido pelo projeto, não tem Argon2id embutido, então será preciso uma dependência nova. A biblioteca exata e os parâmetros ficam para NFR Design e aparecem no plano de código para aprovação, antes de qualquer instalação.
- **A8. Chave de idempotência por conta de origem**, para que uma conta não consiga ler a transferência de outra usando a mesma chave.
- **A9. Depois de encerrar a conta, a sessão continua** em modo somente leitura (saldo, extrato e sair), em vez de terminar sozinha.
- **A10. Cadastro só a partir do login.** A opção "Criar conta fictícia" do menu sai, porque criar outra conta dentro da sessão de alguém não faz sentido num caixa eletrônico. O cadastro continua no link "Não tem conta? Criar conta".
- **A11. Sem limite de tentativas de login.** A prática da equipe não usa rate limiting. O risco de adivinhação fica reduzido pelo custo do Argon2id e pela senha de 14 caracteres alfanuméricos (cerca de 83 bits). Fica registrado como risco aceito de uma simulação local; a pessoa pode pedir um limite na revisão.
- **A12. As respostas da API mostram o número da conta, não o UUID.** O UUID interno continua existindo como chave em memória, mas não serve para identificar nem autorizar ninguém.

## Riscos aceitos

- **RA1. Descoberta de contas ativas por tentativa** (decisão da pessoa sobre R-03). A confirmação precisa mostrar o titular de um destino ativo, então alguém autenticado pode descobrir contas ativas e o nome dos titulares tentando números de 8 dígitos. Inexistente e encerrada recebem a mesma resposta, o que esconde a diferença entre elas. O risco vale só para esta simulação local com dados fictícios.
- **RA2. Sem limite de tentativas de login** (A11). Risco aceito da simulação local, reduzido pelo custo do Argon2id e pela senha de 14 caracteres.

## Fora do escopo

- Recuperação ou troca de senha, bloqueio de conta, autenticação em dois fatores e sessões simultâneas em vários dispositivos (só uma sessão ativa por conta, FR4.6).
- Pedir a senha de novo para encerrar a conta (FR7.3).
- Mais de uma agência ou agência editável.
- Persistência, banco de dados, Redis, CI, deploy e HTTPS.
- Limite de tentativas de login (A11).
- Painel de administração e listagem pública de contas.

## Perguntas em aberto

Nenhuma que bloqueie. As escolhas não fixadas pelo pedido estão em A1 a A12 para sua revisão.
