const $ = id => document.getElementById(id);
let idx = 0;
const readingPositionKey = 'atlas-biblico:reading-position';
const defaultReadingIndex = 1;

function restoreReadingPosition() {
  try {
    const saved = JSON.parse(localStorage.getItem(readingPositionKey));
    if (saved) {
      const index = steps.findIndex(step => step.book === saved.book && step.ch === saved.ch && step.vers === saved.vers);
      if (index !== -1) return index;
    }
  } catch {
    // A leitura deve funcionar mesmo com armazenamento indisponível ou inválido.
  }
  return defaultReadingIndex;
}
const timeline = $('timeline');
const passageButtons = steps.map((step, index) => {
  const button = document.createElement('button');
  const reference = document.createElement('small');
  button.type = 'button';
  button.className = 'step';
  reference.textContent = bibleBooks[step.book].short + ' ' + step.ch + ':' + step.vers;
  if (step.text) button.classList.add('bible-verse');
  button.append(reference, step.text || step.title);
  button.addEventListener('click', () => show(index));
  timeline.append(button);
  return button;
});

function show(index) {
  idx = Math.max(0, Math.min(index, steps.length - 1));
  const step = steps[idx];
  try {
    localStorage.setItem(readingPositionKey, JSON.stringify({ book: step.book, ch: step.ch, vers: step.vers }));
  } catch {
    // A seleção continua disponível durante a sessão.
  }
  const app = document.querySelector('.app');
  app.dataset.book = step.book;
  $('tag').textContent = passageReference(step).toLocaleUpperCase('pt');
  $('title').textContent = step.text ? 'Versículo ' + step.vers : step.title;
  $('desc').textContent = step.text || step.desc;
  $('verseSource').hidden = !step.text;
  $('memory').textContent = step.memory;
  $('meaning').textContent = step.meaning;
  $('prev').disabled = steps[idx - 1]?.book !== step.book;
  $('next').disabled = steps[idx + 1]?.book !== step.book;
  document.querySelectorAll('.zone,.pin').forEach(node => {
    node.classList.toggle('active', step.zones.includes(node.dataset.id));
  });
  passageButtons.forEach((button, position) => button.classList.toggle('on', position === idx));
  window.updateVerseMap?.(idx, step);
}

$('prev').addEventListener('click', () => show(idx - 1));
$('next').addEventListener('click', () => show(idx + 1));
document.querySelectorAll('.zone,.pin').forEach(node => node.addEventListener('click', () => {
  const currentBook = steps[idx].book;
  const index = steps.findIndex(step => step.book === currentBook && step.zones.includes(node.dataset.id));
  if (index !== -1) show(index);
}));



