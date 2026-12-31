import {touchPhone} from './phone'
import {trace} from './trace.ts'
import {phoneSize,phoneProfile,mobileLimits,recovery} from './mobile'
import {frameBudget} from './frame-budget'
import {riverView} from './river'
import {cars} from './cars'
import type {Sees} from './visibility'
import {traffic} from './traffic'
import {subway} from './trains'
import {reflections} from './reflections'
import {navigation} from './navigation'
import {zoomLayer} from './zoom'
import {lighting} from './phase'
import {prepareCity,preparePrograms,renderer} from './pier'
import {openingProgress} from './skyline-progress'
import {sceneStory} from './scene-story'

import {mobileScene,phoneRiver} from './phone-river'

if(mobileScene())phoneRiver()
else desktopScene()

function desktopScene(){
const canvas=document.querySelector<HTMLCanvasElement>('#flight')!
const glass=reflections(canvas)
const clock=document.querySelector<HTMLTimeElement>('#ny-time')!
const format=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hour:'numeric',minute:'2-digit'})
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const saveData=(navigator as Navigator & {connection?:{saveData?:boolean}}).connection?.saveData
const initialPhone=phoneProfile()
const guard=(()=>{
  try{return initialPhone?recovery(sessionStorage,()=>Date.now()):undefined}catch{return}
})()
const phone=guard?.retry?mobileLimits(true):initialPhone
let healthy=0,entered=false
function protect(){
  if(!guard||guard.blocked)return
  clearTimeout(healthy)
  guard.arm()
}
function failed(){
  trace?.mark('renderer failed')
  if(!guard||guard.blocked)return
  clearTimeout(healthy)
  guard.fail()
  if(guard.blocked)staticMode=true
}
function settled(){
  if(!guard||guard.blocked)return
  clearTimeout(healthy)
  healthy=window.setTimeout(()=>guard.clear(),12000)
}
window.addEventListener('pagehide',()=>{if(!guard?.blocked)guard?.clear()})
let staticMode=reduced.matches||!!saveData||!!guard?.blocked
const progress=openingProgress(document.querySelector('.sky-load'))
let waterToggle:HTMLButtonElement|null=null
let light:number[]=[],gpu:ReturnType<typeof renderer>|undefined
let ready=false,lastKey=''
let activeView:number[]=[],paused=false
let frame=0,lastFrame=0,seconds=0,resumeAt=0
// Let the phone compositor magnify the existing frame. A second city pass,
// multisample buffers and a canvas copy can exhaust memory during a pinch.
const phoneViewport=phone?window.visualViewport:null
const magnified=()=>(phoneViewport?.scale??1)>1.01
const refreshZoom=phone?()=>{}:zoomLayer(canvas,()=>{
  const engine=gpu
  if(!engine||!ready||staticMode||canvas.hidden||viewer?.open)return
  return {view:activeView,paint:(crop,target)=>engine.detail(activeView,light,seconds,crop,target)}
})
const harbor=traffic()
const railway=subway()
let streets:ReturnType<typeof cars>|undefined
const hourFormat=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hour:'numeric',minute:'numeric',hourCycle:'h23'})
let hour=12
const nobody=new Float32Array(0)
const fleet=(sees:Sees)=>{
  if(!home||!streets)return nobody
  streets.focus(sees,hour)
  return streets.frame()
}
let home=false
let viewer:ReturnType<typeof riverView>|undefined
// Include keyboard-only desktops without a pointing device.
const desktop=matchMedia('(min-width: 761px) and (hover: hover) and (pointer: fine), (min-width: 761px) and (pointer: none)')
function syncViewer(){
  const enabled=home&&ready&&desktop.matches&&!touchPhone()
  if(enabled&&!viewer)viewer=riverView(toggleViewer,()=>gpu?.obstacles)
  viewer?.enable(enabled)
}
desktop.addEventListener('change',syncViewer)
let pierView:number[]=[],aspect=1,lateFrames=0
const budget=frameBudget()
// A settled viewer draws at the display's own density when it can keep up.
let dense=true
function stopped(){
  return viewer?.open?viewer.paused:paused||magnified()
}
function toggleViewer(){
  if(viewer?.open&&!entered){protect();settled()}
  if(entered!==!!viewer?.open)trace?.mark(viewer?.open?'viewer opened':'viewer closed')
  entered=!!viewer?.open
  resumeAt=lateFrames=0
  if(!viewer?.open){budget.reset();dense=true}
  render()
  schedule()
}
function redraw(){
  if(!gpu)return
  const rise=viewer?.open?viewer.camera(pierView,aspect):undefined
  activeView=rise?.view??pierView
  // Leave headroom for the additional bridge geometry on mobile while
  // sweeping over the river. Restore supersampling once the lens settles.
  const scale=viewer?.open&&viewer.moving?Math.min(budget.scale,viewer.bridge&&innerWidth<=760?.86:1):0
  gpu.draw(activeView,light,seconds,home?harbor.frame():[],rise?.eye,scale,railway.frame(),fleet,rise?.near,rise?.free,hour)
}
function syncTraffic(){
  railway.enable(!!(home&&ready&&viewer?.open&&viewer.bridge&&!stopped()&&!document.hidden&&!staticMode))
  harbor.enable(home&&ready&&!stopped()&&!story?.open&&!document.hidden&&!staticMode,
    !home||!ready||document.hidden||staticMode)
}
let story:HTMLDialogElement|undefined
let storyTime:HTMLTimeElement|null=null
function animate(now:number){
  frame=0
  if(!gpu||!ready||stopped()||story?.open||document.hidden||staticMode)return
  if(now<resumeAt)lastFrame=0
  else {
    // Never catch up with a jump after scrolling or returning to the page.
    const elapsed=lastFrame?now-lastFrame:0
    const dt=Math.min(elapsed,viewer?.open?50:100)/1000
    seconds+=dt
    if(home)streets?.step(Math.min(dt,.05),hour)
    lastFrame=now
    if(viewer?.open&&viewer.advance(dt)){
      // Reduce city shading cost only on sustained misses. Avoid allocating
      // new textures for isolated slow frames or at the settling endpoints.
      budget.sample(elapsed)
      // render() already submits the settled lens at its final size.
      // Avoid shading two full supersampled cities on the arrival frame.
      if(viewer.moving)redraw()
      else {
        budget.rest()
        lastKey=''
        syncTraffic()
        lateFrames=0
        render()
      }
    }else {
      if(viewer?.open&&dense){
        lateFrames=Math.max(0,lateFrames+(elapsed>28?2:-1))
        if(lateFrames>=24){dense=false;lateFrames=0;render()}
      }
      gpu.waves(activeView,light,seconds,home?harbor.frame():[],railway.frame(),home?streets?.frame()??nobody:nobody)
    }
  }
  // Settling renders at once and may already have asked for the next frame.
  // A second request would leave two loops running from then on.
  if(!frame)frame=requestAnimationFrame(animate)
}
function schedule(){
  syncTraffic()
  if(!frame&&ready&&!stopped()&&!story?.open&&!document.hidden&&!staticMode){
    lastFrame=0
    frame=requestAnimationFrame(animate)
  }
}
// Clock-driven shadow and facade rebuilds must not compete with a gesture.
// Keep the latest scheduled update and run it once scrolling settles.
let deferredSun=0
function refreshSun(){
  clearTimeout(deferredSun)
  const wait=resumeAt-performance.now()
  if(ready&&!staticMode&&magnified()){showTime(new Date());return}
  if(!staticMode&&viewer?.open&&viewer.paused)return
  if(ready&&!staticMode&&wait>0){
    deferredSun=window.setTimeout(refreshSun,Math.ceil(wait))
  }else if(!document.hidden)update()
}
// Preserve the user's water preference and resume only at normal scale.
phoneViewport?.addEventListener('resize',()=>{
  resumeAt=performance.now()+380
  schedule()
})
window.addEventListener('scroll',()=>{if(!viewer?.open)resumeAt=performance.now()+380},{passive:true})

