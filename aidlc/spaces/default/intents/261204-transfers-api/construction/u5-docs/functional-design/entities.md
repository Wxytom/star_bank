# Entidades — U5 `u5-docs`

## Sources

- [unit-of-work](../../../inception/units-generation/unit-of-work.md): U5 cria o `README.md` e a especificação OpenAPI, sem código de execução
- [contract-summary](../../../inception/contract-design/contract-summary.md): C1, C2 e C3 (a especificação aprovada em YAML 3.0.3)
- [requirements](../../../inception/requirements-analysis/requirements.md): FR8.1, FR8.2, FR6.3
- Respostas Q1 a Q4 em `functional-design-questions.md` [Q1] [Q2] [Q3] [Q4]

## Modelo (fonte de verdade)

```yaml
entities:
  - name: OpenApiSpec
    owner: U5 (documentação)
    description: Especificação OpenAPI da API, cópia fiel de C1, C2 e C3.
    attributes:
      - name: path
        type: caminho de arquivo
        required: true
        allowed_values: [docs/openapi.yaml]
      - name: format
        type: texto
        required: true
        allowed_values: [YAML, OpenAPI 3.0.3]
      - name: operations
        type: lista de operações
        required: true
        constraints: as sete operações de C1, C2 e C3, com o mesmo operationId e x-owner-unit
    constraints:
      - Nenhuma operação, campo, status ou código de erro diferente do contrato aprovado.
    relationships:
      - entity: Readme
        cardinality: o README aponta para a especificação

  - name: Readme
    owner: U5 (documentação)
    description: Guia em português para instalar, rodar e testar a aplicação localmente.
    attributes:
      - name: path
        type: caminho de arquivo
        required: true
        allowed_values: [README.md]
      - name: sections
        type: lista de seções
        required: true
        constraints: requisitos, instalação e execução, endpoints, exemplos de curl, interface web, testes opcionais, observações
      - name: curlExamples
        type: lista de exemplos
        required: true
        constraints: cada exemplo em Bash e em PowerShell com curl.exe, com os UUIDs fixos das contas de exemplo
    relationships:
      - entity: OpenApiSpec
        cardinality: um README aponta para uma especificação
```

## Resumo

- U5 cria dois arquivos de documentação e não muda nenhuma entidade da API.
- A fonte de verdade do conteúdo da especificação é o contrato aprovado; a U5 só o copia para o repositório e acrescenta a nota de Q4.