(() => {
  const el=document.getElementById('atlas-map');
  const map=document.getElementById('mapViewport');
  const value=document.getElementById('zoomValue');
  const tip=document.getElementById('placeTooltip');
  const W=720,H=690,MAX=6;
  let zoom=1, cx=W/2, cy=H/2, dragging=false;
  let baseWidth=W, baseHeight=H, viewportScale=1;
  let flight=0, targetZoom=1;
  const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const pointers=new Map();
  function boundedCenter(x,y,scale){
    const halfWidth=baseWidth/(2*scale), halfHeight=baseHeight/(2*scale);
    return {
      x:Math.max(halfWidth,Math.min(W-halfWidth,x)),
      y:Math.max(halfHeight,Math.min(H-halfHeight,y))
    };
  }
  function render(){
    const w=baseWidth/zoom, h=baseHeight/zoom;
    ({x:cx,y:cy}=boundedCenter(cx,cy,zoom));
    el.setAttribute('viewBox',`${cx-w/2} ${cy-h/2} ${w} ${h}`);
    const label=value.textContent;
    const zoomLabel=zoom.toFixed(1).replace('.',',')+'×';
    if(!flight && label!==zoomLabel)value.textContent=zoomLabel;
    window.atlasUpdateDetail?.(zoom, viewportScale);
    const markerScale=viewportScale*zoom;
    const kingLabels = new Set();
    map.querySelectorAll('.king-marker').forEach(node=>{
      const label=node.querySelector('text'),dot=node.querySelector('circle');
      label.style.fontSize=(12/markerScale)+'px';label.style.strokeWidth=(3/markerScale)+'px';
      label.setAttribute('x', Number(node.dataset.x)+8/markerScale);label.setAttribute('y', Number(node.dataset.y)-7/markerScale);
      dot.setAttribute('r',String(5/markerScale));dot.style.strokeWidth=(1.8/markerScale)+'px';
      const passageKing = node.classList.contains('passage-king');
      const labelVisible = passageKing || zoom>=1.8 || node.classList.contains('king-selected');
      label.style.display=labelVisible?'':'none';
      if(labelVisible && (passageKing || node.style.display!=='none')){
        kingLabels.add(node.dataset.x+','+node.dataset.y);
      }
    });
    map.querySelectorAll('.place-marker').forEach(node=>{
      const lv=Number(node.classList.contains('lvl3')?3:node.classList.contains('lvl2')?2:1);
      node.style.display=(node.classList.contains('verse-highlight') ||lv===1|| (lv===2&&zoom>=1.55)||(lv===3&&zoom>=2.9))?'block':'none';
      const txt=node.querySelector('text');
      txt.style.visibility=kingLabels.has(node.dataset.x+','+node.dataset.y)?'hidden':'';
      const circle=node.querySelector('circle');
      // nomes acompanham a escala: mantêm tamanho legível no ecrã
      txt.style.fontSize=(12/markerScale)+'px';
      txt.style.strokeWidth=(3/markerScale)+'px';
      txt.setAttribute('x',Number(node.dataset.x)+7/markerScale);
      txt.setAttribute('y',Number(node.dataset.y)-(node.classList.contains('drawn-town') ? 8+5*Math.sqrt(zoom) : 7)/markerScale);
      circle.setAttribute('r',((node.classList.contains('drawn-town') ? 22 : 3.8)/markerScale).toString());
      circle.style.strokeWidth=(1.8/markerScale)+'px';
    });
  }
  function svgPosition(clientX,clientY){
    const p=el.createSVGPoint();p.x=clientX;p.y=clientY;
    const m=el.getScreenCTM();
    return m?p.matrixTransform(m.inverse()):{x:cx,y:cy};
  }
  function stopFlight(){
    cancelAnimationFrame(flight);
    flight=0;
  }
  function moveCamera(scale,x,y){
    stopFlight();
    targetZoom=scale;
    const target=boundedCenter(x,y,scale);
    if(reduceMotion.matches){
      zoom=scale;cx=target.x;cy=target.y;render();
      return;
    }
    const start=performance.now(), fromX=cx, fromY=cy, fromZoom=zoom;
    function frame(now){
      const progress=Math.min(1,(now-start)/280);
      const ease=1-(1-progress)**3;
      zoom=fromZoom*(scale/fromZoom)**ease;
      cx=fromX+(target.x-fromX)*ease;
      cy=fromY+(target.y-fromY)*ease;
      flight=progress<1?requestAnimationFrame(frame):0;
      render();
    }
    flight=requestAnimationFrame(frame);
  }
  function zoomAt(f,x,y,previousX=x,previousY=y){
    stopFlight();
    const before=svgPosition(previousX,previousY);
    const pointer=svgPosition(x,y);
    const next=Math.min(MAX,Math.max(1,zoom*f));
    cx=before.x-(pointer.x-cx)*zoom/next;
    cy=before.y-(pointer.y-cy)*zoom/next;
    zoom=next;
    render();
  }
  function stepZoom(factor){
    const next=Math.min(MAX,Math.max(1,(flight?targetZoom:zoom)*factor));
    moveCamera(next,cx,cy);
  }
  document.getElementById('zoomIn').addEventListener('click',()=>stepZoom(1.5));
  document.getElementById('zoomOut').addEventListener('click',()=>stepZoom(1/1.5));
  document.getElementById('zoomReset').addEventListener('click',()=>{
    moveCamera(1,W/2,H/2);
    tip.hidden=true;
  });
  map.addEventListener('wheel',e=>{
    e.preventDefault();
    const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?map.clientHeight:1);
    zoomAt(Math.exp(-Math.max(-160,Math.min(160,delta))/420),e.clientX,e.clientY);
  },{passive:false});
  // pointer gestures: arrastar e pinça (sem scroll exterior)
  map.addEventListener('pointerdown',e=>{
    if(e.target.closest('button,.place-tooltip,.king-panel'))return;
    stopFlight();
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    // Capturar após movimento para permitir um clique normal no marcador.
    dragging=false;
  });
  map.addEventListener('pointermove',e=>{
    if(!pointers.has(e.pointerId))return;
    const old=pointers.get(e.pointerId);
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(!dragging && pointers.size===1 && Math.hypot(e.clientX-old.x,e.clientY-old.y)<4)return;
    if(!map.hasPointerCapture(e.pointerId))map.setPointerCapture(e.pointerId);
    if(pointers.size===1){
      const a=svgPosition(old.x,old.y),b=svgPosition(e.clientX,e.clientY);
      if(Math.hypot(e.clientX-old.x,e.clientY-old.y)>1)dragging=true;
      cx+=a.x-b.x;cy+=a.y-b.y;render();
    }else if(pointers.size===2){
      const pts=[...pointers.values()],prev=pts.map(v=>({...v}));
      const i=[...pointers.keys()].indexOf(e.pointerId);
      prev[i]=old;
      const d0=Math.hypot(prev[0].x-prev[1].x,prev[0].y-prev[1].y);
      const d1=Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y);
      if(d0>1)zoomAt(d1/d0,
        (pts[0].x+pts[1].x)/2,(pts[0].y+pts[1].y)/2,
        (prev[0].x+prev[1].x)/2,(prev[0].y+prev[1].y)/2);
      dragging=true;
    }
  });
  function end(e){pointers.delete(e.pointerId);setTimeout(()=>{if(!pointers.size)dragging=false},60)}
  map.addEventListener('pointerup',end);
  map.addEventListener('pointercancel',end);
  document.querySelectorAll('.place-marker').forEach(marker=>{
    function open(){
      if(dragging)return;
      document.querySelectorAll('.place-marker').forEach(n=>n.classList.remove('is-active'));
      marker.classList.add('is-active');
      tip.replaceChildren();
      const close=document.createElement('button');close.textContent='×';close.setAttribute('aria-label','Fechar detalhe');close.onclick=()=>{tip.hidden=true;marker.classList.remove('is-active')};
      const title=document.createElement('strong');title.textContent=marker.dataset.name;
      const ref=document.createElement('small');ref.textContent=marker.dataset.ref;
      const description=document.createElement('div');description.textContent=marker.dataset.note;
      tip.append(close,title,ref,description);
      if (mapDetailData.towns.includes(marker.dataset.id)) {
        const note=document.createElement('small');note.textContent=mapDetailData.disclaimer;tip.append(note);
      }
      const evidence=mapDetailData.evidence[marker.dataset.id];
      if(evidence){const source=document.createElement('a');source.href=evidence.url;source.textContent='Fonte arqueológica · UNESCO ↗';source.target='_blank';source.rel='noopener noreferrer';tip.append(source);}
      tip.hidden=false;
    }
    marker.addEventListener('click',open);
    marker.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}});
  });
  window.atlasFocusPlace=(id)=>{
    const marker=document.querySelector('.place-marker[data-id="'+id+'"]');
    if(!marker)return;
    moveCamera(Math.max(zoom,2.2),Number(marker.dataset.x),Number(marker.dataset.y));
    marker.classList.add('verse-highlight');
    marker.dispatchEvent(new MouseEvent("click", {bubbles:true}));
  };
  window.atlasFocusKing=marker=>{
    moveCamera(2.2,Number(marker.dataset.x),Number(marker.dataset.y));
  };
  window.atlasFitPassage=(ids, suggestedZoom=1.32, zones=[])=>{
    const pts=(ids||[]).map(id=>document.querySelector('.place-marker[data-id="'+id+'"]')).filter(Boolean).map(n=>({x:Number(n.dataset.x),y:Number(n.dataset.y)}));
    for(const region of el.querySelectorAll('.zone,.late-region')){
      if(!zones.includes(region.dataset.region||region.dataset.id))continue;
      const bounds=region.getBBox();
      pts.push({x:bounds.x,y:bounds.y},{x:bounds.x+bounds.width,y:bounds.y+bounds.height});
    }
    tip.hidden=true;
    if(!pts.length){moveCamera(1,W/2,H/2);return;}
    let left=Math.min(...pts.map(p=>p.x)),right=Math.max(...pts.map(p=>p.x));
    let top=Math.min(...pts.map(p=>p.y)),bottom=Math.max(...pts.map(p=>p.y));
    // Mostrar o conjunto, com espaço para ler rótulos; não aproximar ao ponto de ocultar os limites.
    const fit=Math.min(3.2,baseWidth/(right-left+78),baseHeight/(bottom-top+70));
    moveCamera(Math.max(1,Math.min(suggestedZoom,fit)),(left+right)/2,(top+bottom)/2);
  };
  function resizeCamera(){
    const {width,height}=el.getBoundingClientRect();
    if(!width||!height)return;
    viewportScale=Math.max(width/W,height/H);
    baseWidth=width/viewportScale;
    baseHeight=height/viewportScale;
    render();
  }
  window.atlasRerender=render;
  resizeCamera();
  new ResizeObserver(resizeCamera).observe(el);
})();

