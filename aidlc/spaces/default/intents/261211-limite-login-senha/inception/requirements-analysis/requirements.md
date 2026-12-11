# Requisitos: limite de tentativas de login, política de senha e nome do titular

## Análise da intenção

A pessoa quer reforçar a segurança do login do caixa eletrônico Star Bank sem refazer o que a tarefa `261210-cadastro-login` construiu. A mudança tem três partes:
- um limite temporário, em memória, para tentativas repetidas de login, que corte rajadas e o custo de muitas verificações Argon2id sem revelar se uma conta existe;
- uma política de senha nova no cadastro: de 12 a 64 caracteres, com pelo menos um símbolo de pontuação, aceitando frases secretas com espaço e acento;
- uma regra explícita para os caracteres do nome do titular.

A mudança é aditiva. Continuam valendo, sem mudança, as decisões aprovadas de sessão no servidor, Argon2id com os mesmos parâmetros, resposta genérica para login inválido, `Cache-Control: no-store` e isolamento entre contas.

- **Tipo:** melhoria de segurança em API, backend e interface (brownfield).
- **Complexidade:** moderada.
- **Profundidade:** Standard.

Fontes:
- o pedido da pessoa e as decisões tomadas depois da proposta inicial (`project-description.json`);
- as respostas Q1 a Q3 em `requirements-analysis-questions.md`;
- os requisitos, o contrato e o desenho de segurança da tarefa `261210-cadastro-login`;
- o código atual de `src/` e `public/`, lido diretamente.

A regra de senha desta mudança é uma decisão específica deste projeto acadêmico. Ela não é uma exigência universal do mercado: a orientação atual do NIST (SP 800-63B) privilegia o comprimento e desaconselha regras de composição. A pessoa escolheu exigir um símbolo mesmo assim, e a documentação deve dizer isso.

## Requisitos funcionais

### FR1. Política de senha no cadastro

- **FR1.1** A senha tem de 12 a 64 caracteres. O tamanho é contado assim, na interface e no servidor:
  1. a senha é normalizada em Unicode NFC (FR1.5);
  2. conta-se cada ponto de código Unicode da forma normalizada, sem agrupar nada. Uma letra acentuada em forma composta conta 1, um emoji simples conta 1, e um emoji composto conta todos os pontos de código que o formam (a família 👨‍👩‍👧 conta 5: três pessoas e dois juntores de largura zero; uma bandeira conta 2).

  A interface (`public/password-rules.js`) e o servidor usam a mesma regra, para que uma senha aceita num lado nunca seja recusada no outro.
  - Verificação: testes no servidor e na interface, com os mesmos casos:
    - 11, 12, 64 e 65 caracteres;
    - uma senha de 12 caracteres com um emoji simples;
    - uma senha com a família 👨‍👩‍👧, que conta 5;
    - uma senha com letra acentuada em forma decomposta (NFD), que conta 1 por letra depois da normalização.
- **FR1.2** A senha tem pelo menos um dos 32 símbolos de pontuação do teclado padrão (ASCII): `! " # $ % & ' ( ) * + , - . / : ; < = > ? @ [ \ ] ^ _ { | } ~` e o acento grave (resposta Q1). O espaço é permitido, mas não conta como símbolo. Pontuação Unicode fora dessa lista, como `¿` ou `€`, é aceita como caractere comum, mas não conta como o símbolo obrigatório.
  - Verificação: teste que aceita `D3f!Ne$10t0k` e `minha frase secreta!`, e recusa `minha frase secreta` (só espaços) e `minha frase secreta¿` (sem símbolo da lista).
- **FR1.3** Além do símbolo, a senha aceita qualquer caractere visível: letras com ou sem acento, números, espaços (inclusive nas pontas) e emoji (resposta Q2). São recusados os caracteres de controle (categoria Unicode Cc, como quebra de linha, tabulação e `\u0000`) e os separadores de linha e de parágrafo `U+2028` e `U+2029`.
  - Verificação: teste que aceita `ação rápida, sem pressa!` e recusa uma senha válida com uma quebra de linha no meio.
