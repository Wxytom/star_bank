# Resumo da Geração de Código — U5 `u5-docs`

## Arquivos

| Arquivo             | Ação  | O que faz                                                                                                                                                                                                                                                        |
| ------------------- | ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `docs/openapi.yaml` | criado | cópia fiel do bloco OpenAPI de C1, C2 e C3 de `contract-summary.md`, com uma frase a mais em `info.description` sobre id com codificação percentual inválida (`/transfers/%zz`) receber 404 `NOT_FOUND`                                                          |
| `README.md`         | criado | guia em português: aviso de simulação, requisitos, instalar e rodar (`PORT` em Bash e PowerShell), contas de exemplo, tabela dos sete endpoints e dos erros, roteiro de curl em 8 passos (Bash e PowerShell), idempotência, interface web, console, testes opcionais e observações |

## Regras cobertas

- BR1.1 a BR1.3: `docs/openapi.yaml` é cópia do contrato, com as sete operações e o `Idempotency-Key` obrigatório.
- BR1.4: frase em `info.description` e item em "Observações" do README.
- BR1.5: "Requisitos" e "Instalar e rodar".
- BR1.6: tabela de endpoints e roteiro de curl com saldos que resultam de cada passo (Ana 97500, Bruno 52500, Carla 0 depois do passo 4; recusa 422 `INSUFFICIENT_BALANCE` no passo 8).
- BR1.7: seção de idempotência com a chave `exemplo-idempotencia-001` (envio, reenvio idêntico, 409 e conferência em `GET /transfers`).
- BR1.8: seções "Interface web" e "Testes opcionais".
- NFR: só `127.0.0.1`, sem login nem `Authorization`, valores em centavos com o valor em reais em comentário, JSON só com ASCII, exemplo da linha `Transferência concluída`, navegadores e teclado.

## Resultados

- `npx prettier --check README.md docs/openapi.yaml`: todos os arquivos no estilo do Prettier.
- `npm run lint`: sem erros.
- Comparação de `docs/openapi.yaml` com o bloco do contrato: a única diferença é a frase acrescentada em `info.description` (e a quebra de linha final do arquivo).
- Os valores esperados dos exemplos foram derivados do código (contas de exemplo, controllers, serviços, logger).
- Execução ao vivo, feita depois pelo orquestrador: com a aplicação recém-iniciada, os 8 passos do roteiro e os passos A a D de idempotência, na versão PowerShell com `curl.exe`, deram exatamente os status, corpos e saldos do README (Ana 97500, Bruno 51500, Carla 1000 ao final; 422 `INSUFFICIENT_BALANCE`; 201 igual no reenvio; 409 `IDEMPOTENCY_KEY_CONFLICT`; duas transferências em `GET /transfers`). `GET /transfers/%zz` deu 404 `NOT_FOUND`, como diz a nota. A versão Bash não foi executada nesta máquina.

## Como verificar manualmente

Iniciar a aplicação (`npm run dev`) e executar o roteiro do README em ordem, em Bash e em PowerShell com `curl.exe`, conferindo o status e o trecho do corpo de cada passo; depois a seção de idempotência. Abrir `docs/openapi.yaml` num visualizador OpenAPI e conferir as sete operações.

## Alterações no plano depois da aprovação

- O passo "executar o roteiro de curl ao vivo" não foi feito pelo desenvolvedor; o orquestrador o executou depois (ver Resultados) e marcou o quadro do plano.
- Não há testes automatizados, como no plano.
