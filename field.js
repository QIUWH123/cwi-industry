const $=id=>document.getElementById(id);
const icons={
  cinema:'M3 4h18v16H3zM7 4v16M17 4v16M7 12h10M3 8h4m-4 4h4m-4 4h4M17 8h4m-4 4h4m-4 4h4',
  play:'M8 4v16l12-8Z',pause:'M8 5v14m8-14v14',
  search:'M17 17l5 5M19 10.5a8.5 8.5 0 1 1-17 0 8.5 8.5 0 0 1 17 0Z',
  menu:'M3 5h18M3 12h18M3 19h18', down:'M12 3v18m-7-7 7 7 7-7',up:'M12 21V3m-7 7 7-7 7 7',
  x:'m5 5 14 14M5 19 19 5', plus:'M4 12h16M12 4v16',minus:'M4 12h16',
  arrow:'M3 12h18m-7-7 7 7-7 7',back:'M21 12H3m7-7-7 7 7 7',more:'M5 9l7 7 7-7',
  external:'M5 19 19 5M6 5h13v13',
  book:'M12 6c-3-2-6-2-10-1v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1Zm0 0v14',
  cube:'m12 2 9.2 5.1v9.8L12 22l-9.2-5.1V7.1L12 2Zm0 20V12L2.8 7.1M12 12l9.2-4.9M7.4 4.6l9.2 5.1',
  pin:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Zm-5 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  mountain:'m1 20 7-14 4 7 4-10 7 17H1Zm4-8 3 2 3-2m2-2 3 2 3-2',
  trees:'m9 3-5 7h2l-5 7h16l-5-7h2L9 3ZM9 17v5m7-16 4 6h-1l4 6h-4m-2 1v2',
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  reset:'M4 11a8.5 8.5 0 1 1 2 7M4 4v7h7',
  layers:'m2 7 10-5 10 5-10 5L2 7Zm0 5 10 5 10-5M2 17l10 5 10-5',
  target:'M3 10V3h7m4 0h7v7m0 4v7h-7m-4 0H3v-7',
  left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',
  rotate:'M6 9c-6 1-7 6 0 8 6 2 15 .5 16-3s-4-5-8-5M16 5l-4 4 4 4',
  share:'M10 14a5 5 0 0 0 7.6.5l3-3a5 5 0 0 0-7-7L12 6m2 4a5 5 0 0 0-7.6-.5l-3 3a5 5 0 0 0 7 7l1.6-1.6',
  check:'M3 12l6 6L21 5',home:'M2 11l10-8 10 8M5 10v11h14V10m-9 11v-7h4v7',
  compass:'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0Zm-6-4-6 2-2 6 6-2 2-6Z'
};
function icon(name){
  return '<svg class="glyph" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[name]+'"/></svg>';
}
document.querySelectorAll('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon));
const slugs=['','forsaken-land','smoldering-barren'];
const $v=$('viewer'),$a=$('article'),$s=$('search');
const closeBtn='<label class="language-toggle"><span aria-hidden="true"></span><select></select></label><button class="icon close" data-close aria-label="Close">'+icon('x')+'</button>';
let filter=0,archive=false,activeRegion=0,lastFocus=null,current=null,dispose=null,returnHash='';
// Native lazy loading can start several screens of large lossless stills at
// once. Load each card as it approaches the viewport, including after filtering.
function revealImage(img){
  img.src=media(img.dataset.src);
  img.removeAttribute('data-src');
}
const nearby=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries)if(isIntersecting){
    nearby.unobserve(target);
    if(target.isConnected&&target.hasAttribute('data-src'))revealImage(target);
  }
},{rootMargin:'160px 0px'}):null;
function observePictures(root){
  for(const img of root.querySelectorAll('img[data-src]')){
    if(nearby)nearby.observe(img);else revealImage(img);
  }
}
function forgetPictures(root){
  if(nearby)for(const img of root.querySelectorAll('img[data-src]'))nearby.unobserve(img);
}
const toURL=id=>'#site/'+id;
function siteCard(s){
  return `<a class="site" href="${toURL(s.id)}" data-id="${s.id}" aria-label="Explore ${s.name} in 3D">
    <div class="photo"><div class="corner"></div>
      <span class="tag">${icon('cube')}3D</span>
      <img alt="" width="1056" height="658" data-src="${media('assets/sites/'+s.id+'/site.webp')}" loading="lazy">
    </div>
    <div class="label"><div><div class="location">${icon('pin')}${regions[s.region]}${s.parent?'<em>Detail</em>':''}</div>
      <h3>${s.name}</h3></div><span class="arrow">${icon('external')}</span></div>
  </a>`;
}
function drawArchive(){
  const pick=sites.filter(s=>!filter||s.region===filter);
  const shown=archive?pick:pick.slice(0,6);
  $('tally').textContent=pick.length;
  $('filters').innerHTML=regions.map((label,n)=>'<button aria-pressed="'+(filter===n)+'" data-filter="'+n+'">'+label+'</button>').join('');
  forgetPictures($('library'));
  $('library').innerHTML=shown.map(siteCard).join('');
  observePictures($('library'));
  $('library-heading').textContent=archive?'Structure archive':'Structures';
  $('more').hidden=archive;
  $('more').innerHTML='View all '+sites.length+' structures '+icon('arrow');
  document.querySelector('.archive-intro').hidden=!archive;
  document.querySelector('.gallery-note').hidden=!archive;
}
$('filters').onclick=e=>{
  const btn=e.target.closest('button');if(!btn)return;
  filter=Number(btn.dataset.filter);
  drawArchive();
  history.replaceState(null,'',(archive?'#archive':'#structures')+(filter?'/'+slugs[filter]:''));
  $('filters').children[filter].focus({preventScroll:true});
};
function setNav(){
  let active=archive?'structures':activeRegion?'regions':'overview';
  if(!archive&&!activeRegion){
    const y=window.scrollY+Math.min(190,innerHeight*.36);
    for(const a of document.querySelectorAll('#navigation a')){
      if($(a.hash.slice(1)).offsetTop<=y)active=a.hash.slice(1);
    }
    if(document.documentElement.scrollHeight-window.scrollY-innerHeight<4)active='about';
  }
  for(const a of document.querySelectorAll('#navigation a')){
    if(a.hash==='#'+active)a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  }
}
function pageTitle(){
  return archive?'Structure archive · CWI Field Guide':activeRegion?regions[activeRegion]+' · CWI Field Guide':'Wasteland Field Guide · Create Wasteland Industry';
}
function page(kind,key){
  const region=kind==='region'?Math.max(0,slugs.indexOf(key)):0;
  const nextArchive=kind==='archive';
  const changing=archive!==nextArchive||activeRegion!==region;
  archive=nextArchive;activeRegion=region;
  for(const child of $('main').children){
    child.hidden=child.id==='biome'?!region:!!region||(archive&&child.id!=='structures');
  }
  if(region){
    if(changing)regionPage(region);
  }else{
    if(changing){forgetPictures($('biome'));$('biome').replaceChildren()}
    const nextFilter=(archive||kind==='structures')?Math.max(0,slugs.indexOf(key)):filter;
    if(changing||nextFilter!==filter||!$('library').childElementCount){
      filter=nextFilter;drawArchive();
    }
  }
  document.title=pageTitle();
  if(changing)window.scrollTo(0,0);
}

