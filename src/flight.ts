import { geometry, windOffsets } from './geometry'
import { vertex, fragment } from './materials'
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

function createRenderer(gl:WebGL2RenderingContext){
  const program=gl.createProgram()!
  for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]] as const){
    const shader=gl.createShader(type)!
    gl.shaderSource(shader,source)
    gl.compileShader(shader)
    gl.attachShader(program,shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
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
  const cache=new Map<string,Promise<WebGLTexture>>()
  const units=['albedo','field','flow','vapor']
  units.forEach((name,i)=>gl.uniform1i(uniform(name),i))
  gl.uniform1i(uniform('software'),Number(software))
  gl.uniform1i(uniform('samples'),software?2:small?4:8)
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE)

  function texture(name:string,unit:number){
    const saved=cache.get(name)
    if(saved)return saved
    const img=new Image()
    img.src='/assets/scenes/'+name
    const pending=img.decode().then(()=>{
      const tex=gl.createTexture()!
      const target=unit>=2?gl.TEXTURE_3D:gl.TEXTURE_2D
      gl.activeTexture(gl.TEXTURE0+unit)
      gl.bindTexture(target,tex)
      if(unit>=2){
        // The offline baker stacks 64-row volume slices in a lossless PNG.
        gl.pixelStorei(gl.UNPACK_IMAGE_HEIGHT,64)
        gl.texImage3D(target,0,gl.RGBA8,img.width,64,img.height/64,0,gl.RGBA,gl.UNSIGNED_BYTE,img)
        gl.pixelStorei(gl.UNPACK_IMAGE_HEIGHT,0)
        gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
      }else{
        gl.texImage2D(target,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img)
        for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])
          gl.texParameteri(target,axis,gl.CLAMP_TO_EDGE)
        if(unit===0){
          gl.generateMipmap(target)
          gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
        }else{
          const filter=name==='canopy.png'?gl.NEAREST:gl.LINEAR
          gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,filter)
          gl.texParameteri(target,gl.TEXTURE_MAG_FILTER,filter)
        }
      }
      return tex
    })
    cache.set(name,pending)
    return pending
  }

  function upload(dark:boolean){
    const {vertices,indices}=geometry(dark,small)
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
  const pixelBudget=software?250000:small?750000:2200000
  let resolution=software?1:small?1.35:1.5
  function lowerResolution(){resolution=Math.max(.72,resolution*.85)}
  gl.enable(gl.DEPTH_TEST)
  gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
  async function prepare(dark:boolean){
    const name=(dark?'dark':'light')+(small?'-small.webp':'-still.webp')
    const names=dark?[name,'canopy.png',null,'vapor.png']:[name,'range.png','air.png','vapor.png']
    const maps=await Promise.all(names.map((filename,i)=>filename?texture(filename,i):null))
    if(!meshes.has(dark))meshes.set(dark,upload(dark))
    const mesh=meshes.get(dark)!
    return (time:number,dt:number,offset=0)=>{
      const w=canvas.clientWidth,h=canvas.clientHeight
      if(!w||!h)return
      const ratio=Math.min(devicePixelRatio,resolution,Math.sqrt(pixelBudget/(w*h)))
      if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
        canvas.width=Math.round(w*ratio)
        canvas.height=Math.round(h*ratio)
        gl.viewport(0,0,canvas.width,canvas.height)
      }
      maps.forEach((tex,i)=>{
        if(!tex)return
        gl.activeTexture(gl.TEXTURE0+i)
        gl.bindTexture(i>=2?gl.TEXTURE_3D:gl.TEXTURE_2D,tex)
      })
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
      }
      gl.uniform1i(pass,Number(dark))
      gl.bindVertexArray(mesh.vao)
      gl.drawElements(gl.TRIANGLES,mesh.count,gl.UNSIGNED_INT,0)
      gl.bindVertexArray(null)
      if(dark){
        gl.enable(gl.BLEND)
        gl.depthMask(false)
        gl.uniform1i(pass,2)
        gl.drawArrays(gl.LINES,0,2*Math.min(1800,Math.round(w*h/670)))
        gl.depthMask(true)
        gl.disable(gl.BLEND)
      }
    }
  }
  return {prepare,lowerResolution}
}
let renderer:ReturnType<typeof createRenderer>|undefined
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
  if(!draw||paused||document.hidden)return
  const delta=now-last
  if(delta>=31){
    const dt=Math.min(.066,delta/1000)
    time+=dt
    draw(time,dt,drag?.sample(now))
    last=now
    slow=delta>54?slow+1:Math.max(0,slow-1)
    if(slow>12){renderer?.lowerResolution();slow=0}
  }
  frame=requestAnimationFrame(tick)
}
let switching=false
let scrollTimer=0
function syncDrag(){
  drag?.setEnabled(!!draw&&!switching&&!paused&&!reduced.matches&&!document.hidden)
}
function play(){
  syncDrag()
  cancelAnimationFrame(frame)
  last=performance.now()
  if(!scrollTimer&&!paused&&draw&&!reduced.matches&&!document.hidden)frame=requestAnimationFrame(tick)
}
let transition:ViewTransition|undefined
async function select(scene:string,animate=false){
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
function init(){
  try{
    const gl=canvas.getContext('webgl2',{antialias:false,powerPreference:'low-power'})
    renderer=gl?createRenderer(gl):undefined
  }catch(err){console.warn(err);renderer=undefined}
  select(target)
}
canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();renderer=undefined;select(target)})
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
  if(!touch.matches||!draw||paused)return
  cancelAnimationFrame(frame)
  clearTimeout(scrollTimer)
  scrollTimer=window.setTimeout(()=>{
    scrollTimer=0
    play()
  },150)
},{passive:true})
new ResizeObserver(()=>{if(paused)draw?.(time,0)}).observe(canvas)
init()

// Opening the disclosure at the bottom should reveal its text in one tap.
const note=document.querySelector<HTMLDetailsElement>('.scene-note')
note?.addEventListener('toggle',()=>{
  if(note.open)note.scrollIntoView({block:'nearest',behavior:reduced.matches?'instant':'smooth'})
})
