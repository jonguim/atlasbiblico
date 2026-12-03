# Auditoria de economia — 17/11/2026

- Base auditada: main, `1add6814c15bde5d00eebef1ad3a360f59a2e48f`; entrada `dist/index.html`.
- Maiores assets: terreno ilustrado (3 645 254 bytes) e relevo anterior (1 264 494 bytes). O HTML (~71 KB) contém SVG inline e nenhum bloco base64. Medir com `node scripts/audit-size.mjs .`.
- O terreno ilustrado entrou em `0b32915`; os ajustes de povoações em `3d22ae6` e `1add681` não trocaram esse asset. Para corrigir uma cidade, começa pelo ID e pelo grupo SVG descritos em `MAPA_ESTADO.md`.
- `node scripts/check-context.mjs` confirma a presença dos documentos-base. A plataforma não expôs contagens de tokens para esta sessão.