- **FR1.4** Não há outra exigência de composição: maiúsculas, minúsculas e números não são obrigatórios.
- **FR1.5** A senha é normalizada em Unicode NFC antes da validação, da comparação com a confirmação e do hash. Ela nunca passa por `trim`. Assim, a mesma frase digitada com acentos compostos de jeitos diferentes é a mesma senha.
  - Verificação: teste que cadastra com `"café!"` em forma decomposta (NFD), completado até 12 caracteres, e entra com a forma composta (NFC).
- **FR1.6** A confirmação é comparada com a senha depois da normalização NFC de ambas. A ordem de D8 continua: nome, saldo, formato da senha e confirmação.
- **FR1.7** Uma senha fora da regra é recusada com 400 `INVALID_PASSWORD` e a mensagem "A senha precisa ter de 12 a 64 caracteres e pelo menos um símbolo de pontuação, como ! ? . , @ ou #." Nada é guardado.
- **FR1.8** A interface aplica a mesma regra antes de enviar o cadastro (`public/password-rules.js`), com o popup e o foco atuais (cenário E22). O texto de ajuda do campo de senha descreve a regra nova. O servidor confere de novo.
  - Verificação: testes de `password-rules.test.js` com os mesmos casos de FR1.1 a FR1.5 e de `error-dialogs.test.js` com a mensagem nova.

A regra de FR1.1 a FR1.3 vale **só no cadastro**. O login segue FR2.

### FR2. Login sem a regra de composição

- **FR2.1** O login não aplica a regra de composição de FR1. Uma senha não é recusada no login por tamanho, por falta de símbolo nem por ter caracteres que o cadastro recusaria. Qualquer texto enviado no campo `password`, dentro do limite atual de 100 kB do corpo, segue para a verificação.
- **FR2.2** A senha enviada no login é normalizada em NFC e então verificada contra o hash Argon2id guardado da conta. Ela nunca passa por `trim`.
- **FR2.3** A única checagem de formato que continua no login é a do número da conta (8 dígitos). Um número fora do formato e um número inexistente são verificados contra o hash simulado, como hoje. As três falhas de D3 continuam com status, código e corpo idênticos: número fora do formato, número inexistente e senha errada.
  - Verificação: o teste atual de D3, mais um teste em que uma senha sem símbolo e com 8 caracteres chega à verificação contra o hash real da conta (ela recebe 401 por estar errada, não por estar fora da regra).
- **FR2.4** O formulário de login da interface não aplica a regra de FR1. Ele envia a senha digitada como hoje, e a interface só confere que o campo não está vazio.

### FR3. Limite temporário de tentativas de login

- **FR3.1** **Limite por número.** Para cada número de conta informado com 8 dígitos, conta-se as falhas de login (FR3.5) numa janela de 15 minutos que começa na primeira falha. Ao chegar a 5 falhas na janela, toda tentativa com esse número é recusada até o fim da janela. Depois disso a contagem recomeça do zero.
  - Verificação: teste com relógio simulado em que a 5ª falha bloqueia, a 6ª tentativa é recusada com 429 e, aos 15 minutos da primeira falha, o login correto volta a funcionar.
- **FR3.2** **Limite global.** Conta-se todas as falhas de login, de qualquer número ou formato, numa janela de 1 minuto que começa na primeira falha. Ao chegar a 20 falhas na janela, toda tentativa de login, inclusive com senha correta, é recusada até o fim da janela.
  - Verificação: teste com 20 números diferentes, um por falha, em que a 21ª tentativa é recusada com 429 e, ao fim do minuto, volta a funcionar.
