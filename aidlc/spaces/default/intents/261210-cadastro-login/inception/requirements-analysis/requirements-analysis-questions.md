# Perguntas da Análise de Requisitos

Nenhuma pergunta foi feita. A pessoa pediu: "Faça apenas perguntas indispensáveis e registre as demais escolhas como suposições para minha revisão."

O pedido já fixa as regras centrais:
- início vazio e dados só em memória;
- os campos do cadastro, o número de 8 dígitos e a agência `000-1`;
- a senha de 14 caracteres alfanuméricos com confirmação;
- a mensagem genérica no login e a sessão no servidor;
- Argon2id, a origem pela sessão e o destino pelo número com revisão;
- a idempotência e a conta encerrada em modo somente leitura.

O que o pedido não fixa ficou como suposição em `requirements.md`, de A1 a A12:
- a expiração da sessão;
- o cookie;
- os códigos de erro;
- a biblioteca de Argon2id;
- o escopo da chave de idempotência;
- o cadastro só a partir do login;
- a ausência de limite de tentativas.

Nenhuma dessas escolhas impede a etapa de contratos. A pessoa pode corrigi-las na aprovação.

## Revisão 1: decisões da pessoa sobre os pontos da revisão

Na aprovação, a pessoa pediu mudanças e decidiu os seis pontos R-01 a R-06. As palavras dela:

- "**R-01:** nenhuma rota permite acessar ou alterar uma conta arbitrária por UUID. As rotas de saldo, histórico e encerramento são limitadas à conta da sessão. A rota de detalhe de transferência só pode retornar uma transferência da conta autenticada. O Contract Design define os caminhos exatos."
- "**R-02:** só há uma sessão ativa por conta. Um novo login invalida a anterior; abas do mesmo navegador compartilham a sessão. Mantêm-se os limites já definidos de 15 minutos sem uso e 8 horas no total."
- "**R-03:** conta de destino inexistente e encerrada recebem a mesma resposta genérica de conta indisponível. Como a confirmação precisa mostrar o titular de um destino ativo, aceito que alguém autenticado possa descobrir contas ativas por tentativa de números. Registre isso como risco aceito apenas para a simulação local com dados fictícios."
- "**R-04:** encerrar a conta não pede a senha novamente; exige sessão válida e a confirmação já existente na interface."
- "**R-05:** formato inválido, número inexistente e senha incorreta percorrem uma verificação de hash simulada equivalente e recebem a mesma resposta 401."
- "**R-06:** inclua verificações de logout, expiração de sessão com relógio simulado, acesso a rotas sem sessão e mensagens de erro atualizadas. Atualize também o FR9 para incluir essas verificações e a revisão das mensagens."

Onde cada decisão entrou em `requirements.md`:

| Decisão | Requisitos |
|---|---|
| R-01 | FR7.4 |
| R-02 | FR4.6 (novo) |
| R-03 | FR6.3, FR6.7 e o risco aceito RA1 |
| R-04 | FR7.3 e Fora do escopo |
| R-05 | FR3.3 e A3 |
| R-06 | FR4.3, FR4.4, FR9.5 (novo) e FR9.6 (novo) |
