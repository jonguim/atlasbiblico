# Atlas Bíblico — contexto para retoma

O Atlas junta um mapa interativo, leitura por passagem, comentários, contexto do capítulo e ligações bíblicas. O site usa HTML/CSS/JS estático em `dist/`. Os módulos `passages.js`, `judges.js` e `books.js` alimentam o seletor e a gaveta. Usa `STATUS.md` para o estado e `MAPA_ESTADO.md` para localizar as camadas antes de editar o mapa.

## Leitura e mapa

- Juízes inclui os 618 versículos da Bíblia Portuguesa Mundial. O contexto e os comentários acompanham o capítulo. Os versículos sem ponto assinalado continuam selecionáveis.
- As sequências de Juízes 1 e 4 usam a ordem do relato. Os outros capítulos ainda podem receber sequências específicas.
- O Mapa 2D reutiliza o relevo cartográfico existente. A ilustração e as coordenadas continuam independentes do desenho das povoações.