- **FR3.3** **Antes de qualquer custo.** A checagem do limite roda antes de procurar a conta e antes de qualquer verificação Argon2id. Uma tentativa recusada pelo limite não procura a conta, não verifica hash e não mexe em sessão nenhuma.
  - Verificação: teste com verificador espião em que a tentativa bloqueada não chama `verify`.
- **FR3.4** **Sem revelar a conta.** O limite usa o texto do número informado, exista a conta ou não. Um número inexistente e um número de conta existente acumulam falhas, bloqueiam e respondem exatamente do mesmo jeito.
  - Verificação: teste que compara status, corpo e `Retry-After` do 429 para um número existente e para um inexistente nas mesmas condições.
- **FR3.5** **O que conta como falha.** Contam os três casos de 401 `INVALID_CREDENTIALS` de D3. Um número fora do formato de 8 dígitos conta só para o limite global. Não contam:
  - corpo estrutural inválido (400 `INVALID_JSON` ou `VALIDATION_ERROR`);
  - as próprias respostas 429, que não estendem nem renovam a janela;
  - erros internos (500).
- **FR3.6** **Login com sucesso.** Um login correto apaga a contagem daquele número. Ele não reduz a contagem global.
- **FR3.7** **Resposta da recusa.** A recusa responde:
  - status 429, código `TOO_MANY_LOGIN_ATTEMPTS` e a mensagem "Muitas tentativas de entrar. Aguarde alguns minutos e tente de novo.", no formato `{ error, code }`;
  - o cabeçalho `Retry-After` com o número inteiro de segundos até o fim do bloqueio, arredondado para cima e no mínimo 1. Quando os dois limites se aplicam, vale o maior;
  - `Cache-Control: no-store`, como toda resposta de `POST /session`.
  - Verificação: teste da rota que confere status, código, mensagem, `Retry-After` e `no-store`.
- **FR3.8** **Bloqueio só temporário.** Nenhum bloqueio é permanente. Passado o fim da janela, o número e o login global voltam ao normal sem nenhuma ação.
- **FR3.9** **Memória limitada.** Os contadores ficam só na memória do processo e somem ao reiniciar.
  - **Expiração:** cada entrada da tabela por número expira ao fim da sua janela de 15 minutos, contada da primeira falha, esteja ela travada ou não.
  - **Limpeza antes de inserir:** a cada tentativa de login, antes de criar ou atualizar qualquer entrada, todas as entradas vencidas são apagadas.
  - **Capacidade:** a tabela tem no máximo 10 000 entradas. Se, depois da limpeza, ela ainda estiver cheia e um número novo precisar de entrada, sai a entrada não travada mais antiga.
  - **Trava ativa preservada:** uma entrada travada (5 falhas e ainda dentro da janela) nunca é removida para dar lugar a outra. Se todas as entradas da tabela estiverem travadas, o número novo não ganha entrada própria, e sua falha conta só para o limite global.
  - **Por que a tabela fica abaixo da capacidade:** só uma falha cria ou atualiza uma entrada, e o limite global deixa passar no máximo 20 falhas por minuto. Numa janela de 15 minutos isso dá no máximo 300 entradas vivas ao mesmo tempo, bem abaixo de 10 000. A capacidade e a regra de evicção são só uma trava de segurança, que o uso normal nunca alcança.
  - Verificação:
    - teste que confere que uma entrada vencida some antes de uma inserção;
    - teste que enche a tabela com a capacidade reduzida no teste e confere que ela não passa do limite e que a entrada não travada mais antiga é a que sai;
    - teste com a tabela cheia só de entradas travadas, em que todas as travas continuam valendo depois de uma falha com um número novo.
