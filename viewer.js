// One orthographic camera for both renderers. Only the open site loads its shaded surfaces.
const SiteModel = (() => {
  const clamp = (x,a,b) => Math.min(b,Math.max(a,x));
  const dot = (p,q) => p[0]*q[0]+p[1]*q[1]+p[2]*q[2];
  const rad = Math.PI / 180;
  // One world-space ruler for all 1-block parts and the two-wheel drive.
  // At 1× the short edge fits 3.6 blocks, even when the drive turns upright.
  const componentSpan=3.6;
  // With multisampling, the fragment centre can lie outside a triangle whose
  // edge covers one sample. Never let that lookup cross into another face.
  const vShader = `
    attribute vec3 pos;
    attribute vec2 uv, diagonal;
    uniform vec3 right,up,eye,center;
    uniform vec2 pan,atlas;
    varying vec2 tex;
    varying vec4 bounds;
    void main(){
      vec3 p=pos/512.0-center;
      gl_Position=vec4(dot(p,right)+pan.x,dot(p,up)+pan.y,-dot(p,eye)/100.0,1.0);
      tex=uv/atlas;
      vec2 opposite=uv+diagonal;
      bounds=vec4((min(uv,opposite)+0.5)/atlas,(max(uv,opposite)-0.5)/atlas);
    }`;
  const fShader = `
    precision highp float;
    uniform sampler2D tiles;
    uniform bool translucent;
    varying vec2 tex;
    varying vec4 bounds;
    void main(){
      vec4 c=texture2D(tiles,clamp(tex,bounds.xy,bounds.zw));
      if(c.a<(translucent?0.001:0.45))discard;
      gl_FragColor=vec4(c.rgb,translucent?c.a:1.0);
    }`;
  function gpu(gl,verts,texture,triangles) {
    const program=gl.createProgram();
    for(const [type,src] of [[gl.VERTEX_SHADER,vShader],[gl.FRAGMENT_SHADER,fShader]]) {
      const shader=gl.createShader(type);
      gl.shaderSource(shader,src);gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error('Shader compilation failed');
      gl.attachShader(program,shader);gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error('Unable to start 3D');
    gl.useProgram(program);
    const loc = name=>gl.getUniformLocation(program,name);
    const vertices=gl.createBuffer(),indices=gl.createBuffer(),surface=gl.createTexture();
    gl.bindBuffer(gl.ARRAY_BUFFER,vertices);
    for(const [attr,n,off] of [['pos',3,0],['uv',2,6]]) {
      const id=gl.getAttribLocation(program,attr);
      gl.enableVertexAttribArray(id);gl.vertexAttribPointer(id,n,gl.SHORT,false,10,off);
    }
    const diagonals=gl.createBuffer(),diagonal=gl.getAttribLocation(program,'diagonal');
    // Furnace adjustments replace the geometry. Keep the shader, texture
    // and buffers alive across slider events.
    function geometry(next){
      verts=next;
      gl.bindBuffer(gl.ARRAY_BUFFER,vertices);
      gl.bufferData(gl.ARRAY_BUFFER,verts,gl.DYNAMIC_DRAW);
      // A lighting change translates a tile without resizing it, so this small
      // attribute never needs another upload.
      const offsets=new Int16Array(verts.length/5*2);
      for(let i=0,j=0;i<verts.length;i+=20){
        const u=verts[i+8]-verts[i+3],v=verts[i+19]-verts[i+4];
        offsets[j++]=u;offsets[j++]=v;offsets[j++]=-u;offsets[j++]=v;
        offsets[j++]=-u;offsets[j++]=-v;offsets[j++]=u;offsets[j++]=-v;
      }
      gl.bindBuffer(gl.ARRAY_BUFFER,diagonals);
      gl.bufferData(gl.ARRAY_BUFFER,offsets,gl.STATIC_DRAW);
      gl.enableVertexAttribArray(diagonal);
      gl.vertexAttribPointer(diagonal,2,gl.SHORT,false,0,0);
      gl.bindBuffer(gl.ARRAY_BUFFER,vertices);
      const ix=new Uint16Array(verts.length/20*6);
      for(let i=0,j=0;i<ix.length;i+=6,j+=4) ix.set([j,j+1,j+2,j,j+2,j+3],i);
      // The extractor's bevels end in right triangles. Share the same
      // four-corner tile layout, but draw only its first half.
      if(triangles)for(const i of triangles){
        const j=i*4;
        ix.set([j,j+1,j+3,j,j,j],i*6);
      }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indices);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);
    }
    geometry(verts);
    gl.bindTexture(gl.TEXTURE_2D,surface);
    for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])
      gl.texParameteri(gl.TEXTURE_2D,p,gl.NEAREST);
    for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);
    function setTexture(image){
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
    }
    setTexture(texture);
    gl.uniform2f(loc('atlas'),texture.width,texture.height);
    gl.uniform1i(loc('tiles'),0);
    gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.frontFace(gl.CW);
    const translucent=loc('translucent'),center=loc('center'),right=loc('right'),up=loc('up'),eye=loc('eye'),pan=loc('pan');
    return {
      geometry,setTexture,
      draw(w,h,{C,R,U,F,T,count,relit,wet,start,puffs=0}) {
        if(relit)gl.bufferSubData(gl.ARRAY_BUFFER,0,verts.subarray(0,count*20));
        gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
        gl.uniform3fv(center,C);gl.uniform3fv(right,R);gl.uniform3fv(up,U);
        gl.uniform3fv(eye,F);gl.uniform2fv(pan,T);
        gl.drawElements(gl.TRIANGLES,count*6,gl.UNSIGNED_SHORT,0);
        const overlays=wet||puffs;
        if(overlays){
          gl.bufferSubData(gl.ARRAY_BUFFER,start*40,verts.subarray(start*20,(start+overlays)*20));
          if(wet){
            // Only the nearest fluid surface contributes to its tint.
            gl.colorMask(false,false,false,false);
            gl.drawElements(gl.TRIANGLES,wet*6,gl.UNSIGNED_SHORT,start*12);
            gl.colorMask(true,true,true,true);
            gl.depthFunc(gl.EQUAL);
          }
          // A single pass for all transparent faces. Particles test against
          // machine depth without preventing the other puffs from blending.
          gl.depthMask(false);gl.uniform1i(translucent,1);gl.enable(gl.BLEND);
          gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
          gl.drawElements(gl.TRIANGLES,overlays*6,gl.UNSIGNED_SHORT,start*12);
          gl.disable(gl.BLEND);gl.depthMask(true);gl.depthFunc(gl.LESS);gl.uniform1i(translucent,0);
        }
      },
      dispose() {
        gl.deleteTexture(surface);gl.deleteBuffer(indices);gl.deleteBuffer(vertices);
        gl.deleteBuffer(diagonals);gl.deleteProgram(program);
      }
    };
  }
  // Software fallback also accepts continuous angles on devices with WebGL switched off.
  function raster(canvas,verts,texture,triangles) {
    const context=canvas.getContext('2d');
    const tmp=document.createElement('canvas');
    tmp.width=texture.width;tmp.height=texture.height;
    const src=tmp.getContext('2d');
    let colors;
    function setTexture(image){
      src.globalCompositeOperation='copy';
      src.drawImage(image,0,0);
      colors=new Uint32Array(src.getImageData(0,0,tmp.width,tmp.height).data.buffer);
    }
    setTexture(texture);
    function over(src,dst){
      const a=src>>>24;
      if(a===255||!(dst>>>24))return src;
      if(!a)return dst;
      const b=(dst>>>24)*(255-a)/255;
      let color=Math.round(a+b)<<24;
      for(let shift=0;shift<24;shift+=8){
        color|=Math.round((((src>>>shift)&255)*a+((dst>>>shift)&255)*b)/(a+b))<<shift;
      }
      return color;
    }
    let buffer,depth,pixels;
    return {geometry(next){verts=next},setTexture,draw(w,h,{C,R,U,F,T,count,wet,start,puffs=0}) {
      if(!buffer||buffer.width!==w||buffer.height!==h) {
        buffer=context.createImageData(w,h);pixels=new Uint32Array(buffer.data.buffer);
        depth=new Float32Array(w*h);
      }
      pixels.fill(0);depth.fill(-Infinity);
      function project(i) {
        const p=[verts[i]/512-C[0],verts[i+1]/512-C[1],verts[i+2]/512-C[2]];
        return [(1+dot(R,p)+T[0])*w/2,(1-dot(U,p)-T[1])*h/2,dot(F,p)];
      }
      for(let face=0;face<count+puffs;face++){
        const effect=face>=count,i=20*(effect?start+face-count:face);
        const half=triangles?.has(face);
        const [x,y,z]=project(i),b=project(i+5),d=project(i+15);
        const bx=b[0]-x,by=b[1]-y,dx=d[0]-x,dy=d[1]-y;
        const det=bx*dy-by*dx;
        if(det<.01)continue;
        const x1=Math.max(0,Math.floor(x+Math.min(0,bx)+Math.min(0,dx)));
        const x2=Math.min(w,Math.ceil(x+Math.max(0,bx)+Math.max(0,dx)));
        const y1=Math.max(0,Math.floor(y+Math.min(0,by)+Math.min(0,dy)));
        const y2=Math.min(h,Math.ceil(y+Math.max(0,by)+Math.max(0,dy)));
        for(let row=y1;row<y2;row++)for(let col=x1;col<x2;col++){
          let u=((col+.5-x)*dy-(row+.5-y)*dx)/det;
          let v=((row+.5-y)*bx-(col+.5-x)*by)/det;
          // Shared edges can round outwards on both sides. Keep boundary
          // samples and clamp them inside the current tile before indexing.
          if(u< -1e-8||u>1+1e-8||v< -1e-8||v>1+1e-8||(half&&u+v>1+1e-8))continue;
          u=clamp(u,0,1-1e-9);v=clamp(v,0,1-1e-9);
          const t=z+(b[2]-z)*u+(d[2]-z)*v,k=row*w+col;
          if(depth[k]>=t)continue;
          const tx=verts[i+3]+Math.floor(u*(verts[i+8]-verts[i+3]));
          const ty=verts[i+4]+Math.floor(v*(verts[i+19]-verts[i+4]));
          const color=colors[tx+ty*tmp.width];
          if(effect)pixels[k]=over(color,pixels[k]);
          else if((color>>>24)>110){depth[k]=t;pixels[k]=color|0xff000000;}
        }
      }
      if(wet){
        const dry=pixels.slice();
        for(let f=start*20;f<(start+wet)*20;f+=20){
          const a=project(f),b=project(f+5),c=project(f+10),d=project(f+15);
          // The four corners of flowing water need not be coplanar. Use
          // the same two triangles and diagonal as the GPU implementation.
          for(const other of [false,true]){
            const m=other?c:b,n=other?d:c;
            const bx=m[0]-a[0],by=m[1]-a[1],dx=n[0]-a[0],dy=n[1]-a[1],det=bx*dy-by*dx;
            if(det<.001)continue;
            const x0=Math.max(0,Math.floor(Math.min(a[0],m[0],n[0]))),x1=Math.min(w,Math.ceil(Math.max(a[0],m[0],n[0])));
            const y0=Math.max(0,Math.floor(Math.min(a[1],m[1],n[1]))),y1=Math.min(h,Math.ceil(Math.max(a[1],m[1],n[1])));
            for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
              const u=((x+.5-a[0])*dy-(y+.5-a[1])*dx)/det,v=((y+.5-a[1])*bx-(x+.5-a[0])*by)/det;
              if(u< -1e-8||v< -1e-8||u+v>1.00000001)continue;
              const z=a[2]+(m[2]-a[2])*u+(n[2]-a[2])*v,k=y*w+x;
              if(depth[k]>=z)continue;
              const tx=verts[f+3]+clamp(Math.floor((other?u:u+v)*16),0,15);
              const ty=verts[f+4]+clamp(Math.floor((other?u+v:v)*16),0,15);
              const src=colors[ty*tmp.width+tx],dst=dry[k],alpha=src>>>24;
              depth[k]=z;
              if(!(dst>>>24)){pixels[k]=src;continue}
              let out=0xff000000;
              for(let shift=0;shift<24;shift+=8)out|=Math.round((((src>>>shift)&255)*alpha+((dst>>>shift)&255)*(255-alpha))/255)<<shift;
              pixels[k]=out;
            }
          }
        }
      }
      context.putImageData(buffer,0,0);
    },dispose(){}};
  }
  // Each cut has a sparse list of replacement texture coordinates. The mesh,
  // texture and draw call stay the same as the camera moves.
  function readModel(data) {
    const [tag,levels]=new Uint32Array(data,0,2);
    if(tag!==0x32495743||levels<1||levels>128)throw Error('Invalid model');
    const layers=new Uint32Array(data,8,levels);
    const ends=new Uint32Array(data,8+4*levels,levels);
    const faces=layers[levels-1],offset=8+8*levels;
    if(!faces||faces>=16384||offset+faces*40+ends[levels-1]*6!==data.byteLength)
      throw Error('Invalid geometry');
    const full=new Int16Array(data,offset,faces*20);
    const patches=new Uint16Array(data,offset+faces*40);
    const verts=full.slice();
    let current=levels;
    function illuminate(layer){
      if(layer===current)return false;
      const count=layers[layer-1];
      verts.set(full.subarray(0,count*20));
      const begin=layer===1?0:ends[layer-2];
      for(let i=3*begin,end=3*ends[layer-1];i<end;i+=3){
        const f=patches[i]*20;
        const du=patches[i+1]-full[f+3],dv=patches[i+2]-full[f+4];
        for(let j=f;j<f+20;j+=5){verts[j+3]+=du;verts[j+4]+=dv}
      }
      current=layer;
      return true;
    }
    return {layers,levels,verts,illuminate};
  }
  // A fixed pivot and scale for a given cut. Yaw only projects the horizontal
  // radius onto screen X. Tilt can project the full 3D radius onto screen Y.
  function framing(verts,count,plume,machine){
    // Use the same room above and below the outlet for every gas. Keep
    // the lid on the basin's pivot so changing containment stays aligned.
    if(machine==='basin'||machine==='covered')return {C:[.5,.95,.5],horizontal:1.8,radius:1.85};
    if(machine==='pipes')return {C:[1.85,.5,.8],horizontal:2.38,radius:2.38};
    let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity;
    for(let i=0;i<count*20;i+=5){
      const x=verts[i],y=verts[i+1],z=verts[i+2];
      x0=Math.min(x0,x);x1=Math.max(x1,x);
      y0=Math.min(y0,y);y1=Math.max(y1,y);
      z0=Math.min(z0,z);z1=Math.max(z1,z);
    }
    if(plume)y1=Math.max(y1,plume*512);
    const cx=(x0+x1)/2,cy=(y0+y1)/2,cz=(z0+z1)/2;
    let horizontal2=0,radius2=(y1-cy)**2;
    for(let i=0;i<count*20;i+=5){
      const d2=(verts[i]-cx)**2+(verts[i+2]-cz)**2;
      horizontal2=Math.max(horizontal2,d2);
      radius2=Math.max(radius2,d2+(verts[i+1]-cy)**2);
    }
    return {C:[cx/512,cy/512,cz/512],horizontal:Math.sqrt(horizontal2)/512,radius:Math.sqrt(radius2)/512};
  }
  async function open(canvas,site,signal,onView,previousView) {
    const collection=site.id==='components'&&site.machine;
    const root=collection?'assets/components/':(site.machine?'assets/machines/':'assets/sites/')+site.id+'/';
    const kit=site.machine&&site.id==='furnace-33';
    const minLayer=site.minLayer??1;
    const images=[];
    let unlit=!!previousView?.unlit;
    async function sheet(file,priority='high'){
      const image=new Image();
      image.fetchPriority=priority;
      const cancel=()=>image.removeAttribute('src');
      signal.addEventListener('abort',cancel,{once:true});
      try{
        image.src=media(root+file);
        await image.decode();
        signal.throwIfAborted();
        return image;
      }finally{signal.removeEventListener('abort',cancel)}
    }
    function texture(raw){
      const i=Number(raw);
      return images[i]??=sheet(raw?'pack.webp':kit?'parts.webp':'light.webp')
        .catch(err=>{images[i]=null;throw err});
    }
    async function load(name){
      const response=await fetch(media(root+name),{signal,priority:'high'});
      if(!response.ok)throw Error('Missing model');
      return name.endsWith('.json')?response.json():response.arrayBuffer();
    }
    const [data,live,img]=await Promise.all([load(kit||collection?'parts.json':'display.bin'),
      !kit&&!collection&&(site.machine||site.live)?load('live.json'):null,texture(unlit)]);
    signal.throwIfAborted();
    const gl=canvas.getContext('webgl',{alpha:true,antialias:true,powerPreference:'low-power'});
    let options={working:true,rpm:64,...site.options},renderer,motion,frames,reference,levels,layers,illuminate;
    let frame=0,timer=0,yaw,pitch,zoom,layer,panX,panY,view,rebuild=false;
    function setup(){
      const model=kit?Workshop.furnace(data,options):collection?Workshop.component(data,options.part):readModel(data);
      const whole=layer===levels;
      ({levels,layers,illuminate}=model);
      layer=whole?levels:Math.min(layer,levels);
      motion=Workshop.animate(model,model.live||live||{});
      // Keep the camera on the completed furnace footprint as individual
      // posts are added. The actual assembly still drives drawing and lighting.
      if(!reference){
        reference=kit?Workshop.furnace(data,{...options,armor:Workshop.maxArmor(options.height)}):{verts:motion.base,layers};
        frames=[];
      }
      if(renderer)renderer.geometry(motion.verts);
      else {
        const triangles=live?.triangles&&new Set(live.triangles);
        renderer=gl?gpu(gl,motion.verts,img,triangles):raster(canvas,motion.verts,img,triangles);
      }
      rebuild=false;
    }
    setup();
    // Larger structures keep cut-only lighting tiles in a second lossless
    // sheet. They occupy unused coordinates in the first. The offline copy
    // already has both sheets composited, so it needs no extra decoding.
    let separateCuts=!site.machine&&!globalThis.guideAssets&&data.byteLength>=40000,loadingCuts;
    function prepareCuts(priority='high'){
      if(!separateCuts)return;
      return loadingCuts??=Promise.all([texture(false),sheet('cuts.webp',priority)]).then(([base,cuts])=>{
        signal.throwIfAborted();
        if(base.width!==cuts.width||base.height!==cuts.height)throw Error('Invalid lighting tiles');
        const full=document.createElement('canvas');
        full.width=base.width;full.height=base.height;
        const ctx=full.getContext('2d');
        ctx.drawImage(base,0,0);ctx.drawImage(cuts,0,0);
        images[0]=Promise.resolve(full);
        if(!unlit)renderer.setTexture(full);
        separateCuts=false;
      }).finally(()=>{loadingCuts=null});
    }
    async function toggleUnlit(){
      const next=!unlit,atlas=await texture(next);
      if(signal.aborted)return;
      renderer.setTexture(atlas);
      unlit=next;redraw();
      return unlit;
    }
    function simulation(next){
      if(collection&&next.part&&next.part!==options.part){
        reference=null;rebuild=true;
      }
      if(kit){
        const changed=k=>k in next&&next[k]!==options[k];
        if(changed('height')||changed('heater'))reference=null;
        if(!reference||changed('working')||changed('armor'))rebuild=true;
      }
      options={...options,...next};redraw();
    }
    const pointers=new Map();
    let spinning=false,previous=0,waitingForCut=false;
    function paint(time) {
      frame=0;
      const w=canvas.clientWidth,h=canvas.clientHeight;
      if(!w||!h)return;
      if(rebuild)setup();
      if(separateCuts&&!unlit&&layer<levels){
        if(!waitingForCut){
          waitingForCut=true;
          site.onCutLoad?.('loading');
          prepareCuts().catch(()=>{
            if(!signal.aborted&&!unlit&&layer<levels){
              preset('orbit');
              site.onCutLoad?.('failed');
            }
          }).finally(()=>{waitingForCut=false;redraw()});
        }
        return;
      }
      if(spinning){
        if(previous)yaw+=Math.min(80,time-previous)*.018;
        previous=time;
        redraw();
      }
      const ratio=Math.min(devicePixelRatio||1,2.25,Math.sqrt((gl?3400000:750000)/(w*h)));
      const W=Math.round(w*ratio),H=Math.round(h*ratio);
      if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
      const s=Math.sin(yaw*rad),c=Math.cos(yaw*rad),sp=Math.sin(pitch*rad),cp=Math.cos(pitch*rad);
      const R=[c,0,-s],U=[-sp*s,cp,-sp*c],F=[cp*s,sp,cp*c];
      const count=layers[layer-1];
      const changes=motion.refresh(time||0,layer,options,illuminate(layer),R,U,F);
      const plume=kit&&layer===levels?options.height+3.4:0;
      const {C,horizontal,radius}=frames[layer]??=framing(reference.verts,reference.layers[layer-1],plume,site.machine&&site.id);
      const fit=zoom*(collection?2*Math.min(w,h)/componentSpan:
        Math.min(w*.91/horizontal,h*(site.machine ? .86 : .94)/radius));
      renderer.draw(W,H,{C,R:R.map(v=>v*fit/w),U:U.map(v=>v*fit/h),F,T:[panX,panY],count,...changes});
      onView({yaw:((yaw%360)+360)%360,pitch,layer,levels,zoom,panX,panY,view,spinning,unlit});
      if(!spinning&&motion.moving&&options.working&&!signal.aborted){
        // Animated fluids use the texture's own frame duration. Software mode
        // redraws moving machines at a lower cadence to limit power use.
        timer=setTimeout(redraw,motion.fluid?(gl?36:82):(gl?12:42));
      }
    }
    function redraw(){
      if(timer){clearTimeout(timer);timer=0}
      if(!frame&&!signal.aborted)frame=requestAnimationFrame(paint);
    }
    function spin(active=!spinning){spinning=active;previous=0;redraw()}
    function preset(id) {
      spinning=false;
      view=id;
      yaw=id==='plan'?0:site.ang;
      pitch=id==='plan'?90:id==='cut'?52:site.tilt;
      layer=id==='cut'?Math.max(minLayer,Math.min(levels-1,site.cut)):levels;
      panX=panY=0;zoom=1;redraw();
    }
    function rotate(dx,dy){
      spinning=false;
      yaw+=dx;pitch=clamp(pitch+dy,site.machine?-80:0,90);
      if(view==='plan')view='orbit';
      redraw();
    }
    function slide(x,y){
      panX=clamp(panX+2*x/canvas.clientWidth,-zoom*.9,zoom*.9);
      panY=clamp(panY-2*y/canvas.clientHeight,-zoom*.9,zoom*.9);redraw();
    }
    function magnify(mult){
      zoom=clamp(zoom*mult,.65,5);
      if(zoom<=1)panX=panY=0;
      redraw();
    }
    function slice(n){layer=clamp(n,minLayer,levels);view=layer===levels?'orbit':'cut';redraw()}
    const listen=(type,fn)=>canvas.addEventListener(type,fn,{signal,passive:false});
    listen('pointerdown',e=>{
      if(e.button!==0&&e.button!==2)return;
      if(spinning)spin(false);
      canvas.setPointerCapture(e.pointerId);canvas.focus({preventScroll:true});
      pointers.set(e.pointerId,[e.clientX,e.clientY]);
    });
    listen('contextmenu',e=>e.preventDefault());
    listen('pointermove',e=>{
      const prev=pointers.get(e.pointerId);
      if(!prev)return;
      const dx=e.clientX-prev[0],dy=e.clientY-prev[1];
      if(pointers.size===2) {
        const p=Array.from(pointers.values()).find(v=>v!==prev);
        const d=Math.hypot(p[0]-prev[0],p[1]-prev[1]);
        if(d>3)magnify(Math.hypot(p[0]-e.clientX,p[1]-e.clientY)/d);
        slide(dx/2,dy/2);
      } else if(e.shiftKey||e.buttons===2)slide(dx,dy);
      else rotate(-dx*240/canvas.clientWidth,dy*120/canvas.clientHeight);
      pointers.set(e.pointerId,[e.clientX,e.clientY]);
    });
    for(const name of ['pointerup','pointercancel','lostpointercapture'])
      listen(name,e=>pointers.delete(e.pointerId));
    listen('wheel',e=>{e.preventDefault();magnify(Math.exp(-clamp(e.deltaY,-100,100)*.0023))});
    listen('dblclick',()=>preset('orbit'));
    listen('keydown',e=>{
      const step=e.shiftKey?1:5;
      const actions={ArrowDown:()=>rotate(0,-step),ArrowUp:()=>rotate(0,step),
        ArrowLeft:()=>rotate(-step,0),ArrowRight:()=>rotate(step,0),
        '+':()=>magnify(1.2),'=':()=>magnify(1.2),'-':()=>magnify(1/1.2),Home:()=>preset('orbit')};
      if(Object.hasOwn(actions,e.key)){e.preventDefault();actions[e.key]()}
    });
    const resize=new ResizeObserver(redraw);resize.observe(canvas);
    signal.addEventListener('abort',()=>{cancelAnimationFrame(frame);if(timer)clearTimeout(timer);resize.disconnect();renderer.dispose()},{once:true});
    if(previousView){
      ({yaw,pitch,zoom,panX,panY,spinning}=previousView);
      slice(previousView.layer===previousView.levels?levels:previousView.layer);
    }else preset('orbit');
    return {rotate,magnify,slice,preset,spin,simulation,toggleUnlit,prepareCuts};
  }
  return {open,componentSpan};
})();
