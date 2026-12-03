---
name: frontend-guard
description: Ativar obrigatoriamente antes de finalizar qualquer tarefa que altere HTML, CSS ou JavaScript, para garantir que o frontend continua funcional, limpo e sem regressões.
---

# Protocolo de Blindagem do Frontend (Baixo Consumo de Tokens)

Antes de concluir qualquer alteração visual ou lógica, delega a validação a **1 subagente isolado** usando obrigatoriamente:
- **Modelo:** `gpt-6-luna`
- **Reasoning effort:** `low`

## Instruções para o Subagente Verificador
O subagente NÃO deve reescrever código nem ler ficheiros grandes desnecessariamente. Deve apenas:
1. Executar o script de teste automatizado do projeto (ex: `npx playwright test` ou script Node de verificação). Se ainda não existir, criar um `tests/smoke.spec.js` mínimo que teste:
   - Carregamento sem `console.error` ou `pageerror`.
   - Cliques nos botões/filtros/abas principais sem exceções.
   - Ausência de scroll horizontal (`scrollWidth <= clientWidth`) em `390px` e `1440px`.
2. Devolver ao agente principal **apenas**:
   - `STATUS: PASS` (se tudo passar), OU
   - `STATUS: FAIL` seguido apenas da mensagem exata do erro e da linha afetada (máximo 10 linhas).

## Ação Final do Agente Principal
- Se receber `FAIL`, corrige o problema e volta a validar.
- Se receber `PASS`, atualiza o `STATUS.md` (máximo 25 linhas) e apresenta um resumo curto ao utilizador.
