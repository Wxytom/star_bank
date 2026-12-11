## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-11T05:02:08Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Minor | aidlc/spaces/default/intents/261211-limite-login-senha/construction/nfr-design/security-design.md > Operações, `settleLoginAttempt` | O `ticket` não diz a que janela ele pertence. Se um login correto apagar a entrada do número enquanto outra tentativa ainda está em andamento, o `"error"` dessa tentativa pode tirar 1 de uma entrada nova, criada depois, ou de uma entrada que nunca existiu (número novo sem entrada com a tabela cheia de travas). A contagem fica menor que a real e deixa passar uma tentativa a mais. | Dizer que o `ticket` guarda a referência da entrada e o `windowStart` da reserva, e que a liquidação só mexe no contador do número se a entrada ainda for a mesma. O global segue a mesma regra. | New |
| R-02 | Minor | aidlc/spaces/default/intents/261211-limite-login-senha/construction/nfr-design/security-design.md > ADR-001 e performance-design.md > Decisões | A reserva global conta também os logins corretos em andamento, então 21 logins simultâneos válidos fazem o 21º receber 429, mesmo sem nenhuma falha (FR3.2 fala em 20 falhas). Além disso, `performance-design.md` afirma "no máximo 20 verificações por minuto no total", o que não vale: logins corretos não contam como falha e verificam hash sem limite. | Registrar a primeira situação como consequência aceita na ADR-001, ao lado do caso por número. Corrigir a frase de `performance-design.md` para falar de verificações de tentativas que podem falhar. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| (nenhuma ferramenta listada) | n/a | Sensores desligados; revisão feita por leitura dos artefatos, do contrato, dos requisitos e do código atual de `auth-service.ts` e `scripts/concurrency-check.ts`. |

### Summary

O desenho cobre FR1 a FR4 e NFR1 a NFR5 de forma implementável: a reserva antes do `await` fecha a brecha de concorrência, a ordem do mapa sustenta a limpeza barata, e as expressões de senha e nome estão corretas (os 32 símbolos ASCII, `Cc`, `U+2028` e `U+2029`). Restam dois ajustes menores de precisão, sem bloquear a construção. O roteiro de concorrência atual usa 3 contas, longe do limite global.
