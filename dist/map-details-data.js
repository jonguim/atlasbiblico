// Symbol sizes and buildings are illustrative, never archaeological footprints.
const mapDetailData = {
  towns: ['jerico','jerusalem','hebron','sique','hesbom','medeba','dibon','aroer','jazer','mahanaim','sucote','betel','gezer','betsean','megido','taanaque','dor','silo','gibeao','berseba','hazor','lais','jopa','quedes','gaza','asdode','ascalom','ecrom','gate','sidon','debir','laquis','ashtaroth','edrei','salca','bet-peor','quiriataim','betjesimote','bete-hara','bete-nimra','zafom','ramate-mispa','betonim','aroer-raba','raba','mizpa','horma','jezreel','sunem','acsafe','timnate','bezer','ramote','gola'],
  settlementLayouts: {
    jerico: {
      lanes: [
        'M-11 3Q-6 2-2 1T5-2L9-4',
        'M-2 1Q0 3 4 3L8 5',
        'M1-1Q0-3-3-5'
      ],
      houses: [
        [-5, -1, .95], [-1, -3, 1.1], [3, -3, .85], [1, 2.5, 1],
        [-4, -4.5, .78], [-6, 2.7, .82], [-2.6, 3.8, .76],
        [4.5, .5, .86], [5.4, -5.1, .72]
      ],
      houseShadow: 'M-1.5.7L1.2.4L2.9 1.4L1.6 2.1L-.9 1.7Z'
    }
  },
  labels: ['Povoações desenhadas · locais aproximados', 'Povoações e caminhos · desenho ilustrativo', 'Casas e pátios · desenho ilustrativo, sem escala'],
  disclaimer: 'As casas, pátios e contornos são símbolos artísticos ampliados, não plantas arqueológicas nem uma reconstrução datada de Josué ou Juízes.',
  evidence: {
    jerico: {note: 'Jericó é representada em Tell es-Sultan, a noroeste da cidade atual e do Mar Morto. O tell oval e a nascente vizinha estão documentados; as casas desenhadas são ilustrativas. As fases arqueológicas não equivalem automaticamente ao episódio de Josué 6.', url: 'https://whc.unesco.org/en/list/1687/'},
    hazor: {note: 'Tel Hazor fica a norte do mar da Galileia. O sítio conserva estratos de diferentes épocas; este símbolo não reproduz uma planta da conquista ou de Juízes.', url: 'https://whc.unesco.org/en/list/1108/'},
    megido: {note: 'Tel Megiddo fica a sudoeste do vale de Jezreel, a oeste do Jordão. As construções documentadas pertencem a vários estratos; o desenho não atribui estruturas posteriores à época de Juízes.', url: 'https://whc.unesco.org/en/list/1108/'},
    berseba: {note: 'O ponto representa Tel Beer Sheba, a leste da cidade moderna. A cidade escavada inclui estruturas da Idade do Ferro; não é uma planta da Berseba dos patriarcas.', url: 'https://whc.unesco.org/en/list/1108/'}
  }
};

// Projection of the existing 720 × 690 geographical base, north at the top.
const cartographicReview = {
  bounds: {west:33.55, east:37.05, north:33.62, south:30.68},
  date: '2026-11-16',
  sites: [
    {id:'gate',lat:31.699720,lon:34.846940,site:'Tell es-Safi',url:'https://www.openbible.info/geo/modern/m28d167/tell-es-safi'},
    {id:'ascalom',lat:31.663889,lon:34.545833,site:'Tel Ashkelon',url:'https://www.openbible.info/geo/modern/m0a9529/tel-ashkelon'},
    {id:'asdode',lat:31.757200,lon:34.657800,site:'Tel Ashdod',url:'https://www.openbible.info/geo/modern/mf32c7d/tel-ashdod'},
    {id:'debir',lat:31.432090,lon:35.014850,site:'Khirbet Rabud (identificação proposta)',url:'https://www.openbible.info/geo/modern/ma06d55/khirbet-rabud'},
    {id:'gezer',lat:31.859167,lon:34.919167,site:'Tel Gezer',url:'https://www.openbible.info/geo/modern/mcd1a5c/tel-gezer'},
    {id:'ecrom',lat:31.777500,lon:34.851944,site:'Tel Miqne',url:'https://www.openbible.info/geo/modern/ma2bedf'},
    {id:'laquis',lat:31.565278,lon:34.849167,site:'Tell ed-Duweir',url:'https://www.openbible.info/geo/modern/m31bdd9/tell-ed-duweir'},
    {id:'jerico',lat:31.871303,lon:35.444061,site:'Tell es-Sultan',url:'https://whc.unesco.org/en/list/1687/'}
  ]
};

for (const site of cartographicReview.sites) {
  if (!mapDetailData.evidence[site.id]) mapDetailData.evidence[site.id] = {
    note: `Ponto conferido com as coordenadas de ${site.site}: ${site.lat.toFixed(5)} N, ${site.lon.toFixed(5)} E. A correspondência entre sítio moderno e cidade bíblica não é uma reconstrução datada. Edifícios desenhados sem escala.`,
    url: site.url
  };
}
