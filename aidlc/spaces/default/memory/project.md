# Project-Level Rules

> Project-specific specialisation and corrections. Loaded after `org.md` and
> `team.md` as strict-additive guidance.
> Populated by practices-discovery and the self-learning loop.
>
> Use sparingly: most teams don't need a project layer. Reach for it
> only when this specific project needs stable, durable guidance beyond the
> team practice (for example, package-specific release checks or an additional
> regression suite for a legacy component).

## Way of Working

<!-- Project-specific specialisation. Example: -->
<!-- This monorepo requires package-scoped branch names and a package owner -->
<!-- review in addition to the team's normal merge policy. -->
<!-- A project that merges into another branch than team.md names says so on its own line, read before team.md's: -->
<!-- - **Integration branch**: develop -->

## Walking Skeleton

<!-- Project-specific specialisation. Example: -->
<!-- The walking skeleton must exercise the legacy service adapter as well -->
<!-- as the new service boundary. -->

## Testing Posture

<!-- Project-specific specialisation. -->

- ALWAYS seguir nos planos de código a prática de testes aprovada: só testes unitários opcionais das regras centrais, sem testes de integração HTTP, sem cobertura mínima e sem CI (learned 2026-12-05) <!-- cid:261204-transfers-api:code-generation:65d5d208990345fb674af2449f3d2e66c847073b83fd9e59d3c059e92021a6f9 -->

- ALWAYS, quando uma regra nova de senha vale só no cadastro, manter nos planos de código os testes de login com senhas antigas, curtas ou sem símbolo verificadas contra o hash e trocar só os dados de teste enviados ao cadastro (learned 2026-12-11) <!-- cid:261211-limite-login-senha:code-generation:38bebcc581c6675f9b508be1432a75baa1f4a9cd35f65b445a9dfc9302a73091 -->

## Guard Policy

<!-- Project-specific. Mode: strict, relaxed, or off. Strict here holds for every intent, whatever one person asks in chat; relaxed or off here applies to every intent whose policy came from its scope, unless the person sets another; changing this line changes it. A section under the retired Change Control heading, written by an earlier release, is still read. -->

## Deployment

<!-- Project-specific specialisation. -->

## Code Style

<!-- Project-specific specialisation. -->

## Tech Stack

<!-- Technology choices locked for this project. -->

## Decided

<!-- Decisions made in earlier stages that should not be re-asked. -->
<!-- Format: DECIDED: [decision] (Stage [slug], [date]) -->

## Scope Overrides

<!-- Custom scope rules for this project. -->

## Forbidden

<!-- Populated by practices-discovery affirmation gate. -->
<!-- Format: - NEVER [behavior] (affirmed [date]) -->
<!-- Example: - NEVER throw exceptions across service layer boundaries (affirmed 2026-05-17) -->

- NEVER integrar com banco real, nem usar dinheiro real ou credenciais reais (affirmed 2026-12-04)

- NEVER implementar login ou autenticação fora da exceção autorizada abaixo (affirmed 2026-12-04; revisto 2026-12-09)
- Exceção autorizada pela pessoa em 2026-12-09, só para a mudança acadêmica local de cadastro de contas e login (intent cadastro-login-sessao): cadastro, login e sessão com contas e senhas fictícias, mantidas apenas na memória do processo Node.js
- NEVER usar credenciais reais, dinheiro real ou serviços bancários reais, nem na exceção de autenticação acima (affirmed 2026-12-09)

- NEVER usar CORS com origem curinga (`*`) ou liberar origens que não sejam a origem local da interface web (affirmed 2026-12-04)

## Mandated

<!-- Populated by practices-discovery affirmation gate. -->
<!-- Format: - ALWAYS [behavior] (affirmed [date]) -->
<!-- Example: - ALWAYS use Result<T,E> for fallible operations in service layer (affirmed 2026-05-17) -->

- ALWAYS executar o débito e o crédito de uma transferência como uma única operação atômica, sem estado parcial (affirmed 2026-12-04)

- ALWAYS exigir o cabeçalho `Idempotency-Key` em transferências, e cada chave deve corresponder a exatamente uma transferência (affirmed 2026-12-04)

- ALWAYS recusar transferências cujo valor exceda o saldo disponível da conta de origem (affirmed 2026-12-04)

- ALWAYS recusar transferências em que a conta de origem e a de destino sejam a mesma (affirmed 2026-12-04)

- ALWAYS representar e trafegar valores monetários como centavos inteiros (affirmed 2026-12-04)

- ALWAYS limitar o CORS à origem local da interface web quando a interface e a API usarem endereços locais diferentes (affirmed 2026-12-04)

- ALWAYS usar apenas dados fictícios e manter toda a simulação local (affirmed 2026-12-04)

## Corrections

<!-- Project-specific corrections from human feedback. -->
<!-- Format: NEVER/ALWAYS [behavior] (learned [date]) -->
- ALWAYS converter valores em reais digitados direto do texto para centavos inteiros, sem ponto flutuante (learned 2026-12-04) <!-- cid:261204-transfers-api:requirements-analysis:1d7e5d0ddfab9c701b088c4ae62a2315df0d06d301d3afd27f8c5d2a5b43252d -->
- ALWAYS somar saldos com BigInt, e não com Number, sempre que a soma puder passar de Number.MAX_SAFE_INTEGER (learned 2026-12-04) <!-- cid:261204-transfers-api:requirements-analysis:20f5dbd204212ff8b5b0bdea74502e608e61238d8d486c6bf1b03be05434a80d -->
- ALWAYS separar critérios Given/When/Then que combinam resultados diferentes, um resultado verificável por critério (learned 2026-12-04) <!-- cid:261204-transfers-api:user-stories:83246cc61c215e48fd83692bab68f622b7c894451b4a35b2ab3385d37da86400 -->
- ALWAYS dizer como verificar manualmente cada critério que exige um passo especial, sem tornar testes automatizados obrigatórios (learned 2026-12-04) <!-- cid:261204-transfers-api:user-stories:f156f10ebbd2698fb32f36bd4019fe304f8c758e7271b18461cc42a2c3e6e298 -->
- ALWAYS propor opções de contrato que respeitem a divisão de Units já aprovada (criar contas é de U2, não de U1) e não acrescentar camadas desnecessárias (learned 2026-12-04) <!-- cid:261204-transfers-api:contract-design:086ddd152bcf23704f3a05e27fa167d75f2f3fa45c2716f9d01e10793043826e -->
