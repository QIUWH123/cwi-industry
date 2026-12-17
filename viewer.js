// One orthographic camera for both renderers. Only the open site loads its shaded surfaces.
const SiteModel = (() => {
  const clamp = (x,a,b) => Math.min(b,Math.max(a,x));
  const dot = (p,q) => p[0]*q[0]+p[1]*q[1]+p[2]*q[2];
  const rad = Math.PI / 180;
  const vShader = 'attribute vec3 pos;attribute vec2 uv;uniform vec3 right,up,eye,center;uniform vec2 pan,atlas;varying vec2 tex; void main(){vec3 p=pos/512.0-center;gl_Position=vec4(dot(p,right)+pan.x,dot(p,up)+pan.y,-dot(p,eye)/100.0,1.0);tex=uv/atlas;}';
  const fShader = 'precision highp float;uniform sampler2D tiles;varying vec2 tex;void main(){vec4 c=texture2D(tiles,tex);if(c.a<0.45)discard;gl_FragColor=vec4(c.rgb,1.0);}';
  function gpu(gl,verts,texture) {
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
    gl.bufferData(gl.ARRAY_BUFFER,verts,gl.STATIC_DRAW);
    for(const [attr,n,off] of [['pos',3,0],['uv',2,6]]) {
      const id=gl.getAttribLocation(program,attr);
      gl.enableVertexAttribArray(id);gl.vertexAttribPointer(id,n,gl.SHORT,false,10,off);
    }
    const ix=new Uint16Array(verts.length/20*6);
    for(let i=0,j=0;i<ix.length;i+=6,j+=4) ix.set([j,j+1,j+2,j,j+2,j+3],i);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indices);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);
    gl.bindTexture(gl.TEXTURE_2D,surface);
    for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])
      gl.texParameteri(gl.TEXTURE_2D,p,gl.NEAREST);
    for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,texture);
    gl.uniform2f(loc('atlas'),texture.width,texture.height);
    gl.uniform1i(loc('tiles'),0);
    gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.frontFace(gl.CW);
    const center=loc('center'),right=loc('right'),up=loc('up'),eye=loc('eye'),pan=loc('pan');
    return {
      draw(w,h,{C,R,U,F,T,count}) {
        gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
        gl.uniform3fv(center,C);gl.uniform3fv(right,R);gl.uniform3fv(up,U);
        gl.uniform3fv(eye,F);gl.uniform2fv(pan,T);
        gl.drawElements(gl.TRIANGLES,count*6,gl.UNSIGNED_SHORT,0);
      },
      dispose() {
        gl.deleteTexture(surface);gl.deleteBuffer(indices);gl.deleteBuffer(vertices);gl.deleteProgram(program);
      }
    };
  }
  // Software fallback also accepts continuous angles on devices with WebGL switched off.
  function raster(canvas,verts,texture) {
    const context=canvas.getContext('2d');
    const tmp=document.createElement('canvas');
    tmp.width=texture.width;tmp.height=texture.height;
    const src=tmp.getContext('2d');src.drawImage(texture,0,0);
    const colors=new Uint32Array(src.getImageData(0,0,tmp.width,tmp.height).data.buffer);
    let buffer,depth,pixels;
    return {draw(w,h,{C,R,U,F,T,count}) {
      if(!buffer||buffer.width!==w||buffer.height!==h) {
        buffer=context.createImageData(w,h);pixels=new Uint32Array(buffer.data.buffer);
        depth=new Float32Array(w*h);
      }
      pixels.fill(0);depth.fill(-Infinity);
      function project(i) {
        const p=[verts[i]/512-C[0],verts[i+1]/512-C[1],verts[i+2]/512-C[2]];
        return [(1+dot(R,p)+T[0])*w/2,(1-dot(U,p)-T[1])*h/2,dot(F,p)];
      }
      for(let i=0;i<count*20;i+=20) {
        const [x,y,z]=project(i),b=project(i+5),d=project(i+15);
        const bx=b[0]-x,by=b[1]-y,dx=d[0]-x,dy=d[1]-y;
        const det=bx*dy-by*dx;
        if(det<.01)continue;
        const x1=Math.max(0,Math.floor(x+Math.min(0,bx)+Math.min(0,dx)));
        const x2=Math.min(w,Math.ceil(x+Math.max(0,bx)+Math.max(0,dx)));
        const y1=Math.max(0,Math.floor(y+Math.min(0,by)+Math.min(0,dy)));
        const y2=Math.min(h,Math.ceil(y+Math.max(0,by)+Math.max(0,dy)));
        for(let row=y1;row<y2;row++)for(let col=x1;col<x2;col++){
          const u=((col+.5-x)*dy-(row+.5-y)*dx)/det;
          const v=((row+.5-y)*bx-(col+.5-x)*by)/det;
          if(u<0||u>=1||v<0||v>=1)continue;
          const t=z+(b[2]-z)*u+(d[2]-z)*v,k=row*w+col;
          if(depth[k]>=t)continue;
          const tx=verts[i+3]+Math.floor(u*(verts[i+8]-verts[i+3]));
          const ty=verts[i+4]+Math.floor(v*(verts[i+19]-verts[i+4]));
          const color=colors[tx+ty*tmp.width];
          if((color>>>24)>110){depth[k]=t;pixels[k]=color|0xff000000;}
        }
      }
      context.putImageData(buffer,0,0);
    },dispose(){}};
  }
  async function open(canvas,site,signal,onView) {
    const root='assets/sites/'+site.id+'/';
    const img = new Image(); img.src=root+'light.webp';
    const [data]=await Promise.all([
      fetch(root+'display.bin',{signal}).then(r=>{if(!r.ok)throw Error('Missing model');return r.arrayBuffer()}),
      img.decode()
    ]);
    signal.throwIfAborted();
    const [tag,levels]=new Uint32Array(data,0,2);
    if(tag!==0x31495743||levels<1||levels>128)throw Error('Invalid model');
    const layers=new Uint32Array(data,8,levels);
    const verts=new Int16Array(data,8+4*levels);
    if(layers[levels-1]*20!==verts.length||verts.length/5>=65535)throw Error('Invalid geometry');
    const gl=canvas.getContext('webgl',{alpha:true,antialias:true,powerPreference:'low-power'});
    const renderer=gl?gpu(gl,verts,img):raster(canvas,verts,img);
    let frame=0,yaw,pitch,zoom,layer,panX,panY,view;
    const pointers=new Map();
    function paint() {
      frame=0;
      const w=canvas.clientWidth,h=canvas.clientHeight;
      if(!w||!h)return;
      const ratio=Math.min(devicePixelRatio||1,2.25,Math.sqrt((gl?3400000:750000)/(w*h)));
      const W=Math.round(w*ratio),H=Math.round(h*ratio);
      if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
      const s=Math.sin(yaw*rad),c=Math.cos(yaw*rad),sp=Math.sin(pitch*rad),cp=Math.cos(pitch*rad);
      const R=[c,0,-s],U=[-sp*s,cp,-sp*c],F=[cp*s,sp,cp*c];
      const count=layers[layer-1];
      // Fit to the visible silhouette, including diagonal projections on narrow screens.
      let l=1e6,r=-1e6,b=1e6,t=-1e6;
      for(let i=0;i<count*20;i+=5) {
        const x=verts[i]/512,y=verts[i+1]/512,z=verts[i+2]/512;
        const a=c*x-s*z,v=-sp*s*x+cp*y-sp*c*z;
        if(a<l)l=a;if(a>r)r=a;if(v<b)b=v;if(v>t)t=v;
      }
      const C=R.map((v,i)=>v*(l+r)/2+U[i]*(b+t)/2);
      const fit=zoom*Math.min(w*.89/(r-l),h*.81/(t-b))*2;
      renderer.draw(W,H,{C,R:R.map(v=>v*fit/w),U:U.map(v=>v*fit/h),F,T:[panX,panY],count});
      onView({yaw:((yaw%360)+360)%360,pitch,layer,levels,zoom,view});
    }
    function redraw(){if(!frame)frame=requestAnimationFrame(paint)}
    function preset(id) {
      view=id;
      yaw=id==='plan'?0:site.ang;
      pitch=id==='plan'?90:id==='cut'?52:site.tilt;
      layer=id==='cut'?Math.max(1,Math.min(levels-1,site.cut)):levels;
      panX=panY=0;zoom=1;redraw();
    }
    function rotate(dx,dy){
      yaw+=dx;pitch=clamp(pitch+dy,0,90);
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
    function slice(n){layer=clamp(n,1,levels);view=layer===levels?'orbit':'cut';redraw()}
    const listen=(type,fn)=>canvas.addEventListener(type,fn,{signal,passive:false});
    listen('pointerdown',e=>{
      if(e.button!==0&&e.button!==2)return;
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
    signal.addEventListener('abort',()=>{cancelAnimationFrame(frame);resize.disconnect();renderer.dispose()},{once:true});
    preset('orbit');
    return {rotate,magnify,slice,preset};
  }
  return {open};
})();
