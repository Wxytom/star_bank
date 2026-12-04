# Avaliação — User Stories

## Decisão

Execute.

## Justificativa

As histórias de usuário agregam valor neste projeto porque ele tem funções que uma pessoa usa diretamente (a API pelo curl ou Postman e a interface web de demonstração, PU-08) e regras de negócio com vários caminhos de erro (FR2.9). Escrever cada regra como critério de aceitação Given/When/Then, com um único resultado por critério, dá um roteiro de validação manual, que é a forma principal de verificação aprovada nas práticas.

## Fatores considerados

- **Tipo de projeto:** funcionalidade nova, greenfield, exercício acadêmico local.
- **Escopo com uso direto:** sim. A API é usada por curl ou Postman, e a interface web permite criar contas, consultar saldos e histórico e transferir.
- **Complexidade:** média. Idempotência, ordem fixa de verificação, atomicidade e conversão de valores sem ponto flutuante têm muitos casos de borda.
- **Personas:** poucas. O desenvolvedor (estudante) e o professor (avaliador), conforme o `stakeholder-map.md`.
- **Coordenação entre equipes:** não se aplica, porque o desenvolvedor trabalha sozinho.

## Respostas confirmadas que moldaram as histórias

- **Q1:** duas personas, P1 Dev (desenvolvedor) e P2 Prof (professor).
- **Q2:** uma história por objetivo do usuário, com regras e erros como critérios de aceitação.
- **Q3:** agrupamento por área, na ordem dos requisitos: US1 contas, US2 transferências, US3 idempotência, US4 histórico, US5 erros e consistência, US6 dados iniciais, US7 interface web, US8 documentação.
- **Q4:** histórias próprias para a interface web (US7.1 a US7.4).

## Resultado

- **17 histórias**, 10 Must Have e 7 Should Have. As contas de exemplo (US6.1) são Must Have, porque US1.2, US2.1 e US8.1 dependem delas.
- **Critérios:** nas histórias da API (US1 a US6), a resposta de erro e a ausência de efeitos colaterais ficam em critérios separados. Os critérios divididos foram AC1.1.3, AC1.1.4, AC2.1.1 a AC2.1.5, AC2.1.9, AC3.1.3 e AC3.1.5; as partes separadas receberam IDs novos (AC1.1.8, AC1.1.9, AC2.1.10 a AC2.1.17, AC3.1.7, AC3.1.8), sem renumerar os existentes. Nas histórias da interface (US7), AC7.1.2, AC7.1.3, AC7.1.5, AC7.4.7 e AC7.4.8 ainda juntam a mensagem mostrada com "a API não é chamada" ou "os campos continuam preenchidos". Os casos que pedem um passo especial (desempates de data, 100 envios simultâneos, reenvio após falha de comunicação, ausência de CORS, erro inesperado) têm uma linha "Como verificar" com um roteiro manual ou local; testes automatizados são opcionais e não há CI.
- **Desempate de contas determinístico:** as contas de exemplo têm UUIDs fixos e o mesmo `createdAt` fixo em UTC (FR6.3, AC6.1.5), então AC1.2.3 é conferido com curl logo depois de iniciar a aplicação. Contas criadas pela API usam a data real de criação (AC6.1.6).
- **Rastreabilidade:** `traceability.json` liga cada requisito às histórias (US), não aos critérios; os novos critérios ficam dentro das mesmas histórias, então a cobertura continua válida.
- **Notas INVEST** em todas as histórias.
- **Cobertura:** todos os FR têm história. NFR6, NFR7 e NFR8 ficam para Functional Design, Build and Test e NFR Requirements.

## Onde as histórias agregam mais valor

- Transferência e idempotência (US2.1, US3.1): um critério para cada código de erro e para a ordem de FR2.9.
- Envios simultâneos (US5.2): roteiro local que prova a atomicidade.
- Interface web (US7.1 a US7.4): erro de comunicação, clique duplo, reenvio com a mesma chave e entrada de valores em reais.
- Documentação (US8.1, US8.2): o que o avaliador precisa para testar sem instrução adicional.
