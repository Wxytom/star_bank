# Requisitos de Segurança — U4 `u4-web-ui`

## Sources

- [requirements](../../../inception/requirements-analysis/requirements.md): NFR1, NFR2, NFR3, NFR4, NFR5, NFR9, FR7.1, FR7.6, FR7.10, FR7.11
- [functional-spec](../functional-design/functional-spec.md): UI1 a UI10
- [contract-summary](../../../inception/contract-design/contract-summary.md): C1, C2, C3 e C6
- Desenho de segurança aprovado no U2: o nome do titular é texto livre e precisa ser exibido como texto
- Regras do projeto em `memory/project.md`: sem login, CORS nunca com `*`, só dados fictícios

## Contexto

U4 é só um conjunto de arquivos estáticos servidos por U1 no mesmo endereço da API. Ela não muda o servidor, não guarda nada no navegador além da memória da página e não fala com nenhum outro endereço. A API continua sendo a fronteira de confiança: toda regra é validada lá (FR7.10).

## Requisitos

| ID | Requisito | Como verificar |
|---|---|---|
| NFR2.4 | A interface não tem login nem guarda token, senha ou cabeçalho de autenticação. | Revisão do código; aba de rede sem cabeçalho de autenticação. |
| NFR1.14 | A interface chama só caminhos relativos da mesma origem (`/accounts`, `/transfers`) e não precisa de CORS; o servidor continua sem cabeçalho `Access-Control-Allow-Origin` (AC7.2.4). | Aba de rede ou `curl.exe -i`: nenhuma resposta traz `Access-Control-Allow-Origin`. |
| NFR5.9 | Todo texto vindo da API (nome do titular, mensagem `error`) é inserido como texto, nunca como HTML. Um nome como `<img src=x onerror=alert(1)>` aparece literalmente na lista. | Criar uma conta com esse nome e conferir a lista, as caixas de seleção e o histórico. |
| NFR5.10 | Todo `POST` envia JSON com `Content-Type: application/json`, e a tela só usa uma resposta cujo corpo seja JSON no formato esperado; qualquer outra resposta é tratada como falha de comunicação (UI3). | Revisão do código; aba de rede. |
| NFR3.5 | A interface converte reais em centavos direto do texto e mostra centavos como reais sem ponto flutuante (UI1, UI2), e só envia à API centavos inteiros. | Testes unitários opcionais da conversão; AC7.1.1 e AC7.1.4. |
| NFR4.11 | Um reenvio depois de falha de comunicação nunca cria uma segunda transferência: a mesma `Idempotency-Key` é reutilizada para os mesmos dados (UI7), e o botão fica desativado até a resposta (UI6). | AC7.4.2 a AC7.4.6 com a aba de rede. |
| NFR1.15 | A página não guarda dados em `localStorage`, `sessionStorage` nem cookies; a chave de idempotência vive só na memória da página. | Ferramentas do navegador: armazenamento vazio. |

## Ameaças consideradas

| Ameaça | Tratamento |
|---|---|
| Nome com HTML ou script mostrado na página | NFR5.9: inserção como texto |
| Resposta inesperada interpretada como sucesso | NFR5.10: só o formato esperado é usado |
| Clique duplo ou reenvio criando duas transferências | NFR4.11: botão desativado e mesma chave |
| Validação só na tela contornada | Fora do escopo da tela: a API valida tudo (FR7.10) |

## Assumptions & Open Questions

None.