function bindScene(){
  glass.mount()
  home=!!document.querySelector('.landing')
  if(home){
    if(!waterToggle){
      story=sceneStory(schedule)
      story?.addEventListener('toggle',syncTraffic)
      storyTime=document.querySelector('.scene-time')
      if(storyTime&&clock.dateTime){
        storyTime.textContent=format.format(new Date(clock.dateTime))
        storyTime.dateTime=clock.dateTime
        storyTime.hidden=false
      }
      const toggle=waterToggle=document.querySelector<HTMLButtonElement>('#water-toggle')!
      waterToggle.addEventListener('click',()=>{
        paused=!paused
        toggle.textContent=paused?'Resume water':'Pause water'
        schedule()
      })
    }
  }else{
    if(story?.open)story.close()
    if(ready&&gpu)gpu.waves(activeView,light,seconds,[],[],nobody)
  }
  syncTraffic()
  if(waterToggle)waterToggle.hidden=!ready
  syncViewer()
}
function smooth(a:number,b:number,x:number){
  const s=Math.max(0,Math.min(1,(x-a)/(b-a)))
  return s*s*(3-2*s)
}
function showTime(now:Date){
  clock.textContent='NYC · '+format.format(now)
  clock.dateTime=now.toISOString()
  const [h,m]=hourFormat.format(now).split(':').map(Number)
  hour=h+m/60
  clock.hidden=false
  if(storyTime){
    storyTime.textContent=format.format(now)
    storyTime.dateTime=clock.dateTime
    storyTime.hidden=false
  }
}
function update(){
  const now=new Date()
  const {altitude,azimuth}=lighting(now)
  const day=smooth(-5,10,altitude)
  const next=[altitude,(azimuth-270)*Math.PI/180,day,smooth(-14,-4,altitude)*(1-day)]
  showTime(now)
  prepare(next)
}

