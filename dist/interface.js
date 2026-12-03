(() => {
const stepsAll=steps;
const label=document.getElementById('tag');
function refreshTerritories(){
 const activeIndex=[...document.querySelectorAll('.step')].findIndex(el=>el.classList.contains('on'));
 const s=stepsAll[activeIndex];
 document.querySelectorAll('.late-region').forEach(el=>{
   const isActive=Boolean(s?.zones?.includes(el.dataset.region));
   el.style.opacity=isActive?'.36':'0';
   el.classList.toggle('selected-territory',isActive);
 });
}
new MutationObserver(refreshTerritories).observe(label,{childList:true,subtree:true});

refreshTerritories();
})();
(()=>{
const btn=document.getElementById('toggleGameMap'), classic=document.getElementById('classicTerrain'),game=document.getElementById('gameTerrain');
let illustrated=true;
btn.addEventListener('click',()=>{
  illustrated=!illustrated;
  game.style.display=illustrated?'block':'none';
  classic.style.display=illustrated?'none':'block';
  btn.closest('.map').classList.toggle('illustrated',illustrated);
  btn.setAttribute('aria-pressed',String(illustrated));
  btn.textContent=illustrated?'Mapa ilustrado':'Mapa 2D';
  document.getElementById('mapHint').textContent=illustrated?'Relevo ilustrado em 2.5D':'Cores naturais e relevo leve';
});
})();
(() => {
 const root=document.querySelector('.app'),tag=document.getElementById('tag');
 const buttons=[...document.querySelectorAll('#mobileViews button')];
 const badge=document.getElementById('territoryName');
 const p=document.getElementById('mapPrev'),n=document.getElementById('mapNext');
 const stepsBtns=()=>[...document.querySelectorAll('#timeline .step')];
 const setView=(view)=>{
  if(root.dataset.mobileView==='reis' && view!=='reis'){
    document.getElementById('closeKings').click();
    document.getElementById('kingSelection').textContent='';
  }
  root.dataset.mobileView=view;
  buttons.forEach(b=>{let on=b.dataset.view===view;b.classList.toggle('on',on);b.setAttribute('aria-selected',on?'true':'false')});
 };
 buttons.forEach(b=>b.addEventListener('click',()=>setView(b.dataset.view)));
 p.addEventListener('click',()=>document.getElementById('prev').click());
 n.addEventListener('click',()=>document.getElementById('next').click());
 document.getElementById('timeline').addEventListener('click',e=>{
  if(e.target.closest('.step')){
    setView('leitura');
    document.getElementById('title').focus({preventScroll:true});
  }
 });
 // Fog of war: the active Biblical region remains clear, surroundings visually dim.
 const svg=document.getElementById('atlas-map'),ns='http://www.w3.org/2000/svg';
 function element(name,attrs){const e=document.createElementNS(ns,name);Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,v));return e}
 const mask=element('mask',{id:'regionMaskV3',maskUnits:'userSpaceOnUse',x:0,y:0,width:720,height:690});
 const bg=element('rect',{x:0,y:0,width:720,height:690,fill:'white'});mask.append(bg);
 const defs=svg.querySelector('defs');defs.append(mask);
 const fog=element('rect',{id:'mapFog',x:0,y:0,width:720,height:690,fill:'#102f2b',opacity:'.26',mask:'url(#regionMaskV3)','pointer-events':'none'});
 // Put fog above regions and terrain, but BELOW cities, kings and other symbols.
 const marker=svg.querySelector('.pin')||svg.querySelector('#placeLayer');
 if(marker)svg.insertBefore(fog,marker);else svg.append(fog);
 const stamp=element('g',{});svg.append(stamp); // presentation-only, future annotations
 function refresh(){
  const selected=[...svg.querySelectorAll('.zone.active,.late-region.selected-territory')];
  [...mask.children].slice(1).forEach(e=>e.remove());
  selected.forEach(source=>{
    const shape=element('path',{d:source.getAttribute('d'),fill:'black',stroke:'black','stroke-width':'14'});
    mask.append(shape);
  });
  fog.style.opacity=selected.length?'.24':'0';
  const active=stepsBtns().findIndex(b=>b.classList.contains('on'));
  const step=typeof steps!=='undefined'?steps[active]:null;
  const name=step?.title||'Herança da terra';
  badge.textContent=name.length>52?name.slice(0,49)+'…':name;
  p.disabled=Boolean(document.getElementById('prev').disabled);
  n.disabled=Boolean(document.getElementById('next').disabled);
 }
 const observer=new MutationObserver(()=>requestAnimationFrame(refresh));observer.observe(tag,{childList:true,subtree:true});
 // Initial sync after extension scripts' selection. The observer stays live.
 requestAnimationFrame(refresh);
 // Ensure auto focus of new passages waits for points to become visible.
 // Do not force zoom when user manually clicks a city.
 const map=document.getElementById('mapViewport');
 map.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!e.target.closest('button')){ /* native pinch and drag are handled by existing SVG controller */ }});
})();

