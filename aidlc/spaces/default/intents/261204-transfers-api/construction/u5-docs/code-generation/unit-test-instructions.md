# Instruções de Teste — U5 `u5-docs`

## Postura

A U5 só cria documentação, sem lógica de execução, então não tem testes unitários (regra do projeto: testes unitários opcionais só das regras centrais, sem testes de integração HTTP, sem cobertura mínima e sem CI). A verificação é manual.

## Ferramenta

- `curl.exe` no PowerShell (e `curl` no Bash, quando disponível) contra a aplicação local.
- Prettier, já instalado, para a formatação.
- Nenhuma dependência nova.

## Como verificar este Unit

Da raiz do projeto:

```bash
npx prettier --check README.md docs/openapi.yaml
```

Depois, com a aplicação recém-iniciada por `npm run dev`, executar em ordem o roteiro de curl do README e conferir o status e o trecho de corpo de cada passo.

## Testes

| Arquivo | Regras | Testes |
|---|---|---|
| (nenhum) | BR1.1 a BR1.8 verificadas à mão pelo roteiro do README e pela comparação com o contrato | 0 |

## Metas de cobertura

Nenhuma. A regra do projeto não define cobertura mínima.

## Dublês e dados de teste

- Nenhum dublê: os exemplos usam a aplicação real, recém-iniciada, com as três contas de exemplo.
- A conta criada no roteiro (`Teste Docs`) e as transferências somem ao reiniciar a aplicação.