- **FR3.10** **Relógio injetável.** O módulo do limite lê a hora por uma função trocável nos testes e tem uma função para zerar o estado, como o serviço de sessões.
- **FR3.11** **Log.** Uma recusa pelo limite grava só `Login recusado {"code":"TOO_MANY_LOGIN_ATTEMPTS"}`, sem o número informado, a senha ou o cookie.
- **FR3.12** **Interface.** Uma resposta 429 no login abre um popup Star Bank com a mensagem de FR3.7 e devolve o foco ao número da conta. O campo da senha é limpo, como nas outras falhas.
  - Verificação: teste de `error-dialogs.test.js` com o cenário novo, e verificação no navegador.

### FR4. Nome do titular

- **FR4.1** O nome continua com 1 a 100 caracteres depois de remover os espaços das pontas, contados como hoje. Nenhuma outra regra do nome muda.
- **FR4.2** O nome não pode ter caracteres de controle (categoria Unicode Cc, como quebra de linha, tabulação e `\u0000`) nem os separadores de linha e de parágrafo `U+2028` e `U+2029`. Um nome com algum deles é recusado com 400 `VALIDATION_ERROR` e a mensagem "O campo holderName não pode ter caracteres de controle, como quebra de linha ou tabulação." (resposta Q3).
- **FR4.3** Todo o resto continua aceito: letras com acento de qualquer idioma, números, espaços, hífen, apóstrofo (`'` e `’`), ponto, vírgula e outros símbolos.
  - Verificação: teste que aceita `José da Silva-Araújo`, `Maria D'Ávila`, `Ana O’Neil`, `J. R. Souza, Jr.` e `Zoë Ñúñez`, e recusa um nome com quebra de linha, um com tabulação, um com `U+2028` e um com `U+2029`.
- **FR4.4** A interface aplica a mesma regra antes de enviar o cadastro, com o popup e o foco do nome (cenário E11).
  - Verificação: teste de interface com os mesmos casos de FR4.3.

### FR5. Documentação e testes

- **FR5.1** `docs/openapi.yaml`:
  - descreve a regra nova da senha no cadastro;
  - descreve a regra do nome;
  - acrescenta a resposta 429 em `POST /session`, com `Retry-After` e `NoStore`;
  - acrescenta `TOO_MANY_LOGIN_ATTEMPTS` ao enum de erros.
- **FR5.2** `README.md` e `docs/exemplos-curl.md` trocam a regra de 14 letras ou números pela regra nova e dizem que ela é específica do projeto.
  - Os exemplos de curl usam senhas que seguem a regra nova.
  - A tabela de erros ganha o 429.
  - A explicação do login descreve o limite de tentativas.
- **FR5.3** Todos os testes e o roteiro de concorrência (`scripts/concurrency-check.ts`) passam a usar senhas fictícias que seguem a regra nova, como `frase de teste do caixa!`.
- **FR5.4** O catálogo de mensagens (`public/error-dialogs.js`, `src/errors/domain-error.ts`, README, `docs/exemplos-curl.md` e OpenAPI) fica alinhado com FR1.7, FR3.7 e FR4.2.

## Requisitos não funcionais

- **NFR1 (`no-store`)** Toda resposta de `POST /session`, inclusive 400, 401, 429 e 500, leva `Cache-Control: no-store`.
  - Verificação: teste da rota e verificação com curl de uma resposta de sucesso, uma 401 e uma 429.
- **NFR2 (sem revelar a conta)** Para quem chama a API, um número inexistente e um número de conta existente são indistinguíveis em status, código, corpo e `Retry-After`, tanto na 401 quanto na 429.
- **NFR3 (custo do Argon2id)** Os parâmetros do Argon2id não mudam (19 MiB, 2 iterações, paralelismo 1, salt de 16 bytes). Uma tentativa bloqueada não roda nenhum hash. No cadastro, o teto de 64 caracteres limita o tamanho do texto que vai para o hash. No login, o texto verificado continua limitado só pelo limite de 100 kB do corpo (FR2.1). O custo do Argon2id vem sobretudo da memória e das iterações, não do tamanho da senha.
- **NFR4 (memória limitada)** A tabela do limite por número tem no máximo 10 000 entradas, e nenhuma entrada vive mais de 15 minutos depois da primeira falha.
- **NFR5 (sem segredos em log)** Nenhuma linha de log nova contém a senha, o número informado, o cookie ou o identificador de sessão.
- **NFR6 (preservação)** Os testes e as verificações atuais continuam passando. Eles são ajustados só onde a senha de teste ou a regra de senha mudam. Sessão, idempotência, isolamento entre contas, encerramento e visual não mudam.
- **NFR7 (sem dependência nova)** Nenhuma dependência nova nem serviço externo. Nenhuma senha sai da máquina.

