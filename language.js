// Search all languages from the same bookmark list, regardless of display language.
function guideSearchIndex(rows,languages,{sites,milestones,regionGuides:areas,equipment,gases}){
  const terms={
    '#start':'安装 下载 版本 启动器 新世界 单人游戏 开发版',
    '#system/gas':'蒸汽 水蒸气 二氧化碳 氨气 氯气 工作盆 顶盖 钢储液罐 钢管 钢流体管 缺氧 泄漏 密封 气体过滤 眼部防护 扩散 H₂O CO₂ NH₃ Cl₂ H2O CO2 NH3 Cl2',
    '#system/heat':'高炉 炼钢 超级加热 加固件 热源 炉渣 铸铁',
    '#system/special':'熔岩抽取机 斯特林引擎 搅拌釜 培养器',
    '#system/special/0':'熔岩 岩浆 抽取机 泵 喷发基岩 lava pumps',
    '#system/special/1':'斯特林发动机 热源 加热器 stirling',
    '#system/special/3':'混合容器 密封搅拌 mixing vessel',
    '#system/special/4':'培养皿 孵化器 incubator',
    '#system/assembly':'锁箱 冲压', '#archive':'建筑 结构 3d 遗迹 废墟',
    '#about':'Create Wasteland Industry 机械动力 废土工业 机械动力：废土工业 整合包 仓库 源码 地形 世界生成 废土', '#credits':'问题 勘误 反馈',
    '#region/forsaken-land':'生物群系 区域 灰烬树林 荒地',
    '#region/smoldering-barren':'生物群系 区域 焦土 烧焦的原木'
  };
  const add=(path,...words)=>terms[path]=[terms[path],...words].join(' ');
  for(const translate of languages.values()){
    sites.forEach(s=>add('#site/'+s.id,...[s.kind,...s.features,s.intro,s.route,s.find].map(translate)));
    milestones.forEach(([title,body],i)=>add('#progression/'+(i+1),translate(title),translate(body)));
    areas.slice(1).forEach((area,i)=>add('#region/'+slugs[i+1],translate(area.terrain)));
    for(const g of componentGroups){
      const words=[g.title,...g.materials.map(k=>materials[k]),...Object.values(g.shapes)].map(translate);
      if(g.shapes.cogwheel)words.push(...Object.values(casingNames).map(translate));
      if(g.shapes.deposit)words.push(...depositTypes.map(k=>translate(materials[k])),translate('Host rock'),translate('Mineral deposits'));
      add('#system/components/'+g.initial,...words,translate('Blocks & Components'));
      add('#system/components',...words);
    }
    for(const f of films)add(filmURL(f),translate('Cinema'),translate('7 films'),translate(f.line));
    add('#about',translate('Create Wasteland Industry'));
    add('#system/gas',...gases.map(g=>translate(g.name)),...gasSources.map(k=>translate(equipment[k][2])));
    add('#system/heat',translate('Blast furnace'),translate('Reinforcement'),translate('Heater'));
    add('#system/special/0',translate('Pump count'));
    add('#start',translate('Create New World'),translate('Choose your build'));
    for(const [a,b,path] of rows)add(path,translate(a),translate(b));
  }
  add('#start','installieren herunterladen installer télécharger instalar descargar');
  return rows.map(([, ,path,extra])=>searchText(terms[path]+' '+extra));
}
function searchText(text){
  return text.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replaceAll('ß','ss');
}

// A family name opens its overview. A full block name opens that material and shape.
function partQuery(text){
  return searchText(text).replace(/[ ·_()\u00a0-]+/g,'');
}
function partSearchIndex(languages){
  const aliases=new Map();
  for(const [key,spec] of componentIndex){
    const {group,material,form,casing}=spec,fullName=componentName(spec);
    const row=[fullName,'Blocks & Components','#system/components/'+key];
    const add=query=>aliases.set(partQuery(query),row);
    add(key);
    const [id,en,zh]=partNames[key];
    add(id);add(id.split(':')[1]);add(en);add(zh);
    for(const [lang,translate] of languages){
      const metal=translate(materials[material]),shape=translate(componentGroups[group].shapes[form]);
      if(casing){
        const housing=translate(casingNames[casing]);
        add(metal+' '+shape+' '+housing);add(housing+' '+metal+' '+shape);
        continue;
      }
      add(metal+' '+shape);add(shape+' '+metal);
      if(form==='deposit'){
        add(metal+' '+translate('Deposit'));
        if(!oreTypes.includes(material))add(metal);
      }
      if(material==='stone'&&form.endsWith('_ore'))add(shape);
      const join={de:'aus',fr:'en',es:'de'}[lang];
      if(join)add(shape+' '+join+' '+metal);
    }
  }
  return aliases;
}

