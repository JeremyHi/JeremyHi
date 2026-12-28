import {trace} from './trace.ts'
// Detail tiles are only resident at street level. The permanent city mesh
// supplies depth, collision, shadows and the silhouette even on a failed fetch.
import {pack,packedStride} from './mesh'
import {tiles,type visibility} from './visibility'
import {projection} from './harbor'
import {pierEye} from './river'
type Shop=[number,number,number,number,string,number,string,string]
const vertex=`#version 300 es
layout(location=0) in vec3 pos;
layout(location=1) in vec2 texcoord;
out vec2 uv;
${projection}
void main(){
  vec3 p=projectPoint(pos);
  gl_Position=vec4(p.xy*2.-p.z,p.z-2.*near.x,p.z);
  uv=texcoord;
}`
const fragment=`#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D atlas;
uniform float daylight;
out vec4 color;
void main(){
  vec3 c=texture(atlas,uv).rgb;
  float glow=smoothstep(.48,.98,c.r);
  color=vec4(c*mix(.27+.67*glow,.85,daylight),1.);
}`

// One original shopfront per atlas cell. Typography and colors are illustrative.
// Doors, lintels, projecting shades and kick plates sit at distinct depths.
function paint(c:CanvasRenderingContext2D,name:string,bin:number){
  const cafe=/COFFEE|CAF[EÉ]|BAK|CREAM|TEA |BAGEL|ESPRESSO|PASTRY|DONUT/.test(name)
  const pizza=/PIZZA|TRATTORIA|OSTERIA/.test(name)
  const retail=/MART|MARKET|DELI|GROCERY|ELEVEN|FOODS/.test(name)
  const trim=pizza?'#722a21':cafe?'#174243':['#24403d','#3d2b29','#1c2834','#5f2720','#222324'][bin%5]
  const rect=(x:number,y:number,w:number,h:number,col:string)=>{
    c.fillStyle=col;c.fillRect(x,y,w,h)
  }
  rect(0,0,512,256,trim)
  rect(6,4,500,2,'#ae8962')
  rect(6,49,500,2,'#ae8962')
  c.textAlign='center';c.fillStyle='#ffe7c3'
  c.font=cafe?'italic bold 30px Georgia':pizza?'bold 24px Georgia':bin%2?'bold 26px Georgia':'bold 24px Arial'
  c.fillText(name,256,36,456)
  for(let i=0;i<5;i++){
    const x=13+98*i,h=i===2?181:148
    rect(x-3,65,94,h+6,'#111517')
    const glass=c.createLinearGradient(x,65,x+72,215)
    glass.addColorStop(0,'#546069');glass.addColorStop(.42,'#272629');glass.addColorStop(1,'#161819')
    c.fillStyle=glass;c.fillRect(x,68,88,h)
    if(cafe){
      rect(x,153,88,62,'#654537')
      for(let q=0;q<5;q++)rect(x+q*18,158,2,55,'#95694d')
      rect(x,151,88,5,'#e9d4a7')
      if(i%2){
        rect(x+6,116,76,34,'#1a2220')
        for(let q=0;q<5;q++)rect(x+12,121+q*5,32+q%3*9,1,'#dfcfac')
      }else{
        rect(x+7,133,72,17,'#a6b1b0')
        for(let q=0;q<5;q++)rect(x+10+q*14,140,10,9,'#d5ab70')
      }
    }else if(!retail&&(pizza||bin%3)){
      rect(x,138,88,50,'#553027')
      for(let q=0;q<4;q++)rect(x+q*22,141,1,43,'#2d1c18')
      rect(x+4,167,80,5,'#cb985c')
      rect(x+42,171,4,46,'#171313')
      for(const u of [10,66]){
        rect(x+u,159,13,44,'#241f1c')
        rect(x+u+2,161,9,12,'#946b49')
      }
      rect(x+41,153,6,14,'#ebd9ac')
      rect(x+43,149,2,5,'#fff6cf')
    }else for(let j=0;j<3;j++){
      const y=146+j*26
      rect(x,y,88,3,'#654937')
      for(let k=0;k<8;k++)rect(x+4+k*10,y-7-((bin+k*j)%9),6,8,k%3?'#644836':'#b38752')
    }
    const glow=c.createRadialGradient(x+44,110,1,x+44,110,53)
    glow.addColorStop(0,'#ffd89599');glow.addColorStop(1,'#f6973400')
    c.fillStyle=glow;c.fillRect(x,68,88,100)
    rect(x+43,68,2,38,'#181614');rect(x+34,105,20,5,'#fff0bd')
    // Reflected sky at the transom and a shadow under the awning.
    const sky=c.createLinearGradient(x,68,x+20,195)
    sky.addColorStop(0,'#10151dbb');sky.addColorStop(.2,'#bad9ef42');sky.addColorStop(1,'#bad9ef00')
    c.fillStyle=sky;c.fillRect(x,68,88,126)
    rect(x,85,88,4,'#181818');rect(x,68,3,h,'#a4acb05e')
    // Street reflections stop at the mullions. Alternate broad stone
    // piers and thin strips of sky across the upper glazing.
    const shift=(bin+i*37)%42
    rect(x+shift,89,19,115,'#a7bdcb19')
    rect(x+shift+20,89,3,115,'#c5ddf42b')
    rect(x+2,69,84,7,'#00000055')
    rect(x+84,89,4,116,'#080e18aa')
    if(i===2){
      rect(x+9,108,25,33,'#d4c9b3')
      for(let j=0;j<4;j++)rect(x+12,113+j*6,18-j%2*6,2,'#403c35')
      rect(x+53,121,29,14,'#132425')
      c.font='bold 10px Arial';c.fillStyle='#faab77';c.fillText('OPEN',x+67,132,26)
    }else if(!cafe&&bin%3===1){
      rect(x+9,94,66,41,'#9a4e31')
      c.font='bold 15px Georgia';c.fillStyle='#fff3dc';c.fillText(retail?'FRESH':'LUNCH',x+42,120,62)
    }
    if(i===2){rect(x,207,88,42,trim);rect(x+72,151,4,35,'#daa96e')}
    else rect(x,224,88,2,'#997755')
  }
  rect(0,52,512,11,trim)
  if(cafe||pizza||bin%4===0){
    for(let i=0;i<20;i++)rect(26*i,52,13,11,'#edd9b7')
  }
  rect(0,62,512,2,'#151312')
  for(let i=0;i<2;i++){
    const x=18+i*467
    rect(x,1,8,6,'#162027');rect(x-1,7,10,2,'#efd59c')
  }
  rect(0,246,512,4,'#10151999')
}

