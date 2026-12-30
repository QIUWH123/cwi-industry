// Keep the editorial order here so search, the program and the player agree.
const films=[
  {id:'what-survived',title:'What Survived',series:'Trailer',time:'2:00',
    line:'Seven cave carrots. Six to eat, one to plant. Outside the bunker, even the soil is dead.'},
  {id:'bread-for-the-road',title:'Bread for the Road',series:'Long Roads',time:'2:00',
    line:'A stranger left bread by the road. Can I grow enough wheat in the ash to leave a loaf for the next traveller?'},
  {id:'the-last-torch',title:'The Last Torch',series:'Long Roads',time:'2:00',
    line:'A steel bridge will get me across the ravine. Then I draw the night shift.'},
  {id:'night-freight',title:'Night Freight',series:'Field Notes',time:'1:24',
    line:'Eight buckets of biodiesel, a dark lighthouse and one last train across the bay.'},
  {id:'one-tank-short',title:'One Tank Short',series:'Field Notes',time:'1:30',
    line:'The fuel line needs a tank. All I have is one cracked block of glass and one cloudy one.'},
  {id:'the-bell-below',title:'The Bell Below',series:'Field Notes',time:'1:30',
    line:'A bell rings underground. I follow it down, keeping the torches on my right.'},
  {id:'the-fourth-piece',title:'The Fourth Piece',series:'Field Notes',time:'1:24',
    line:'A pickaxe, a sheaf of wheat and a map. The last piece of the pot is still buried in Kiln Court.'}
];
const cinemaAsset=(id,ext)=>media('assets/cinema/'+id+ext);
const filmURL=f=>'#film/'+f.id;
function buildCinema(){
  const main=films[0];
  const row=f=>`<a class="film-row" href="${filmURL(f)}">
    <img data-src="assets/cinema/${f.id}-small.webp" width="384" height="216" alt="" loading="lazy">
    <span class="film-info"><strong>${f.title}</strong><span class="runtime">${f.time}</span></span>
    <span class="film-row-play">${icon('play')}</span>
  </a>`;
  const groups=[...new Set(films.slice(1).map(f=>f.series))];
  const root=$('program');
  root.innerHTML=`<a class="film-feature" href="${filmURL(main)}">
      <img data-src="assets/cinema/${main.id}.webp" alt="" width="1792" height="1008" loading="lazy">
      <div class="feature-copy">
        <div class="eyebrow"><span class="stripes"></span>${main.series}</div>
        <h3>${main.title}</h3><p>${main.line}</p>
        <div class="film-cta"><span class="btn primary">${icon('play')}Watch trailer</span><span class="runtime">${main.time}</span></div>
      </div>
    </a>
    <div class="reels">${groups.map(series=>`<div class="reel"><h3>${series}</h3>
      ${films.filter(f=>f.series===series).map(row).join('')}</div>`).join('')}</div>`;
  observePictures(root);
}

// Keep navigation and the movie's native controls independent. A bookmarked
// film waits for Play. A visitor pressing a card starts playback in that gesture.
function showFilm(film,playNow){
  const d=$('screening'),position=films.indexOf(film);
  const prev=films[(position+films.length-1)%films.length],next=films[(position+1)%films.length];
  current='film/'+film.id;
  document.title=film.title+' · CWI Cinema';
  modal(d,`<div class="dialog-wrap">
    <div class="modal-head">
      <div class="eyebrow">${icon('cinema')}CWI Cinema</div>
      <div class="modal-actions">${closeBtn}</div>
    </div>
    <div class="projection">
      <video playsinline preload="none" poster="${cinemaAsset(film.id,'.webp')}" aria-labelledby="film-title"></video>
      <button type="button" class="film-start" aria-label="Play film">${icon('play')}</button>
      <div class="film-failure" hidden>
        <p role="alert">The film couldn’t load.</p>
        <button class="btn primary" type="button">Try again</button>
        <a target="_blank" rel="noopener">Open video ${icon('external')}</a>
      </div>
    </div>
    <div class="screen-info">
      <div><h2 id="film-title">${film.title}</h2><p>${film.line}</p></div>
      <div class="film-step">
        <a class="icon" href="${filmURL(prev)}" aria-label="Previous film" title="${prev.title}">${icon('left')}</a>
        <span class="runtime">${String(position+1).padStart(2,'0')} / ${String(films.length).padStart(2,'0')}</span>
        <a class="icon" href="${filmURL(next)}" aria-label="Next film" title="${next.title}">${icon('right')}</a>
      </div>
    </div>
  </div>`);
  const own=dispose=new AbortController();
  const video=d.querySelector('video'),start=d.querySelector('.film-start'),error=d.querySelector('.film-failure');
  const src=(globalThis.guideMediaRoot||'')+'assets/cinema/'+film.id+'.mp4';
  error.querySelector('a').href=src;
  const tracks=new Map();
  // Keep on-screen story subtitles at the top, clear of the English film lettering.
  function followLanguage(){
    const selected=document.documentElement.lang;
    for(const [code,element] of tracks){
      element.track.mode=(code===selected&&code!=='en')?'showing':'disabled';
    }
  }
  function addTracks(){
    for(const [code,label] of [['en','English'],['zh-Hans','简体中文'],['de','Deutsch'],['fr','Français'],['es','Español']]){
      const element=document.createElement('track');
      element.kind=code==='en'?'captions':'subtitles';
      element.label=label;element.srclang=code;
      element.default=code!=='en'&&code===document.documentElement.lang;
      element.src=cinemaAsset(film.id,'.'+code+'.vtt');
      tracks.set(code,element);video.append(element);
    }
    followLanguage();
  }
  const languageChange=new MutationObserver(followLanguage);
  languageChange.observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  function failed(){
    if(own.signal.aborted)return;
    video.controls=false;start.hidden=true;error.hidden=false;
  }
  function play(){
    if(own.signal.aborted)return;
    const retry=!error.hidden;
    start.hidden=true;error.hidden=true;
    video.controls=true;
    if(!tracks.size)addTracks();
    if(!video.hasAttribute('src')||retry)video.src=src;
    video.play().catch(e=>{
      if(own.signal.aborted||e.name==='AbortError')return;
      if(e.name==='NotAllowedError'){video.controls=false;start.hidden=false}
      else failed();
    });
  }
  // Browsers may auto-enable a second track in the system language on load.
  // Reconcile once, then leave manual choices in the native menu alone.
  video.addEventListener('loadedmetadata',()=>{
    if(document.documentElement.lang!=='en')followLanguage();
  },{signal:own.signal});
  video.addEventListener('error',failed,{signal:own.signal});
  start.onclick=error.querySelector('button').onclick=play;
  own.signal.addEventListener('abort',()=>{
    languageChange.disconnect();
    video.pause();video.removeAttribute('src');video.replaceChildren();video.load();
  },{once:true});
  if(playNow)play();
}