// Camera framing depends only on the fixed viewport. Navigation and
// scrolling never measure foreground content or invalidate the city pass.
function render(){
  if(!ready)syncTraffic()
  canvas.hidden=!ready
  if(waterToggle)waterToggle.hidden=!ready
  syncViewer()
  if(!ready||!gpu||document.hidden){refreshZoom();return}
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  const stationary=!viewer?.open||dense&&(!viewer.moving||viewer.paused)
  const atPier=!viewer?.open||viewer.atPier
  const pixels=phone?(atPier?phone.canvas:phone.moving)
    :!viewer?.open?(w<=760?4200000:12600000)
    :stationary?(w<=760?2400000:5200000):(w<=760?720000:1600000)
  const ratio=Math.min(devicePixelRatio,3,Math.sqrt(pixels*(gpu.software?.2:1)/(w*h)))
  const [W,H]=phone?phoneSize(w,h,devicePixelRatio,pixels,gpu.software,atPier):[Math.round(w*ratio),Math.round(h*ratio)]
  const line=Math.round(h*Number(getComputedStyle(canvas).getPropertyValue('--shore-ratio')))
  const focal=line*1.26
  const view=[41*Math.PI/180,Math.max(focal/w,.41),focal/h,1-line/h]
  const key=[W,H,...view,...light,viewer?.open,viewer?.open&&viewer.moving].join()
  if(key===lastKey){schedule();return}
  trace?.mark('render requested',{W,H,atPier,software:gpu.software,viewer:!!viewer?.open})
  // Shrink first when rotating, avoiding an intermediate square allocation.
  if(canvas.height>H)canvas.height=H
  if(canvas.width!==W)canvas.width=W
  if(canvas.height!==H)canvas.height=H
  try{
    // Compile all traffic programs before any camera starts travelling.
    if(viewer?.open){
      trace?.mark('prepare traffic')
      gpu.prepareTraffic(true)
    }
    pierView=view
    aspect=w/h
    redraw()
    trace?.mark('draw returned')
    refreshZoom()
    schedule()
    lastKey=key
    progress.finish(true)
    if(!viewer?.open)glass.update(light,view)
  }catch(error){
    failed()
    ready=false
    syncTraffic()
    canvas.hidden=true
    refreshZoom()
    if(waterToggle)waterToggle.hidden=true
    viewer?.enable(false)
    progress.finish(false)
    console.warn(String(error))
  }
}
let textureLimit=0
let stage:Promise<ReturnType<typeof renderer>>|undefined
let generation=0
const uploaded=new Set<number>()
const pending=new Map<number,Promise<void>>()
function material(unit:number,file:string,target:Promise<ReturnType<typeof renderer>>){
  if(uploaded.has(unit))return
  const existing=pending.get(unit)
  if(existing)return existing
  const load=async()=>{
    // Let the small opening still reach the screen before multi-megabyte maps.
    const response=await fetch('/assets/scenes/'+file,{priority:'low'})
    if(!response.ok)throw Error('Material unavailable: '+file)
    const blob=await progress.read(unit,response)
    // Keep decoded images out of the peak geometry construction interval.
    if(phone)await target
    if(target!==stage||staticMode)return
    trace?.mark('decode texture',{unit,bytes:blob.size})
    const image=await createImageBitmap(blob,{colorSpaceConversion:'none',premultiplyAlpha:'none'})
    try{
      const engine=await target
      if(engine===gpu&&!staticMode){
        trace?.mark('upload texture',{unit,width:image.width,height:image.height})
        await engine.upload(unit,image)
        trace?.mark('texture uploaded',{unit})
        uploaded.add(unit)
        progress.uploaded(unit)
      }
    }finally{image.close()}
  }
  const promise=load().finally(()=>{if(pending.get(unit)===promise)pending.delete(unit)})
  pending.set(unit,promise)
  return promise
}
async function prepare(next:number[]){
  const request=++generation
  if(staticMode){trace?.mark('still',{reduced:reduced.matches,saveData:!!saveData,blocked:!!guard?.blocked});ready=false;progress.finish(false);lastKey='';render();return}
  if(!stage)trace?.mark('create context',{retry:!!guard?.retry,phone})
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:true})
  if(!gl||gl.isContextLost()){trace?.mark('no usable WebGL');render();return}
  textureLimit ||= gl.getParameter(gl.MAX_TEXTURE_SIZE)
  if(textureLimit<4096){render();return}
  if(!stage){
    protect()
    trace?.mark('load model and compile shaders',{textureLimit})
    const data=Promise.all(['city.json','streets.json'].map(name=>fetch('/assets/scenes/'+name,{priority:'low'}).then(r=>{
      if(!r.ok)throw Error('Skyline model unavailable')
      return r.json()
    }))).then(([model,network])=>{
      if(gl.isContextLost())throw Error('Lost skyline context')
      if(!streets){
        // The same density as before Brooklyn's streets were left out.
        streets=cars(network,phone?340:500)
      }
      trace?.mark('build geometry')
      return prepareCity(model,streets.markings(),!!phone)
    })
    const active=():boolean=>stage===current
    const current:Promise<ReturnType<typeof renderer>>=Promise.all([data,preparePrograms(gl,active)]).then(([geometry,programs])=>{
      if(!active()||gl.isContextLost())throw Error('Lost skyline context')
      let queued=false
      trace?.mark('upload geometry',{bytes:geometry.town.data.byteLength+geometry.crossing.data.byteLength})
      const instance=renderer(gl,programs,geometry,()=>{
        if(queued)return
        queued=true
        requestAnimationFrame(()=>{
          queued=false
          if(instance===gpu&&ready&&viewer?.open&&!viewer.moving&&!staticMode)redraw()
        })
      },phone)
      if(stage===current)gpu=instance
      return instance
    }).catch(error=>{
      if(stage===current)stage=undefined
      throw error
    })
    stage=current
  }
  progress.begin([4,2])
  // Keep the previous fully lit frame until every map needed for the new
  // solar position is resident. Never flash the poster at dusk or dawn.
  if(!ready)render()
  try{
    await Promise.all([stage,
      material(4,phone?'clouds-phone.webp':'clouds.webp',stage),
      material(2,'materials.webp',stage)
    ])
    if(request!==generation)return
    light=next
    if(!ready)settled()
    ready=true
  }catch(error){
    if(request!==generation)return
    if(!ready)failed()
    progress.finish(false)
    console.warn(String(error))
  }
  // During flight the next animation frame already rebuilds the skyline.
  // Use the fresh solar uniforms there instead of submitting the city twice.
  if(viewer?.open&&viewer.moving&&!stopped()&&frame)return
  render()
}
canvas.addEventListener('webglcontextlost',e=>{
  trace?.mark('WebGL context lost')
  e.preventDefault()
  failed()
  gpu?.dispose()
  progress.finish(false)
  generation++
  textureLimit=0
  lastKey=''
  stage=undefined
  gpu=undefined
  pending.clear()
  uploaded.clear()
  ready=false
  render()
})
let timer=0
function sync(){
  clearTimeout(timer)
  if(document.hidden){lastFrame=0;syncTraffic();return}
  refreshSun()
  timer=window.setTimeout(sync,15000-Date.now()%15000)
}
canvas.addEventListener('webglcontextrestored',()=>{trace?.mark('WebGL context restored');sync()})
reduced.addEventListener('change',event=>{
  staticMode=event.matches||!!saveData||!!guard?.blocked
  sync()
})
document.addEventListener('visibilitychange',sync)
new ResizeObserver(render).observe(canvas)
window.addEventListener('resize',render)
navigation(bindScene,()=>viewer?.historyChange()??false)
// Present the static HTML and CSS before creating a GL context or compiling
// shaders. The inline opening clock has already picked the correct poster.
if(staticMode)sync()
else {
  showTime(new Date())
  requestAnimationFrame(()=>requestAnimationFrame(sync))
}
}