const regionGuides = [
  null,
  {
    alt:'Bands of pale rock cross a hillside below a mountain in Forsaken Land.',
    subtitle:'Trace the exposed rock down to the valley floor.',
    intro:'From a distance, a steel support can look like another bare tree. Look for cross braces and the straight line of a catwalk between the trunks.',
    terrain:'Depleted dirt forms the valley floor. Clusters of ash trees give way to fallen logs, scattered pebbles and low outcrops of ash stone.',
    route:'Use a stand of trees as a landmark. Walk along the edge of the clearing to see over fallen timber, then look back from the first girder to mark a way home.',
    landmark:'The blue brickwork at Girder Mill is a useful landmark. Follow the legs of the frame down to the millstone and check the ground for loose shafts.',
    caption:'3D model of Girder Mill',
    examples:['mill','freight-row','dry-mile']
  },
  {
    alt:'Sunlight falls across rippled ash, burnt trunks and a striped pillar in Smoldering Barren.',
    subtitle:'Read the exposed edges of a burnt landscape.',
    intro:'Short blackened trunks break up the ash beds. From a ridge, the first clue to an old yard might be a pair of rails or a line of concrete.',
    terrain:'Patches of ashen depleted dirt and rippled ash interrupt the dark ground. Look for burnt timber, dead brush and the hard edges of slag brick.',
    route:'Scan the ground from a rise. Follow the rails to see where they end, then circle the exposed foundation before crossing the debris.',
    landmark:'At Cinder Railhead, follow the slope of the track toward the striped steel pillars. The broken platform is easier to see from the side.',
    caption:'3D model of Cinder Railhead',
    examples:['railhead','kiln-court','foundry']
  }
];
function regionPage(n){
  const g=regionGuides[n],other=3-n;
  const local=sites.filter(s=>s.region===n&&!s.manual&&!s.parent);
  forgetPictures($('biome'));
  $('biome').innerHTML=`
    <div class="breadcrumbs"><a href="#regions" class="next">${icon('back')}Regions &amp; Biomes</a>
    <a href="#region/${slugs[other]}">${regions[other]}${icon('arrow')}</a></div>
    <div class="landscape">
      <img src="${media('assets/regions/'+slugs[n]+'.webp')}" alt="${g.alt}" width="2047" height="1331">
      <div>
        <div class="eyebrow">${icon(n===1?'trees':'mountain')} Region 0${n}</div>
        <h1 id="region-title">${regions[n]}</h1>
        <p>${g.subtitle}</p>
      </div>
    </div>
    <div class="picture-credit">In-game screenshot · ${local.length} regional ruins</div>
    <div class="region-notes">
      <article><h4>On the horizon</h4><p>${g.intro}</p></article>
      <article><h4>Underfoot</h4><p>${g.terrain}</p></article>
      <article><h4>Finding a route</h4><p>${g.route}</p></article>
    </div>
    <div class="landmark">
      <img data-src="${media('assets/sites/'+g.examples[0]+'/site.webp')}" alt="${g.caption}" loading="lazy" width="1056" height="658">
      <div><h4>In the field</h4><h3>${sites.find(s=>s.id===g.examples[0]).name}</h3>
        <p>${g.landmark}</p><a class="next" href="#site/${g.examples[0]}">${icon('cube')}Explore in 3D</a></div>
    </div>
    <div class="section-head"><h2>Regional structures</h2>
      <a class="next" href="#archive/${slugs[n]}">Browse this region ${icon('arrow')}</a>
    </div><div class="library">${g.examples.map(id=>siteCard(sites.find(s=>s.id===id))).join('')}</div>`;
  observePictures($('biome'));
}

const machinePoster=id=>media('assets/machines/'+id+'/site.webp');
const milestones=[
  ['Mark the way home','You wake in a bunker with fragments of a memory. Check your supplies, read the first field notes and mark the entrance before you step into the wastes.','start','Getting started','doorway'],
  ['Bring back a working set of parts','Search the ruins for shafts, gears and lengths of pipe. One trip can supply the missing pieces for your first workshop.','archive','Find a ruin','shafts'],
  ['Keep the line running','Put a mixer on shaft power, then build up to a furnace. Give hot metal, slag and waste gases a place to go before you start the next batch.','system/special','Special machines','heavy'],
  ['Reconstruct the gate','The old Stargate lies in ruins. Piece together its design from recovered records and put your factories to work making the precision components it needs.','project','Project notes','portal']
];
function chooseStage(n,defer=false){
  const buttons=document.querySelectorAll('[data-stage]');
  if(!milestones[n])n=0;
  buttons.forEach((el,i)=>el.setAttribute('aria-pressed',String(n===i)));
  const [title,text,link,action,image]=milestones[n];
  forgetPictures($('phase'));
  $('phase').innerHTML=`<img width="720" height="584" ${defer?'data-src':'src'}="${['doorway','heavy','portal'].includes(image)?machinePoster(image):media('assets/parts/'+image+'.webp')}" alt="">
    <div><h3>${title}</h3><p>${text}</p></div><a class="next" href="#${link}">${action} ${icon('arrow')}</a>`;
  if(defer)observePictures($('phase'));
}
document.querySelector('.route').onclick=e=>{
  const b=e.target.closest('[data-stage]');
  if(!b)return;
  const n=Number(b.dataset.stage);
  chooseStage(n);history.replaceState(null,'','#progression/'+(n+1));
};
function projectNotes(){
  articleContent({id:'project',title:'The Stargate project'},`
    <figure class="project-build"><img src="${machinePoster('portal')}" alt="Stargate dialing device with a red center button">
      <figcaption>The dialing device represents the Stargate project. Check the quest book for the parts you need.</figcaption></figure>
    <p class="lead">What would it take to build the Stargate again?</p>
    <h4>Recovered knowledge</h4><p>Keep an eye out for old manuals and project records. A drawing can explain how two parts fit together. A damaged log might tell you why they mattered to the people who built them.</p>
    <h4>Reconstruction</h4><p>Rebuilding the gate is the long-term goal of CWI’s story. It gives your mines, furnaces and production lines a shared purpose.</p>
    <p class="fine">This is a story overview. Check your build’s quest book for playable milestones.</p>
    <a href="#progression/4" class="next">${icon('back')}Back to progression</a>`);
}
function credits(){
  articleContent({id:'credits',title:'Credits & feedback'},`
    <p>Structures by CWI, with block designs from Minecraft, Create, Create Deco, The Factory Must Grow, Create Diesel Generators, Create Connected, Miner’s Delight and other pack contributors.</p>
    <p>The two region photos are in-game screenshots from the CWI CurseForge description. The cover, structures and equipment use block models and textures from the development pack. The bunker entrance is an example build. The Stargate symbol comes from the Milky Way dialing device model in SGJourney Refreshed. The guide animates real texture frames and moving parts. Lighting and machine operation are previews. Site names are guide labels. Terrain and weathering vary in a world.</p>
    <p>Type by the Anton, Barlow and IBM Plex projects.</p>
    <p><a href="https://github.com/QIUWH123/Create-Wasteland-Industry-dev/issues" target="_blank" rel="noopener">Report a pack issue</a> or <a href="https://github.com/QIUWH123/cwi-industry/issues" target="_blank" rel="noopener">suggest a guide correction</a>. Include the build you used.</p>`);
}

