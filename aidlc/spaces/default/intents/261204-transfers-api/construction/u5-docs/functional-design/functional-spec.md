# Especificação Funcional — U5 `u5-docs`

## Sources

- [unit-of-work](../../../inception/units-generation/unit-of-work.md): responsabilidades de U5
- [unit-of-work-story-map](../../../inception/units-generation/unit-of-work-story-map.md): US8.1 e US8.2 são de U5, alcançadas pela interface (quem lê a documentação)
- [stories](../../../inception/user-stories/stories.md): US8.1 e US8.2
- [requirements](../../../inception/requirements-analysis/requirements.md): FR8.1, FR8.2
- [contract-summary](../../../inception/contract-design/contract-summary.md): C1, C2, C3
- [entities](entities.md) e [rules](rules.md) desta etapa
- Respostas Q1 a Q4 em `functional-design-questions.md` [Q1] [Q2] [Q3] [Q4]

## Histórias que este Unit implementa

As histórias estão em [stories](../../../inception/user-stories/stories.md).

- **US8.1** (rodar e testar pelo README): todos os critérios.
- **US8.2** (consultar a especificação OpenAPI): todos os critérios.

## Arquivos

| Arquivo | Conteúdo | Regras |
|---|---|---|
| `docs/openapi.yaml` | cópia fiel do bloco OpenAPI de C1, C2 e C3, com a nota de BR1.4 em `info.description` [Q1] [Q4] | BR1.1 a BR1.4 |
| `README.md` | guia em português para instalar, rodar, chamar a API, usar a interface e rodar os testes opcionais [Q2] [Q3] | BR1.4 a BR1.8 |

## Estrutura do README

1. **Título e descrição:** API de transferências bancárias simulada, local, com dados fictícios e sem login.
2. **Requisitos:** Node.js 22 ou mais novo e npm.
3. **Instalar e rodar:** `npm install`; `npm run dev`; ou `npm run build` e `npm start`; endereço `http://127.0.0.1:3000`; variável `PORT`; escuta só em `127.0.0.1`; dados em memória que voltam às contas de exemplo ao reiniciar.
4. **Contas de exemplo:** Ana Souza, Bruno Lima e Carla Dias, com UUID e saldo.
5. **Endpoints:** tabela com método, caminho, o que faz e status de sucesso; formato de erro `{ error, code }`; link para `docs/openapi.yaml`.
6. **Exemplos de curl:** um roteiro numerado, para rodar em ordem a partir da aplicação recém-iniciada, com um exemplo por endpoint e uma recusa (`INSUFFICIENT_BALANCE` saindo de Carla); cada exemplo em Bash e em PowerShell com `curl.exe`, com o status e um trecho do corpo esperados (BR1.6) [Q2].
7. **Idempotência:** transferência com `Idempotency-Key`, reenvio com a mesma chave e a mesma chave com outro valor (409).
8. **Interface web:** abrir `http://127.0.0.1:3000/`; seções Contas, Transferência e Histórico; valores em reais no formato `123,45` [Q3].
9. **Testes opcionais:** comandos de U1 a U4 e do roteiro de envios simultâneos; sem cobertura mínima nem CI.
10. **Observações:** o caso do id com codificação percentual inválida (404 `NOT_FOUND`) [Q4].

## Fluxo — escrever e conferir a documentação

1. Copiar o bloco OpenAPI do contrato para `docs/openapi.yaml` e acrescentar a nota de BR1.4.
2. Escrever o README na estrutura acima.
3. Com a aplicação rodando, executar cada exemplo de curl do README, nas duas versões, e conferir status e corpo.
4. Comparar `docs/openapi.yaml` com o contrato: só a nota de BR1.4 pode ser diferente.

```mermaid
flowchart TD
  C["Contrato C1, C2 e C3"] --> O["docs/openapi.yaml"]
  O --> R["README.md"]
  R --> V["Rodar cada exemplo de curl"]
  V --> OK["Documentação conferida"]
```

Texto alternativo: o contrato vira a especificação; o README aponta para ela; os exemplos do README são executados contra a aplicação rodando.

## Diagrama de entidades (derivado de entities.md)

```mermaid
erDiagram
  README ||--|| OPENAPI_SPEC : "aponta para"
```

Texto alternativo: o README aponta para uma especificação OpenAPI.

## Resumo das regras (derivado de rules.md)

- Especificação: BR1.1, BR1.2 e BR1.3.
- Nota sobre codificação percentual inválida: BR1.4.
- README: BR1.5 a BR1.8.

## Como verificar

- **AC8.1.1:** num clone novo, seguir só o README até a aplicação responder em `http://127.0.0.1:3000/accounts`.
- **AC8.1.2:** com a aplicação recém-iniciada, copiar cada exemplo de curl do README, em Bash e em PowerShell, e conferir o status e o corpo descritos.
- **AC8.1.3:** achar no README a transferência com `Idempotency-Key` e o reenvio com a mesma chave, e executá-los.
- **AC8.2.1 a AC8.2.3:** abrir `docs/openapi.yaml` num visualizador OpenAPI (por exemplo o Swagger Editor online, colando o conteúdo) e conferir as sete operações, os corpos, os códigos de erro e o `Idempotency-Key` obrigatório.

## Assumptions & Open Questions

- [assumption] Os exemplos de curl usam a porta 3000; quem usar outra porta com `PORT` troca o número nos exemplos.
