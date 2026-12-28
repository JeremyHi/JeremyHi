import {trace} from './trace.ts'
import {projection} from './harbor'
import {blocks,type House,type buildCell} from './island-mesh'
import type {visibility} from './visibility'
import {pierEye} from './river'
import {activity} from './street-life'

const vertex=`#version 300 es
layout(location=0) in vec3 pos;
layout(location=1) in vec2 metres;
layout(location=2) in vec3 surface;
out vec2 uv;
out vec3 material;
out vec3 world;
${projection}
void main(){
  vec3 p=projectPoint(pos);
  gl_Position=vec4(p.xy*2.-p.z,p.z-2.*near.x,p.z);
  uv=metres;material=surface;world=pos;
}`
const fragment=`#version 300 es
precision highp float;
in vec2 uv;
in vec3 world,material;
uniform vec4 observer,sun;
out vec4 color;
float hash(vec2 v){return fract(sin(dot(v,vec2(22.3,68.4)))*4924.7);}
void main(){
  int k=int(material.x+.5);
  float id=material.y,day=sun.z,n=hash(vec2(id,9.)),haze=length(observer.xyz-world);
  float glow=0.;
  vec3 c=vec3(.62,.61,.59);
  if(k==1)c=vec3(.31,.45,.22)+.034*sin(uv.x*.031+uv.y*.083)*sin(uv.y*.024);
  if(k==2)c=vec3(.18,.35,.42)+.035*sin(uv.y*4.+sin(uv.x*.5));
  if(k>=3&&k<=5){
    vec3 wall=k==3?mix(vec3(.47,.29,.23),vec3(.76,.69,.56),n):
      k==4?mix(vec3(.46,.45,.43),vec3(.75,.74,.71),n):vec3(.24,.32,.39);
    vec2 bay=vec2(uv.x/(k==5?1.7:2.25),(uv.y-2.5)/(k==5?3.95:3.28));
    vec2 f=abs(fract(bay)-.5);
    float room=hash(floor(bay)+id);
    vec3 glass=mix(vec3(.1,.15,.19),vec3(.5,.64,.76),clamp(.18+world.y*.0025+.14*room,0.,1.));
    vec2 edge=(k==5?vec2(.47,.46):vec2(.29,.34))-f;
    // Integrate the edges across the pixel footprint to calm window
    // shimmer on receding walls, including the larger lobby windows.
    vec2 aa=clamp(.5*fwidth(bay),vec2(.012),vec2(.5));
    if(uv.y<6.)edge=vec2(.46,.4)-f;
    vec2 coverage=smoothstep(-aa,aa,edge);
    float pane=coverage.x*coverage.y;
    c=mix(wall,glass,pane);
    glow=pane*step(.71,room)*(.35+.6*n)*(1.-day);
    c=mix(c,mix(wall,glass,.35),smoothstep(360.,920.,haze));
    c*=.61+.39*smoothstep(2.,35.,world.y);
  }
  if(k==6)c=mix(vec3(.38,.39,.4),vec3(.66,.63,.58),n);
  if(k==7)c=vec3(.76,.67,.52);
  if(k==8)c=vec3(.67,.66,.64)-.08*step(.98,fract(uv.x*.57));
  if(k==9)c=abs(uv.y)<.075&&fract(uv.x/6.)<.52?vec3(.85,.72,.43):vec3(.26,.27,.28);
  if(k==10)c=vec3(.27,.29,.28)*(.8+.32*smoothstep(0.,.08,uv.x));
  if(k==11){c=mix(vec3(.95,.84,.59),vec3(.56,.58,.58),day);glow=1.-day;}
  if(k==12)c=vec3(.22,.23,.21);
  if(k==13)c=fract(uv.y*.82)<.55?vec3(.83,.82,.76):vec3(.26,.27,.28);
  if(k==16)c=vec3(.37,.44,.49);
  if(k==17){
    // Proxy coverage is controlled per source cell before submission.
    c=vec3(.40,.46,.51);
  }
  if(k==14)c=vec3(.26,.21,.15);
  if(k==15)c=mix(vec3(.14,.29,.12),vec3(.39,.51,.19),n);
  if(k==18)c=vec3(.06,.37,.68);
  if(k==19)c=vec3(.10,.22,.20);
  if(k==20){c=vec3(.17,.67,.38);glow=.25*(1.-day);}
  if(k==21){
    // Enameled curb regulation placard, with arrows below the red header.
    vec2 p=vec2(uv.x/.38,(uv.y-4.65)/.56);
    c=vec3(.88,.87,.79);
    if(p.y>.73||abs(p.y-.20)<.018)c=vec3(.73,.08,.06);
    if(abs(p.x-.5)<.39&&p.y>.32&&p.y<.68&&fract(p.y*12.)<.41)c=vec3(.13,.2,.18);
  }
  if(k==22){
    vec2 p=vec2(uv.x-.33,uv.y-5.61);
    float rim=max(abs(p.x),abs(p.y));
    c=rim>.27?vec3(.91,.57,.075):vec3(.06,.065,.07);
    float fingers=step(.54,fract((p.x+.14)*16.));
    bool palm=abs(p.x)<.116&&p.y>-.154&&p.y<.05+.136*fingers;
    if(palm||length(p-vec2(.13,.0))<.06){c=vec3(1.,.29,.06);glow=.37;}
  }
  if(k==23)c=vec3(.80,.46,.055);
  if(k==24){
    float rib=smoothstep(.53,.85,fract(uv.x*15.));
    c=uv.y>3.51||uv.y<2.77?vec3(.09,.12,.12):mix(vec3(.06,.11,.10),vec3(.16,.25,.20),rib);
  }
  float shade=material.z;
  if(k>=3&&k<=5){
    vec3 normal=normalize(cross(dFdx(world),dFdy(world)));
    shade*=.78+.35*max(0.,dot(normal,vec3(cos(sun.y),.0,sin(sun.y))));
  }
  c*=shade*mix(vec3(.19,.23,.34),vec3(1.,.99,.98),day);
  c+=glow*vec3(1.,.74,.42);
  vec3 mist=mix(vec3(.056,.095,.16),vec3(.70,.79,.87),day);
  float fog=.66*smoothstep(700.,2250.,haze)+.34*smoothstep(2100.,5400.,haze);
  mist=mix(mist,mix(vec3(.045,.065,.115),vec3(.59,.71,.78),day),smoothstep(3000.,8200.,haze));
  color=vec4(mix(c,mist,fog),1.);
}`