function menu(value){
  $('navigation').classList.toggle('opened',value);
  $('menu').setAttribute('aria-expanded',String(value));$('menu').setAttribute('aria-label',value?'Close navigation':'Show navigation');
  $('menu').innerHTML=icon(value?'x':'menu');
}
$('menu').onclick=()=>menu($('menu').getAttribute('aria-expanded')!=='true');
document.addEventListener('click',e=>{
  // Replacing the menu icon during this click can detach the original SVG target.
  if(!e.composedPath().includes($('menu'))&&$('navigation').classList.contains('opened'))menu(false);
  const a=e.target.closest('a[href^="#"]');
  if(!a||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
  if($s.open)$s.close();
  if(a.hash==='#main'){
    e.preventDefault();
    window.scrollTo(0,0);
    $('main').focus({preventScroll:true});
    return;
  }
  const movie=films.find(f=>filmURL(f)===a.hash);
  if(movie){
    // Keep the user's click through play(), including mobile Safari.
    e.preventDefault();
    if(!current){
      lastFocus=a.closest('dialog')?document.querySelector('[data-search]'):a;
      returnHash=location.hash||'#overview';
    }
    if(location.hash!==a.hash)history[current?'replaceState':'pushState'](null,'',a.hash);
    showFilm(movie,true);return;
  }
  if(a.hash===location.hash){e.preventDefault();route(true)}
  if(/^#(site\/|system\/|start$|credits$|project$)/.test(a.hash)&&!current){
    lastFocus=a.closest('dialog')?document.querySelector('[data-search]'):a;
    returnHash=location.hash;
  }
});
window.addEventListener('scroll',setNav,{passive:true});
window.addEventListener('resize',setNav);
function modal(dialog,html) {
  if(dispose){dispose.abort();dispose=null}
  if($('screening').open&&dialog!==$('screening'))$('screening').close();
  if($v.open&&dialog!==$v)$v.close();
  if($a.open&&dialog!==$a)$a.close();
  dialog.innerHTML=html;
  dialog.querySelectorAll('.language-toggle').forEach(paintLanguageToggle);
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
  dialog.querySelector('[data-close]')?.focus({preventScroll:true});
}
function hideModal(){
  if(dispose){dispose.abort();dispose=null}
  if($('screening').open)$('screening').close();
  if($v.open)$v.close();
  $v.classList.remove('expanded');
  if($a.open)$a.close();
  current=null;
  document.title=pageTitle();
}
function exitModal(){
  const directFilm=$('screening').open&&!returnHash;
  const target=directFilm?'#cinema':returnHash||(archive?'#archive':activeRegion?'#region/'+slugs[activeRegion]:'#overview');
  history.replaceState(null,'',target);hideModal();
  document.documentElement.classList.remove('direct');
  if(directFilm){route(true);document.querySelector('.film-feature').focus({preventScroll:true});return}
  if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true});
  else if(lastFocus?.dataset.id)document.querySelector('[data-id="'+lastFocus.dataset.id+'"]')?.focus({preventScroll:true});
  lastFocus=null;returnHash='';setNav();
}
for(const d of [$v,$a,$s,$('screening')]){
  const close=()=>d===$s?d.close():exitModal();
  d.addEventListener('cancel',e=>{e.preventDefault();close()});
  let outside=false;
  d.addEventListener('pointerdown',e=>outside=e.target===d);
  d.addEventListener('click',e=>{
    if(e.target.closest('[data-close]')||(outside&&e.target===d))close();
    outside=false;
  });
}
function icbutton(act,name,symbol){return '<button class="icon" data-act="'+act+'" title="'+name+'" aria-label="'+name+'">'+icon(symbol)+'</button>'}
function updateSpin(button,active){
  if(button.getAttribute('aria-pressed')===String(active))return;
  button.setAttribute('aria-pressed',String(active));
  button.title=active?'Pause automatic rotation':'Start automatic rotation';
  button.setAttribute('aria-label',button.title);
  button.innerHTML=icon(active?'pause':'play');
}
const textureHint='Show the pack’s texture colors without preview lighting';
const textureControl=`<button type="button" class="pack-mode" title="${textureHint}" aria-pressed="false" hidden>${icon('grid')}Unlit</button>`;
function enableTextures(container,model,signal,active=false){
  const button=container.querySelector('.pack-mode');
  button.hidden=false;button.disabled=false;
  button.title=active?'Restore preview lighting':textureHint;
  button.setAttribute('aria-pressed',String(active));
  button.onclick=async()=>{
    button.disabled=true;
    try{
      const unlit=await model.toggleUnlit();
      if(signal.aborted)return;
      button.setAttribute('aria-pressed',String(unlit));
      button.title=unlit?'Restore preview lighting':textureHint;
    }catch{
      if(!signal.aborted)button.title='Texture could not load. Click to retry.';
    }finally{if(!signal.aborted)button.disabled=false}
  };
}
// Generated by test-viewer.cjs --frames. Width limits in stage units,
// then translation percentages in the gallery image's own coordinates.
const openingFrames={
  'last-lift':[116.1225,100.7168,-51.1426,-38.5346],
  'railhead':[91.321,89.3274,-47.8376,-35.8169],
  'cold-rinse':[89.6809,88.1034,-48.623,-44.1824],
  'red-ticket':[86.6801,85.9627,-51.7454,-49.4195],
  'freight-row':[82.8861,83.1507,-48.2395,-37.2377],
  'kiln-court':[85.2405,85.3583,-49.3547,-36.9805],
  'ironworks':[85.5453,86.2944,-49.039,-37.6228],
  'mill':[94.9508,93.262,-49.8919,-35.4419],
  'foundry':[90.0282,90.7636,-49.4191,-41.3095],
  'basin':[92.4222,92.2384,-48.3502,-40.7451],
  'scrapyard':[83.8965,84.2469,-48.9296,-38.3087],
  'depot':[97.312,96.342,-50.0005,-45.9203],
  'pipeworks':[83.7582,83.7856,-50.1714,-38.9618],
  'brickworks':[92.2438,92.4742,-51.5026,-42.9749],
  'barrels':[92.2761,92.7791,-50.0051,-47.1581],
  'plateyard':[90.4273,90.7283,-55.7746,-45.3674],
  'frame':[101.0071,95.6863,-51.1314,-45.7972],
  'cement':[136.1084,133.5076,-49.9988,-48.5599],
  'pinion':[127.7202,110.6608,-45.6564,-40.1461],
  'oil-stand':[117.137,110.1327,-51.2257,-42.1842],
  'handwheel':[117.6462,112.0436,-50.4332,-55.6721],
  'stockpile':[93.1202,90.6302,-49.9992,-49.9995],
  'alloy-shed':[104.8654,97.8896,-49.9935,-38.8593],
  'gear-train':[91.4081,92.9785,-53.6996,-53.843],
  'two-drums':[95.4512,91.5396,-50.4489,-34.7826],
  'manifold':[95.3092,94.552,-50.0004,-40.2542],
  'timber':[104.2344,98.6263,-50.5491,-39.5471],
  'kiln':[98.2196,98.8109,-53.1079,-48.6907],
  'drive':[113.4181,107.1688,-50.0002,-42.4988],
  'char':[105.6886,102.8895,-50.0012,-45.3319],
  'cinders':[104.7847,102.0248,-48.1107,-44.5096],
  'scaffold':[115.2035,112.1717,-50.0494,-50.5017],
  'switch':[106.5826,103.504,-49.9979,-45.2851],
  'canisters':[97.2042,94.7404,-53.5262,-43.9563],
  'washhouse':[100.4075,97.8546,-49.2161,-39.1649],
  'dry-mile':[142.2306,117.3494,-44.1165,-43.2715],
  'shift-change':[126.3508,115.3264,-50.001,-46.714],
  'dead-weight':[108.1283,101.5679,-46.9062,-38.2766],
  'white-lung':[114.6402,103.4703,-50.4585,-39.2177]
};
function showSite(s) {
  current=s.id;
  const expandLabel=$v.classList.contains('expanded')?'Show field notes':'Expand viewer';
  const selectedRegion=activeRegion||filter;
  const ring=lastFocus?.dataset.id&&selectedRegion===s.region?sites.filter(x=>x.region===selectedRegion&&(!activeRegion||(!x.manual&&(!x.parent||s.parent)))):sites;
  const idx=ring.indexOf(s);
  const btns=[['orbit','Exterior'],['cut','Cutaway'],['plan','Overhead']];
  if(['last-lift','freight-row','kiln-court','dry-mile','shift-change'].includes(s.id))btns.push(['terrain','Terrain']);
  const status=s.manual?'Manual placement only':s.parent?'District detail':'Development template';
  const links=s.details||[s.parent||s.related].filter(Boolean);
  const nearby=links.length?'<h4>'+(s.details?'Inside this district':'View the district')+'</h4><div class="district-links">'+links.map(id=>{
    const site=sites.find(t=>t.id===id);
    return '<a class="next" href="'+toURL(id)+'">'+site.name+icon('arrow')+'</a>';
  }).join('')+'</div>':'';
  // A newly registered preview may be opened while its camera is being
  // measured. In this case skip the temporary still and wait for the first draw.
  const calibrated=!!openingFrames[s.id];
  const [wide,tall,x,y]=openingFrames[s.id]||[100,100,-50,-50];
  modal($v,`<div class="dialog-wrap">
    <div class="modal-head">
      <div class="eyebrow">${icon('cube')} Structure viewer</div>
      <div class="modal-actions"><span id="notice" role="status"></span>${icbutton('copy',globalThis.guideAssets?'Copy section reference':'Copy link','share')}${icbutton('full',expandLabel,'target')}${closeBtn}</div>
    </div>
    <div class="flex-view">
      <div class="inspect">
        <div class="stage" id="stage">
          <div class="model-viewport">
            <img id="poster" ${calibrated?'':'hidden'} width="1056" height="658" fetchpriority="low"
              style="--span:min(${wide}cqw,${tall}cqh);--anchor:${x}%,${y}%"
              src="${media('assets/sites/'+s.id+'/site.webp')}" alt="${s.name} exterior">
            <canvas id="orbit" tabindex="0" aria-label="Rotate ${s.name} with the arrow keys. Shift and arrows turn by one degree. Plus and minus zoom. Home resets."></canvas>
          </div>
          ${textureControl}
          <div class="gauge"><div id="steps" hidden>${icbutton('turn-left','Rotate left one degree','left')}${icbutton('turn-right','Rotate right one degree','right')}</div><span id="degrees">Loading 3D…</span></div>
          <div class="lens" id="lens" hidden>
            ${icbutton('spin','Start automatic rotation','play')}${icbutton('out','Zoom out','minus')}${icbutton('in','Zoom in','plus')}${icbutton('reset','Reset camera','reset')}
          </div>
        </div>
        <div class="instruments">
          <div class="angles" id="angles" role="group" aria-label="View">
            ${btns.map(([a,b])=>'<button data-view="'+a+'" aria-pressed="'+(a==='orbit')+'">'+b+'</button>').join('')}
          </div>
          <label class="height" id="height">${icon('layers')}<span>Layers</span><input aria-label="Visible layers" type="range" min="1" max="${s.size[1]}" value="${s.size[1]}" disabled><output></output></label>
          <p class="hint" id="hint">Drag to rotate · Shift + arrow keys for 1° steps · Scroll to zoom · Shift-drag to pan</p>
        </div>
      </div>
      <article class="site-info">
        <div class="location">${icon('pin')}${regions[s.region]} <span> / </span> ${s.kind}</div>
        <h2 id="site-title">${s.name}</h2>
        <div class="status">${status}</div>
        <p>${s.intro}</p>
        <dl class="stats"><div><dt>Size · X Y Z</dt><dd>${s.size.join(' × ')}</dd></div><div><dt>Blocks</dt><dd>${s.blocks.toLocaleString('en-US')}</dd></div></dl>
        <h4>On approach</h4><p>${s.route}</p>
        <h4>Field notes</h4><p>${s.find}</p>
        ${s.manual?'<code class="place-command" translate="no">/place template '+s.manual+'</code>':''}
        <h4>Look for</h4><p>${s.features.join(' · ')}</p>
        ${nearby}
      </article>
    </div>
    <div class="viewer-footer" ${ring.length===1?'hidden':''}><button data-step="-1">${icon('left')}Previous site</button><span>${String(idx+1).padStart(2,'0')} / ${ring.length}</span><button data-step="1">Next site${icon('right')}</button></div>
  </div>`);
  document.title=s.name+' · CWI Field Guide';
  dispose=new AbortController();
  const own=dispose;
  const slider=$('height').querySelector('input'),out=$('height').querySelector('output');
  const poster=$('poster'),canvas=$('orbit'),gauge=$('degrees');
  let model,detail=null,pending='orbit',failed=false;
  const active=key=>$v.querySelectorAll('[data-view]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.view===key)));
  const tip=matchMedia('(pointer:coarse)').matches?'Drag to rotate · Tap arrows for 1° steps · Pinch to zoom · Use two fingers to pan':$('hint').textContent;
  $('hint').textContent=tip;
  const spinButton=$v.querySelector('[data-act="spin"]');
  const display=state=>{
    if(detail||own.signal.aborted)return;
    if(slider.disabled||!poster.hidden){
      poster.hidden=true;slider.disabled=false;$('lens').hidden=false;$('steps').hidden=false;
    }
    updateSpin(spinButton,state.spinning);
    if(slider.value!==String(state.layer)||slider.max!==String(state.levels)) {
      slider.max=state.levels;slider.value=state.layer;
    }
    if(!$v.querySelector('[data-view="'+state.view+'"][aria-pressed="true"]'))active(state.view);
    const height=state.layer+' / '+state.levels;
    const angle=String(Math.round(state.yaw)%360).padStart(3,'0')+'°  /  '+Math.round(state.pitch)+'°  ·  '+Math.round(state.zoom*100)+'%';
    if(out.textContent!==height)out.textContent=height;
    if(gauge.textContent!==angle)gauge.textContent=angle;
  };
  const fallback=()=>{
    if(own.signal.aborted)return;
    failed=true;model?.spin(false);model=null;
    $v.querySelector('.pack-mode').hidden=true;
    if(!detail){active('orbit');gauge.textContent='Still view';poster.hidden=false;canvas.hidden=true;$('lens').hidden=true;$('steps').hidden=true;$('height').hidden=true;$('hint').textContent='3D could not load. Reopen this site to try again.'}
    $v.querySelectorAll('[data-view="cut"],[data-view="plan"]').forEach(b=>b.disabled=true);
  };
  canvas.addEventListener('webglcontextlost',fallback);
  const onCutLoad=status=>{
    if(detail||own.signal.aborted)return;
    if(status==='loading')gauge.textContent='Loading layers…';
    else $('hint').textContent='Layer lighting could not load. Select a layer to retry.';
  };
  SiteModel.open(canvas,{...s,onCutLoad},own.signal,display).then(m=>{
    if(own.signal.aborted||failed)return;
    model=m;enableTextures($v,m,own.signal);
    const warm=()=>{if(!navigator.connection?.saveData)model?.prepareCuts('low')?.catch(()=>{})};
    for(const control of [slider,$v.querySelector('[data-view="cut"]')]){
      control.addEventListener('pointerenter',warm,{signal:own.signal});
      control.addEventListener('focus',warm,{signal:own.signal});
    }
    if(!detail)model.preset(pending);
  }).catch(fallback);
  slider.oninput=()=>model?.slice(Number(slider.value));
  $('angles').onclick=e=>{
    const key=e.target.closest('[data-view]')?.dataset.view;if(!key)return;
    active(key);
    detail=key==='terrain';
    $('height').hidden=!!detail;$('lens').hidden=!!detail||!model;$('steps').hidden=!!detail||!model;
    canvas.hidden=!!detail;poster.hidden=!detail&&(!!model||!calibrated);
    $('stage').classList.toggle('detail',!!detail);
    if(detail){
      model?.spin(false);
      poster.src=media('assets/'+(s.id==='last-lift'?'':'sites/')+s.id+'/terrain.webp');
      poster.alt=s.name+' · Sample terrain';
      gauge.textContent='Terrain';
      $('hint').textContent='Sample terrain shows where the foundation meets the ground. The surrounding landscape varies in each world.';
    }else{
      $('hint').textContent=tip;poster.src=media('assets/sites/'+s.id+'/site.webp');poster.alt=s.name+' exterior';
      pending=key;
      if(failed)fallback();else if(model)model.preset(key);else gauge.textContent='Loading 3D…';
    }
  };
  $v.onclick=async e=>{
    const btn=e.target.closest('button');if(!btn)return;
    const act=btn.dataset.act;
    if(btn.dataset.step){
      const next=ring[(idx+Number(btn.dataset.step)+ring.length)%ring.length];
      history.replaceState(null,'',toURL(next.id));showSite(next);
      $v.querySelector('[data-step="'+btn.dataset.step+'"]').focus({preventScroll:true});
    }else if(act==='copy'){
      const message=$('notice');
      const local=!!globalThis.guideAssets;
      try{await navigator.clipboard.writeText(local?location.hash:location.href);message.textContent=local?'Section copied':'Link copied'}
      catch{message.textContent=local?location.hash:'Copy the address bar link'}
      setTimeout(()=>message.textContent='',2300);
    }else if(act==='full'){
      const large=$v.classList.toggle('expanded');
      btn.title=large?'Show field notes':'Expand viewer';btn.setAttribute('aria-label',btn.title);
    }else if(act==='turn-left'||act==='turn-right')model?.rotate(act==='turn-left'?-1:1,0);
    else if(act==='spin')model?.spin();
    else if(act==='reset')model?.preset('orbit');
    else if(act==='in'||act==='out')model?.magnify(act==='in'?1.2:1/1.2);
  };
}


// Interactive field notes follow the 1.21.1 development pack.
function articleContent(t,body){
  current=t.id;
  document.title=t.title+' · CWI Field Guide';
  modal($a,`<div class="dialog-wrap">
    <div class="modal-head"><div class="eyebrow">${icon('book')} ${['start','project','credits'].includes(t.id)?'Field guide':'Systems'}</div>${closeBtn}</div>
    <div class="entry"><h2 id="article-title">${t.title}</h2>${body}
    </div>
  </div>`);
}
function starting(){
  articleContent({id:'start',title:'Getting started'},`
    <p class="lead">CWI 0.5.0 Beta Fix runs on Minecraft 1.21.1 with NeoForge. The 3D previews use the development build, so some structures and textures may differ from this download.</p>
    <ol class="steps">
      <li><h3>Choose your build</h3><p>For this guide, download <a href="https://www.curseforge.com/minecraft/modpacks/create-wasteland-industry/files/10601013" target="_blank" rel="noopener">CWI 0.5.0 Beta Fix for Minecraft 1.21.1</a>. It requires NeoForge and Java 21. For Minecraft 1.20.1, use the <a href="https://www.curseforge.com/minecraft/modpacks/create-wasteland-industry/files/8919051" target="_blank" rel="noopener">older Forge beta</a>. For installation help, visit <a href="https://discord.gg/sbJyC2qxX3" target="_blank" rel="noopener">CWI Discord</a>.</p></li>
      <li><h3>Start a fresh world</h3><p>Set the 1.21.1 profile to use Java 21. Launch that profile, select <strong>Singleplayer</strong>, then choose <strong>Create New World</strong>. Keep older saves in their original profiles.</p></li>
    </ol>`);
}
function systemPage(t,part){
  if(t.id==='components')return componentPage(t,part);
  if(t.id==='assembly'){
    articleContent(t,`<p>Feed a lockbox into the mechanical press. The sequence runs three presses per cycle and takes two cycles to finish.</p>
      <div class="sequence"><img class="press-image" src="${machinePoster('press')}" alt="Mechanical press"><div id="passes"></div>
      <div class="progress-row"><b id="pass-label" aria-live="polite"></b><div class="stepper">${icbutton('less','Previous operation','left')}${icbutton('more','Next operation','right')}</div></div>
      <p id="pass-detail"></p></div>
      <h4>After the sixth press</h4><p>The two possible results have equal weight. A package can be collected. An intact lockbox can go back to the start, so keep its return path clear.</p>`);
    let step=0;
    const buttons=$a.querySelectorAll('.stepper button');
    function operation(n){
      step=n;
      $('passes').innerHTML=[0,1].map(i=>`<div><small>Cycle ${i+1}</small><div class="pass-set">${[1,2,3].map(p=>`<b class="${i*3+p<=n?'done':''}">${i*3+p}</b>`).join('')}</div></div>`).join('');
      $('pass-label').textContent=n+' of 6 presses';
      $('pass-detail').textContent=n===0?'Start with one recovered lockbox. Use the arrows to follow it through the press.':n===6?'The sequence is complete. Sort the result before sending another box through.':n===3?'First cycle complete. Send the cracked lockbox through all three presses again.':'The cracked lockbox is an intermediate item. Keep it in the sequence for '+(6-n)+' more '+(n===5?'press.':'presses.');
      buttons[0].disabled=n===0;buttons[1].disabled=n===6;
    }
    buttons[0].onclick=()=>operation(step-1);buttons[1].onclick=()=>operation(step+1);operation(0);
  }else lesson(t,part);
}

const machines=['Lava extractor','Stirling engine','Mixing vessel','Incubator'];
const machineLinks=[0,1,3,4]; // Keep existing bookmarks. The old furnace link opens Heat.
const machineIds=['extractor-2','engine','vessel','incubator'];
const equipment={
  extractor:[-34,21,'Lava extractor','The drive sits above the pumps. The extractor head rests on eruptive bedrock.'],
  engine:[-36,22,'Stirling engine','The heater sits directly beneath the engine. Connect the exposed shaft to your workshop.'],
  furnace:[-32,23,'Blast furnace','Reinforce the four corners, then the sides of each layer. Leave the front of the second layer clear for the controller.'],
  vessel:[-35,27,'Mixing vessel','Look through the glass sides to see the mixing head inside the sealed vessel.'],
  incubator:[33,68,'Incubator','The incubator holds eight sealed dishes on two shelves. Tilt below the base to see the drive turn.'],
  basin:[-35,30,'Open basin','An open top gives gases a way out. Try fitting a lid to the same basin.'],
  covered:[-35,30,'Basin with lid','Lower the layer slider to see the basin beneath the lid.'],
  tank:[-35,25,'Steel tank','Switch gases to see the contents change through the windows of the sealed tank.'],
  pipes:[32,25,'Steel pipes','The bend carries gas to the open end. A blocked or submerged outlet stops the release.']
};
const gasSources=['tank','basin','covered','pipes'];
const machineFamily=name=>name==='covered'?'basin':name?.split('-')[0];
function equipmentPanel(mode){
  return `<figure class="equipment">
    ${mode?`<div class="running" role="group" aria-label="Machine state"><button data-mode="idle"><i></i>Idle</button><button data-mode="working"><i></i>Working</button></div>`:''}
    <div class="machine-frame">
      <div class="machine-picture">
        <img id="machine-still" fetchpriority="low" alt="">
        <canvas tabindex="0" id="machine-view" aria-describedby="machine-caption"></canvas>
        ${textureControl}
      </div>
      <div class="machine-controls" hidden>
        <span>${icon('rotate')}Drag to rotate</span>
        ${icbutton('spin','Start automatic rotation','play')}${icbutton('out','Zoom out','minus')}${icbutton('in','Zoom in','plus')}${icbutton('reset','Reset camera','reset')}
      </div>
      <label class="height" hidden>${icon('layers')} Layers
        <input type="range" min="1" aria-label="Visible machine layers"><output></output>
      </label>
    </div>
    <figcaption id="machine-caption"></figcaption>
  </figure>`;
}
function equipmentViewer(component=false){
  const canvas=$('machine-view'),still=$('machine-still');
  const frame=$a.querySelector('.machine-frame');
  const controls=$a.querySelector('.machine-controls'),spin=controls.querySelector('[data-act="spin"]');
  const levels=$a.querySelector('.equipment .height'),slider=levels.querySelector('input'),out=levels.querySelector('output');
  let model,key,pose,options;
  controls.onclick=e=>{
    const act=e.target.closest('button')?.dataset.act;
    if(act==='spin')model?.spin();
    if(act==='reset')model?.preset('orbit');
    if(act==='in'||act==='out')model?.magnify(act==='in'?1.2:1/1.2);
  };
  slider.oninput=()=>model?.slice(Number(slider.value));
  // A speed change keeps its current camera. A new assembly replaces
  // only the mesh, reusing the canvas and its WebGL context.
  return function show(id,next){
    options=next;
    if(component&&still.dataset.part!==next.part){
      const name=componentName(componentIndex.get(next.part));
      still.dataset.part=next.part;
      if(!model){
        still.style.width=(100*posterWidths[next.part]/SiteModel.componentSpan)+'cqmin';
        still.src=blockPoster(next.part);still.alt=name;
      }
      $('machine-caption').textContent=name;
    }
    if(key===id){model?.simulation(options);return}
    if(machineFamily(key)!==machineFamily(id))pose=null;
    key=id;model=null;
    dispose?.abort();
    const own=dispose=new AbortController(),signal=own.signal;
    const [ang,tilt,title,caption]=component?[-32,24,'Blocks & Components']:equipment[id.split('-')[0]];
    const minLayer=1;
    slider.min=minLayer;
    if(!component){
      still.src=machinePoster(id);still.alt=title;
      $('machine-caption').textContent=caption;
    }
    canvas.setAttribute('aria-label',title+'. Arrow keys rotate, plus and minus zoom, Home resets.');
    function poster(){
      still.hidden=false;controls.hidden=levels.hidden=true;
      frame.querySelector('.pack-mode').hidden=true;
      canvas.style.visibility='hidden';
    }
    function fallback(){
      if(signal.aborted)return;
      own.abort();model=null;pose=null;poster();
      frame.removeAttribute('aria-busy');frame.inert=false;
      $('machine-caption').textContent=title+' · Still view';
    }
    // Keep the current cutaway visible while loading another variant of the
    // same machine. Flashing the full-height poster would hide the comparison.
    if(!pose)poster();
    frame.setAttribute('aria-busy','true');frame.inert=true;
    canvas.addEventListener('webglcontextlost',fallback,{signal});
    SiteModel.open(canvas,{machine:true,id,ang,tilt,options,minLayer},signal,state=>{
      if(signal.aborted)return;
      if(frame.inert){
        frame.removeAttribute('aria-busy');frame.inert=false;
        still.hidden=true;canvas.style.visibility='visible';controls.hidden=false;
        levels.hidden=state.levels===1;
      }
      pose=state;updateSpin(spin,state.spinning);
      const height=state.layer+' / '+state.levels;
      if(out.textContent!==height){
        slider.max=state.levels;slider.value=state.layer;out.textContent=height;
      }
    },pose).then(m=>{if(!signal.aborted){model=m;enableTextures(frame,m,signal,pose?.unlit);model.simulation(options)}}).catch(fallback);
  };
}

const blockPoster=key=>media('assets/components/'+key+'.webp');
function componentPage(topic,initial){
  const active=componentGroups.map(g=>g.initial);
  // The wheel and the drive retain their own speeds as the reader switches tabs.
  const speed={1:12,2:16};
  const samples={rock:'deepslate_copper_ore',deposit:'magnetite_deposit'};
  const ratings={1:wheelLimits,2:chainLimits};
  let group=componentIndex.get(initial)?.group??0;
  if(componentIndex.has(initial))active[group]=initial;
  let running=!matchMedia('(prefers-reduced-motion: reduce)').matches;
  articleContent(topic,`
    <div class="machine-picker component-tabs" role="group" aria-label="Block family">
      ${componentGroups.map((g,i)=>`<button type="button" data-family="${i}"><img src="${blockPoster(g.initial)}" alt="">${g.title}</button>`).join('')}
    </div>
    <div class="workbench components">
      ${equipmentPanel(true)}
      <div class="experiment" id="part-options"></div>
    </div>`);
  const root=$('part-options'),runningControls=$a.querySelector('.running');
  const show=equipmentViewer(true);
  const tips={
    frame:'Look through the openings on each face. The diagonal braces form an X.',
    truss:'Follow one rail from end to end. Turn the truss to run the rails along a wall or stand them upright.',
    frame_panel:'View it edge-on. The panel covers the bottom three pixels of a block.',
    frame_beam:'A beam fits along one of the twelve edges of a block. Compare its profile with the flat frame panel.',
    fluid_pipe:'The rims mark the two open ends. In a connected run, straight sections share a narrow joint.',
    glass_pipe:'Use a wrench on a straight pipe to add a window. Rotate the model to see the opening between the two rims.',
    smart_pipe:'The filter sits on the side of the pipe. Turn the model to trace the flow path between the two ends.',
    mechanical_pump:'The middle gear turns around the pipe. Watch the end housings stay in place as the gear spins.',
    gearbox:'Four shaft ends sit in the same horizontal plane. Rotate the gearbox to see the solid top and bottom.',
    vertical_gearbox:'The top and bottom shafts connect to a pair of horizontal shafts. Use this layout to carry rotation between floors.',
    six_way_gearbox:'Each face has a shaft. Turn the model to follow the drive along all three axes.',
    deposit:'Look for a mineral core framed by dark stone. This rim distinguishes a deposit from ore scattered through rock.',
    chain:'Both cogwheels turn at the same speed. In your build, the cogwheels may have a lower speed limit than the chain.'
  };
  function picker(id,title,entries,value){
    return `<div class="part-picker">
      <label for="pick-${id}">${title}</label>
      <div class="part-select">
        <button type="button" data-step="-1" aria-label="Previous option">${icon('back')}</button>
        <select id="pick-${id}" data-picker="${id}">${Object.entries(entries).map(([k,v])=>
          `<option value="${k}"${value===k?' selected':''}>${v}</option>`).join('')}</select>
        <button type="button" data-step="1" aria-label="Next option">${icon('arrow')}</button>
      </div>
    </div>`;
  }
  function controls(){
    const g=componentGroups[group],{form,casing}=componentIndex.get(active[group]);
    const options=Object.entries(g.shapes);
    const title=group===1?'Cogwheel type':group===3?'Pipe fitting':group===4?'Gearbox type':'Shape';
    const drive=group===1?'wheel':'chain';
    const ore=group===5,deposit=form==='deposit';
    const label=deposit?'Mineral':ore?'Host rock':'Material';
    const variants=deposit?depositTypes:g.materials;
    const switcher=ore?`<div class="choices sample-types" role="group" aria-label="Sample type">
      <button data-sample="rock" aria-pressed="${!deposit}">Ores in rock</button>
      <button data-sample="deposit" aria-pressed="${deposit}">Mineral deposits</button>
    </div>${deposit?'':picker('ore','Ore',oreForms,form)}`:options.length>1?`<h3>${title}</h3>
      <div class="choices shapes" role="group" aria-label="${title}">
        ${options.map(([kind,text])=>`<button data-shape="${kind}">${text}</button>`).join('')}
      </div>`:'';
    const casingOptions=group===1?picker('casing','Casing',{'':'No casing',...casingNames},casing):'';
    root.dataset.familyName=['supports','wheels','chains','pipes','gearboxes','ores'][group];
    root.innerHTML=`${switcher}${casingOptions}
      <h3>${label}</h3>
      <div class="swatches" role="group" aria-label="${label}">
        ${variants.map(kind=>`<button data-material="${kind}"><img alt="" width="170" height="144"><span>${materials[kind]}</span></button>`).join('')}
      </div>
      ${ratings[group]?`<div class="tuning part-speed ${drive}-speed">
        <label for="tune-${drive}Rpm"><span>Shaft speed</span><output for="tune-${drive}Rpm"></output></label>
        <input type="range" min="1" step="1" id="tune-${drive}Rpm" aria-describedby="${drive}-limit">
      </div>`:''}
      <div class="part-note"><p></p></div>`;
    $a.querySelectorAll('[data-family]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.family===group)));
  }
  function setSpeed(input){
    const rpm=speed[group]=input.valueAsNumber;
    const value=rpm+' RPM';
    input.setAttribute('aria-valuetext',value);
    input.parentElement.querySelector('output').textContent=value;
    show('components',{part:active[group],working:running,rpm});
  }
  root.oninput=e=>{
    if(e.target.matches('.part-speed input'))setSpeed(e.target);
  };
  function update(bookmark=true){
    const part=active[group];
    const {material,form,casing}=componentIndex.get(part);
    if(group===5)samples[form==='deposit'?'deposit':'rock']=part;
    root.querySelectorAll('[data-shape]').forEach(b=>b.setAttribute('aria-pressed',String(form===b.dataset.shape)));
    root.querySelectorAll('[data-material]').forEach(b=>{
      const k=b.dataset.material;
      b.setAttribute('aria-pressed',String(k===material));
      const picture=b.querySelector('img'),next=componentKey(k,form,casing);
      if(picture.dataset.part!==next){picture.src=blockPoster(next);picture.dataset.part=next}
    });
    const driven=group===1||group===2||group===4||form==='mechanical_pump';
    runningControls.hidden=!driven;
    runningControls.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.mode==='working')===running)));
    const note=root.querySelector('.part-note');
    const shaftless=form.includes('shaftless');
    const tip=tips[form]||(group===5?'Keep the ore selected and change the host rock to compare the color and grain around it.':
      casing?'The casing stays still as the wheel turns. Watch the teeth through the gap between the two halves.':shaftless?'Look at the hub from the side. No shaft extends beyond the face of this wheel.':'The shaft passes through the hub and turns with the wheel. Choose a shaftless wheel to compare the center.');
    if(ratings[group]){
      const wheel=group===1,limit=ratings[group][material];
      note.innerHTML=`<strong id="${wheel?'wheel':'chain'}-limit"><span>${wheel?'Cogwheel limit':'Chain limit'}</span><b>${limit} RPM</b></strong><p>${tip}</p>`;
      const input=root.querySelector('.part-speed input');
      input.max=limit;
      input.value=Math.min(speed[group],limit);
      setSpeed(input);
    }else{
      note.innerHTML=`<p>${tip}</p>`;
      show('components',{part,working:driven&&running,rpm:12});
    }
    if(bookmark)history.replaceState(null,'','#system/components/'+part);
  }
  $a.querySelector('.component-tabs').onclick=e=>{
    const btn=e.target.closest('[data-family]');if(!btn||group===+btn.dataset.family)return;
    group=+btn.dataset.family;controls();update();
  };
  root.onchange=e=>{
    const input=e.target.closest('[data-picker]');if(!input)return;
    const {material,form,casing}=componentIndex.get(active[group]);
    active[group]=input.dataset.picker==='casing'?componentKey(material,form,input.value):componentKey(material,input.value,casing);
    update();
  };
  root.onclick=e=>{
    const btn=e.target.closest('button');if(!btn)return;
    if(btn.dataset.sample){
      if(btn.getAttribute('aria-pressed')==='true')return;
      active[group]=samples[btn.dataset.sample];controls();update();
      root.querySelector('[data-sample][aria-pressed="true"]').focus({preventScroll:true});
      return;
    }
    if(btn.dataset.step){
      const input=btn.parentNode.querySelector('select'),n=input.length;
      input.selectedIndex=(input.selectedIndex+Number(btn.dataset.step)+n)%n;
      input.dispatchEvent(new Event('change',{bubbles:true}));
      return;
    }
    const {material,form,casing}=componentIndex.get(active[group]);
    active[group]=componentKey(btn.dataset.material||material,btn.dataset.shape||form,casing);
    update();
  };
  runningControls.onclick=e=>{
    const mode=e.target.closest('button')?.dataset.mode;if(!mode)return;
    running=mode==='working';update(false);
  };
  controls();update(false);
}

