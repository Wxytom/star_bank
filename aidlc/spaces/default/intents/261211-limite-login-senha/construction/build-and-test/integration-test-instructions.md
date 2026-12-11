# Instruções de testes de integração

A prática do projeto não inclui testes de integração HTTP automatizados (memória do projeto e da equipe). As fronteiras principais desta mudança são verificadas de duas formas:
- **testes de rota em `src/app.test.ts`**, com pedido e resposta simulados e sem abrir porta (parte do comando do servidor de `unit-test-instructions.md`);
- **verificações manuais** contra a aplicação rodando localmente, com curl ou um navegador. Elas foram feitas neste Build and Test com um roteiro temporário, apagado depois.

## Preparação

1. `npm run dev` (servidor em `http://127.0.0.1:3000`).
2. Cada roteiro abaixo parte de um servidor recém-iniciado, porque os contadores do limite ficam na memória.
3. Use só dados fictícios.

## Fronteiras e o que conferir

### Cadastro (`POST /accounts`)

| Caso | Esperado |
|---|---|
| senha `frase de teste do caixa!` | 201 |
| senha antiga `Teste123Senha4` | 400 `INVALID_PASSWORD` com a mensagem de FR1.7 |
| nome com quebra de linha ou `U+2028` | 400 `VALIDATION_ERROR` com a mensagem de FR4.2 |
| senha com `U+2029` | 400 `INVALID_PASSWORD` |

### Login (`POST /session`)

| Caso | Esperado |
|---|---|
| login correto | 200, `Cache-Control: no-store`, um `Set-Cookie` |
| senha curta e sem símbolo | 401 `INVALID_CREDENTIALS` (não 400) |
| 5 falhas no mesmo número | 5 respostas 401 idênticas |
| 6ª tentativa, mesmo com a senha certa | 429 `TOO_MANY_LOGIN_ATTEMPTS`, mensagem de FR3.7, `Retry-After` inteiro até 900, `no-store`, sem `Set-Cookie` |
| corpo sem `password` ou JSON inválido com o número travado | 400 `VALIDATION_ERROR` ou `INVALID_JSON`, antes da 429 |
| número inexistente com 5 falhas | 429 com o mesmo corpo e a mesma faixa de `Retry-After` |
| 20 falhas globais no minuto | qualquer login, até correto ou fora do formato, recebe 429 com `Retry-After` até 60 |
| depois do fim da janela global | login correto volta a dar 200; o número travado continua com 429 até o fim dos 15 minutos |
| log do servidor | só `Login recusado {"code":"..."}`, sem número, senha nem cookie |

Exemplo com curl (PowerShell, `curl.exe`):

```
curl.exe -i -X POST http://127.0.0.1:3000/session -H "Content-Type: application/json" -d "{\"accountNumber\":\"12345678\",\"password\":\"errada!\"}"
```

Repita seis vezes; a sexta resposta é a 429 com `Retry-After`.

### Concorrência

```
npm run check:concurrency
```

Com o servidor rodando, as 100 transferências simultâneas continuam corretas com a senha nova do roteiro.

### Interface no navegador

Num navegador real (Edge ou Chrome), em `http://127.0.0.1:3000/`:
1. no cadastro, o texto de ajuda descreve a regra nova; uma senha antiga abre o popup E22 com a mensagem nova e devolve o foco à senha;
2. um nome com tabulação (colado no campo) abre o popup E11 com a mensagem dos caracteres de controle e devolve o foco ao titular;
3. um cadastro com senha da regra nova é aceito;
4. com um número travado, o login abre o popup E27, limpa a senha e devolve o foco ao número;
5. uma senha curta e sem símbolo no login vai ao servidor e recebe a mensagem genérica E24.

## Cobertura esperada

Não há meta de cobertura (prática da equipe).
