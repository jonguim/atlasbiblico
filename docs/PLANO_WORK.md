# Plano de execução para o Work — por fases e sem recomeçar o Atlas

## Fase 0 — segurança e integração documental (sem alterar produto)
- Identificar o repositório correto, branch, alterações locais, entrypoint, stack, testes. **Não assumir que este ZIP é mais recente do que os ficheiros do repositório.**
- Criar checkpoint Git seguro apenas se adequado, sem fazer `reset --hard`, limpar untracked ou sobrescrever trabalho não commitado.
- Fazer merge das regras de `AGENTS.md` e dos factos verificados de `STATUS.md`; instalar `docs/CONTEXTO_ATUAL.md`, `docs/MAPA_ESTADO.md` e scripts, sem apagar documentação existente.
- Identificar qualquer AGENTS.md de subpastas e respeitar as instruções adicionais.
- Preencher campos POR VERIFICAR apenas a partir do código real, Git e testes.
- Executar auditoria leve de ficheiros e script de contexto; produzir relatório curto com dúvidas explícitas.

## Fase 1 — confirmar estado e pontos de maior consumo
- Mapear só os pontos de entrada relevantes: render do mapa, zoom, cidades, dados, seleção e comentários.
- Medir tamanhos dos ficheiros e repetição de desenhos; localizar SVGs embutidos e base64 sem os imprimir.
- Inspecionar o histórico Git *apenas se estiver disponível* para saber se alteraram todo o mapa ao editar povoações; **sem histórico de ferramentas não se consegue atribuir consumos exatos de tokens**.
- Registar recomendações e riscos concretos em `docs/AUDITORIA_ECONOMIA.md`, sem refatorizar nesta fase.

## Fase 2 — proteção automática, incremental
- Adicionar testes mínimos reais para navegação e mapa no runner que já existe. Não instalar grandes frameworks sem necessidade.
- Criar smoke tests para: livro/capítulo/versículo; sem localização; estados após refresh; seleção/zoom; visibilidade de limites/reis/tribos; mobile/painéis; nenhuma regressão inesperada de base.
- Se testes automatizados estiverem indisponíveis, documentar bloqueio e usar testes manuais curtos; não declarar testes executados se não foram.
- Script `scripts/audit-size.mjs` só mede ficheiros e imprime caminhos/contagens; não modifica código.

## Fase 3 — arquitetura do mapa (SOMENTE depois de baseline confirmado)
- Fazer proposta comparando: (A) manter SVG atual e extrair grupos; (B) preservar terreno raster e usar camada SVG; (C) tiles vetoriais se justificar.
- Critérios: fidelidade ao desenho aprovado, zoom, independência por cidade, custo de migração, reversibilidade.
- Preferir uma alteração piloto de UMA cidade antes de aplicar a todas.
- Nunca regenerar mapa inteiro para corrigir cidades ou textos. Preservar asset de terreno aprovado.
- Só avançar para migração extensa quando houver evidência de que não irá afetar arte e interação.

## Fase 4 — operação contínua
- Em cada nova tarefa: modo MICRO por defeito; leitura dos MD curtos, pesquisa por símbolo, patch mínimo, testes dirigidos, `git diff --check`.
- Atualizar apenas campos alterados de `STATUS.md` e `MAPA_ESTADO.md`.
- Se telemetria real de tokens por agente estiver disponível: entrada/saída/total, agente, duração e tarefa. Caso contrário: usar proxy como ficheiros lidos/linhas alteradas, claramente rotulado.
- Alertar para abrir conversa nova quando houver grande histórico acumulado; o consumo acumulado exato só pode ser conhecido se a plataforma expuser métricas.

## Critérios de aceitação
- Não se perdeu nenhum comportamento existente.
- Ficheiros originais protegidos e histórico de alterações rastreável.
- Contexto da última versão ancorado no SHA real.
- Mudança MICRO não regenera mapa/HTML completo.
- Pelo menos um teste de regressão de mapa e um de navegação executados, quando houver runner disponível; qualquer exceção explicitamente declarada.
- Relatório final curto com confirmados, executados, pendentes e bloqueios.