function lesson(t,part){
  const state={gas:0,source:1,rate:0,machine:0,pump:2,extractorRpm:128,vesselRpm:64,heat:1,armor:33,heater:11,height:4,working:!matchMedia("(prefers-reduced-motion: reduce)").matches};
  if(t.id==='special'&&machineLinks.includes(Number(part)))state.machine=machineLinks.indexOf(Number(part));
  const introductions={
    gas:'Choose a gas and compare what happens in a tank, an open or covered basin, and a steel pipe.',
    special:'Choose a machine to check its drive, connections and operating limits.',
    heat:'Adjust the blast furnace, then lower the visible layers to inspect the heaters and the lining.',
  };
  const choices=(key,label,items)=>'<div class="choices" role="group" aria-label="'+label+'">'+items.map((text,i)=>'<button type="button" data-choice="'+key+'" data-value="'+i+'" aria-pressed="'+(i===state[key])+'">'+text+'</button>').join('')+'</div>';
  function gasLesson(){
    const gas=gases[state.gas],source=selectedModel();
    const controls='<h3>Containment</h3>'+choices('source','Gas source',gasSources.map(id=>equipment[id][2]));
    if(source==='tank')return controls+cardText('The tank stores '+gas.name.toLowerCase(),
      'A sealed steel tank holds gas until you draw it out. Connect a steel pipe to carry it to another machine.');
    if(source==='covered')return controls+cardText('The lid holds the gas',
      'Opening or removing the lid lets gas escape if the space above is clear. Closing it stops new releases while any gas already in the room continues to disperse.');
    const rising=gas.buoyancy>0;
    const pipe='The jet shoots out of the open end, then bends '+(rising?'upward.':'downward.')+' Connect the outlet to a tank to collect the gas.';
    return controls+cardText(gas.name+(rising?' rises':' sinks'),source==='pipes'?pipe:gas.route);
  }
  const cardText=(a,b)=>'<div class="feature"><strong>'+a+'</strong><small>'+b+'</small></div>';
  const slide=(key,label,min,max)=>`<div class="tuning"><label for="tune-${key}">${label}<output for="tune-${key}"></output></label>
    <input id="tune-${key}" data-adjust="${key}" type="range" min="${min}" max="${max}" value="${state[key]}" aria-describedby="explain-${key}">
    <small id="explain-${key}"></small></div>`;
  function label(key,text,desc=''){
    const el=$('tune-'+key);
    el.value=state[key];
    el.parentElement.querySelector('output').textContent=text;
    el.setAttribute('aria-valuetext',text);
    $('explain-'+key).textContent=desc;
  }
  const shaftSpeed=key=>slide(key,'Shaft speed',1,256);
  function machineLesson(){
    if(state.machine===3)return '<h3>How fast should the incubator run?</h3>'+cardText('Eight independent slots · 64 RPM minimum','Each slot tracks its own timer. Replacing a plate resets that slot. Extra speed above the minimum will not shorten its processing time.');
    if(state.machine===1){
      const rpm=[32,64,128][state.heat];
      return '<h3>What is under the engine?</h3>'+choices('heat','Heater',['Passive heater','Kindled burner','Seething burner'])+cardText((state.working?'':'Rated output · ')+rpm+' RPM · '+(rpm*32).toLocaleString('en-US')+' SU capacity','The engine reads the heater directly below it. Check the load on the network before adding another machine.');
    }
    if(state.machine===2)return '<h3>What makes the vessel different?</h3>'+shaftSpeed('vesselRpm')+
      cardText('Sealed mixing · 3 tanks of 1,000 mB','The vessel retains gas. Supply items through the four input slots and use pipes for fluid transfers.');
    return '<h3>How much lava can you extract?</h3>'+slide('pump','Pump count',1,3)+shaftSpeed('extractorRpm')+
      '<div class="feature" id="extractor-summary" aria-live="polite"><strong></strong><small></small></div>'+
      '<p class="fine">Assumes a valid floor and assembly, enough stress capacity and an empty output tank.</p>';
  }
  function tuneExtractor(){
    const {pump,extractorRpm:rpm,working}=state;
    label('pump',pump===1?'1 pump':pump+' pumps');
    label('extractorRpm',rpm+' RPM','Each pump needs at least 128 RPM to extract lava.');
    const amount=rpm<128?0:Math.round(pump*500*rpm/256);
    const summary=$('extractor-summary');
    summary.querySelector('strong').textContent=!working?'Idle · no lava output':amount?amount.toLocaleString('en-US')+' mB every 40 ticks':'No lava below 128 RPM';
    summary.querySelector('small').textContent='Pump load at this speed is '+(32*pump*rpm).toLocaleString('en-US')+' SU.';
  }
  function heatLesson(){
    return '<h3>Blast furnace</h3>'+slide('heater','Total heat',0,15)+slide('armor','Reinforcement',0,Workshop.maxArmor(state.height))+slide('height','Furnace height',4,8)+
      '<div class="feature" id="furnace-summary" aria-live="polite"></div>';
  }
  function tune(){
    const {height,heater,armor,working}=state;
    const capacity=Workshop.maxArmor(height),slots=capacity/2;
    const types=Workshop.heaterTypes(heater);
    const burners=['passive','kindled','seething'].map(type=>{
      const n=types.filter(x=>x===type).length;
      return n?n+' '+type:'';
    }).filter(Boolean);
    const steel=Math.max(0,armor-slots),iron=armor-2*steel;
    $('tune-armor').max=capacity;
    label('heater',heater+' / 15 points',burners.join(' · ')||'No heaters installed');
    label('armor',armor+' / '+capacity+' armor',iron+' cast iron · '+steel+' steel');
    label('height',height+' blocks','4 to 8 courses above the heaters · '+slots+' reinforcement positions');
    const {input,ceiling,target,stage}=Workshop.furnaceHeat(heater,armor);
    const note=!heater?'Add a passive heater to start warming the furnace.':target>=1900?'This setup can reach the 1,900 superheat threshold.':input<1900&&ceiling<1900?'Increase both heat and reinforcement to reach 1,900.':input<ceiling?'Raise the heat input to reach 1,900.':'Add reinforcement to raise the temperature limit to 1,900.';
    $('furnace-summary').innerHTML=`<strong>${stage} · ${Math.round(target).toLocaleString('en-US')} target</strong>
       <div class="thermometer"><i style="width:${100*target/2400}%"></i></div><small>${working?'':'Idle preview. '}${note}</small>`;
  }
  const lessons={gas:gasLesson,special:machineLesson,heat:heatLesson};
  const graph=`<div class="gas-chart" id="release">
      <div class="progress-row"><h3>Airborne gas</h3><b id="life"></b></div>
      <div id="rate-options"></div>
      <output id="remaining" for="ticks"></output>
      <svg class="decay" viewBox="0 0 400 86" preserveAspectRatio="none" aria-hidden="true">
        <path id="gas-area" fill="#eeb64e1c"></path>
        <path id="gas-trace" fill="none" stroke="#efb84d" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"></path>
        <path id="time-line" stroke="#efefed" stroke-dasharray="3 3" vector-effect="non-scaling-stroke"></path>
        <circle id="time-dot" fill="#fff" stroke="#1c1e20" stroke-width="1.5" r="4.5"></circle>
      </svg>
      <label class="height" for="ticks">Elapsed<input type="range" min="0" max="2400" value="120" step="20" id="ticks"><output id="tick-value" for="ticks"></output></label>
      <p class="fine" id="release-note"></p></div>`;
  const gasPicker=()=>`<div class="gas-picker" role="group" aria-label="Gas">${gases.map((g,i)=>
    `<button type="button" data-choice="gas" data-value="${i}" aria-pressed="${i===state.gas}">
      <span style="--sample:${g.tint}">${g.formula}</span>${g.name}${icon(g.buoyancy>0?'up':'down')}</button>`).join('')}</div>`;
  const picker=t.id==='special'?`<div class="machine-picker" role="group" aria-label="Machine">
    ${machines.map((name,i)=>`<button type="button" data-choice="machine" data-value="${i}" aria-pressed="${i===state.machine}">
      <img src="${machinePoster(machineIds[i])}" alt="">${name}</button>`).join('')}</div>`:'';
  articleContent(t,`<p>${introductions[t.id]}</p>${t.id==='gas'?gasPicker():picker}
    <div class="workbench">
      ${equipmentPanel(t.id!=='gas')}
      <div><div id="experiment" class="experiment"></div>
        ${t.id==='gas'?graph:''}
      </div>
    </div>`);
  if(t.id==='gas'){
    $a.querySelector('.machine-picture').insertAdjacentHTML('beforeend','<button type="button" id="drift" class="pack-mode"></button>');
    $('machine-caption').insertAdjacentHTML('afterend','<div class="gas-exposure"><h4>Player exposure</h4><p id="exposure"></p></div>');
    $('drift').onclick=()=>{state.working=!state.working;syncModel()};
  }
  const display=equipmentViewer();
  function selectedModel(){
    if(t.id==='gas')return gasSources[state.source];
    if(t.id==='heat')return 'furnace-33';
    if(state.machine===0)return 'extractor-'+state.pump;
    if(state.machine===1)return ['engine-passive','engine','engine-hot'][state.heat];
    return machineIds[state.machine];
  }
  function gasChart(){
    const {life}=gases[state.gas],repeated=state.rate===1;
    const scale=Workshop.airborne(life,repeated?2400:0,repeated);
    const amount=time=>Workshop.airborne(life,time,repeated);
    const x=time=>5+390*time/2400,y=n=>80-74*n/scale;
    $('rate-options').innerHTML=choices('rate','Release interval',['One release','Every 5 s']);
    $('life').textContent='Half-life · '+life/20+' s';
    $('release-note').textContent=repeated?'Each jump adds the same amount of gas. If the previous cloud is still dispersing, gas builds up.':'The amount halves every '+life/20+' seconds. Drag the slider to see how much remains after two minutes.';
    let d='M5 '+y(1);
    for(let tick=10;tick<=2400;tick+=10){
      if(repeated&&tick%100===0)d+=' L'+x(tick)+' '+y(amount(tick)-1);
      d+=' L'+x(tick)+' '+y(amount(tick));
    }
    $('gas-trace').setAttribute('d',d);
    $('gas-area').setAttribute('d',d+' V80 H5 Z');
  }
  function dispersal(){
    const time=Number($('ticks').value),gas=gases[state.gas],repeated=state.rate===1;
    const n=Workshop.airborne(gas.life,time,repeated);
    const x=5+390*time/2400,y=80-74*n/Workshop.airborne(gas.life,repeated?2400:0,repeated);
    $('time-line').setAttribute('d','M'+x+' 0 V86');
    $('time-dot').setAttribute('cx',x);$('time-dot').setAttribute('cy',y);
    $('ticks').setAttribute('aria-valuetext',time/20+' seconds');
    $('tick-value').textContent=time/20+' s';
    $('remaining').textContent=repeated?n.toFixed(2)+' × one release in the air':(n<.001?'<0.1':Number((n*100).toFixed(1)))+'% of the original release remains';
    return n;
  }
  const target=$('experiment');
  function syncModel(){
    if(t.id==='gas'){
      const source=selectedModel(),open=source==='basin'||source==='pipes',gas=gases[state.gas];
      $('drift').hidden=!open;
      $('drift').innerHTML=state.working?icon('pause')+'Pause drift':icon('play')+'Play drift';
      $('release').hidden=!open;
      $('exposure').textContent=gas.effect;
      const amount=open?dispersal():0;
      display(source,{rpm:0,working:state.working&&(source==='tank'||(open&&amount>.0001)),
        contents:source==='tank'?gas.id:null,gas:open?gas:null,airborne:amount,pipe:source==='pipes'});
      $('machine-caption').textContent=source==='basin'?'The cloud shows how the gas drifts. The graph tracks how much remains in the air.':equipment[source][3];
      return;
    }
    let rpm=128;
    if(t.id==='heat')tune();
    if(t.id==='special'){
      rpm=[state.extractorRpm,[32,64,128][state.heat],state.vesselRpm,64][state.machine];
      if(state.machine===0)tuneExtractor();
      if(state.machine===2)label('vesselRpm',rpm+' RPM','Check the minimum speed for your recipe. The shaft can turn in either direction.');
    }
    $a.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.mode==='working')===state.working)));
    display(selectedModel(),{rpm,working:state.working&&(t.id!=='heat'||state.heater>0),height:state.height,heater:state.heater,armor:state.armor});
  }
  function refresh(){
    target.innerHTML=lessons[t.id]();
    if(t.id==='gas'){
      $a.querySelectorAll('[data-choice="gas"]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===state.gas)));
      gasChart();
    }
    syncModel();
  }
  target.oninput=e=>{
    const key=e.target.dataset.adjust;
    if(!key)return;
    state[key]=Number(e.target.value);
    if(key==='height')state.armor=Math.min(state.armor,Workshop.maxArmor(state.height));
    syncModel();
  };
  $a.querySelector('.entry').onclick=e=>{
    const run=e.target.closest('[data-mode]');
    if(run){state.working=run.dataset.mode==='working';refresh();return}
    const b=e.target.closest('button[data-choice]');if(!b)return;
    const key=b.dataset.choice;
    state[key]=Number(b.dataset.value);
    if(key==='machine'){
      history.replaceState(null,'','#system/special/'+machineLinks[state.machine]);
      $a.querySelectorAll('[data-choice="machine"]').forEach(el=>el.setAttribute('aria-pressed',String(b===el)));
    }
    refresh();
    $a.querySelector('[data-choice="'+key+'"][aria-pressed="true"]').focus({preventScroll:true});
  };
  refresh();
  if(t.id==='gas')$('ticks').oninput=syncModel;
}


