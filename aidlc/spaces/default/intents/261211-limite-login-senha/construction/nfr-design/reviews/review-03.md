## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-11T05:10:11Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Minor | aidlc/spaces/default/intents/261211-limite-login-senha/construction/nfr-design/security-design.md > Operações, `settleLoginAttempt` | O `ticket` não diz a que janela ele pertence. Se um login correto apagar a entrada do número enquanto outra tentativa ainda está em andamento, o `"error"` dessa tentativa pode tirar 1 de uma entrada nova, criada depois, ou de uma entrada que nunca existiu (número novo sem entrada com a tabela cheia de travas). A contagem fica menor que a real e deixa passar uma tentativa a mais. | Dizer que o `ticket` guarda a referência da entrada e o `windowStart` da reserva, e que a liquidação só mexe no contador do número se a entrada ainda for a mesma. O global segue a mesma regra. | Resolved (reviewer) |
| R-02 | Minor | aidlc/spaces/default/intents/261211-limite-login-senha/construction/nfr-design/security-design.md > ADR-001 e performance-design.md > Decisões | A reserva global conta também os logins corretos em andamento, então 21 logins simultâneos válidos fazem o 21º receber 429, mesmo sem nenhuma falha (FR3.2 fala em 20 falhas). Além disso, `performance-design.md` afirma "no máximo 20 verificações por minuto no total", o que não vale: logins corretos não contam como falha e verificam hash sem limite. | Registrar a primeira situação como consequência aceita na ADR-001, ao lado do caso por número. Corrigir a frase de `performance-design.md` para falar de verificações de tentativas que podem falhar. | Resolved (reviewer) |
| R-03 | Minor | aidlc/spaces/default/intents/261211-limite-login-senha/construction/nfr-design/security-design.md > ADR-001 Consequências positivas, e performance-design.md > Decisões "Garante" | O texto afirma que "nunca há mais de 5 verificações em andamento por número, nem mais de 20 no total" e que isso vale "em qualquer momento". O próprio desenho contradiz isso. Uma reserva aberta que atravessa o fim da janela deixa de contar na janela nova, que começa zerada. Com 20 verificações lentas abertas, o global vence, uma janela nova abre e mais 20 reservas entram. O mesmo vale por número, com os 15 minutos. O teto vale por janela, não em qualquer momento. | Trocar "em qualquer momento" por "dentro de uma mesma janela" nas duas frases. Registrar que as reservas abertas de uma janela vencida deixam de contar. Com o Argon2id abaixo de 1 s, o efeito prático é desprezível. | Resolved (reviewer) |

> R-03 Reviewer note: security-design.md (linhas 35-36) e performance-design.md (linhas 16-17) agora dizem "dentro da mesma janela", explicam que reservas em andamento de uma janela expirada deixam de contar na janela nova e que não há teto global entre janelas. A observação do impacto prático baixo (Argon2id abaixo de 1 segundo) foi mantida. O algoritmo e o escopo não mudaram.

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| Releitura textual das duas seções alteradas | Sem "em qualquer momento" restante | A correção é consistente entre os dois documentos e com a seção sobre o ticket e o windowId. |

### Summary

O R-03 está corrigido de forma consistente nos dois documentos, sem mudar o algoritmo nem o escopo. A revisão não introduziu nenhuma preocupação nova.
