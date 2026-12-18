// Search both languages from the same bookmark list, regardless of display language.
function guideSearchIndex(rows,translate,sites,milestones,areas){
  const terms={
    '#start':'安装 下载 版本 启动器 新世界 单人游戏 开发版',
    '#system/gas':'蒸汽 水蒸气 二氧化碳 氨气 氯气 工作盆 顶盖 钢储液罐 钢管 钢流体管 缺氧 泄漏 密封 气体过滤 眼部防护 扩散 H₂O CO₂ NH₃ Cl₂ H2O CO2 NH3 Cl2',
    '#system/heat':'高炉 炼钢 超级加热 加固件 热源 炉渣 铸铁',
    '#system/oil':'蒸馏塔 原油 渣油 蜡油 柴油 煤油 石脑油 蒸馏控制器',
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
  sites.forEach(s=>terms['#site/'+s.id]=[s.kind,...s.features,s.intro,s.route,s.find].map(translate).join(' '));
  milestones.forEach(([title,body],i)=>terms['#progression/'+(i+1)]=translate(title)+' '+translate(body));
  areas.slice(1).forEach((area,i)=>terms['#region/'+slugs[i+1]]+=' '+translate(area.terrain));
  return rows.map(([a,b,path,extra])=>[a,b,extra,translate(a),translate(b),translate(extra),terms[path]].join(' ').toLowerCase());
}

function startGuideLanguage(translate,menu){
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
  function paintToggle(button){
    const zh=language==='zh-Hans';
    button.textContent=zh?'EN':'中文';
    button.lang=zh?'en':'zh-Hans';
    button.title=zh?'Switch to English':'切换到简体中文';
    button.setAttribute('aria-label',button.title);
  }
  function apply(code){
    updates.disconnect();
    language=code;
    const zh=code==='zh-Hans';
    root.lang=code;
    const pack='Create Wasteland Industry';
    document.getElementById('hero-title').setAttribute('aria-label',zh?translate(pack):pack);
    trigger.querySelector('span').textContent=zh?'中文':'EN';
    for(const item of [trigger,panel])item.setAttribute('aria-label',zh?'语言':'Language');
    options.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.code===code)));
    document.querySelectorAll('.language-toggle').forEach(paintToggle);
    scan(document.body);scan(document.querySelector('title'));
    if(zh){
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
      e.preventDefault();show();options[e.key==='ArrowDown'?0:1].focus();
    }
  };
  panel.onkeydown=e=>{
    if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();options[1-options.indexOf(e.target)]?.focus()}
  };
  panel.onclick=e=>{
    const item=e.target.closest('[data-code]');if(!item)return;
    select(item.dataset.code);close();menu(false);
    (mobile.matches?document.getElementById('menu'):trigger).focus({preventScroll:true});
  };
  document.addEventListener('click',e=>{
    if(!dock.contains(e.target))close();
    if(e.target.closest('.language-toggle'))select(language==='en'?'zh-Hans':'en');
  });
  document.addEventListener('focusin',e=>{if(!dock.contains(e.target))close()});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!panel.hidden&&!mobile.matches){close();trigger.focus()}
  });
  let saved;
  try{saved=localStorage.getItem(key)}catch{}
  place();mobile.addEventListener('change',place);
  const detected=/^zh(?:$|-(?:hans|cn|sg)(?:-|$))/i.test(navigator.language)?'zh-Hans':'en';
  apply(['en','zh-Hans'].includes(saved)?saved:detected);
  // Dialogs are created on demand, including when a shared URL opens one directly.
  return paintToggle;
}