(()=>{
const western=[["Jericó", "12:9", 383, 370], ["Ai", "12:9", 339, 343], ["Jerusalém", "12:10", 304, 429], ["Hebrom", "12:10", 316, 500], ["Jarmute", "12:11", null, null], ["Laquis", "12:11", 232, 487], ["Eglom", "12:12", 225, 515], ["Gezer", "12:12", 237, 403], ["Debir", "12:13", 303, 545], ["Geder", "12:13", null, null], ["Hormá", "12:14", null, null], ["Arade", "12:14", 343, 576], ["Libna", "12:15", 249, 462], ["Adulão", "12:15", null, null], ["Maquedá", "12:16", null, null], ["Betel", "12:16", 322, 352], ["Tapua", "12:17", null, null], ["Héfer", "12:17", null, null], ["Afeque", "12:18", null, null], ["Lasarom", "12:18", null, null], ["Madom", "12:19", null, null], ["Hazor", "12:19", 366, 145], ["Simrom-Merom", "12:20", null, null], ["Acsafe", "12:20", null, null], ["Taanaque", "12:21", 219, 257], ["Megido", "12:21", 233, 234], ["Quedes", "12:22", null, null], ["Jocneão", "12:22", null, null], ["Dor", "12:23", 159, 253], ["Goim em Gilgal", "12:23", null, null], ["Tirza", "12:24", null, null]];
const east=[["Seom — Hesbom", "12:2–3", 550, 469], ["Ogue — Basã", "12:4–5", 601, 153]];
const toggle=document.getElementById('kingsToggle'),panel=document.getElementById('kingPanel'),list=document.getElementById('kingList');
const markers=[...document.querySelectorAll('.king-marker')];
function select(name){
 list.querySelectorAll('.king-row').forEach(b=>b.classList.toggle('selected',b.dataset.name===name));
 markers.forEach(m=>{const active=m.dataset.name===name;m.classList.toggle('king-selected',active);if(active){m.style.display='';m.querySelector('text').style.display='';}});
 const marker=markers.find(item=>item.dataset.name===name);
 if(marker)window.atlasFocusKing(marker);
 document.getElementById('kingSelection').textContent=marker
   ? name+' · localização aproximada no mapa'
   : name+' · localização por confirmar';
}
function addGroup(title,arr,numbered){const h=document.createElement('div');h.className='king-group';h.textContent=title;list.append(h);
 arr.forEach((row,i)=>{let [name,ref,x]=row;const b=document.createElement('button');b.type='button';b.className='king-row';b.dataset.name=name;
 const num=document.createElement('span');num.className='king-num';num.textContent=numbered?String(i+1).padStart(2,'0'):'♛';
 const nm=document.createElement('b');nm.textContent=name;const rf=document.createElement('small');rf.textContent=ref;
 b.append(num,nm,rf);if(x==null){let n=document.createElement('span');n.className='king-no-spot';n.textContent='sem ponto';b.append(n)}
 b.addEventListener('click',()=>select(name));list.append(b)})}
addGroup('Derrotados por Moisés · leste',east,false);
addGroup('Derrotados por Josué · oeste (31)',western,true);
function show(open){panel.hidden=!open;toggle.setAttribute('aria-expanded',String(open));markers.forEach(m=>m.style.display=open||m.classList.contains('passage-king')?'':'none');if(!open)markers.forEach(m=>m.classList.remove('king-selected'));window.atlasRerender?.();}
toggle.addEventListener('click',()=>show(panel.hidden));document.getElementById('closeKings').addEventListener('click',()=>show(false));
markers.forEach(m=>{const go=()=>{show(true);select(m.dataset.name)};m.addEventListener('click',go);m.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}})});
})();