const findList=[
  ['Getting started','Guide','#start','install download setup forge java neoforge version launcher profile singleplayer world 0.5.0 beta fix'],
  ...sites.map(s=>[s.name,regions[s.region]+' · '+s.kind,toURL(s.id),s.features.join(' ')+' '+s.intro+(s.manual?' /place template '+s.manual:'')]),
  ...componentGroups.map(g=>[g.title,'Blocks & Components','#system/components/'+g.initial,
    g.materials.join(' ').replaceAll('_',' ')+' '+Object.values(g.shapes).join(' ')]),
  ...systems.map(s=>[s.title,'System','#system/'+s.id,s.text+(s.id==='gas'?' steam ammonia carbon dioxide':'')]),
  ...[1,2].map(i=>[regions[i],'Region','#region/'+slugs[i],'biome '+regionGuides[i].terrain]),
  ...milestones.map(([title,body],i)=>[document.querySelector('[data-stage="'+i+'"]').textContent,'Progression','#progression/'+(i+1),title+' '+body]),
  ...machines.map((name,n)=>[name,'Special machine','#system/special/'+machineLinks[n],'special machines']),
  ['CWI Cinema','Cinema','#cinema','cinema movies films videos trailers'],
  ...films.map(f=>[f.title,f.series,filmURL(f),'cinema video films '+f.line]),
  ['All structures','Archive','#archive','all sites structures ruins 3d'],
  ['Credits & feedback','Guide','#credits','issues corrections'],
  ['About CWI','Guide','#about','discord github repository source code modpack versions world generation terrain wasteland']
];
let selected=0;
function results(){
  const terms=searchText($('query').value.trim()).split(/\s+/);
  const exact=partIndex.get(partQuery($('query').value));
  const found=findList.filter((row,i)=>row[2]!==exact?.[2]&&terms.every(t=>searchIndex[i].includes(t)));
  if(exact)found.unshift(exact);
  $('matches').innerHTML=found.map(([name,kind,href])=>`<a href="${href}"><div>${name}<small>${kind}</small></div>${icon('external')}</a>`).join('')||
    '<p>No matches. Try “steel”, “mill” or “steam”.</p>';
  selected=0;$('matches').scrollTop=0;
  $('matches').querySelector('a')?.classList.add('selected');
}
function search(){
  if(current||$s.open)return;
  menu(false);searchIndex??=guideSearchIndex(findList,languages,guideData);partIndex??=partSearchIndex(languages);$('query').value='';results();$s.showModal();$('query').focus();
}
document.querySelector('[data-search]').onclick=search;
$('query').oninput=results;
$('query').onkeydown=e=>{
  const matches=$('matches').querySelectorAll('a');if(!matches.length)return;
  if(e.isComposing||e.keyCode===229)return;
  if(e.key==='Enter'){e.preventDefault();matches[selected].click();return}
  if(!['ArrowDown','ArrowUp'].includes(e.key))return;
  e.preventDefault();matches[selected].classList.remove('selected');
  selected=(selected+(e.key==='ArrowDown'?1:-1)+matches.length)%matches.length;
  matches[selected].classList.add('selected');matches[selected].scrollIntoView({block:'nearest'});
};
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&$('navigation').classList.contains('opened'))menu(false);
  if(e.key==='/'&&!e.isComposing&&!e.metaKey&&!e.ctrlKey&&!current&&!$s.open){
    e.preventDefault();search();
  }
});
function route(jump=false){
  const [area,key,part]=location.hash.slice(1).split('/');
  if(area==='system'&&key==='special'&&part==='2'){history.replaceState(null,'','#system/heat');return route()}
  const s=area==='site'&&sites.find(x=>x.id===key);
  const t=area==='system'&&systems.find(x=>x.id===key);
  if(area==='film'){
    const film=films.find(f=>f.id===key);
    if(film){showFilm(film,false);return}
    history.replaceState(null,'','#cinema');return route(true);
  }
  if(s){showSite(s);return}
  if(t){systemPage(t,part);return}
  if(area==='system'){history.replaceState(null,'','#systems');return route(true)}
  if(area==='start'){starting();return}
  if(area==='project'){projectNotes();return}
  if(area==='credits'){credits();return}
  if(current)hideModal();
  if(area==='site'){history.replaceState(null,'','#structures');route(true);return}
  if(area==='main'){document.documentElement.classList.remove('direct');window.scrollTo(0,0);return}
  returnHash='';lastFocus=null;
  page(area,key);
  document.documentElement.classList.remove('direct');
  if(area==='progression'&&key)chooseStage(Number(key)-1);
  if(['structures','overview','systems','regions','progression','cinema','about'].includes(area)){
    $(area).scrollIntoView({block:'start'});
  }else if(jump||area==='archive'||area==='region')window.scrollTo(0,0);
  setNav();
}
const guideData={sites,regions,regionGuides,milestones,equipment,gases};
const chinese=chineseGuide(guideData);
const languages=new Map([['en',text=>text],['zh-Hans',chinese],...translatedGuides(guideData)]);
let searchIndex,partIndex;
buildCinema();
const paintLanguageToggle=startGuideLanguage(languages,menu);
observePictures($('regions'));
observePictures($('systems'));
chooseStage(0,true);
route();
if(!activeRegion&&!$('library').childElementCount)drawArchive();
window.addEventListener('hashchange',()=>route());