export const districtShaders=[vertex,fragment] as const

export function district(gl:WebGL2RenderingContext,link:(a:string,b:string)=>WebGLProgram,
  visible:ReturnType<typeof visibility>,invalidate:()=>void,
  run:(work:()=>Promise<void>)=>Promise<void>,limit=Infinity){
  let program:WebGLProgram|undefined
  const filter=gl.getExtension('EXT_texture_filter_anisotropic')
  const sharpness=filter?Math.min(4,gl.getParameter(filter.MAX_TEXTURE_MAX_ANISOTROPY_EXT)):1
  function upload(shops:Shop[]){
    program??=link(vertex,fragment)
    const canvas=document.createElement('canvas'),cols=Math.min(4,shops.length),rows=Math.ceil(shops.length/cols)
    const scale=Number.isFinite(limit)?.5:1
    canvas.width=512*cols*scale;canvas.height=256*rows*scale
    // Reserve the full mip chain plus the 30 packed vertices per sign.
    const bytes=Math.ceil(canvas.width*canvas.height*16/3)+shops.length*30*packedStride
    let used=0
    for(const tile of resident.values())used+=tile.bytes
    trace?.mark('storefront atlas',{bytes,totalIfLoaded:used+bytes,accepted:used+bytes<=limit})
    if(used+bytes>limit)return
    const ctx=canvas.getContext('2d')!,vertices:number[]=[]
    shops.forEach(([x,z,X,Z,name,bin],i)=>{
      const col=i%cols,row=Math.floor(i/cols)
      ctx.setTransform(scale,0,0,scale,512*col*scale,256*row*scale)
      paint(ctx,name,bin)
      const length=Math.hypot(X-x,Z-z),nx=(Z-z)/length,nz=(x-X)/length
      function panel(top:number,bottom:number,d:number,D=d){
        for(const k of [0,1,2,2,1,3]){
          const u=k%2,v=k<2?top:bottom,depth=k<2?d:D
          vertices.push((u?X:x)+depth*nx,6.18-3.76*v/256,(u?Z:z)+depth*nz,
            (col+.004+.992*u)/cols,(row+Math.max(1,Math.min(255,v))/256)/rows,0,0,0,0,1,0,0)
        }
      }
      panel(0,52,.16);panel(52,59,.16,.86);panel(59,63,.86)
      panel(62,256,.065);panel(218,223,.13)
    })
    const {data,...mesh}=tiles(pack([vertices]),24),vao=gl.createVertexArray(),buffer=gl.createBuffer(),tex=gl.createTexture()
    gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
    gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW)
    for(const i of [0,1]){
      gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3-i,gl.FLOAT,false,packedStride,i*12)
    }
    gl.bindVertexArray(null)
    gl.activeTexture(gl.TEXTURE13);gl.bindTexture(gl.TEXTURE_2D,tex)
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,canvas)
    for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
    if(filter)gl.texParameterf(gl.TEXTURE_2D,filter.TEXTURE_MAX_ANISOTROPY_EXT,sharpness)
    gl.generateMipmap(gl.TEXTURE_2D);gl.activeTexture(gl.TEXTURE0)
    canvas.width=canvas.height=0
    return {mesh,vao,tex,bytes,dispose(){gl.deleteTexture(tex);gl.deleteBuffer(buffer);gl.deleteVertexArray(vao)}}
  }
  const resident=new Map<string,NonNullable<ReturnType<typeof upload>>>(),pending=new Map<string,Promise<void>>()
  const path='/assets/scenes/district/',extension='/assets/scenes/island/'
  let extra:Promise<string[]>|undefined
  let index:Promise<string[]>|undefined,cell='',wanted=new Set<string>()
  // Let a frame reach the screen between canvas rasterizations. Recheck
  // residency after waiting, as the viewer can travel several cells meanwhile.
  let uploads=Promise.resolve()
  let disposed=false
  async function load(key:string){
    try{await run(async()=>{
      if(!wanted.has(key)||gl.isContextLost())return
      const response=await fetch((key.startsWith('shop')?extension:path)+key+'.json')
      if(!response.ok)throw Error(key)
      const shops:Shop[]=await response.json()
      const task=uploads.then(async()=>{
        if(!wanted.has(key))return
        await new Promise<void>(done=>requestAnimationFrame(()=>done()))
        if(wanted.has(key)&&shops.length&&!gl.isContextLost()){
          const tile=upload(shops)
          if(tile)resident.set(key,tile)
        }
      })
      uploads=task.catch(()=>{})
      await task
    })}catch{console.warn('Skipped storefront tile',key)}
    finally{
      pending.delete(key)
      if(!pending.size&&resident.size)invalidate()
    }
  }
  async function prefetch(position:number[]){
    const [x,y,z]=position
    const i=Math.floor(x/128),j=Math.floor(z/128)
    const next=position!==pierEye&&y<90&&z<19700?i+'_'+j:''
    if(disposed||next===cell)return
    cell=next
    wanted=new Set()
    if(next)for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){
      wanted.add(a+'_'+b);wanted.add('shop'+a+'_'+b)
    }
    for(const [key,item] of resident)if(!wanted.has(key)){item.dispose();resident.delete(key)}
    if(!next)return
    try{
      const keys:string[]=z<1800?await(index??=fetch(path+'index.json').then(r=>r.json())):[]
      const more:string[]=z>1050?await(extra??=fetch(extension+'shops.json').then(r=>r.json())):[]
      if(disposed||next!==cell)return
      const available=new Set([...keys,...more.map(k=>'shop'+k)])
      for(const key of [next,'shop'+next,...wanted])if(available.has(key)&&!resident.has(key)&&!pending.has(key))pending.set(key,load(key))
      await Promise.all(pending.values())
    }catch{extra=index=undefined;console.warn('District index unavailable')}
  }
  function draw(view:number[],eye:number[],near:number[],day:number){
    if(!program||!resident.size)return
    gl.useProgram(program)
    gl.uniform4fv(gl.getUniformLocation(program,'camera'),view)
    gl.uniform4fv(gl.getUniformLocation(program,'observer'),eye)
    gl.uniform2fv(gl.getUniformLocation(program,'near'),near)
    gl.uniform1f(gl.getUniformLocation(program,'daylight'),day)
    gl.uniform1i(gl.getUniformLocation(program,'atlas'),13)
    gl.activeTexture(gl.TEXTURE13)
    for(const {mesh,vao,tex} of resident.values()){
      const {starts,counts}=visible.select(mesh)
      if(!starts.length)continue
      gl.bindVertexArray(vao);gl.bindTexture(gl.TEXTURE_2D,tex)
      starts.forEach((first,i)=>gl.drawArrays(gl.TRIANGLES,first,counts[i]))
    }
    gl.bindVertexArray(null);gl.activeTexture(gl.TEXTURE0)
  }
  return {draw,prefetch,dispose(){disposed=true;wanted.clear()}}
}
