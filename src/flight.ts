import { geometry, windOffsets } from './geometry'
import { vertex, fragment } from './materials'
import { orbitControls } from './orbit'
import { sceneDrag } from './scene-drag'
const band = document.querySelector<HTMLElement>('.scene-drag')
const drag = band ? sceneDrag(band) : undefined
const canvas = document.querySelector<HTMLCanvasElement>('#flight')!
const root = document.documentElement
const modes = document.querySelectorAll<HTMLButtonElement>('[data-mode]')
const motion = document.querySelector<HTMLButtonElement>('#motion')!
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let paused = false
try { paused = localStorage.getItem('paused') === 'true' } catch {}
function remember(key:string, value:string) {
  try { localStorage.setItem(key,value) } catch {}
}

const alpine=document.querySelector<HTMLDialogElement>('#alpine')
const orbit=alpine?orbitControls(alpine):undefined
const enter=document.querySelector<HTMLButtonElement>('#explore-mountains')
let busy=false

async function createRenderer(gl:WebGL2RenderingContext){
  const program=gl.createProgram()!
  for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]] as const){
    const shader=gl.createShader(type)!
    gl.shaderSource(shader,source)
    gl.compileShader(shader)
    gl.attachShader(program,shader)
    gl.deleteShader(shader)
  }
  const parallel=gl.getExtension('KHR_parallel_shader_compile')
  gl.linkProgram(program)
  while(parallel&&!gl.isContextLost()&&!gl.getProgramParameter(program,parallel.COMPLETION_STATUS_KHR)){
    await new Promise(requestAnimationFrame)
  }
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)){
    throw Error(gl.getProgramInfoLog(program)+' '+gl.getAttachedShaders(program)?.map(s=>gl.getShaderInfoLog(s)).join(' '))
  }
  gl.useProgram(program)
  const uniform=(name:string)=>gl.getUniformLocation(program,name)
  const parallax=uniform('parallax'), clock=uniform('time'), scale=uniform('scale'), pass=uniform('pass'), sway=uniform('sway')
  // Software WebGL shares CPU time with input and layout. Start with
  // the lighter mesh and a smaller buffer on these renderers.
  const debug=gl.getExtension('WEBGL_debug_renderer_info')
  const software=!!debug && /swiftshader|llvmpipe|software rasterizer/i.test(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL))
  const small=software||innerWidth<800||matchMedia('(pointer: coarse)').matches
  const samples=uniform('samples')
  const anisotropy=gl.getExtension('EXT_texture_filter_anisotropic')
  const filterLimit=anisotropy?Math.min(4,gl.getParameter(anisotropy.MAX_TEXTURE_MAX_ANISOTROPY_EXT)):1
  const cache=new Map<string,Promise<WebGLTexture>>()
  const units=['albedo','field','flow','vapor','slopes','relief','exposure','strata','wisps','southWall','understory']
  const volume=(unit:number)=>unit===2||unit===3||unit===8
  units.forEach((name,i)=>gl.uniform1i(uniform(name),i))
  gl.uniform1i(uniform('software'),Number(software))
  gl.uniform1i(uniform('samples'),software?2:small?4:8)
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE)

  function texture(name:string,unit:number){
    const saved=cache.get(name)
    if(saved)return saved
    const img=new Image()
    img.decoding='async'
    img.src='/assets/scenes/'+name
    const pending=img.decode().then(()=>{
      if(gl.isContextLost())throw Error('Lost WebGL context')
      const tex=gl.createTexture()!
      const target=volume(unit)?gl.TEXTURE_3D:gl.TEXTURE_2D
      gl.activeTexture(gl.TEXTURE0+unit)
      gl.bindTexture(target,tex)
      if(volume(unit)){
        // The offline baker stacks volume slices in a lossless PNG.
        const rows=unit===8?32:64
        gl.pixelStorei(gl.UNPACK_IMAGE_HEIGHT,rows)
        gl.texImage3D(target,0,gl.RGBA8,img.width,rows,img.height/rows,0,gl.RGBA,gl.UNSIGNED_BYTE,img)
        gl.pixelStorei(gl.UNPACK_IMAGE_HEIGHT,0)
        gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
      }else{
        const color=unit===0||unit===5||unit===7||unit===9
        const levels=color?1+Math.floor(Math.log2(Math.max(img.width,img.height))):1
        gl.texStorage2D(target,levels,gl.RGBA8,img.width,img.height)
        gl.texSubImage2D(target,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,img)
        for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])
          gl.texParameteri(target,axis,unit===7?gl.REPEAT:gl.CLAMP_TO_EDGE)
        if(color){
          if(anisotropy&&!small)gl.texParameterf(target,anisotropy.TEXTURE_MAX_ANISOTROPY_EXT,filterLimit)
          gl.generateMipmap(target)
          gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
        }else{
          gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
          gl.texParameteri(target,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
        }
      }
      return tex
    }).catch(error=>{cache.delete(name);throw error})
    cache.set(name,pending)
    return pending
  }

  function upload({vertices,indices}:ReturnType<typeof geometry>){
    const vao=gl.createVertexArray()
    gl.bindVertexArray(vao)
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0,4,gl.FLOAT,false,16,0)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer())
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW)
    gl.bindVertexArray(null)
    return {vao,count:indices.length}
  }

  const meshes=new Map<boolean,ReturnType<typeof upload>>()
  const bend=new Float32Array(20),velocity=new Float32Array(20)
  let quality=0
  function adjust(delta:number){
    const next=Math.max(0,Math.min(5,quality+delta))
    if(next===quality)return
    quality=next
    gl.uniform1i(samples,software?2:Math.max(2,(small?4:8)-quality*2))
  }
  function resize(explore:boolean,dark:boolean){
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h)return
    const budget=software?250000:dark?(small?1650000:3600000):explore?(small?1700000:4000000):(small?750000:2200000)
    const ceiling=software?1:dark?2.25:explore?2.5:small?1.35:1.5
    const ratio=Math.min(devicePixelRatio,ceiling,Math.sqrt(budget/(w*h)))*.86**Math.max(0,quality-1)
    if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
      canvas.width=Math.round(w*ratio)
      canvas.height=Math.round(h*ratio)
      gl.viewport(0,0,canvas.width,canvas.height)
    }
    return {w,h}
  }
  const reliefWeight=uniform('reliefWeight')
  const camera=uniform('cameraOrbit')
  const initialCamera=new Float32Array([0,0,5,1])
  gl.enable(gl.DEPTH_TEST)
  gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
  async function prepare(dark:boolean){
    const compact=matchMedia('(max-width:799px),(pointer:coarse)').matches
    const name=dark?(compact||gl.getParameter(gl.MAX_TEXTURE_SIZE)<3840?'foliage-compact.webp':'foliage-large.webp'):(compact?'light-small.webp':'light-still.webp')
    const names=dark?[name,'canopy.png',null,'vapor.png']:[name,'range.png','air.png','vapor.png','slopes.png',null,null,null,'wisps.png']
    if(dark)names[units.indexOf('understory')]='understory.png'
    const maps=await Promise.all(names.map((filename,i)=>filename?texture(filename,i):null))
    let detailFade=0
    // The original view can render immediately while the hidden faces load.
    if(!dark&&gl.getParameter(gl.MAX_TEXTURE_SIZE)>=3200){
      Promise.all([texture('relief.webp',5),texture('exposure.png',6),texture('strata.webp',7),texture('aconcagua.webp',9)]).then(([tex,mask,detail,wall])=>{
        maps[5]=tex
        maps[6]=mask
        maps[7]=detail
        maps[9]=wall
        if((paused||reduced.matches)&&explore)explore(time,0)
      }).catch(err=>console.warn('Using base terrain shading',err))
    }
    if(!meshes.has(dark))meshes.set(dark,upload(geometry(dark,small)))
    const mesh=meshes.get(dark)!
    return (time:number,dt:number,offset=0)=>{
      const size=resize(!!explore||!!orbit?.returning,dark)
      if(!size)return
      const {w,h}=size
      maps.forEach((tex,i)=>{
        if(!tex)return
        gl.activeTexture(gl.TEXTURE0+i)
        gl.bindTexture(volume(i)?gl.TEXTURE_3D:gl.TEXTURE_2D,tex)
      })
      const still=paused||reduced.matches
      if(!dark){
        if(maps[5])detailFade=still?1:Math.min(1,detailFade+dt*3)
        gl.uniform1f(reliefWeight,detailFade)
        gl.uniform4fv(camera,orbit?.step(dt,still,w/h)??initialCamera)
      }
      const aspect=(dark?3887/2591:3556/2423)*h/w
      const margin=dark?1.012:1.045
      gl.uniform2f(scale,margin*Math.max(1,aspect),margin*Math.max(1,1/aspect))
      // Horizontal translation in projected units. Use CSS pixels so
      // changing the drawing buffer resolution never moves the camera.
      const gain=dark?Math.min(29, w*.049):Math.min(39, w*.060)
      gl.uniform1f(parallax,2*gain*offset/w)
      gl.uniform1f(clock,time)
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
      if(dark){
        // Per-blade damped oscillators under a common traveling gust.
        for(let id=1;id<=windOffsets.length;id++){
          const phase=time*1.35+windOffsets[id-1]
          const gust=.060*Math.sin(phase)+.024*Math.sin(time*2.3+id*.63)
          const lift=.025*Math.cos(phase)+.014*Math.sin(time*2.8+id*1.7)
          for(let step=0;step<3;step++)for(let axis=0;axis<2;axis++){
            const i=2*id+axis
            const force=axis===0?gust:lift
            velocity[i]+=(force-(4+id%4)*bend[i]-2.4*velocity[i])*dt/3
            bend[i]+=velocity[i]*dt/3
          }
        }
        gl.uniform2fv(sway,bend)
        gl.enable(gl.BLEND)
      }
      gl.uniform1i(pass,Number(dark))
      gl.bindVertexArray(mesh.vao)
      gl.drawElements(gl.TRIANGLES,mesh.count,gl.UNSIGNED_INT,0)
      gl.bindVertexArray(null)
      if(dark){
        gl.depthMask(false)
        gl.uniform1i(pass,2)
        gl.drawArrays(gl.LINES,0,2*Math.min(quality?700:1800,Math.round(w*h/670)))
        gl.depthMask(true)
        gl.disable(gl.BLEND)
      }
    }
  }
  return {prepare,adjust}
}
let renderer:Awaited<ReturnType<typeof createRenderer>>|undefined
let explore:typeof draw
let stable=0,due=0
let draw:((t:number,dt:number,offset?:number)=>void)|undefined
let version=0,frame=0,last=0,time=0,slow=0
let target=root.dataset.scene||'light'
function label(){
  motion.hidden=!draw||reduced.matches
  motion.classList.toggle('paused',paused)
  motion.textContent=(paused?'Play':'Pause')+' · '+(root.dataset.scene==='dark'?'Rainforest':'Mountain flight')
}
function tick(now:number){
  if(reduced.matches){select(target);return}
  if((!draw&&!explore)||paused||document.hidden)return
  const delta=now-last
  // Carry fractional frame time forward on 90 and 144 Hz displays.
  const fullRate=explore||orbit?.returning||root.dataset.scene==='dark'
  const period=1000/(fullRate?60:30)
  if(now>=due-1){
    due=Math.max(due+period,now+1)
    const dt=Math.min(.066,delta/1000)
    time+=dt
    ;(explore??draw)?.(time,dt,drag?.sample(now))
    last=now
    // A steady 30 Hz browser clock cannot gain frames from fewer pixels.
    const capped=fullRate&&Math.abs(delta-1000/30)<1.2
    const late=!capped&&delta>(fullRate?25:54)
    slow=late?slow+1:Math.max(0,slow-1)
    stable=late?0:stable+1
    if(slow>9){renderer?.adjust(1);slow=0}
    if(stable>=240){renderer?.adjust(-1);stable=0}
  }
  frame=requestAnimationFrame(tick)
}
let switching=false
let scrollTimer=0
function syncDrag(){
  const enabled=!!draw&&!switching&&!paused&&!reduced.matches&&!document.hidden
  drag?.setEnabled(enabled&&target==='light')
  if(enter)enter.hidden=switching||target!=='light'||!renderer||(!draw&&!reduced.matches)
}
function play(){
  syncDrag()
  cancelAnimationFrame(frame)
  last=performance.now()
  due=last+1000/(explore||orbit?.returning||root.dataset.scene==='dark'?60:30)
  if((!scrollTimer||explore)&&!paused&&(draw||explore)&&!reduced.matches&&!document.hidden)frame=requestAnimationFrame(tick)
}
let transition:ViewTransition|undefined
async function select(scene:string,animate=false){
  if(alpine?.open)alpine.close()
  explore=undefined
  orbit?.reset()
  const ticket=++version
  switching=true
  syncDrag()
  target=scene
  if(!animate)modes.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===scene)))
  const dark=scene==='dark'
  let next:typeof draw
  try{if(!reduced.matches)next=await renderer?.prepare(dark)}
  catch(err){console.warn('Static background',err)}
  if(ticket!==version)return
  function apply(){
    if(ticket!==version)return
    draw=reduced.matches?undefined:next
    root.dataset.scene=scene
    modes.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===scene)))
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content',dark?'#09271e':'#d6efff')
    canvas.hidden=!draw
    draw?.(time,0)
    label()
    play()
  }
  // Clear a held offset before the outgoing scene is captured.
  if(animate&&drag&&!paused)draw?.(time,0)
  transition?.skipTransition()
  if(!animate||reduced.matches){
    apply()
  }else if(document.startViewTransition){
    transition=document.startViewTransition(apply)
    await transition.finished
  }else{
    await document.body.animate([{opacity:1},{opacity:.15}],{duration:180,fill:'forwards'}).finished.then(a=>a.cancel())
    if(ticket!==version)return
    apply()
    await document.body.animate([{opacity:.15},{opacity:1}],{duration:240}).finished
  }
  if(ticket===version){
    switching=false
    syncDrag()
  }
}
let generation=0
async function init(){
  const ticket=++generation
  try{
    const gl=canvas.getContext('webgl2',{antialias:false,powerPreference:'low-power'})
    const ready=gl?await createRenderer(gl):undefined
    if(ticket!==generation)return
    renderer=ready
  }catch(err){console.warn(err);renderer=undefined}
  select(target)
}
canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();generation++;renderer=undefined;select(target)})
canvas.addEventListener('webglcontextrestored',init)
modes.forEach(b=>b.onclick=()=>{
  const scene=b.dataset.mode!
  if(scene!==target){remember('scene',scene);select(scene,true)}
})
document.querySelector<HTMLElement>('.modes')!.hidden=false
motion.onclick=()=>{
  paused=!paused
  remember('paused',String(paused))
  label()
  play()
  if(paused&&drag)draw?.(time,0)
}
reduced.addEventListener('change',()=>select(target))
document.addEventListener('visibilitychange',play)
// Leave the last frame in place during touch scrolling, including momentum.
// Restart the clock without changing the user's pause or gesture settings.
const touch=matchMedia('(pointer: coarse)')
window.addEventListener('scroll',()=>{
  if(!touch.matches||!draw||paused||explore)return
  cancelAnimationFrame(frame)
  clearTimeout(scrollTimer)
  scrollTimer=window.setTimeout(()=>{
    scrollTimer=0
    play()
  },150)
},{passive:true})
new ResizeObserver(()=>{if(paused&&!explore)draw?.(time,0)}).observe(canvas)
// Opening hands the live camera to the visitor. Only the reduced-motion
// fallback needs to load the geometry on demand.
if(enter&&alpine&&orbit){
  const title=enter.querySelector('span')!
  async function openViewer(){
    if(!renderer||!enter||enter.hidden||busy||!alpine||alpine.open||target!=='light')return
    const ticket=version
    busy=true
    try{
      const ready=draw??await renderer.prepare(false)
      if(ticket!==version||enter.hidden)return
      explore=ready
      slow=stable=0
      alpine.showModal()
      canvas.hidden=false
      explore(time,0,drag?.sample(performance.now()))
      play()
      title.textContent='Explore mountains'
    }catch(error){
      console.warn('Could not open mountains',error)
      title.textContent='Retry mountains'
    }finally{busy=false}
  }
  // Paused and reduced-motion visitors get direct manipulation only.
  function manualFrame(){
    if(!explore||(!paused&&!reduced.matches)||framePending)return
    framePending=true
    requestAnimationFrame(()=>{
      framePending=false
      explore?.(time,0)
    })
  }
  let framePending=false
  for(const type of ['click','pointermove','pointerup','pointercancel','wheel','keydown'])alpine.addEventListener(type,manualFrame)
  window.addEventListener('resize',manualFrame)
  enter.onclick=openViewer
  document.addEventListener('click',event=>{
    if(enter.hidden||!(event.target instanceof Element)||window.getSelection()?.toString())return
    const onScenery=event.target.matches('.landing,.main-content,.home-page,.scene-slot,.hero')
    const onSide=(event.clientX<innerWidth*.29||event.clientX>innerWidth*.71)&&event.target.matches('.hero h1,.hero p,.hero span')
    if(onScenery||onSide)openViewer()
  })
  alpine.querySelector<HTMLButtonElement>('.leave')!.onclick=()=>alpine.close()
  alpine.onclose=()=>{
    // A rapid reopen can precede the previous modal's queued close event.
    if(alpine.open)return
    explore=undefined
    orbit.home()
    if(paused||reduced.matches){orbit.reset()}
    slow=stable=0
    canvas.hidden=!draw
    draw?.(time,0)
    play()
  }
}
init()

// Opening the disclosure at the bottom should reveal its text in one tap.
const note=document.querySelector<HTMLDetailsElement>('.scene-note')
note?.addEventListener('toggle',()=>{
  if(note.open)note.scrollIntoView({block:'nearest',behavior:reduced.matches?'instant':'smooth'})
})
