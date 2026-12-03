# Atlas Bíblico — estado do mapa

| Elemento | Onde editar |
| --- | --- |
| Terreno ilustrado | `dist/assets/map-illustrated.png`, apresentado por `#gameTerrain` em `dist/index.html`. `interface.js` alterna os modos de relevo. |
| Marcadores e coordenadas | `#placeLayer` em `index.html`, com `data-id`, `data-x` e `data-y`. |
| Povoações | `map-details-data.js` lista 54 IDs. `map-details.js` monta os grupos SVG `.settlement` dentro dos marcadores e ajusta a escala e o detalhe. |
| Limites | `interface.js` constrói `#frontierOverlay`; o recorte costeiro usa `#territoryLandClip`. |
| Seleção, zoom e reis | `atlas.js` atualiza o `viewBox`, as zonas e os lugares destacados. O zoom vai de 1× a 6×; o detalhe aumenta a 2,2× e a 4×. |
| Juízes | `judges.js` define a passagem-chave e os lugares associados por capítulo. Inclui as sequências de Juízes 1 e 4 por versículo, com posições apenas quando há um marcador associado. |

Para editar o desenho de uma povoação, usa o seu ID em `settlementLayouts` de `dist/map-details-data.js`. Jericó (`jerico`) é o primeiro exemplo. `lanes` contém os caminhos SVG, `houses` usa listas `[x, y, escala]` e `houseShadow` define a sombra local de cada casa. Os valores são relativos ao marcador. As primeiras quatro casas ficam visíveis em panorama; as restantes aparecem ao aproximar.

Para editar a localização geográfica, verifica o marcador em `#placeLayer` e as fontes em `fontes-mapa.html`. Testa o desenho a 1× e com zoom, nos dois modos, e confirma com `git diff` que as imagens do terreno e o marcador ficaram intactos.
