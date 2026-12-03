(() => {
  const svg = document.getElementById('atlas-map');
  const ns = 'http://www.w3.org/2000/svg';
  const make = (tag, attrs, parent) => {
    const node = document.createElementNS(ns, tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    parent.append(node);
    return node;
  };
  const defaultHouses = [[-5,0],[-2,-2],[3,-1],[-1,3],[5,3],[-6,-4],[2,-5],[7,0]];
  const defaultShadow = 'M-1.6.7L1.2.3L3.4 1.6L2.1 2.4L-1 1.9Z';
  const towns = [];
  mapDetailData.towns.forEach((id, index) => {
    const marker = svg.querySelector(`.place-marker[data-id="${id}"]`);
    if (!marker) return;
    marker.classList.add('drawn-town');
    const town = make('g', {class:'settlement', 'aria-hidden':'true'}, marker);
    marker.insertBefore(town, marker.firstChild);
    towns.push({town,marker});
    // Symbolic buildings; their centre is the geographical anchor, not a footprint.
    const layout = mapDetailData.settlementLayouts[id];
    const defaultLane = index % 2 ? 'M-12 4Q-5 2 0 1T12-3M0 1L2 6' : 'M-12-3Q-4 0 0 1T12 6M0 1L5-5';
    for (const lane of layout?.lanes ?? [defaultLane]) {
      make('path', {d: lane, class: 'town-lane'}, town);
    }
    const houses = layout?.houses ?? defaultHouses;
    houses.forEach(([x, y, scale], i) => {
      const size = scale ?? (0.78 + 0.09 * ((index + i * 3) % 5));
      const house = make('g', {
        transform: `translate(${x} ${y}) scale(${size})`,
        class: i > 3 ? 'town-fine' : 'town-building'
      }, town);
      make('path', {d: layout?.houseShadow ?? defaultShadow, class: 'town-shadow'}, house);
      make('path', {d:'M-1.4-1.5H1.1V1H-1.4Z',class:'house-front'}, house);
      make('path', {d:'M1.1-1.5L2.1-2.3V.2L1.1 1Z',class:'house-side'}, house);
      make('path', {d:'M-1.4-1.5L-.4-2.3H2.1L1.1-1.5Z',class:'house-roof'}, house);
      make('path', {d:'M-.5 1V0H.1V1',class:'house-door town-fine'}, house);
    });
    if (mapDetailData.evidence[id]) marker.dataset.note = mapDetailData.evidence[id].note;
    if (/possível|proposta|discutid|esquemática|aproximada/.test(marker.dataset.note || '')) {
      marker.classList.add('town-uncertain');
      marker.setAttribute('aria-label', `${marker.dataset.name} · localização proposta`);
    }
  });
  const legend = document.createElement('a');
  legend.className = 'detail-legend';
  legend.href = 'fontes-mapa.html#detalhe';
  legend.title = mapDetailData.disclaimer;
  document.getElementById('mapViewport').append(legend);
  window.atlasUpdateDetail = (zoom, viewportScale = 1) => {
    const level = zoom >= 4 ? 2 : zoom >= 2.2 ? 1 : 0;
    svg.dataset.detailLevel = level;
    const size = 1.3 * Math.pow(zoom,.5) / (viewportScale * zoom);
    for (const {town,marker} of towns) {
      town.setAttribute('transform', `translate(${marker.dataset.x} ${marker.dataset.y}) scale(${size})`);
    }
    legend.textContent = mapDetailData.labels[level];
  };
  window.atlasUpdateDetail(1);
})();
