---
description: Monta um plano de ensino com sequência de aulas, BNCC oficial e as boas práticas do curso
---

# /plano

1. Pergunte ao professor, em uma única mensagem curta: etapa e ano (ou faixa da Educação Infantil), componente(s), tema, número de aulas e duração, a turma de forma geral (sem dados pessoais), a necessidade ou o interesse que move o plano e uma marca de Sobral (opcional).
2. Leia `dados/bncc.json` e filtre pela etapa, pelo ano e pelo componente. Mostre de 4 a 6 habilidades candidatas que combinem com o tema e a necessidade, com código e texto oficial, e peça que o professor escolha de 1 a 4. **Não escolha por ele.**
3. Abra `docs/pedidos-modelo.md`, seção do plano da etapa certa. Siga todas as regras e escreva o plano **exatamente na estrutura JSON** mostrada, com o número de aulas pedido.
4. Confira: todo código citado existe em `dados/bncc.json` e o texto é idêntico; os tempos de cada aula somam a duração; há Trilha A e Trilha B; nenhum dado pessoal; fatos locais marcados `[CONFERIR]`. Corrija o que faltar.
5. Salve em `saida/plano-<tema-sem-acentos>.json`.
6. Abra `planejador.html` no navegador, use **Abrir arquivo .json**, confira a pré-visualização e baixe o **Word** e o **PDF**. Mostre ao professor onde ficaram os arquivos.
7. Pergunte o que ele quer mudar. Ajuste o JSON, salve de novo e gere os arquivos outra vez. Lembre-o de registrar no fim do documento o que mudou em relação à versão da IA.