(()=>{
const verses={
0:{p:['filisteus','gaza','asdode','ascalom','gate','ecrom','sidon','libano'],note:'Territórios ainda por ocupar: não representam fronteiras tribais já estabelecidas.'},
1:{p:['arnon','medeba','hesbom','gileade','basa','quinerete'],note:'Josué 13:8 recorda as três heranças orientais atribuídas por Moisés; não é uma nova marcha de Josué.'},
2:{p:['arnon','aroer','medeba','dibon','hesbom'],note:'O Arnom é um vale/desfiladeiro; Medeba um planalto; Hesbom era capital do reino de Seom. As posições no mapa são esquemáticas.'},
3:{p:['gileade','hermom','basa','ashtaroth','edrei','salca'],note:'O texto passa de Gileade ao monte Hermom e a Basã, no norte do antigo reino de Ogue.'},
4:{p:['gesur','maaca'],note:'Gesur e Maacá não foram totalmente expulsos. Levi não tem fronteiras territoriais como as outras tribos.'},
5:{p:['medeba','dibon','arnon','aroer','hesbom','nebo','quiriataim','bet-peor','betjesimote'],note:'Rúben situa-se sobretudo a leste do Mar Morto, no planalto de Medeba. Alguns nomes identificam cidades, outros os limites da área.'},
6:{p:['jazer','hesbom','gileade','mahanaim','sucote','bete-nimra','bete-hara','zafom','ramate-mispa','betonim','aroer-raba','raba','quinerete'],note:'Js 13:24 atribui Gade; Js 13:25–26 enumera cidades e limites; Js 13:27 chega ao extremo sul do mar de Quinerete (Galileia). NÃO significa que todo o lago fosse de Gade.'},
7:{p:['gileade','basa','ashtaroth','edrei','hermom'],note:'Manassés oriental recebe Basã e parte de Gileade, no antigo reino de Ogue.'},
8:{p:[],note:'Levi recebe uma herança distinta: o Senhor e, mais tarde, cidades em diversas tribos (Josué 21).'},
9:{p:['jerico','sique','hebron'],note:'A oeste do Jordão começa uma nova fase: repartir a terra. Estas cidades são referências, não os limites definitivos das tribos.'},
10:{p:['hebron'],note:'Caleb recorda a promessa de Moisés. O episódio remete para a história dos espias em Números 13–14.'},
11:{p:['hebron'],note:'Caleb pede a região montanhosa de Hebrom, conhecida como Quiriate-Arba; o texto destaca as dificuldades ainda presentes.'},
12:{p:['hebron'],note:'Hebrom é concedida a Caleb. A distribuição da herança não equivale automaticamente à ocupação de cada povoação.'}
};
const aliases={
 'quinerete':'Mar de Quinerete (Galileia)','aroer-raba':'Aroer junto de Rabá','aroer':'Aroer junto ao Arnom'
};
const sequenceLabels = new Map();
let selected=null;
function update(i){
 const step=steps[i];
 const data=verses[i]||(step.places?{p:steps[i].places,note:'Passagem '+steps[i].ch+':'+steps[i].vers+' · nomes associados ao texto bíblico. A localização de algumas cidades é incerta.'}:{p:[],note:''});
 const cont=document.getElementById('versePlaces'),context=document.getElementById('geographicContext');
 cont.replaceChildren(); selected=null;
 for (const [label, original] of sequenceLabels) label.textContent = original;
 sequenceLabels.clear();
 document.getElementById('versePlacesLabel').textContent = step.sequence ? 'Sequência do relato' : 'Lugares desta passagem';
 document.querySelectorAll('.place-marker').forEach(e=>e.classList.remove('verse-highlight'));
 const lake=document.getElementById('kinnerethLimit');if(lake)lake.classList.toggle('lit',i===6);document.querySelectorAll('.late-region').forEach(el=>{el.style.opacity=(steps[i]?.zones||[]).includes(el.dataset.region)?'.23':'0'});
 const entries = step.sequence || data.p.map(id => ({id}));
 for (const {id, name, verse} of entries) {
   const marker = id ? document.querySelector('.place-marker[data-id="' + id + '"]') : null;
   const label = verse ? 'v. ' + verse + ' · ' + name : (aliases[id] || marker?.dataset.name);
   if (!label) continue;
   if (!marker) {
     const entry = document.createElement('span');
     entry.className = 'unmapped-place';
     entry.textContent = label;
     cont.append(entry);
     continue;
   }
   marker.classList.add('verse-highlight');
   const mapLabel = marker.querySelector('text');
   if (verse && mapLabel && !sequenceLabels.has(mapLabel)) {
     sequenceLabels.set(mapLabel, mapLabel.textContent);
     mapLabel.textContent = verse + ' · ' + mapLabel.textContent;
   }
   const button = document.createElement('button');
   button.type = 'button';
   button.textContent = label;
   button.addEventListener('click', () => {
     cont.querySelectorAll('button').forEach(entry => entry.classList.toggle('active', entry === button));
     window.atlasFocusPlace?.(id);
     context.textContent = marker.dataset.name + ' — ' + marker.dataset.ref + '. ' + marker.dataset.note;
   });
   cont.append(button);
 }
 if (!cont.childElementCount) {
   const empty = document.createElement('span');
   empty.textContent = 'Sem lugares assinalados no mapa para esta passagem.';
   cont.append(empty);
 }
 context.textContent = step.sequence
   ? 'Os lugares seguem a ordem dos versículos. Só as entradas com botão têm posição assinalada no mapa.'
   : data.p.length ? data.note : '';
 // Passagem -> locais visíveis, reis pertinentes e enquadramento automático.
 const kingNames = i>=13?[]:(i===1 || i===8) ? ['Seom — Hesbom','Ogue — Basã']
   : ([2,5,6].includes(i) ? ['Seom — Hesbom'] : ([3,4,7].includes(i) ? ['Ogue — Basã'] : ([10,11,12].includes(i) ? ['Hebrom'] : [])));
 document.querySelectorAll('.king-marker').forEach(k=>{
   const active=kingNames.includes(k.dataset.name);
   k.classList.toggle('passage-king',active);
   k.style.display=active?'block':'none';
   const label=k.querySelector('text');if(label)label.style.display=active?'block':'none';
 });
 // Seleções de muitas localidades mantêm os nomes visíveis, mas o mapa não faz zoom excessivo.
 let anchors=data.p;
 if(i===6)anchors=['jazer','hesbom','gileade','mahanaim','sucote','quinerete'];
 if(i===1)anchors=['arnon','gileade','basa'];
 if(i===9)anchors=['jerico','sique','hebron'];
 window.atlasFitPassage?.(anchors, i>=13?2.0:i===6?1.52:i===1?1.18:1.85, steps[i].zones);
 window.atlasRerender?.();
 const text=kingNames.length?(' · Reis associados: '+kingNames.join(' e ')):'';
 document.getElementById('passageMapStatus').textContent=passageReference(steps[i])+' · '+data.p.length+' lugares destacados'+text;

}
window.updateVerseMap=update;
})();

