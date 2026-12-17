const $=id=>document.getElementById(id);
const icons={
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
const slugs=['','forsaken-land','smoldering-barren','spawn'];
const $v=$('viewer'),$a=$('article'),$s=$('search');
const closeBtn='<button class="icon close" data-close aria-label="Close">'+icon('x')+'</button>';
let filter=0,expanded=false,lastFocus=null,current=null,dispose=null,returnHash='',rendered=false;
const toURL=id=>'#site/'+id;
function drawArchive(){
  const pick=sites.filter(s=>!filter||s.region===filter);
  const shown=expanded?pick:pick.slice(0,6);
  $('tally').textContent=pick.length;
  $('filters').innerHTML=regions.map((label,n)=>'<button aria-pressed="'+(filter===n)+'" data-filter="'+n+'">'+label+'</button>').join('');
  $('library').innerHTML=shown.map(s=>`
    <a class="site" href="${toURL(s.id)}" data-id="${s.id}" aria-label="Explore ${s.name} in 3D">
      <div class="photo"><div class="corner"></div>
        <span class="tag">${icon('cube')}3D</span>
        <img alt="" width="1056" height="658" src="assets/sites/${s.id}/site.webp" loading="${sites.indexOf(s)<3?'eager':'lazy'}">
      </div>
      <div class="label"><div><div class="location">${icon('pin')}${regions[s.region]}${s.proposal?'<em>Proposal</em>':''}</div>
        <h3>${s.name}</h3></div><span class="arrow">${icon('external')}</span></div>
    </a>`).join('');
  $('more').hidden=pick.length<=6;
  $('more').innerHTML=expanded?'Show fewer '+icon('up'):'View all '+pick.length+' structures '+icon('more');
  $('more').setAttribute('aria-expanded',String(expanded));
}
function updateFilter(n){filter=n;expanded=false;drawArchive()}
$('filters').onclick=e=>{
  const btn=e.target.closest('button');if(!btn)return;
  const n=Number(btn.dataset.filter);updateFilter(n);
  history.replaceState(null,'','#structures'+(n?'/'+slugs[n]:''));
  $('filters').children[n].focus({preventScroll:true});
};
$('more').onclick=()=>{
  expanded=!expanded;drawArchive();
  if(expanded)$('library').children[6]?.focus({preventScroll:true});
  else $('structures').scrollIntoView({block:'start'});
};
$('tools').innerHTML=systems.map(t=>`<a class="tool" href="#system/${t.id}">
    <img loading="lazy" src="assets/parts/${t.part}.webp" alt="" width="148" height="112">
    <h3>${t.title} ${icon('external')}</h3><p>${t.text}</p></a>`).join('');
function setNav(){
  const y=window.scrollY+Math.min(190,innerHeight*.36);
  let active='overview';
  for(const a of document.querySelectorAll('#navigation a')){
    if($(a.hash.slice(1)).offsetTop<=y)active=a.hash.slice(1);
  }
  if(document.documentElement.scrollHeight-window.scrollY-innerHeight<4)active='about';
  for(const a of document.querySelectorAll('#navigation a')){
    if(a.hash==='#'+active)a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  }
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
  if(a.hash===location.hash){e.preventDefault();route(true)}
  if((a.hash.startsWith('#site/')||a.hash.startsWith('#system/')||a.hash==='#start')&&!current){
    lastFocus=a.closest('dialog')?document.querySelector('[data-search]'):a;
    returnHash=location.hash;
  }
});
window.addEventListener('scroll',setNav,{passive:true});
window.addEventListener('resize',setNav);
function modal(dialog,html) {
  if(dispose){dispose.abort();dispose=null}
  if($v.open&&dialog!==$v)$v.close();
  if($a.open&&dialog!==$a)$a.close();
  dialog.innerHTML=html;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
  dialog.querySelector('[data-close]')?.focus({preventScroll:true});
}
function hideModal(){
  if(dispose){dispose.abort();dispose=null}
  if($v.open)$v.close();
  $v.classList.remove('expanded');
  if($a.open)$a.close();
  current=null;
  document.title='Wasteland Field Guide · Create Wasteland Industry';
}
function exitModal(){
  const target=returnHash||location.pathname+location.search;
  history.replaceState(null,'',target);hideModal();
  if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true});
  else if(lastFocus?.dataset.id)document.querySelector('[data-id="'+lastFocus.dataset.id+'"]')?.focus({preventScroll:true});
  lastFocus=null;
}
for(const d of [$v,$a,$s]){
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
function showSite(s) {
  current=s.id;
  const expandLabel=$v.classList.contains('expanded')?'Show field notes':'Expand viewer';
  const ring=lastFocus?.dataset.id&&filter===s.region?sites.filter(x=>x.region===filter):sites;
  const idx=ring.indexOf(s);
  const btns=[['orbit','Exterior'],['cut','Cutaway'],['plan','Overhead']];
  const extra={'bench':'Repair bench','store':'Parts store','terrain':'Terrain'};
  const last=s.id==='last-lift';
  if(last)btns.push(...Object.entries(extra));
  const status=s.proposal?'Proposed workshop':s.region===3?'Entrance section':'Development template';
  modal($v,`<div class="dialog-wrap">
    <div class="modal-head">
      <div class="eyebrow">${icon('cube')} Structure viewer</div>
      <div class="modal-actions"><span id="notice" role="status"></span>${icbutton('copy','Copy link','share')}${icbutton('full',expandLabel,'target')}${closeBtn}</div>
    </div>
    <div class="flex-view">
      <div class="inspect">
        <div class="stage" id="stage">
          <img id="poster" src="assets/sites/${s.id}/site.webp" alt="${s.name} exterior">
          <canvas id="orbit" tabindex="0" aria-label="Rotate ${s.name} with the arrow keys. Shift and arrows turn by one degree. Plus and minus zoom. Home resets."></canvas>
          <div class="gauge"><div id="steps" hidden>${icbutton('turn-left','Rotate left one degree','left')}${icbutton('turn-right','Rotate right one degree','right')}</div><span id="degrees">Loading 3D…</span></div>
          <div class="lens" id="lens" hidden>
            ${icbutton('out','Zoom out','minus')}${icbutton('in','Zoom in','plus')}${icbutton('reset','Reset camera','reset')}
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
        <h4>Look for</h4><p>${s.features.join(' · ')}</p>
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
  const display=state=>{
    if(detail||own.signal.aborted)return;
    poster.hidden=true; slider.disabled=false;$('lens').hidden=false;$('steps').hidden=false;
    active(state.view);slider.max=state.levels;slider.value=state.layer;
    out.textContent=state.layer+' / '+state.levels;
    gauge.textContent=String(Math.round(state.yaw)%360).padStart(3,'0')+'°  /  '+Math.round(state.pitch)+'°  ·  '+Math.round(state.zoom*100)+'%';
  };
  const fallback=()=>{
    if(own.signal.aborted)return;
    failed=true;model=null;
    if(!detail){active('orbit');gauge.textContent='Still view';poster.hidden=false;canvas.hidden=true;$('lens').hidden=true;$('steps').hidden=true;$('height').hidden=true;$('hint').textContent='3D could not load. Reopen this site to try again.'}
    $v.querySelectorAll('[data-view="cut"],[data-view="plan"]').forEach(b=>b.disabled=true);
  };
  canvas.addEventListener('webglcontextlost',fallback);
  SiteModel.open(canvas,s,own.signal,display).then(m=>{
    if(own.signal.aborted||failed)return;
    model=m;
    if(!detail)model.preset(pending);
  }).catch(fallback);
  slider.oninput=()=>model?.slice(Number(slider.value));
  $('angles').onclick=e=>{
    const key=e.target.closest('[data-view]')?.dataset.view;if(!key)return;
    active(key);
    detail=Object.hasOwn(extra,key)?key:null;
    $('height').hidden=!!detail;$('lens').hidden=!!detail||!model;$('steps').hidden=!!detail||!model;
    canvas.hidden=!!detail;poster.hidden=!detail&&!!model;
    $('stage').classList.toggle('detail',!!detail);
    if(detail){
      poster.src='assets/last-lift/'+key+'.webp';poster.alt=extra[key];
      gauge.textContent=extra[key];
      $('hint').textContent={bench:'The lantern lights two steel gears beside the grindstone.',store:'The collapsed roof opens a view into the old spare parts store.',terrain:'Sample terrain, with the loading bay turned east.'}[key];
    }else{
      $('hint').textContent=tip;poster.src='assets/sites/'+s.id+'/site.webp';poster.alt=s.name+' exterior';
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
      try{await navigator.clipboard.writeText(location.href);message.textContent='Link copied'}
      catch{message.textContent='Copy the address bar link'}
      setTimeout(()=>message.textContent='',2300);
    }else if(act==='full'){
      const large=$v.classList.toggle('expanded');
      btn.title=large?'Show field notes':'Expand viewer';btn.setAttribute('aria-label',btn.title);
    }else if(act==='turn-left'||act==='turn-right')model?.rotate(act==='turn-left'?-1:1,0);
    else if(act==='reset')model?.preset('orbit');
    else if(act==='in'||act==='out')model?.magnify(act==='in'?1.2:1/1.2);
  };
}


// Interactive field notes use the 1.21.1 development pack's recipes and drop tables.
function articleContent(t,body){
  current=t.id;
  document.title=t.title+' · CWI Field Guide';
  const links=(t.related||[]).map(id=>sites.find(s=>s.id===id));
  modal($a,`<div class="dialog-wrap">
    <div class="modal-head"><div class="eyebrow">${icon('book')} ${t.id==='start'?'Field guide':'Systems'}</div>${closeBtn}</div>
    <div class="entry"><h2 id="article-title">${t.title}</h2>${body}
      ${links.length?`<h4>Explore the ruins</h4><div class="related">${links.map(s=>`<a href="${toURL(s.id)}"><img src="assets/sites/${s.id}/site.webp" alt="">${s.name}${icon('external')}</a>`).join('')}</div>`:''}
    </div>
  </div>`);
}
function starting(){
  articleContent({id:'start',title:'Getting started',related:['bunker','railhead']},`
    <p class="lead">This guide follows the Minecraft 1.21.1 NeoForge development build of Create Wasteland Industry.</p>
    <ol class="steps">
      <li><h3>Choose your build</h3><p>Check the Minecraft version on <a href="https://www.curseforge.com/minecraft/modpacks/create-wasteland-industry/files" target="_blank" rel="noopener">CurseForge</a>. The 1.20.1 Forge release is a separate pack. For access to the 1.21.1 build and its setup instructions, check <a href="https://discord.gg/sbJyC2qxX3" target="_blank" rel="noopener">CWI Discord</a>.</p></li>
      <li><h3>Start a fresh world</h3><p>Use Java 21 for the 1.21.1 profile. Keep older worlds in their own profiles. Once outside the bunker, look back for the metal band around the entrance and mark the way home.</p></li>
      <li><h3>Follow the girders</h3><p>Look for raised steel beams and bright warning stripes. Check the floor around broken machinery for <a href="#system/salvage">loose shafts and pipes</a>. A brush is useful for suspicious dirt or gravel.</p></li>
      <li><h3>Plan a first machine</h3><p>Check <a href="#system/machines">the crafting grid</a> for a millstone. Work backwards from its cogwheel, planks and andesite alloy block in the in-game recipe viewer. Leave space for power and a way to collect the output.</p></li>
    </ol>`);
}
function systemPage(t){
  if(t.id==='salvage'){
    articleContent(t,`<p>Count loose piles in a ruin to estimate how many parts you can take home. Installed pipes and mounted shafts are separate.</p>
      <div class="split-actions" role="group" aria-label="Salvage material"><button data-part="0" aria-pressed="true">Shafts</button><button data-part="1" aria-pressed="false">Pipes</button></div>
      <div class="salvage"><div class="part-display"><img id="part-img" alt=""><output id="yield" aria-live="polite"></output></div>
      <div class="counts">${['Small','Regular','Large'].map((label,i)=>`<div class="count"><label for="qty${i}">${label}<small></small></label><div class="stepper">
        ${icbutton('less','Remove a '+label.toLowerCase()+' pile','minus')}<input type="number" min="0" max="999" inputmode="numeric" value="${i===0?1:0}" id="qty${i}" aria-label="${label} piles">${icbutton('more','Add a '+label.toLowerCase()+' pile','plus')}</div></div>`).join('')}
      </div></div><p id="harvest"></p>`);
    let material=0;
    const qty=Array.from($a.querySelectorAll('input'));
    const counts=[[1,0,0],[1,0,0]];
    function tally(){
      const rates=[[3,8,15],[2,3,4]][material];
      const n=counts[material].reduce((a,c,i)=>a+c*rates[i],0);
      $('yield').textContent=n.toLocaleString('en-US')+(material?' pipes':' shafts');
      qty.forEach((el,i)=>{
        el.parentElement.previousElementSibling.querySelector('small').textContent=rates[i]+' per pile';
        el.previousElementSibling.disabled=counts[material][i]===0;
        el.nextElementSibling.disabled=counts[material][i]===999;
      });
    }
    function choose(n){
      material=n;
      $a.querySelectorAll('[data-part]').forEach((b,i)=>b.setAttribute('aria-pressed',String(n===i)));
      $('part-img').src='assets/parts/'+(n?'pipes':'shafts')+'.webp';
      $('harvest').textContent=n?'Use a stone pickaxe or better for pipe piles. Each pile yields pipes of its own material. Count different metals separately.':'Shaft piles yield Create shafts. Four shafts fill the corners of an andesite machine recipe.';
      qty.forEach((el,i)=>el.value=counts[n][i]);
      tally();
    }
    $a.querySelector('.split-actions').onclick=e=>{const b=e.target.closest('button');if(b)choose(Number(b.dataset.part))};
    qty.forEach((el,i)=>{
      const amount=()=>Math.min(999,Math.max(0,Math.trunc(Number(el.value)||0)));
      const change=n=>{el.value=n;counts[material][i]=n;tally()};
      el.previousElementSibling.onclick=()=>change(Math.max(0,amount()-1));
      el.nextElementSibling.onclick=()=>change(Math.min(999,amount()+1));
      el.oninput=()=>{counts[material][i]=amount();tally()};
      el.onchange=()=>change(amount());
    });choose(0);
  }else if(t.id==='machines'){
    articleContent(t,`<p>Select a machine to see its crafting table layout. Match the letters to the ingredients below.</p>
      <label class="control">Recipe<select id="recipe">${recipes.map(([name],i)=>'<option value="'+i+'">'+name+'</option>').join('')}</select></label>
      <div id="craft" aria-live="polite"></div><p class="fine">Recipes can change between builds. Check the recipe viewer in your own world before crafting.</p>`);
    const make=()=>{
      const [,pattern,parts,hint]=recipes[Number($('recipe').value)];
      $('craft').innerHTML=`<div class="craft"><div class="squares" role="img" aria-label="${[0,3,6].map(i=>'Row '+(i/3+1)+' '+Array.from(pattern.slice(i,i+3)).map(c=>c===' '?'empty':c).join(', ')).join('. ')}">${Array.from(pattern,c=>'<div>'+c.trim()+'</div>').join('')}</div>
      <div class="key">${parts.map((item,i)=>{const tag=String.fromCharCode(65+i);const n=pattern.split(tag).length-1;return '<div><b>'+tag+'</b>'+item+(n>1?' × '+n:'')+'</div>'}).join('')}</div></div><p>${hint}</p>`;
    };
    $('recipe').onchange=()=>{history.replaceState(null,'','#system/machines/'+$('recipe').value);make()};make();
  }else if(t.id==='assembly'){
    articleContent(t,`<p>Feed a lockbox into the mechanical press. The sequence runs three presses per cycle and takes two cycles to finish.</p>
      <div class="sequence"><div id="passes"></div>
      <div class="progress-row"><b id="pass-label" aria-live="polite"></b><div class="stepper">${icbutton('less','Previous operation','left')}${icbutton('more','Next operation','right')}</div></div>
      <p id="pass-detail"></p></div>
      <h4>After the sixth press</h4><p>The two possible results have equal weight. A package can be collected. An intact lockbox can go back to the start, so keep its return path clear.</p>
      <a class="inline-link" href="#system/machines/press">Mechanical press recipe ${icon('arrow')}</a>`);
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
  }else if(t.id==='gas'){
    articleContent(t,`<p>In CWI, gases drift through open space and gradually disperse. Choose a gas and move the time slider to compare its in-game half-life.</p>
      <label class="control">Gas<select id="gas">${gases.map(([name],i)=>'<option value="'+i+'">'+name+'</option>').join('')}</select></label>
      <div class="gas-chart"><div class="progress-row"><h3 id="drift"></h3><b id="life"></b></div>
      <div class="meter"><div id="amount"></div></div><output id="remaining"></output>
      <label class="height">Ticks<input type="range" min="0" max="2400" value="120" step="20" id="ticks"><output id="tick-value"></output></label></div>
      <p id="gas-note"></p><p class="fine">Game simulation only. This graph isolates dispersal over time and assumes no new emissions. Local concentrations also depend on movement and obstacles.</p>`);
    const update=()=>{
      const [,life,bias,note]=gases[Number($('gas').value)],time=Number($('ticks').value);
      const pct=100*Math.pow(.5,time/life);
      $('drift').textContent=bias;$('life').textContent='Half-life · '+life+' ticks';
      $('amount').style.width=pct+'%';$('tick-value').textContent=time;
      $('remaining').textContent=(pct<.1?'<0.1':Number(pct.toFixed(1)))+'% remaining';
      $('gas-note').textContent=note;
    };
    $('ticks').oninput=update;$('gas').onchange=update;update();
  }
}

const findList=[
  ['Getting started','Guide','#start','install download forge java neoforge version worlds first steps'],
  ...sites.map(s=>[s.name,regions[s.region]+' · '+s.kind,toURL(s.id),s.features.join(' ')+' '+s.intro]),
  ...systems.map(s=>[s.title,'System','#system/'+s.id,s.text+(s.id==='gas'?' steam ammonia carbon dioxide':'')]),
  ...recipes.map(([name,,parts],i)=>[name,'Recipe','#system/machines/'+i,parts.join(' ')]),
  ...[1,2].map(i=>[regions[i],'Region','#structures/'+slugs[i],'biome']),
  ['About CWI','Guide','#about','discord credits versions']
];
let selected=0;
function results(){
  const terms=$('query').value.trim().toLowerCase().split(/\s+/);
  const found=findList.filter(([a,b,,c])=>terms.every(t=>(a+' '+b+' '+c).toLowerCase().includes(t)));
  $('matches').innerHTML=found.map(([name,kind,href])=>`<a href="${href}"><div>${name}<small>${kind}</small></div>${icon('external')}</a>`).join('')||
    '<p>No matches. Try “steel”, “mill” or “steam”.</p>';
  selected=0;$('matches').scrollTop=0;
  $('matches').querySelector('a')?.classList.add('selected');
}
function search(){
  if(current||$s.open)return;
  menu(false);$('query').value='';results();$s.showModal();$('query').focus();
}
document.querySelector('[data-search]').onclick=search;
$('query').oninput=results;
$('query').onkeydown=e=>{
  const matches=$('matches').querySelectorAll('a');if(!matches.length)return;
  if(e.key==='Enter'){e.preventDefault();matches[selected].click();return}
  if(!['ArrowDown','ArrowUp'].includes(e.key))return;
  e.preventDefault();matches[selected].classList.remove('selected');
  selected=(selected+(e.key==='ArrowDown'?1:-1)+matches.length)%matches.length;
  matches[selected].classList.add('selected');matches[selected].scrollIntoView({block:'nearest'});
};
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&$('navigation').classList.contains('opened'))menu(false);
  if(e.key==='/'&&!e.metaKey&&!e.ctrlKey&&!current&&!$s.open){
    e.preventDefault();search();
  }
});
function route(jump=false){
  const [area,key,part]=location.hash.slice(1).split('/');
  const s=area==='site'&&sites.find(x=>x.id===key);
  const t=area==='system'&&systems.find(x=>x.id===key);
  if(s){showSite(s);return}
  if(t){
    systemPage(t);
    if(key==='machines'&&part!==undefined){
      const i=part==='press'?4:Number(part);
      if(Number.isInteger(i)&&recipes[i]){$('recipe').value=i;$('recipe').onchange()}
    }
    return;
  }
  if(area==='start'){starting();return}
  if(current)hideModal();
  if(area==='structures'){
    const n=Math.max(0,slugs.indexOf(key||''));
    if(n!==filter)updateFilter(n);
  }
  if(['structures','overview','systems','regions','about'].includes(area)&&(jump||key||!rendered)){
    $(area).scrollIntoView({block:'start'});
  }
  setNav();
}
drawArchive();route();rendered=true;
window.addEventListener('hashchange',()=>route());
