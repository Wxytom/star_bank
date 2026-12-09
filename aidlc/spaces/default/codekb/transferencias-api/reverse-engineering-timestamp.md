# Reverse Engineering Timestamp

## Run Record

- Date: 2026-12-09
- Commit: 3e92bdd8411f2e2a04187b3fd1f16a0ebf6e4c41
- Intent: atm-ui-refresh (varredura focada em `public/`, `tests/web/`, `package.json` e `src/app.ts`; o restante do store foi preservado da varredura da intenção account-closing)

## Scope of Analysis

```yaml
scope_version: 1
kind: partial
intent: atm-ui-refresh
fingerprint: f8085f95c29f44ab5c379ddf3619f23b9f8665b5
analyzed:
  paths:
    - public/
    - tests/web/
    - package.json
    - src/app.ts
  components:
    - public/index.html
    - public/app.js
    - public/api-client.js
    - public/money.js
    - public/transfer-attempt.js
    - public/ módulos auxiliares
    - public/styles.css
    - tests/web/
    - package.json
    - src/app.ts
shallow:
  paths:
    - src/
    - docs/
    - README.md
    - ./
    - scripts/
```
