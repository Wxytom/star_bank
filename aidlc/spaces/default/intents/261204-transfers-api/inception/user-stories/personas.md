# Personas — API de Transferências Bancárias Simulada

## Sources

- [requirements](../requirements-analysis/requirements.md): FR1 a FR8 e NFR1 a NFR9
- [team-practices](../practices-discovery/team-practices.md): validação manual com Postman, curl ou a interface; testes opcionais
- `stakeholder-map.md` da Ideation: desenvolvedor (estudante) e professor (avaliador)
- Resposta Q1 em `user-stories-questions.md`: duas personas [Q1]

## P1 — Dev, o desenvolvedor (estudante)

- **Papel:** autor do código e primeiro usuário da API e da interface web.
- **Objetivos:**
  - Implementar corretamente as regras de transferência (saldo, contas distintas, atomicidade, idempotência).
  - Testar cada cenário rapidamente, pelo curl, pelo Postman ou pela interface.
  - Entregar um projeto organizado no GitHub.
- **Dificuldades:**
  - Casos de borda (reenvio, falha de comunicação, valores inválidos) são fáceis de esquecer.
  - Não tem tempo para configurar banco de dados ou credenciais.
- **Familiaridade técnica:** média; conhece HTTP e TypeScript, está aprendendo regras financeiras.
- **Frequência de uso:** diária durante o desenvolvimento.

## P2 — Prof, o professor (avaliador)

- **Papel:** avalia o exercício.
- **Objetivos:**
  - Conferir que cada regra de negócio responde com o código e a mensagem certos.
  - Rodar o projeto localmente e testá-lo só com o README e a OpenAPI.
  - Ver a demonstração pela interface web.
- **Dificuldades:**
  - Tem pouco tempo por projeto; instruções incompletas atrasam a avaliação.
  - Precisa de dados prontos para testar sem criar tudo do zero.
- **Familiaridade técnica:** alta.
- **Frequência de uso:** uma vez, na entrega.

## Relação e prioridade

| Prioridade | Persona | Motivo |
|---|---|---|
| 1 | P1 — Dev | Usa todas as funções e precisa de cada regra para construir e validar |
| 2 | P2 — Prof | Decide a aprovação; depende da documentação, dos dados de exemplo e dos erros padronizados |

O Dev constrói e valida; o Prof confere o mesmo comportamento na entrega. Nenhuma das duas personas faz login, porque o sistema não tem autenticação (NFR2).
