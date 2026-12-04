# Mapa de Dependências Externas — API de Transferências Bancárias Simulada

## Sources

- [bolt-plan](bolt-plan.md): B1 a B5
- [requirements](../requirements-analysis/requirements.md): NFR1 (execução local, sem serviços externos)
- Resposta Q7 em `delivery-planning-questions.md` [Q7]

## Dependências

Não há dependência de fora do projeto que possa bloquear um Bolt: nenhuma API externa, nenhum banco real, nenhuma aprovação de outra equipe e nenhum prazo informado. [Q7]

| Dependência | Dono | Tempo de espera | Bolts que usam | Se faltar |
|---|---|---|---|---|
| Node.js instalado na máquina | Você | Nenhum (já instalado) | B1 a B5 | instalar a versão LTS do Node.js antes de B1 |
| Registro do npm, para baixar os pacotes do projeto | npm (público) | Nenhum | B1 a B5 (instalação dos pacotes) | depois da primeira instalação, a aplicação roda sem rede (NFR1) |

## Assumptions & Open Questions

None.