function startGuideLanguage(languages,menu){
  const short={en:'EN','zh-Hans':'中文',de:'DE',fr:'FR',es:'ES'};
  let translate=languages.get('en');
  const root=document.documentElement;
  const key='cwi.guide.language',mobile=matchMedia('(max-width:780px)');
  const trigger=document.getElementById('switcher'),panel=document.getElementById('options');
  const dock=trigger.parentElement,nav=document.getElementById('navigation');
  const options=Array.from(panel.querySelectorAll('button'));
  let language='en';
  const fields=['aria-label','aria-valuetext','title','alt','placeholder'];
  // Retain the English source on the node while it is mounted. Updating only
  // text and accessible names leaves canvases, listeners and control state intact.
  let source=new WeakMap();
  function localize(node,attr){
    const raw=attr?node.getAttribute(attr):node.data;
    if(!raw)return;
    const values=source.get(node),previous=values?.get(attr);
    const english=previous&&raw===previous.output?previous.english:raw;
    const text=english.trim();
    if(!text)return;
    const output=language==='en'?english:english.replace(text,()=>translate(text));
    if(raw===output)return;
    const map=values||new Map();
    map.set(attr,{english,output});source.set(node,map);
    if(attr)node.setAttribute(attr,output);else node.data=output;
  }
  function scan(node){
    if(node.nodeType===3){localize(node);return}
    if(node.nodeType!==1||node.matches('svg,script,style,noscript,.languages,.language-toggle'))return;
    for(const field of fields)if(node.hasAttribute(field))localize(node,field);
    for(const child of node.childNodes)scan(child);
  }
  // Observe only new UI and translatable attributes. Canvas animation, chart
  // paths, focus styling, and other high-frequency changes stay outside this.
  const updates=new MutationObserver(records=>{
    for(const r of records){
      if(!r.target.isConnected)continue;
      if(r.type==='attributes')localize(r.target,r.attributeName);
      else for(const node of r.addedNodes)if(node.isConnected)scan(node);
    }
  });
  function paintToggle(label){
    const picker=label.querySelector('select');
    if(!picker.options.length){
      for(const item of options){
        const option=new Option(item.textContent,item.dataset.code);
        option.lang=item.lang;
        picker.add(option);
      }
      picker.onchange=()=>select(picker.value);
    }
    picker.value=language;
    picker.setAttribute('aria-label',translate('Language'));
    label.querySelector('span').textContent=short[language];
  }
  function apply(code){
    updates.disconnect();
    language=code;
    translate=languages.get(code);
    root.lang=code;
    trigger.querySelector('span').textContent=short[code];
    for(const item of [trigger,panel])item.setAttribute('aria-label',translate('Language'));
    options.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.code===code)));
    document.querySelectorAll('.language-toggle').forEach(paintToggle);
    scan(document.body);scan(document.querySelector('title'));
    if(language!=='en'){
      updates.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:fields});
      updates.observe(document.querySelector('title'),{childList:true});
    }else source=new WeakMap();
  }
  function close(){
    trigger.setAttribute('aria-expanded','false');
    panel.hidden=!mobile.matches;
  }
  function place(){
    if(mobile.matches)nav.prepend(dock);
    else document.querySelector('.actions .external').before(dock);
    menu(false);close();
  }
  function select(code){
    apply(code);
    try{localStorage.setItem(key,code)}catch{}
  }
  function show(){
    trigger.setAttribute('aria-expanded','true');panel.hidden=false;
  }
  trigger.onclick=()=>panel.hidden?show():close();
  trigger.onkeydown=e=>{
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      e.preventDefault();show();options[e.key==='ArrowDown'?0:options.length-1].focus();
    }
  };
  panel.onkeydown=e=>{
    if(!['ArrowDown','ArrowUp'].includes(e.key))return;
    e.preventDefault();
    const next=options.indexOf(e.target)+(e.key==='ArrowDown'?1:-1);
    options[(next+options.length)%options.length].focus();
  };
  panel.onclick=e=>{
    const item=e.target.closest('[data-code]');if(!item)return;
    select(item.dataset.code);close();menu(false);
    (mobile.matches?document.getElementById('menu'):trigger).focus({preventScroll:true});
  };
  document.addEventListener('click',e=>{if(!dock.contains(e.target))close()});
  document.addEventListener('focusin',e=>{if(!dock.contains(e.target))close()});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!panel.hidden&&!mobile.matches){close();trigger.focus()}
  });
  let saved;
  try{saved=localStorage.getItem(key)}catch{}
  place();mobile.addEventListener('change',place);
  const detected=(navigator.languages?.length?navigator.languages:[navigator.language]).map(tag=>{
    if(/^zh(?:$|-(?:hans|cn|sg)(?:-|$))/i.test(tag))return 'zh-Hans';
    return tag.split('-')[0].toLowerCase();
  }).find(code=>languages.has(code));
  apply(languages.has(saved)?saved:detected||'en');
  return paintToggle;
}
