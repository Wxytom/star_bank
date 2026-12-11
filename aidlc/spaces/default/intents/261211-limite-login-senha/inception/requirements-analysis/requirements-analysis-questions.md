# Perguntas da Análise de Requisitos: limite de login, senha e nome do titular

As decisões principais já foram tomadas por você: política de senha D (12 a 64 caracteres, com pelo menos um símbolo de pontuação, espaço permitido mas sem contar como símbolo), limites de login (5 falhas por número em 15 minutos e 20 falhas globais por minuto, com `Retry-After`, `no-store` e bloqueio temporário) e a regra do nome do titular (limite de 100 caracteres, acentos e pontuação comum aceitos, caracteres de controle recusados). Estas três perguntas só fecham detalhes que essas decisões deixam em aberto. O resto vai como suposição no documento de requisitos.

## Q1. [Segurança] Quais caracteres contam como o símbolo de pontuação obrigatório da senha?

A regra nova exige pelo menos um símbolo de pontuação, e o espaço não conta. Falta dizer quais caracteres valem como esse símbolo, porque isso muda o que a interface e o servidor aceitam e o que a mensagem de erro explica.

A. Só os 32 símbolos de pontuação do teclado padrão (ASCII): `! " # $ % & ' ( ) * + , - . / : ; < = > ? @ [ \ ] ^ _ { | } ~` e o acento grave. A lista é curta, fácil de mostrar na mensagem e igual em qualquer teclado (Recomendado)
B. Os 32 símbolos de A e também pontuação e símbolos Unicode, como `¿ ¡ « » – — € £ §`
X. Other (please specify)

[Answer]: A

## Q2. [Segurança] Além do símbolo, que outros caracteres a senha pode ter?

A senha vai de 12 a 64 caracteres. Hoje ela só aceita letras sem acento e números. Esta resposta decide se uma frase secreta em português, com acentos, é aceita.

A. Qualquer caractere visível: letras com ou sem acento, números, espaços, símbolos e emoji. Só os caracteres de controle (quebra de linha, tabulação e similares) são recusados. A senha é normalizada em Unicode NFC no cadastro e no login, para que "é" digitado de jeitos diferentes seja a mesma senha (Recomendado)
B. Só caracteres do teclado padrão (ASCII visível): letras sem acento, números, espaço e os 32 símbolos
X. Other (please specify)

[Answer]: A

## Q3. [Produto] Como validar os caracteres do nome do titular?

Hoje o nome só precisa ter de 1 a 100 caracteres depois de tirar os espaços das pontas, e qualquer caractere passa, inclusive os de controle. Você pediu para aceitar acentos e pontuação comum e recusar caracteres de controle, sem mudar outras regras do nome.

A. Recusar só os caracteres de controle (quebra de linha, tabulação, caracteres invisíveis de controle) e continuar aceitando todo o resto: letras com acento de qualquer idioma, números, espaços, hífen, apóstrofo (`'` e `’`), ponto, vírgula e outros símbolos. É a mudança mínima e não altera nenhuma outra regra do nome (Recomendado)
B. Aceitar só uma lista fechada: letras com ou sem acento, espaços, hífen, apóstrofo (`'` e `’`), ponto e vírgula. Números e outros símbolos passam a ser recusados
X. Other (please specify)

[Answer]: A