(()=>{
 const svg=document.getElementById('atlas-map');
 const tag=document.getElementById('tag');
 const root=document.querySelector('.app');
 const ns='http://www.w3.org/2000/svg';
 const layer=document.createElementNS(ns,'g');
 layer.id='frontierOverlay';
 const firstMarker=svg.querySelector('#placeLayer, .pin, .place-marker, .king-marker');
 svg.insertBefore(layer, firstMarker);
 const overlays=[];
 const make=(source,id,tribal)=>{
   const c=document.createElementNS(ns,'path');
   c.setAttribute('d',source.getAttribute('d'));
   c.setAttribute('fill', source.getAttribute('fill') || '#d5cb86');
   c.dataset.region=id;
   c.classList.add('frontier',tribal?'tribal':'broad');
   if(id==='remain')c.classList.add('notheld');
   layer.appendChild(c);overlays.push(c);
 };
 svg.querySelectorAll('path.zone').forEach(p=>make(p,p.dataset.id,false));
 svg.querySelectorAll('path.late-region').forEach(p=>make(p,p.dataset.region,true));
 const button=document.getElementById('toggleFrontiers');
 let enabled=true;
 function renderFrontiers(){
   const activeIndex=[...document.querySelectorAll('#timeline .step')].findIndex(e=>e.classList.contains('on'));
   const d=steps[activeIndex];
   if(!d)return;
   const zones=new Set(d.zones);
   button.hidden=d.book!=='josue';
   const isEarly=Number(d.ch)<=14;
   overlays.forEach(el=>{
     const key=el.dataset.region;
     const tribal=el.classList.contains('tribal');
     const visible=d.book==='josue' && enabled && (isEarly ? (!tribal && (Number(d.ch)===13 ? ['man','gad','rub','remain'].includes(key) : ['hebron','west','man','gad','rub'].includes(key))) : (tribal || ['man','gad','rub'].includes(key)));
     el.classList.toggle('hidden',!visible);
     el.classList.toggle('active',zones.has(key));
     // All Josué 13 limits remain on the map while the chosen inheritance is accentuated.
   });
 }
 button.addEventListener('click',()=>{
   enabled=!enabled;
   button.setAttribute('aria-pressed',String(enabled));
   
   renderFrontiers();
 });
 new MutationObserver(()=>requestAnimationFrame(renderFrontiers)).observe(tag,{childList:true,subtree:true});
 renderFrontiers();
 // The original king list and its event handlers remain the source of truth.
 const mobileList=document.getElementById('kingMobileList');
 const originalList=document.getElementById('kingList');
 const kingsPanel=document.getElementById('kingPanel');
 function fillKings(){
   if(!originalList.children.length || mobileList.children.length)return;
   originalList.querySelectorAll('.king-group,.king-row').forEach(el=>{
     if(el.classList.contains('king-group')){
       const heading=document.createElement('div');heading.className='king-group';heading.textContent=el.textContent;mobileList.appendChild(heading);return;
     }
     const copy=document.createElement('button');copy.type='button';copy.className='king-row';
     copy.replaceChildren(...[...el.children].map(node=>node.cloneNode(true)));
      copy.dataset.name=el.dataset.name;
     copy.addEventListener('click',()=>{
       originalList.querySelectorAll('.king-row').forEach(b=>b.classList.remove('selected'));
       el.click();
       mobileList.querySelectorAll('.king-row').forEach(b=>b.classList.remove('selected'));
       copy.classList.add('selected');
     });
     mobileList.appendChild(copy);
   });
 }
 fillKings();
 const tabs=[...document.querySelectorAll('#mobileViews button')];
 tabs.forEach(tab=>{
   tab.addEventListener('click',()=>{
     if(tab.dataset.view==='reis'){
       fillKings();
       // Hide original floating king panel to keep map unobstructed.
       kingsPanel.hidden=true;
       root.dataset.mobileView='reis';
     }
   });
 });
 document.getElementById('mapPrev').addEventListener('click',()=>{
   if(root.dataset.mobileView==='reis')renderFrontiers();
 });
 // On desktop the chapter list remains in the right-hand passage panel.
})();
