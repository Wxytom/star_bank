# Perguntas de Functional Design — U5 `u5-docs`

> A U5 cria o `README.md` e a especificação OpenAPI a partir dos contratos C1, C2 e C3 já aprovados, sem mudar nenhum comportamento. Já estão fixados e não entram aqui: o conteúdo de cada endpoint, os corpos, os códigos de erro, o cabeçalho `Idempotency-Key` obrigatório e os UUIDs fixos das contas de exemplo.

---

## Q1. Local e formato da especificação OpenAPI

Onde fica a especificação e em que formato?

A. `docs/openapi.yaml`, em YAML, OpenAPI 3.0.3, copiada fielmente do contrato aprovado (recomendado: o contrato já está em YAML 3.0.3, então a cópia é direta e fácil de comparar)
B. `openapi.json` na raiz do projeto, em JSON
X. Other (please specify)

[Answer]: A

---

## Q2. Shell dos exemplos de curl

Para qual terminal são escritos os exemplos de curl do README?

A. Cada exemplo em duas versões: Bash (Linux, macOS e Git Bash) e PowerShell com `curl.exe` (recomendado: o projeto é desenvolvido no Windows, e as aspas do JSON mudam entre os dois)
B. Só Bash
C. Só PowerShell com `curl.exe`
X. Other (please specify)

[Answer]: A

---

## Q3. Interface web no README

O README também explica como usar a interface web da U4?

A. Sim, uma seção curta: abrir `http://127.0.0.1:3000/` e o que cada seção da página faz (recomendado: a interface faz parte da entrega e é o jeito mais rápido de demonstrar)
B. Não, o README fala só da API
X. Other (please specify)

[Answer]: A

---

## Q4. Id com codificação inválida no caminho

Na U3 ficou registrado que um id com codificação percentual inválida no caminho (por exemplo `GET /transfers/%zz`) recebe 404 `NOT_FOUND`, e não o 400 `INVALID_ID` que o contrato descreve para ids mal formados. Como a documentação trata isso?

A. A especificação continua igual ao contrato e ganha uma nota curta, em `info.description` e no README, dizendo que um caminho com codificação percentual inválida recebe 404 `NOT_FOUND` (recomendado: documenta o comportamento real sem mudar o contrato nem o código)
B. Não mencionar
X. Other (please specify)

[Answer]: A

---