type Batch=ReturnType<typeof buildCell>
type Link=(v:string,f:string)=>WebGLProgram
export const islandShaders=[vertex,fragment] as const

export function island(gl:WebGL2RenderingContext,link:Link,visible:ReturnType<typeof visibility>,invalidate:()=>void,
  run:(work:()=>Promise<void>)=>Promise<void>,limit=Infinity){
  let program:WebGLProgram|undefined,worker:Worker|undefined
  const path='/assets/scenes/island/'
  const moving=activity(gl,link,visible.sees)
  const multi=gl.getExtension('WEBGL_multi_draw')
  function upload({mesh:{data,...mesh},proxies,routes,buildings}:Batch){
    program??=link(vertex,fragment)
    const vao=gl.createVertexArray(),buffer=gl.createBuffer()
    gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
    gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW)
    for(const [i,n,offset] of [[0,3,0],[1,2,12],[2,3,20]]){
      gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,32,offset)
    }
    gl.bindVertexArray(null)
    const grid=new Map<number,House[]>()
    for(const house of buildings){
      const pts=house[3]
      let x=Infinity,X=-Infinity,z=Infinity,Z=-Infinity
      for(let j=0;j<pts.length;j+=2){
        x=Math.min(x,pts[j]);X=Math.max(X,pts[j]);z=Math.min(z,pts[j+1]);Z=Math.max(Z,pts[j+1])
      }
      for(let i=Math.floor(x/40);i<=X/40;i++)for(let j=Math.floor(z/40);j<=Z/40;j++){
        const key=i*2048+j
        if(!grid.has(key))grid.set(key,[])
        grid.get(key)!.push(house)
      }
    }
    return {mesh,proxies,vao,routes,grid,bytes:data.byteLength,dispose(){gl.deleteBuffer(buffer);gl.deleteVertexArray(vao)}}
  }
  const cache=new Map<string,ReturnType<typeof upload>>(),pending=new Map<string,Promise<void>>()
  const callbacks=new Map<string,(data:Batch|undefined)=>void>()
  let manifest:Promise<Set<string>>|undefined,known=new Set<string>(),focus='',wanted=new Set<string>()
  let queued=false
  function refresh(){
    if(queued)return
    queued=true
    requestAnimationFrame(()=>{queued=false;invalidate()})
  }
  let disposed=false
  function dispose(){
    disposed=true
    wanted.clear()
    worker?.terminate()
    for(const done of callbacks.values())done(undefined)
  }
  async function request(key:string){
    try{await run(async()=>{
      if(disposed||!wanted.has(key)||gl.isContextLost())return
      const response=await fetch(path+key+'.json')
      if(!response.ok)throw Error(key)
      const cell=await response.json()
      if(!wanted.has(key))return
      if(!worker){
        worker=new Worker(new URL('./island-worker.ts',import.meta.url),{type:'module'})
        worker.onmessage=({data})=>callbacks.get(data.key)?.(data)
        worker.onerror=()=>{
          trace?.mark('tile worker error')
          for(const done of callbacks.values())done(undefined)
          worker?.terminate();worker=undefined
        }
      }
      const batch=await new Promise<Batch|undefined>(done=>{
        callbacks.set(key,done);worker!.postMessage({cell,key})
      })
      if(batch&&wanted.has(key)&&!gl.isContextLost()){
        let bytes=batch.mesh.data.byteLength
        for(const tile of cache.values())bytes+=tile.bytes
        trace?.mark('tile mesh',{key,bytes:batch.mesh.data.byteLength,totalIfLoaded:bytes,accepted:bytes<=limit})
        if(bytes<=limit){cache.set(key,upload(batch));refresh()}
      }
    })}catch{console.warn('Could not load Manhattan tile',key)}
    finally{callbacks.delete(key);pending.delete(key)}
  }
  const keyAt=(x:number,z:number)=>Math.floor(x/640)+'_'+Math.floor(z/640)
  async function prefetch(position:number[]){
    const [x,,z]=position
    const key=position===pierEye?'':keyAt(x,z)
    if(disposed||key===focus)return
    focus=key
    const i=Math.floor(x/640),j=Math.floor(z/640)
    wanted=new Set()
    if(key)wanted.add('horizon')
    if(key)for(let r=0;r<=(Number.isFinite(limit)?1:2);r++)for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++)wanted.add((i+a)+'_'+(j+b))
    for(const [k,item] of cache)if(!wanted.has(k)){item.dispose();cache.delete(k)}
    if(!key){worker?.terminate();worker=undefined;for(const done of callbacks.values())done(undefined);return}
    try{
      known=await(manifest??=fetch(path+'index.json').then(async r=>new Set<string>(await r.json())))
      for(const k of wanted)if((known.has(k)||k==='horizon')&&!cache.has(k)&&!pending.has(k))pending.set(k,request(k))
      await Promise.all(pending.values())
    }catch{manifest=undefined;console.warn('Island unavailable')}
  }
  function hit(x:number,y:number,z:number,r=2.6){
    const k=keyAt(x,z)
    if(z>1500&&y<480&&known.has(k)&&!cache.has(k))return true
    for(const {grid} of cache.values()){
      for(let i=Math.floor((x-r)/40);i<=(x+r)/40;i++)for(let j=Math.floor((z-r)/40);j<=(z+r)/40;j++){
        const batch=grid.get(i*2048+j)
        if(batch?.some(h=>blocks(h,x,y,z,r)))return true
      }
    }
    return false
  }
  function draw(view:number[],eye:number[],near:number[],sun:number[]){
    if(!program||!cache.size)return
    gl.useProgram(program)
    gl.uniform4fv(gl.getUniformLocation(program,'camera'),view)
    gl.uniform4fv(gl.getUniformLocation(program,'observer'),eye)
    gl.uniform2fv(gl.getUniformLocation(program,'near'),near)
    gl.uniform4fv(gl.getUniformLocation(program,'sun'),sun)
    for(const {mesh,proxies,vao} of cache.values()){
      const skip=proxies?(i:number)=>!!proxies[i]&&cache.has(proxies[i]):undefined
      const {starts,counts}=visible.select(mesh,undefined,true,undefined,skip)
      if(!starts.length)continue
      gl.bindVertexArray(vao)
      if(multi)multi.multiDrawArraysWEBGL(gl.TRIANGLES,starts,0,counts,0,starts.length)
      else starts.forEach((start,i)=>gl.drawArrays(gl.TRIANGLES,start,counts[i]))
    }
    gl.bindVertexArray(null)
  }
  return {draw,hit,prefetch,dispose,life:(eye:number[],view:number[],near:number[],seconds:number,day:number,hour:number)=>
    moving(eye,view,near,seconds,day,cache.values(),hour)}
}