## Restrições

- Simulação acadêmica local, com dados fictícios e sem dinheiro real (memória do projeto).
- Tudo em memória, sem banco de dados, Redis, arquivo ou serviço externo.
- Sem CI, sem cobertura mínima e sem deploy. Testes unitários com `node:test`, mais verificações manuais (prática da equipe).
- Formato de erro `{ error, code }` em todas as respostas de erro.
- Sem commit e sem push. Trabalho na branch `feature/limite-login-senha`.

## Suposições

- **A1. Janela fixa a partir da primeira falha.** Cada janela começa na primeira falha e dura o tempo inteiro (15 minutos por número, 1 minuto global). Ela não desliza a cada falha nova.
- **A2. O bloqueio global vale para todos.** Durante o bloqueio global, até um login com senha correta recebe 429. A pessoa aceitou o bloqueio temporário.
- **A3. Sem limite por IP.** O servidor escuta só em `127.0.0.1`, então todo pedido vem do mesmo endereço e um limite por IP equivaleria ao limite global.
- **A4. Caracteres recusados.** Na senha do cadastro e no nome do titular, são recusados a categoria Unicode Cc e os separadores `U+2028` e `U+2029`. Os caracteres invisíveis de formatação (categoria Cf, como o juntor de largura zero) continuam aceitos, para não recusar emoji compostos e nomes de alguns idiomas.
- **A5. Contagem do nome como hoje.** O limite de 100 caracteres do nome continua contado como o código atual conta, em unidades de texto do JavaScript, para não mudar outras regras do nome (FR4.1).
- **A6. Contas antigas.** Nenhuma conta sobrevive ao reinício, então não há migração de senhas no formato antigo.
- **A7. A mensagem do 429 não diz o tempo.** O tempo de espera vai só no cabeçalho `Retry-After`. A interface diz "alguns minutos", porque o tempo pode ser de até 15 minutos.

## Riscos aceitos

- **RA1. Bloqueio de propósito.** Alguém pode bloquear o número de outra pessoa por até 15 minutos, ou todos os logins por até 1 minuto. É o preço de não ter bloqueio permanente nem identificação por IP numa simulação local. Encher a tabela para apagar a trava de alguém não funciona: uma trava ativa nunca é removida por evicção, e o limite global mantém a tabela abaixo de 300 entradas (FR3.9).
- **RA2. Tempo da resposta bloqueada.** A resposta 429 é mais rápida que uma 401, porque não roda o hash. Isso mostra que o número está bloqueado, mas não mostra se a conta existe (NFR2).
- **RA3. Cadastro sem limite.** O cadastro também roda o Argon2id e continua sem limite de tentativas.
- **RA4. A regra de símbolo não garante força.** Exigir um símbolo tende a gerar padrões previsíveis, como pôr `!` no fim. A regra é uma escolha deste projeto (Análise da intenção).

## Fora do escopo

- Limite por IP, CAPTCHA, bloqueio permanente de conta e limite de tentativas no cadastro.
- Lista de senhas vazadas ou óbvias.
- Troca e recuperação de senha.
- Qualquer mudança em sessão, transferência, extrato, encerramento ou visual além do que FR1 a FR5 pedem.

## Perguntas em aberto

Nenhuma. As escolhas não fixadas pelo pedido estão em A1 a A7 para sua revisão.
