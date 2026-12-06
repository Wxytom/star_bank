# Decisões de Tecnologia — U5 `u5-docs`

## Sources

- [requirements](../../../inception/requirements-analysis/requirements.md): NFR6, NFR7, NFR8, NFR9, FR8.1, FR8.2
- [functional-spec](../functional-design/functional-spec.md) e [rules](../functional-design/rules.md)
- Respostas Q1 a Q3 do Design Funcional [Q1] [Q2] [Q3]
- Regra do projeto em `memory/project.md`: só testes unitários opcionais, sem testes de integração HTTP, sem cobertura mínima e sem CI

## Decisões

| ID | Item | Escolha | Por quê | Como verificar |
|---|---|---|---|---|
| NFR6.14 | Formatos | `README.md` em Markdown e `docs/openapi.yaml` em YAML OpenAPI 3.0.3, sem gerador nem dependência nova | Resposta Q1; o contrato já está nesse formato | Arquivos existem nos caminhos combinados |
| NFR6.15 | Formatação | Os dois arquivos passam pelo Prettier, como o resto do projeto | Prática da equipe | `npx prettier --check README.md docs/openapi.yaml` |
| NFR7.5 | Testes | U5 não tem testes automatizados; a verificação é manual: rodar cada exemplo do README e comparar a especificação com o contrato | Regra do projeto; documentação não tem lógica | Roteiro de "Como verificar" do Design Funcional |
| NFR8.9 | Registro em console | O README diz que transferências concluídas e recusadas aparecem no console do servidor | NFR8 é visível para quem roda os exemplos | Rodar uma transferência e ler o terminal do servidor |
| NFR9.3 | Navegadores | O README cita Chrome, Firefox e Edge atuais para a interface e o uso só pelo teclado | NFR9 | Revisão do README |

## Assumptions & Open Questions

None.
