# Atlas Bíblico

Exportação do código da [versão 14 do Atlas Bíblico](https://atlas-biblico-josue.joelguim.chatgpt.site), de 17 de novembro de 2026. A versão de origem corresponde ao commit `723a103fd157a9fe8f3b8cb05e1237940ccd30fe`.

A aplicação inclui o mapa interativo, as passagens selecionadas de Josué, a lista de reis de Josué 12 e os 21 capítulos de Juízes. Consulta [STATUS.md](STATUS.md) para o estado da cobertura bíblica e as melhorias pendentes.

## Abrir no computador

Abre [dist/index.html](dist/index.html) no navegador. A aplicação é estática e pode ser servida diretamente a partir da pasta `dist/`. Mantém essa pasta no Git, pois contém o HTML, CSS, JavaScript, dados e imagens.

Se preferires servir a aplicação localmente, executa o comando abaixo na raiz do projeto com Python 3 instalado. Depois abre [localhost:8000](http://localhost:8000).

```powershell
py -m http.server 8000 --directory dist
```

Em macOS ou Linux, usa `python3` em vez de `py`.

## Continuar no Codex

Abre a pasta do projeto no Codex. Lê [AGENTS.md](AGENTS.md) e [STATUS.md](STATUS.md) para retomar em modo MICRO. O [estado do mapa](docs/MAPA_ESTADO.md) regista as decisões cartográficas e o [prompt do gestor](docs/ATLAS_PROMPT_GESTOR_CODEX.md) reúne o contexto histórico e o fluxo de trabalho.

| Skill | Quando usar |
| --- | --- |
| [frontend-guard](.agents/skills/frontend-guard/SKILL.md) | Validar mudanças no frontend e despistar regressões |
| [senior-ui-ux](.agents/skills/senior-ui-ux/SKILL.md) | Desenhar ou rever ecrãs e interações |
| [estudio-de-design](.agents/skills/estudio-de-design/SKILL.md) | Aplicar o fluxo pessoal de design, direção visual e acessibilidade |

As três imagens em [docs/referencias-visuais](docs/referencias-visuais) documentam referências de estilo para o relevo, a água e a vegetação.

## Verificações

Com Node.js instalado, executa `node scripts/check-context.mjs` para confirmar a presença dos ficheiros de contexto. O teste de browser em `tests/smoke.spec.js` requer Playwright e Chromium. No PowerShell, podes preparar e executar o teste assim:

```powershell
npm install --no-save --package-lock=false playwright@1.57.0
npx playwright install chromium
$env:CHROMIUM_PATH = node -p "require('playwright').chromium.executablePath()"
node tests/smoke.spec.js
```

## Enviar para o GitHub

Extrai o ZIP e entra na pasta `atlas-biblico`. Para um repositório novo, cria-o vazio no GitHub e troca o endereço do exemplo pelo URL do teu repositório.

```bash
git init -b main
git add .
git commit -m "Importar Atlas Bíblico"
git remote add origin https://github.com/UTILIZADOR/atlas-biblico.git
git push -u origin main
```

Se já tens um repositório, copia os ficheiros da exportação para o checkout existente, incluindo `.agents/`, e revê as alterações antes de fazer commit. A exportação contém um instantâneo do código. O histórico original e o vínculo ao alojamento do ChatGPT Sites ficam no repositório de origem.
