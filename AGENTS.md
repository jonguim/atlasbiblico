# AGENTS.md — Atlas Bíblico: Josué

## 0. Modo MICRO por defeito

- Usa MICRO para pequenas correções e ajustes. Verifica `git status --short`, lê só os módulos relevantes, aplica um patch mínimo e executa testes dirigidos e `git diff --check`. Evita capturas, dependências novas, geração de imagens e subagentes em MICRO. Se a tarefa exigir arquitetura, migração ou redesign, aplica as decisões da secção 4.
- A fonte e os testes prevalecem sobre resumos históricos. Consulta `docs/CONTEXTO_ATUAL.md` para decisões duradouras e apenas as secções relevantes de `docs/MAPA_ESTADO.md` para cartografia.
- Nunca regeneres o terreno para corrigir cidades, textos ou dados. Usa os IDs SVG das povoações e mantém terreno, cidades, limites e percursos independentes. Preserva o asset aprovado e evita geografia especulativa.
- Limita saídas a contagens, excertos curtos e diffs dos ficheiros alterados. Nunca imprimas SVG extenso, base64 ou listas completas de versículos. Usa `node scripts/audit-size.mjs .` para medir o tamanho dos ficheiros.

## 1. Gestão de Contexto e Subagentes
- **Arranque:** Começa cada sessão por `AGENTS.md` e `STATUS.md`. Depois, lê só os ficheiros relevantes para o pedido. Usa `rg` e limita o tamanho de logs e resultados. Carrega cada skill quando o pedido a exigir.
- **Verificação antes de trabalhar:** Quando o anfitrião expuser telemetria da conversa, verifica a ocupação atual do contexto antes de cada tarefa e em marcos de tarefas longas. Avisa aos 45 000 tokens de contexto ativo, antes dos 60 000 configurados para compactação, ou a 75% da janela comunicada se este valor for mais baixo. Usa contexto ativo, em vez do total acumulado. Sem telemetria, usa sinais observáveis como compactações repetidas, muitas operações volumosas ou perda de decisões. Indica que a avaliação é qualitativa.
- **Retoma:** Ao atingir o limiar, avisa antes do próximo bloco de implementação. Guarda no `STATUS.md` o objetivo, as decisões, as referências, o estado da validação e o próximo passo. Sugere uma conversa nova no mesmo projeto com a frase «Retoma o Atlas. Lê AGENTS.md e STATUS.md do repositório.» Sugere o título `arquivo_AAAA-MM-DD_tema` para a conversa anterior. Evita repetir o aviso até mudar de etapa ou de conversa.
- **Subagentes (`gpt-6-luna`):**
  - Se o código estiver concentrado num único `index.html`, **NUNCA lances subagentes** (edita diretamente para evitar conflitos e poupar tokens).
  - Trabalha diretamente por defeito. Quando a delegação for pedida ou exigida pelo fluxo de validação, dá a cada subagente um objetivo limitado, só os ficheiros necessários e uma resposta curta. Paraleliza só tarefas independentes. Usa `gpt-6-luna` com esforço `low` para verificações rotineiras.
  - Se houver subagentes, inclui uma linha de consumo por agente no fim. Usa os campos de entrada, cache e saída que o anfitrião devolver e indica se o valor é da tarefa ou acumulado. Quando indisponível, escreve «tokens não expostos». Sem delegação, omite esta linha.
- **Memória Leve:** No fim de cada tarefa concluída, atualiza o `STATUS.md` (máximo 25 linhas) com o que ficou feito e o estado atual.

## 2. Arquitetura e Boas Práticas de Lógica
- **Separação de Dados e Interface:** Nunca mistures textos históricos, coordenadas, capítulos, etapas ou listas dentro do HTML/JSX. Isola os dados em objetos/ficheiros JSON limpos e renderiza a UI dinamicamente a partir desses dados.
- **CSS Estruturado:** Usa variáveis CSS (`:root`) para todas as cores, fontes, espaçamentos e raios de borda. Nunca dupliques regras nem uses `!important`.
- **Código Limpo e Previsível:** Funções pequenas com responsabilidade única. Antes de criar uma função ou componente novo, verifica se já existe algo reutilizável no projeto.

## 3. Fluxo Obrigatório de Trabalho
1. **UI/UX:** Sempre que o pedido envolver criar, redesenhar ou ajustar um ecrã, ativa obrigatoriamente a skill `senior-ui-ux` em `.agents/skills/senior-ui-ux/SKILL.md`.
2. **Blindagem:** Antes de concluir uma alteração a HTML, CSS ou JavaScript, usa o protocolo em `.agents/skills/frontend-guard/SKILL.md` para validar lógica, responsividade e regressões. Executa diretamente em MICRO e segue a delegação do protocolo nos restantes modos.

## 4. Decisões de Projeto
- Antes de mudar o alcance, a navegação principal, a direção visual ou a estratégia de conteúdo/cartografia, apresenta as opções e as suas consequências, inclui «Outra opção» com resposta livre e aguarda a decisão do utilizador.
- Corrige bugs com comportamento esperado já definido e valida a correção.
