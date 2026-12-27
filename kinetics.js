// Shared scene logic for the software and WebGL viewers.
const Workshop=(()=>{
  const maxArmor=h=>2*(8*h-1);
  function furnaceHeat(heater,armor){
    const input=2400*Math.pow(heater/15,.75);
    const ceiling=1200+1200*(1-Math.exp(-armor/40))/(1-Math.exp(-126/40));
    const target=Math.min(input,ceiling);
    const stage=target>=1900?'Superheated':target>=1200?'Heated':target>=300?'Warming':'Cold';
    return {input,ceiling,target,stage};
  }
  function heaterTypes(points) {
    const result=[];
    for(let i=0;i<5;i++)if(points>i)
      result.push(points>10+i?'seething':points>5+i?'kindled':'passive');
    return result;
  }
  function furnacePlan({height,armor,heater,working}){
    // FurnaceStructure.predicate reserves the front of the second layer for the controller.
    const pattern=[['00100','02320','13331','02320','00100'],
      ['00000','02520','13031','02320','00100'],['00100','02420','14041','02420','00100']];
    const placed=[],steel=Math.max(0,armor-maxArmor(height)/2);
    let slot=0;
    for(let h=0;h<height;h++){
      const corners=[],sides=[];
      pattern[Math.min(2,h)].forEach((row,z)=>[...row].forEach((type,x)=>{
        if(type==='0')return;
        const pos=[x,h+1,4-z];
        if(type==='2')corners.push(pos);
        else if(type==='1')sides.push(pos);
        else if(type==='5')placed.push([...pos,working&&heater>0?'port':'cold']);
        else placed.push([...pos,'brick']);
      }));
      // Use the same bottom-up order for cast iron and the second pass of steel upgrades.
      for(const positions of [corners,sides])for(const pos of positions){
        if(slot<armor)placed.push([...pos,slot<steel?'steel':'cast']);
        else if(positions===corners)placed.push([...pos,'post']);
        slot++;
      }
    }
    const pads=[[2,3],[1,2],[3,2],[2,1],[2,2]];
    heaterTypes(heater).forEach((part,i)=>placed.push([pads[i][0],0,pads[i][1],part]));
    return placed.sort((a,b)=>a[1]-b[1]);
  }
  // ReinforcementBlock.formAt keeps the half against a lone furnace wall.
  // Corners touch two walls, so they retain the entire block.
  function fittedPlan(options){
    const cells=furnacePlan(options);
    const walls=new Set(cells.filter(row=>['brick','cold','port'].includes(row[3])).map(([x,y,z])=>x+8*z+64*y));
    return cells.map(([x,y,z,part])=>{
      if(part!=='cast'&&part!=='steel')return [x,y,z,part];
      const key=x+8*z+64*y;
      const sides=[[-8,'north'],[1,'east'],[8,'south'],[-1,'west']].filter(([d])=>walls.has(key+d));
      return [x,y,z,sides.length===1?part+'-'+sides[0][1]:part];
    });
  }
  function furnace(kit,options) {
    const placed=fittedPlan(options),levels=options.height+Number(options.heater>0);
    const lookup=new Map(placed.map(([x,y,z,type])=>[x+8*z+64*y,type]));
    const layers=new Uint32Array(levels),faces=[],sprites=[],joins=[];
    for(const [x,y,z,type] of placed){
      const k=x+z*8+y*64;
      for(const [p,u,v,w,h,period,tiles] of kit[type]){
        const i=faces.length/20;
        if(period<0){
          const key=v=>Math.sign(v[0])+Math.sign(v[1])*64+Math.sign(v[2])*8;
          const r=key(u),d=key(v);
          const adj=[-d,d,-r,r,-d-r,-d+r,d-r,d+r];
          // Connect only like materials with matching wall profiles. Recompute
          // the visible mask at a layer cut, including the exposed corners.
          joins.push([i,tiles,adj.map(delta=>lookup.get(k+delta)===type?Math.floor((k+delta)/64):Infinity)]);
        }else if(period>0)sprites.push([i,period,tiles[0],tiles]);
        for(const [a,b] of [[0,0],[1,0],[1,1],[0,1]]){
          faces.push(x*512+p[0]+a*u[0]+b*v[0],y*512+p[1]+a*u[1]+b*v[1],z*512+p[2]+a*u[2]+b*v[2],tiles[0][0]+a*w,tiles[0][1]+b*h);
        }
      }
      layers[y-Number(!options.heater)]=faces.length/20;
    }
    const verts=Int16Array.from(faces);
    let prior;
    function illuminate(layer){
      if(prior===layer)return false;
      prior=layer;
      const top=layer-Number(options.heater>0);
      for(const [index,tiles,neighbours] of joins){
        const mask=neighbours.reduce((v,y,i)=>y<=top?v|(1<<i):v,0);
        moveTile(verts,index,tiles[mask]);
      }
      return true;
    }
    return {verts,levels,layers,illuminate,live:{sprites,particles:kit.particles}};
  }
  function moveTile(buffer,index,[x,y]){
    const f=index*20,dx=x-buffer[f+3],dy=y-buffer[f+4];
    if(!dx&&!dy)return false;
    for(let j=f;j<f+20;j+=5){buffer[j+3]+=dx;buffer[j+4]+=dy}
    return true;
  }
  // At most eight overlapping smoke puffs and five groups of four flames.
  // Derive positions from the emission tick so changing the camera does not
  // reroll the particles or change the machine's rate.
  const particleLimit=64;
  // Sum the amount still airborne from equal releases at ticks 0, 100, 200...
  function airborne(life,ticks,repeated){
    if(!repeated)return Math.pow(.5,ticks/life);
    const n=Math.floor(ticks/100)+1,q=Math.pow(.5,100/life);
    return Math.pow(.5,(ticks%100)/life)*(1-Math.pow(q,n))/(1-q);
  }
  function emit(tiles,ticks,levels,layer,options){
    const result=[];
    if(!options.working&&!options.gas)return result;
    function add(kind,frame,x,y,z,size){
      const frames=tiles[kind];
      result.push({kind,tile:frames[Math.min(frames.length-1,Math.floor(frame))],x,y,z,size});
    }
    let seed;
    function reset(cycle){seed=Math.imul(743+cycle,2654435761)>>>0}
    function random(){
      seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;
      return (seed>>>0)/4294967296;
    }
    function gaussian(){
      return Math.sqrt(-2*Math.log(1-random()))*Math.cos(2*Math.PI*random());
    }
    if(options.gas){
      // The cloud shows the selected elapsed time. Drift can be paused
      // independently of that time so the player can rotate a frozen sample.
      const {id,buoyancy,spread}=options.gas;
      const total=Math.min(particleLimit,Math.round(38*Math.sqrt(options.airborne)));
      for(let i=0;i<total;i++){
        const t=ticks/42+i*.618034;
        const age=t%1;
        reset(i+Math.floor(t)*97);
        const angle=random()*2*Math.PI+.23*Math.sin(age*5+i);
        let y,r;
        if(options.pipe){
          // The last TFMG pipe opens east at (2, .5, .5). The jet first
          // follows the outlet, then buoyancy takes over as it slows.
          const travel=(.12+.06*random())*(1-Math.exp(-age*4.2))/.1;
          const width=travel*(.04+.2*random())+age*spread;
          const drift=Math.sign(buoyancy)*(.9+Math.abs(buoyancy))*age*age;
          add(id,age*tiles[id].length,2+travel,.5+drift+width*Math.sin(angle),
              .5+width*Math.cos(angle),.34+1.36*Math.min(1,age/.68));
          continue;
        }else if(buoyancy>0){
          y=1+age*(1.2+1.6*buoyancy);
          r=.07+random()*(.19+age*spread*1.9);
        }else{
          // Dense clouds clear the rim first and drift down the outer wall.
          const fall=Math.max(0,(age-.32)/.68);
          y=1+.23*Math.sin(age*4)-fall*(1.13-.55*buoyancy);
          r=.16+.67*Math.min(1,age/.32)+fall*.36+random()*.16;
        }
        add(id,age*tiles[id].length,.5+r*Math.cos(angle),y,.5+r*Math.sin(angle),.36+1.34*Math.min(1,age/.68));
      }
    }else if(tiles.steam){
      if(layer<2||!options.rpm)return result;
      // MachineEffects.stirlingJets, south-facing, alternate the two vent pairs.
      for(let age=ticks%20;age<31;age+=20){
        const cycle=Math.round((ticks-age)/20);
        reset(cycle);
        for(const sign of [-1,1]){
          if(age>=25+Math.floor(random()*6))continue;
          const z=(cycle%2===0)===(sign<0) ? .2 : .6;
          const x=.5+sign*(.6+.12*(1-Math.exp(-age*.15)));
          add('steam',age/10,x,1.6-.0016*age*age,z,.32+.004*age);
        }
      }
    }else if(tiles.burst){
      const age=ticks%40;
      if(layer<3||options.rpm<128||age>=20)return result;
      const pumps=levels-3,spread=Math.sqrt(pumps-1)/4;
      reset(Math.floor(ticks/40));
      for(const key of ['dust','burst'])for(let i=0;i<3+2*pumps;i++){
        const x=.5+.22*gaussian(),z=.5+.22*gaussian(),y=2.2+spread*(2+gaussian());
        const size=.85+random()*.3;
        if(key==='dust'){
          if(age<18)add(key,age/2,x,y+.1*age,z,.68*size);
        }else add(key,age/2,x,y+.002*age*age,z,.45*size);
      }
    }else if(tiles.plume){
      if(layer!==levels)return result;
      const {height,heater,armor}=options;
      const {target,stage}=furnaceHeat(heater,armor);
      if(target<60)return result;
      const scale=Math.sqrt(target/200);
      const kind={Superheated:'soul',Heated:'fire',Warming:'smoke'}[stage];
      // CWI emits at the bottom of the chimney's top cell every four ticks.
      for(let age=ticks%4;age<32;age+=4){
        reset(Math.round((ticks-age)/4));
        const x=2.5+(random()-.5)*.4,z=2.5+(random()-.5)*.4;
        const rise=.03*(1+random()*(scale-1))*age+.0014*age*age;
        add('plume',age*12/32,x+(random()-.5)*.03*age,height+rise,z+(random()-.5)*.03*age,.8+age*.022);
        if(!kind||age>=20)continue;
        for(let i=0;i<scale;i++){
          const travel=(1-Math.pow(.96,age))/.04;
          const dy=.3*(.1+random()*(.4*scale-.1))*travel+.1*(age-travel);
          const dx=(random()-.5)*.06*travel,dz=(random()-.5)*.06*travel;
          // Ease the last part of the rise into the available space above the rim.
          const y=height+(dy<=1?dy:1+2.65*(1-Math.exp(-(dy-1)/2.65)));
          add(kind,age*tiles[kind].length/20,2.5+dx,y,2.5+dz,.44+random()*.16);
        }
      }
    }
    return result;
  }
  function faceCamera(buffer,start,particles,right,up,eye){
    // Sort the translucent sprites back to front. The solid model provides
    // depth occlusion, even when the viewer looks up from below the heaters.
    const depth=p=>p.x*eye[0]+p.y*eye[1]+p.z*eye[2];
    particles.sort((a,b)=>depth(a)-depth(b));
    let k=start*20;
    for(const {tile,x,y,z,size} of particles){
      for(let corner=0;corner<4;corner++){
        const u=Number(corner===1||corner===2),v=Number(corner>=2);
        const a=(u-.5)*size,b=(.5-v)*size;
        buffer[k++]=Math.round(512*(x+a*right[0]+b*up[0]));
        buffer[k++]=Math.round(512*(y+a*right[1]+b*up[1]));
        buffer[k++]=Math.round(512*(z+a*right[2]+b*up[2]));
        buffer[k++]=tile[0]+16*u;
        buffer[k++]=tile[1]+16*v;
      }
    }
  }

  // Two equal wheels have two straight tangents and two half-circle wraps.
  // Use complete 3D links, alternating by 90 degrees, on the same closed path
  // in WebGL and software. The shared gray mesh only belongs to this exhibit.
  function chainDrive({wheel,radius,spacing,links,pitchRadius},part){
    const turns=part.linkSplit*20;
    const pair=Int16Array.from(part.faces);
    const verts=new Int16Array(2*wheel.length+(links/2)*pair.length);
    const groups=[],pitch=(2*spacing+2*Math.PI*radius)/links;
    for(let end=0;end<2;end++){
      const offset=end*wheel.length,dx=end*spacing;
      verts.set(wheel,offset);
      for(let i=offset;i<offset+wheel.length;i+=5)verts[i]+=dx*512;
      groups.push(['shaft',.5+dx,.5,.5,Array.from({length:wheel.length/20},(_,i)=>offset/20+i)]);
    }
    const first=2*wheel.length,arc=Math.PI*radius,len=2*(arc+spacing);
    for(let i=first;i<verts.length;i+=pair.length)verts.set(pair,i);
    // The repeat is two links. Avoid rebuilding vertices or textures on speed changes.
    let distance=0;
    function move(output,radians){
      distance=(distance+radians*pitchRadius)%(2*pitch);
      for(let link=0,cursor=first;link<links;link++){
        const s=(link*pitch+distance)%len;
        let x,z,cos,sin;
        if(s<spacing){
          x=s;z=-radius;cos=1;sin=0;
        }else if(s<spacing+arc){
          const angle=(s-spacing)/radius;
          cos=Math.cos(angle);sin=Math.sin(angle);x=spacing+radius*sin;z=-radius*cos;
        }else if(s<2*spacing+arc){
          x=2*spacing+arc-s;z=radius;cos=-1;sin=0;
        }else{
          const angle=(s-2*spacing)/radius;
          cos=Math.cos(angle);sin=Math.sin(angle);x=radius*sin;z=-radius*cos;
        }
        const start=link%2?turns:0,end=link%2?pair.length:turns;
        for(let i=start;i<end;i+=5,cursor+=5){
          const dx=pair[i]-256,dz=pair[i+2]-256;
          output[cursor]=Math.round((.5+x)*512+cos*dx-sin*dz);
          output[cursor+2]=Math.round((.5+z)*512+sin*dx+cos*dz);
        }
      }
    }
    move(verts,0);
    return {verts,levels:1,layers:Uint32Array.of(verts.length/20),live:{groups,move},illuminate:()=>false};
  }

  function component(kit,key){
    const part=kit.parts[key],raw=part?.faces;
    if(!raw?.length||raw.length%20)throw Error('Invalid block model');
    if(part.linkSplit)return chainDrive(kit.drive,part);
    const verts=Int16Array.from(raw),size=verts.length/20;
    // Only the pump's cog rotates around Z. Display wheels turn on vertical shafts.
    const axis=key.endsWith('_mechanical_pump')?'gear':'shaft';
    const groups=part.rotor?[[axis,.5,.5,.5,part.rotor]]:[];
    // View a south-driven box in the Y state, or the X state for the vertical box.
    // Create's opposing half-shafts counter-rotate. CWI JS uses the same signs
    // for its six-way Y state. In this projection +Y uses the X/Z coordinate pair.
    if(part.ports){
      const shafts={south:['gear',1],north:['gear',-1],east:['portX',-1],
        west:['portX',1],up:['shaft',1],down:['shaft',-1]};
      for(const [port,ids] of Object.entries(part.ports)){
        const [type,sign]=shafts[port];
        groups.push([type,.5,.5,.5,ids,sign]);
      }
    }
    return {verts,levels:1,layers:Uint32Array.of(size),live:{groups},illuminate:()=>false};
  }

  function animate(model,live){
    const {verts,layers}=model,base=verts.slice();
    const groups=live.groups||[],sprites=live.sprites||[];
    const {water,tank,particles}=live;
    const fluid=tank||water;
    const start=base.length/20;
    let buffer=verts,wet=0;
    if(fluid||particles){
      const slots=fluid?Math.max(...fluid.layers.map(cut=>cut.length)):particleLimit;
      buffer=new Int16Array(base.length+20*slots);buffer.set(base);
      for(let i=start;i<start+slots;i++){
        const j=i*20;buffer[j+8]=buffer[j+13]=buffer[j+14]=buffer[j+19]=16;
      }
    }
    let elapsed=0,angle=0,previous=null,prior;
    function refresh(time,layer,options,relit,right,up,eye){
      const {working,rpm}=options;
      const ms=previous===null?0:Math.min(100,time-previous);
      previous=time;
      const count=layers[layer-1];
      const step=working?ms*rpm*Math.PI/30000:0;
      if(working){elapsed+=ms;angle=(angle+step)%(2*Math.PI)}
      if(live.move&&step)live.move(buffer,step);
      let dirty=relit;
      if(relit&&buffer!==verts)buffer.set(verts.subarray(0,count*20));
      for(const [type,x,y,z,ids,sign=1] of groups){
        for(const i of ids){
          if(i>=count)continue;
          let cx=x,cy=y,cz=z;
          const j=i*20,first=type==='portX'?1:0,last=(type==='engine'||type==='gear')?1:2;
          let theta=angle*sign;
          if(type==='plate'){
            theta=elapsed*Math.PI/20000;
            cx=(base[j]+base[j+10])/1024;cz=(base[j+2]+base[j+12])/1024;
          }
          const a=Math.cos(theta),b=Math.sin(theta);
          const h=(first?cy:cx)*512,v=(last===1?cy:cz)*512;
          for(let f=j;f<j+20;f+=5){
            const dx=base[f+first]-h,dn=base[f+last]-v;
            buffer[f+first]=Math.round(h+dx*a-dn*b);
            buffer[f+last]=Math.round(v+dx*b+dn*a);
          }
          dirty=true;
        }
      }
      for(const [i,period,idle,frames] of sprites){
        if(i>=count)continue;
        const tile=working?frames[Math.floor(elapsed/period)%frames.length]:idle;
        dirty=moveTile(buffer,i,tile)||dirty;
      }
      if(fluid){
        const cut=fluid.layers[Math.min(layer,fluid.layers.length)-1];
        const filling=tank?.frames[options.contents||'steam'];
        wet=cut.length;
        for(let j=0;j<wet;j++){
          const q=cut[j],sequence=filling||fluid.frames[q[0]],i=start+j;
          if(prior!==layer){
            for(let k=0;k<4;k++)for(let c=0;c<3;c++)buffer[i*20+k*5+c]=Math.round(512*q[1+k*3+c]);
          }
          moveTile(buffer,i,sequence[Math.floor(elapsed/fluid.dt)%sequence.length]);
        }
      }
      prior=layer;
      const puffs=particles?emit(particles,elapsed/50,layers.length,layer,options):null;
      if(puffs?.length)faceCamera(buffer,start,puffs,right,up,eye);
      return {relit:dirty,wet,start,puffs:puffs?.length||0};
    }
    return {verts:buffer,base,refresh,moving:!!(groups.length||sprites.length||fluid||particles),fluid:!!fluid};
  }
  return {maxArmor,heaterTypes,furnaceHeat,furnacePlan,fittedPlan,furnace,component,animate,emit,airborne};
})();