(() => {
const refs={"hebron": ["Hebrom · memória da promessa", "A região associa-se à vida dos patriarcas, à sepultura de Sara e de Abraão, à herança concedida a Caleb e ao início do reinado de David. A sua relação com Jesus é indireta: o reinado davídico prepara o contexto da esperança messiânica.", "Gn 13:18; 23; 25:9–10 · Nm 13:22 · Js 14:6–15; 20:7 · 2Sm 2:1–4; 5:1–5"], "jerusalem": ["Jerusalém · de cidade-reino a Sião", "Mais tarde, David faz de Jerusalém a sua capital; o templo será construído ali, e os evangelhos situam nela os acontecimentos finais da vida terrena de Jesus.", "Js 10:1–5 · 2Sm 5:6–10 · 1Rs 6 · Lc 19; 23–24"], "jerico": ["Jericó · entrada e restauração", "Recorda a entrada de Israel em Canaã e a história de Raabe. No Novo Testamento, Jesus passa por Jericó, onde encontra Bartimeu e Zaqueu.", "Js 2; 6 · 1Rs 16:34 · Mc 10:46–52 · Lc 19:1–10"], "sique": ["Siquém · alianças e decisões", "É palco da promessa a Abraão, da leitura da Lei no tempo de Josué e da renovação da aliança. Perto de Siquém, Jesus encontra a mulher samaritana junto ao poço de Jacó.", "Gn 12:6–7; 33:18–20 · Js 8:30–35; 24 · Jo 4:5–26"], "quinerete": ["Quinerete · o lago dos Evangelhos", "O mar de Quinerete é o lago posteriormente chamado mar da Galileia. Aparece como limite na herança de Gade; muitos episódios do ministério de Jesus acontecem nas suas margens.", "Js 13:27 · Nm 34:11 · Mt 4:18–22; 8:23–27 · Jo 6"], "hesbom": ["Hesbom · memória do rei Seom", "Capital do rei Seom, derrotado por Moisés antes da travessia do Jordão. A sua memória reaparece em cânticos e profecias.", "Nm 21:21–31 · Dt 2:24–37 · Js 12:2; 13:10,17,26 · Is 15:4; 16:8–9"], "gileade": ["Gileade · refúgio e conflitos", "Região a leste do Jordão, associada às tribos orientais. Mais tarde surge em histórias de Jefté, dos conflitos do reino e na expressão «bálsamo de Gileade».", "Js 13:11,25,31 · Jz 11 · 2Sm 2:8–9 · Jr 8:22"], "basa": ["Basã · antigo reino de Ogue", "A derrota de Ogue em Basã é recordada como prova da ação de Deus na história. Basã reaparece em poesia e nos profetas.", "Nm 21:33–35 · Dt 3:1–13 · Js 12:4–5; 13:11–12 · Sl 136:20 · Am 4:1"], "hermom": ["Hermom · limite setentrional", "Aparece como referência geográfica do norte e na poesia bíblica como exemplo da majestade da criação. A identificação do monte da Transfiguração de Jesus é debatida.", "Dt 3:8–9 · Js 13:11 · Sl 89:12; 133:3"], "arnon": ["Arnom · fronteira natural", "O vale do Arnom marca limites de territórios orientais. É mencionado nas campanhas de Moisés e em oráculos posteriores.", "Nm 21:13–15 · Dt 2:24 · Js 13:9,16 · Jz 11:18"], "medeba": ["Medeba · planalto oriental", "Cidade do planalto de Moabe citada na distribuição oriental. Reaparece nas profecias sobre Moabe.", "Nm 21:30 · Js 13:9,16 · Is 15:2"], "mahanaim": ["Maanaim · reis e refúgio", "Depois da sua inclusão na herança oriental, Maanaim aparece como centro de Isbosete e refúgio de David durante a revolta de Absalão.", "Gn 32:1–2 · Js 13:26 · 2Sm 2:8–9; 17:24–29"], "sucote": ["Sucote · o vale e as viagens", "Local associado a Jacó e, mais tarde, à campanha de Gideão. É uma memória de vida e conflito junto ao Jordão.", "Gn 33:17 · Js 13:27 · Jz 8:5–16"], "ashtaroth": ["Astarote · cidade do rei Ogue", "É uma das cidades associadas a Ogue. O texto não fornece uma história posterior detalhada da mesma cidade.", "Dt 1:4 · Js 12:4; 13:12,31"], "edrei": ["Edrei · derrota de Ogue", "Lugar da batalha contra Ogue, recordada na narrativa de Moisés e nas listas de herança.", "Nm 21:33 · Dt 3:1 · Js 12:4; 13:12,31"], "gesur": ["Gesur · povo que permanece", "Josué 13 diz que este povo não foi expulso. Mais tarde há relações com a família de David por meio de Maacá, mãe de Absalão.", "Js 13:13 · 2Sm 3:3; 13:37–38"], "maaca": ["Maacá · fronteira não completamente ocupada", "A região é mencionada entre os povos que permaneceram. Mais tarde surge em conflitos nos dias de David.", "Js 13:13 · 2Sm 10:6–8"], "aroer": ["Aroer · limite do Arnom", "Referência de fronteira no sul do antigo reino de Seom. Existem diferentes lugares bíblicos chamados Aroer.", "Dt 2:36 · Js 12:2; 13:9,16 · Jz 11:26"], "dibon": ["Díbon · cidade do planalto", "Cidade na porção oriental mencionada em várias listas. Reaparece entre as cidades ligadas a Moabe.", "Nm 21:30; 32:3,34 · Js 13:9,17 · Is 15:2"], "jazer": ["Jazer · cidade oriental", "Aparece na conquista e distribuição a leste do Jordão; os profetas voltam a mencioná-la em mensagens sobre Moabe.", "Nm 21:32; 32:1,35 · Js 13:25 · Is 16:8–9"], "raba": ["Rabá · capital amonita", "Rabá é mais tarde cenário de campanhas de David e do episódio ligado à morte de Urias.", "Js 13:25 · 2Sm 11:1,14–17; 12:26–31"], "aroer-raba": ["Aroer junto de Rabá", "Não deve ser confundida com Aroer junto ao Arnom. O lugar exato desta referência não está estabelecido com segurança.", "Js 13:25"], "nebo": ["Nebo · nome partilhado", "Nebo é citado como cidade na porção de Rúben. Não deve ser confundido automaticamente com o monte Nebo da morte de Moisés.", "Js 13:17 · Dt 34:1"], "libano": ["Líbano · fronteira do norte", "Cordilheira que reaparece nas imagens de cedros e na descrição dos limites do território.", "Js 13:5–6 · 1Rs 5:6 · Sl 92:12"], "filisteus": ["Território filisteu · desafio futuro", "Os filisteus continuam presentes depois de Josué e tornam-se adversários importantes em Juízes e nos dias de Saul e David.", "Js 13:2–3 · Jz 13–16 · 1Sm 17"], "hebron king": ["Rei de Hebrom · Josué 12", "A lista regista um rei de Hebrom derrotado. O texto não fornece o seu nome pessoal. A importância posterior de Hebrom diz respeito ao lugar, não à continuidade desse rei.", "Js 10:3,23; 12:10 · Js 14:13–15 · 2Sm 2:1–4"], "seom": ["Seom · rei de Hesbom", "É derrotado por Moisés antes da travessia. A vitória é recordada em Salmos como parte da memória coletiva de Israel.", "Nm 21:21–31 · Dt 2:24–37 · Js 12:2–3 · Sl 135:11; 136:19"], "ogue": ["Ogue · rei de Basã", "Também derrotado por Moisés. O seu reino é citado como referência territorial e a vitória é lembrada em cânticos.", "Nm 21:33–35 · Dt 3:1–13 · Js 12:4–5 · Sl 136:20"], "hazor": ["Hazor · coligação do norte", "Hazor destaca-se na campanha do norte de Josué. Volta a aparecer na história de Débora e nos projetos de construção de Salomão.", "Js 11:1–13; 12:19 · Jz 4:2 · 1Rs 9:15"], "megido": ["Megido · passagem estratégica", "Lugar importante na região de Jezreel; aparece nos relatos de reis e, no Novo Testamento, no nome Armagedom. A relação exata é interpretativa.", "Js 12:21 · Jz 5:19 · 2Rs 23:29–30 · Ap 16:16"], "jerico king": ["Rei de Jericó · Josué 12", "O rei de Jericó é lembrado nas vitórias de Josué; o texto não apresenta o seu nome pessoal. A cidade, porém, reaparece nos Evangelhos.", "Js 6; 12:9 · Lc 19:1–10"], "salca": ["Salcá · referência territorial", "O texto utiliza este lugar para identificar cidades, relevos ou limites da herança. Não foi identificada aqui uma ligação posterior específica e segura ao mesmo local; evita-se inventar uma história.", "Js 13:11"], "bet-peor": ["Bete-Peor · referência territorial", "O texto utiliza este lugar para identificar cidades, relevos ou limites da herança. Não foi identificada aqui uma ligação posterior específica e segura ao mesmo local; evita-se inventar uma história.", "Js 13:20"], "ebal": ["Monte Ebal · referência territorial", "O texto utiliza este lugar para identificar cidades, relevos ou limites da herança. Não foi identificada aqui uma ligação posterior específica e segura ao mesmo local; evita-se inventar uma história.", "Js 8:30–35"], "gerizim": ["Monte Gerizim · referência territorial", "O texto utiliza este lugar para identificar cidades, relevos ou limites da herança. Não foi identificada aqui uma ligação posterior específica e segura ao mesmo local; evita-se inventar uma história.", "Js 8:30–35"], "gaza": ["Gaza · referência territorial", "O texto utiliza este lugar para identificar cidades, relevos ou limites da herança. Não foi identificada aqui uma ligação posterior específica e segura ao mesmo local; evita-se inventar uma história.", "Js 13:3"], "asdode": ["Asdode · referência territorial", "O texto utiliza este lugar para identificar cidades, relevos ou limites da herança. Não foi identificada aqui uma ligação posterior específica e segura ao mesmo local; evita-se inventar uma história.", "Js 13:3"], "ascalom": ["Ascalom · referência territorial", "O texto utiliza este lugar para identificar cidades, relevos ou limites da herança. Não foi identificada aqui uma ligação posterior específica e segura ao mesmo local; evita-se inventar uma história.", "Js 13:3"], "ecrom": ["Ecrom · referência territorial", "O texto utiliza este lugar para identificar cidades, relevos ou limites da herança. Não foi identificada aqui uma ligação posterior específica e segura ao mesmo local; evita-se inventar uma história.", "Js 13:3"], "gate": ["Gate · referência territorial", "O texto utiliza este lugar para identificar cidades, relevos ou limites da herança. Não foi identificada aqui uma ligação posterior específica e segura ao mesmo local; evita-se inventar uma história.", "Js 13:3"], "sidon": ["Sidom · referência territorial", "O texto utiliza este lugar para identificar cidades, relevos ou limites da herança. Não foi identificada aqui uma ligação posterior específica e segura ao mesmo local; evita-se inventar uma história.", "Js 13:4,6"], "quiriataim": ["Quiriataim · referência territorial", "O texto utiliza este lugar para identificar cidades, relevos ou limites da herança. Não foi identificada aqui uma ligação posterior específica e segura ao mesmo local; evita-se inventar uma história.", "Js 13:19"], "betjesimote": ["Bete-Jesimote · referência territorial", "O texto utiliza este lugar para identificar cidades, relevos ou limites da herança. Não foi identificada aqui uma ligação posterior específica e segura ao mesmo local; evita-se inventar uma história.", "Js 13:20"], "zerete": ["Zerete-Saar · referência territorial", "O texto utiliza este lugar para identificar cidades, relevos ou limites da herança. Não foi identificada aqui uma ligação posterior específica e segura ao mesmo local; evita-se inventar uma história.", "Js 13:19"], "bete-hara": ["Bete-Harã · referência territorial", "O texto utiliza este lugar para identificar cidades, relevos ou limites da herança. Não foi identificada aqui uma ligação posterior específica e segura ao mesmo local; evita-se inventar uma história.", "Js 13:27"], "bete-nimra": ["Bete-Nimra · referência territorial", "O texto utiliza este lugar para identificar cidades, relevos ou limites da herança. Não foi identificada aqui uma ligação posterior específica e segura ao mesmo local; evita-se inventar uma história.", "Js 13:27"], "zafom": ["Zafom · referência territorial", "O texto utiliza este lugar para identificar cidades, relevos ou limites da herança. Não foi identificada aqui uma ligação posterior específica e segura ao mesmo local; evita-se inventar uma história.", "Js 13:27"], "ramate-mispa": ["Ramate-Mispá · referência territorial", "O texto utiliza este lugar para identificar cidades, relevos ou limites da herança. Não foi identificada aqui uma ligação posterior específica e segura ao mesmo local; evita-se inventar uma história.", "Js 13:26"], "betonim": ["Betonim · referência territorial", "O texto utiliza este lugar para identificar cidades, relevos ou limites da herança. Não foi identificada aqui uma ligação posterior específica e segura ao mesmo local; evita-se inventar uma história.", "Js 13:26"], "king:Ai": ["Rei de Ai · registo de Josué 12", "A lista recorda o rei associado a Ai. Em geral, Josué 12 dá o nome da cidade ou reino, mas não identifica o nome pessoal do rei. Sem referências posteriores seguras para este governante.", "Js 12:9"], "king:Jerusalém": ["Rei de Jerusalém · registo de Josué 12", "A lista recorda o rei associado a Jerusalém. Em geral, Josué 12 dá o nome da cidade ou reino, mas não identifica o nome pessoal do rei. Sem referências posteriores seguras para este governante.", "Js 12:10"], "king:Hebrom": ["Rei de Hebrom · registo de Josué 12", "A lista recorda o rei associado a Hebrom. Em geral, Josué 12 dá o nome da cidade ou reino, mas não identifica o nome pessoal do rei. Sem referências posteriores seguras para este governante.", "Js 12:10"], "king:Laquis": ["Rei de Laquis · registo de Josué 12", "A lista recorda o rei associado a Laquis. Em geral, Josué 12 dá o nome da cidade ou reino, mas não identifica o nome pessoal do rei. Sem referências posteriores seguras para este governante.", "Js 12:11"], "king:Eglom": ["Rei de Eglom · registo de Josué 12", "A lista recorda o rei associado a Eglom. Em geral, Josué 12 dá o nome da cidade ou reino, mas não identifica o nome pessoal do rei. Sem referências posteriores seguras para este governante.", "Js 12:12"], "king:Gezer": ["Rei de Gezer · registo de Josué 12", "A lista recorda o rei associado a Gezer. Em geral, Josué 12 dá o nome da cidade ou reino, mas não identifica o nome pessoal do rei. Sem referências posteriores seguras para este governante.", "Js 12:12"], "king:Debir": ["Rei de Debir · registo de Josué 12", "A lista recorda o rei associado a Debir. Em geral, Josué 12 dá o nome da cidade ou reino, mas não identifica o nome pessoal do rei. Sem referências posteriores seguras para este governante.", "Js 12:13"], "king:Arade": ["Rei de Arade · registo de Josué 12", "A lista recorda o rei associado a Arade. Em geral, Josué 12 dá o nome da cidade ou reino, mas não identifica o nome pessoal do rei. Sem referências posteriores seguras para este governante.", "Js 12:14"], "king:Libna": ["Rei de Libna · registo de Josué 12", "A lista recorda o rei associado a Libna. Em geral, Josué 12 dá o nome da cidade ou reino, mas não identifica o nome pessoal do rei. Sem referências posteriores seguras para este governante.", "Js 12:15"], "king:Betel": ["Rei de Betel · registo de Josué 12", "A lista recorda o rei associado a Betel. Em geral, Josué 12 dá o nome da cidade ou reino, mas não identifica o nome pessoal do rei. Sem referências posteriores seguras para este governante.", "Js 12:16"], "king:Taanaque": ["Rei de Taanaque · registo de Josué 12", "A lista recorda o rei associado a Taanaque. Em geral, Josué 12 dá o nome da cidade ou reino, mas não identifica o nome pessoal do rei. Sem referências posteriores seguras para este governante.", "Js 12:21"], "king:Dor": ["Rei de Dor · registo de Josué 12", "A lista recorda o rei associado a Dor. Em geral, Josué 12 dá o nome da cidade ou reino, mas não identifica o nome pessoal do rei. Sem referências posteriores seguras para este governante.", "Js 12:23"]};
const arcName=document.getElementById('arcName'),arcText=document.getElementById('arcText'),arcRefs=document.getElementById('arcRefs'),arcKind=document.getElementById('arcKind');
function draw(key,kind){
 const d=refs[key];if(!d)return;
 arcKind.textContent=kind||'LIGAÇÃO NA BÍBLIA'; arcName.textContent=d[0];arcText.textContent=d[1];arcRefs.textContent='Passagens: '+d[2];
}
function namedPlace(node){draw(node.dataset.id,'LUGAR · HISTÓRIA BÍBLICA')}
function namedKing(node){draw(node.dataset.arcKey,'REI · CONTEXTO BÍBLICO')}
document.querySelectorAll('.place-marker').forEach(node=>{
 node.addEventListener('click',()=>namedPlace(node));
 node.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')namedPlace(node)});
});
document.querySelectorAll('.king-marker').forEach(node=>{
 node.addEventListener('click',()=>namedKing(node));
 node.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')namedKing(node)});
});
const passageDefaults={0:'filisteus',1:'seom',2:'hesbom',3:'ogue',4:'gesur',5:'medeba',6:'quinerete',7:'basa',8:'seom',9:'sique',10:'hebron',11:'hebron',12:'hebron'};
const original=window.updateVerseMap;
if(original){window.updateVerseMap=(i,d)=>{original(i,d);if(i<13)draw(passageDefaults[i]||'hebron','NO RESTO DA BÍBLIA');else{
    const step=steps[i];
    arcKind.textContent='LIGAÇÃO AO RESTO DA BÍBLIA';
    arcName.textContent=step.title;
    arcText.textContent=step.book==='josue' ? step.meaning+' '+step.memory : step.meaning;
    arcRefs.textContent=step.refs ? 'Referências: '+step.refs : 'Passagem: '+passageReference(step);
  }
  // Atalho pelos botões existentes da passagem para atualizar também a ligação narrativa.
  document.querySelectorAll('#versePlaces button').forEach(b=>{
    b.addEventListener('click',()=>{
      const name=b.textContent.toLowerCase();let match=[...document.querySelectorAll('.place-marker')].find(n=>n.dataset.name.toLowerCase()===name||name.includes(n.dataset.name.toLowerCase()));
      if(match)draw(match.dataset.id,'LUGAR · HISTÓRIA BÍBLICA');
    });
  });
};}
})();

show(restoreReadingPosition());