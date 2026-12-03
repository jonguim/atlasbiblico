# Fluxo do Codex Design Studio

Usar a estrutura do projeto portátil quando estiver disponível. Ler o AGENTS.md aplicável, START_HERE.md, PROJECT_INDEX.md, a documentação do sistema e os materiais relevantes antes de perguntar pelo que já está definido.

| Caminho | Função |
|---|---|
| brand-system/BRAND_GUIDELINES.md | Fonte aprovada de identidade, voz e direção visual |
| brand-system/design-system/ | Tokens, componentes, padrões, Storybook e Theme Editor, quando existirem |
| assets/brand/ | Materiais aprovados da marca |
| assets/inspiration/ | Referências para estudar princípios visuais |
| assets/content/ | Texto, dados e conteúdos de origem |
| templates/ | Modelos aprovados |
| briefs/<slug>.md | Brief vivo e decisões |
| projects/<slug>/ | Fontes editáveis, explorações e testes |
| outputs/<tipo>/<slug>/ | Exportações finais |

1. **Criar o sistema** — Seguir prompts/01_CREATE_DESIGN_SYSTEM.md. Definir estratégia, identidade, tokens primitivos e semânticos, componentes e estados. Apresentar a proposta e o plano antes de implementar o sistema aprovado. Quando o âmbito incluir código, usar a fonte de tokens existente ou tokens.json numa nova implementação. Verificar sincronização, exemplos, comportamento responsivo e acessibilidade.
2. **Criação guiada** — Seguir prompts/02_START_GUIDED_CREATION.md e briefs/CREATION_BRIEF_TEMPLATE.md. Escolher um slug curto, atualizar o brief, mapear regras e componentes, produzir nas pastas certas e atualizar PROJECT_INDEX.md com data, tipo, estado e caminhos. Versionar uma revisão de um final aprovado.
3. **Atualizar o sistema** — Seguir prompts/03_UPDATE_DESIGN_SYSTEM.md. Isolar alterações partilhadas das tarefas de produção. Mostrar o impacto em tokens, componentes e usos e obter aprovação da proposta conforme o fluxo do projeto. Comparar exportações do Theme Editor antes de aplicar e sincronizar os derivados após a alteração.

Abrir, renderizar ou executar o resultado no formato de destino. Registar testes, limitações, fontes editáveis e placeholders. Se a pasta do estúdio estiver ausente, usar esta estrutura como mapa conceptual e só criar um workspace se estiver no âmbito do pedido.
