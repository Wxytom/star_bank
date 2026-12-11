## Review

**Verdict:** READY
**Reviewer:** aidlc-product-lead-agent
**Date:** 2026-12-11T04:47:12Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Minor | aidlc/spaces/default/intents/261211-limite-login-senha/inception/requirements-analysis/requirements.md > FR4.2 e A4 | A regra do nome recusa só a categoria Unicode Cc. Separadores de linha como U+2028 e U+2029 (categoria Zl e Zp) passam, embora a pessoa tenha pedido para rejeitar quebra de linha. O texto do requisito diz que quebra de linha é recusada, o que não vale para esses dois caracteres. | Declarar em A4 que U+2028 e U+2029 continuam aceitos, ou incluí-los na recusa de FR4.2 e de FR1.3, com um caso de teste. | Resolved (reviewer) |
| R-02 | Minor | aidlc/spaces/default/intents/261211-limite-login-senha/inception/requirements-analysis/requirements.md > FR1.1 e A5 | A senha conta pontos de código Unicode e o nome conta unidades UTF-16. O texto avisa que um emoji conta como 1 na senha, mas não diz que emoji compostos (família, bandeira) contam como vários pontos de código. A interface e o servidor precisam contar do mesmo jeito, e o requisito não fixa como. | Acrescentar uma frase dizendo que a contagem é por ponto de código, sem agrupar emoji compostos, e exigir que `password-rules.js` e o servidor usem a mesma contagem (por exemplo, com um caso de teste de emoji composto). | Resolved (reviewer) |
| R-03 | Minor | aidlc/spaces/default/intents/261211-limite-login-senha/inception/requirements-analysis/requirements.md > FR1.8 e FR2.1 | Não está dito se a interface valida a regra nova no formulário de login. Aplicar a regra ali impediria o envio de senhas antigas ou fora da regra e deixaria de contar falhas no servidor. Não aplicar é o comportamento coerente com FR2.1, mas fica implícito. | Dizer em uma linha que o formulário de login não aplica a regra de FR1 e envia a senha ao servidor como hoje. | Resolved (reviewer) |
| R-04 | Minor | aidlc/spaces/default/intents/261211-limite-login-senha/inception/requirements-analysis/requirements.md > FR3.9 e RA1 | Quando a tabela por número está cheia, a entrada mais antiga sai e isso pode apagar um bloqueio ativo. O limite global de 20 falhas por minuto torna isso impraticável dentro de 15 minutos (no máximo cerca de 300 entradas novas), mas o documento não registra essa conclusão. | Acrescentar uma frase em RA1 ou FR3.9 explicando que o limite global impede encher a tabela a tempo de remover um bloqueio. | Resolved (reviewer) |

> R-01 Reviewer note: FR4.2 e A4 agora recusam a categoria Cc e também U+2028 e U+2029 no nome. FR4.3 testa os dois separadores, e o limite de 100 caracteres foi mantido (FR4.1, A5).

> R-02 Reviewer note: FR1.1 fixa NFC antes da contagem e contagem por ponto de código sem agrupar. A família conta 5 e a bandeira conta 2. A interface e o servidor usam a mesma regra, e há testes dos mesmos casos nos dois lados (FR1.1, FR1.8).

> R-03 Reviewer note: FR2.1, FR2.2 e FR2.4 dizem que o login não aplica a regra de FR1, normaliza em NFC e verifica contra o hash. FR2.3 tem teste com senha curta e sem símbolo que chega ao hash real.

> R-04 Reviewer note: FR3.9 define expiração ao fim da janela, limpeza antes de inserir e trava ativa nunca removida por evicção. Registra por que a tabela fica abaixo da capacidade: 20 falhas por minuto dão no máximo 300 entradas em 15 minutos. RA1 repete a conclusão.

### Summary

As quatro correções pedidas estão no texto, são verificáveis e rastreáveis. Não encontrei lacuna nova que impeça a engenharia de começar.
