---
description: Cria slides, caderno de atividades, avaliação, jogo virtual ou jogo desplugado a partir de um plano de aula
---

# /artefato

1. Pergunte qual plano usar: um arquivo de `saida/` (liste os que existem) ou um plano que o professor cole. Pergunte qual artefato: slides, caderno de atividades, avaliação, jogo virtual (quiz ou memória) ou jogo desplugado (cartas, trilha, bingo, memória de mesa, dominó ou caça às pistas), a quantidade, **para qual aula do plano** (ou se é para a sequência inteira; na avaliação, o padrão é a sequência inteira) e algum pedido especial.
2. Abra `docs/pedidos-modelo.md`, na seção do artefato escolhido. Siga as regras e escreva o conteúdo **exatamente na estrutura JSON** mostrada, mantendo as mesmas habilidades e o mesmo objetivo do plano (fio condutor). Se for para uma aula, siga os momentos dela na ordem (acolhida e disparador → desenvolvimento com Trilhas A e B → ponto de encontro e verificação), retome a aula anterior e não antecipe o conteúdo das próximas; nos slides, a capa traz "Aula N de T". Se for para a sequência inteira, acompanhe as aulas na ordem (nos slides, um divisor "Aula N — título" por aula).
3. Confira: códigos existem em `dados/bncc.json`; linguagem adequada à idade; gabarito e comentários corretos; nenhum dado pessoal; nos Anos Iniciais e na Educação Infantil, nenhuma atividade em que a criança use IA.
4. Salve em `saida/<tipo>-<tema-sem-acentos>.json`.
5. Abra `artefatos.html` no navegador, use **Abrir arquivo .json** na etapa 4 e baixe o arquivo: PowerPoint e PDF (slides), Word e PDF (caderno, avaliação, jogo desplugado) ou HTML (jogo virtual, que abre em qualquer navegador e não usa IA). No jogo desplugado, o Estúdio monta as cartelas do bingo e as peças do dominó a partir do JSON. Imagens no Gemini Notebook: até o 5º ano, ilustrações coloridas e acolhedoras; do 6º ao 9º ano, nada infantilizado (fotografias realistas, infográficos, mapas, gráficos e esquemas ligados ao assunto da aula). Para o jogo ilustrado, use o botão **🎨 Ilustrar no Gemini Notebook** e o pedido da seção "Gemini Notebook — jogo desplugado ilustrado" de `docs/pedidos-modelo.md`.
6. Pergunte o que ajustar e repita até o professor aprovar.
