# Regras Descobertas — API de Transferências Bancárias Simulada

## Mandated

- ALWAYS executar o débito e o crédito de uma transferência como uma única operação atômica, sem estado parcial
- ALWAYS exigir o cabeçalho `Idempotency-Key` em transferências, e cada chave deve corresponder a exatamente uma transferência
- ALWAYS recusar transferências cujo valor exceda o saldo disponível da conta de origem
- ALWAYS recusar transferências em que a conta de origem e a de destino sejam a mesma
- ALWAYS representar e trafegar valores monetários como centavos inteiros
- ALWAYS limitar o CORS à origem local da interface web quando a interface e a API usarem endereços locais diferentes
- ALWAYS usar apenas dados fictícios e manter toda a simulação local

## Forbidden

- NEVER integrar com banco real, nem usar dinheiro real ou credenciais reais
- NEVER implementar login ou autenticação nesta versão
- NEVER usar CORS com origem curinga (`*`) ou liberar origens que não sejam a origem local da interface web
