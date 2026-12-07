# Visão geral do negócio

## Propósito
Simulação acadêmica local de transferências bancárias entre contas fictícias. Não há dinheiro real, banco real nem login. Tudo roda na máquina local em `127.0.0.1` (padrão porta 3000), com dados em memória.

## Funcionalidades
- Listar contas e consultar uma conta (saldo em centavos).
- Criar conta com nome do titular e saldo inicial.
- Transferir entre duas contas com o cabeçalho `Idempotency-Key`, de modo que um reenvio não duplique a transferência.
- Consultar o histórico de transferências de uma conta (enviadas e recebidas) e uma transferência por id.
- Interface web em `public/` que usa a mesma API (contas, criação, transferência, histórico).

## Regras de negócio relevantes
- Valores sempre em centavos inteiros, de 1 a 9007199254740991 na transferência.
- Débito e crédito são atômicos; recusa de origem igual ao destino, saldo insuficiente e estouro do limite do destino.
- Três contas de exemplo (Ana Souza, Bruno Lima, Carla Dias) existem a cada início; reiniciar apaga o resto.

Ver endpoints em [api-documentation.md](api-documentation.md) e componentes em [component-inventory.md](component-inventory.md).
