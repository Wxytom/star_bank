# Perguntas da Análise de Requisitos

Nenhuma pergunta foi necessária nesta etapa.

O pedido descreve o objetivo, a tecnologia (Bootstrap v5.3.9 e Bootstrap Icons servidos localmente), as restrições (sem backend, sem API, sem `api-client.js`, `money.js` e `transfer-attempt.js`, sem React ou Vue, sem novas operações) e as prioridades de acessibilidade e layout com valores verificáveis (320 a 1280 px, botões de pelo menos 48 px). A pessoa também pediu o menor plano e o mínimo de perguntas.

Revisão 2: a pessoa pediu na aprovação de Build and Test um ajuste funcional, com estas palavras: "Peço este ajuste funcional: a origem deve ser sempre a conta da sessão ativa, sem seletor para trocá-la. Para usar outra origem, a pessoa encerra a sessão e entra na conta desejada. O destino deve mostrar somente contas ativas diferentes da origem. Atualize os requisitos e o plano antes de alterar o código. Preserve os fluxos de transferência e a idempotência. Não inclua autenticação no backend nesta mudança; apenas deixe claro que a regra da interface não protege chamadas diretas à API." O pedido já diz o que fazer, então não houve perguntas novas. Ele virou o grupo FR6 em `requirements.md`. O único caso que o pedido não cobre, sem destino possível, ficou em FR6.4.

Os pontos que o pedido inicial não fixa ficaram como suposições em `requirements.md` (seção Suposições, A1 a A6), para a pessoa confirmar ou corrigir na aprovação. A forma exata de copiar os arquivos do Bootstrap para `public/` será mostrada no plano de código, que só é executado depois da aprovação dela.
