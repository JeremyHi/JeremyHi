import {camera,riverView} from './river'
import {traffic} from './traffic'
import {subway} from './trains'
import {reflections} from './reflections'
import {navigation} from './navigation'
import {zoomLayer,hasAtlasFace,type Crop} from './zoom'
import {lighting} from './phase'
import {renderer} from './pier'
import {openingProgress} from './skyline-progress'
import {sceneStory} from './scene-story'

const canvas=document.querySelector<HTMLCanvasElement>('#flight')!
const glass=reflections(canvas)
const clock=document.querySelector<HTMLTimeElement>('#ny-time')!
const format=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hour:'numeric',minute:'2-digit'})
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const saveData=(navigator as Navigator & {connection?:{saveData?:boolean}}).connection?.saveData
let staticMode=reduced.matches||!!saveData
const progress=openingProgress(document.querySelector('.sky-load'))
let waterToggle:HTMLButtonElement|null=null
let light:number[]=[],gpu:ReturnType<typeof renderer>|undefined
let ready=false,lastKey=''
let activeView:number[]=[],paused=false
let frame=0,lastFrame=0,seconds=0,resumeAt=0
// One optional 2 MP patch replaces a second full-size desktop atlas on phones.
let detailRequest:AbortController|undefined
let detailOwner:typeof gpu
function releaseDetail(){
  detailRequest?.abort()
  detailRequest=undefined
  if(detailOwner&&detailOwner===gpu)detailOwner.upload(5)
  detailOwner=undefined
}
async function requestDetail(engine:NonNullable<typeof gpu>,crop?:Crop){
  if(innerWidth>760||light[2]<=0||crop&&(crop.region[2]>.36||!hasAtlasFace(crop,activeView))){
    releaseDetail()
    return
  }
  if(detailRequest||detailOwner===engine)return
  const request=detailRequest=new AbortController()
  try{
    const response=await fetch('/assets/scenes/detail.webp',{signal:request.signal,priority:'low'})
    if(!response.ok)throw Error('Detail atlas unavailable')
    const image=await createImageBitmap(await response.blob())
    try{
      if(request.signal.aborted||engine!==gpu||!ready||staticMode)return
      engine.upload(5,image)
      detailOwner=engine
      if(viewer?.open){if(!viewer.moving&&!viewer.paused)redraw()}
      else refreshZoom()
    }finally{image.close()}
  }catch(error){
    if(!request.signal.aborted)console.warn(String(error))
  }
}
const refreshZoom=zoomLayer(canvas,()=>{
  const engine=gpu
  if(!engine||!ready||staticMode||canvas.hidden||viewer?.open)return
  return {view:activeView,paint:(crop,target)=>{
    engine.detail(activeView,light,seconds,crop,target)
    void requestDetail(engine,crop)
  }}
},()=>{if(!viewer?.open||!viewer.zoomed)releaseDetail()})
const harbor=traffic()
const railway=subway()
let home=false
let viewer:ReturnType<typeof riverView>|undefined
let pierView:number[]=[],aspect=1,quality=1,lateFrames=0
function stopped(){
  return viewer?.open?viewer.paused:paused
}
function toggleViewer(){
  resumeAt=lateFrames=0
  if(viewer?.open&&gpu&&viewer.zoomed)void requestDetail(gpu)
  if(!viewer?.open)quality=1
  render()
  schedule()
}
function redraw(){
  if(!gpu)return
  const rise=viewer?.open?camera(pierView,aspect,viewer.shot,viewer.zoom):undefined
  activeView=rise?.view??pierView
  // Leave headroom for the additional bridge geometry on mobile while
  // sweeping over the river. Restore supersampling once the lens settles.
  const scale=viewer?.open&&viewer.moving?Math.min(quality,viewer.bridge&&innerWidth<=760?.86:1):0
  gpu.draw(activeView,light,seconds,home?harbor.frame():[],rise?.eye,scale,railway.frame())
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
    lastFrame=now
    if(viewer?.open&&viewer.advance(dt)){
      // Reduce city shading cost only on sustained misses. Avoid allocating
      // new textures for isolated slow frames or at the settling endpoints.
      lateFrames=Math.max(0,lateFrames+(elapsed>20?2:-1))
      if(lateFrames>=10&&quality>.55){
        quality=Math.max(.55,quality*.8)
        lateFrames=0
      }
      redraw()
      if(!viewer.moving){
        if(!viewer.zoomed)releaseDetail()
        syncTraffic()
      }
    }else gpu.waves(activeView,light,seconds,home?harbor.frame():[],railway.frame())
  }
  frame=requestAnimationFrame(animate)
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
  if(!staticMode&&viewer?.open&&viewer.paused)return
  if(ready&&!staticMode&&wait>0){
    deferredSun=window.setTimeout(refreshSun,Math.ceil(wait))
  }else if(!document.hidden)update()
}
window.addEventListener('scroll',()=>{if(!viewer?.open)resumeAt=performance.now()+380},{passive:true})

function bindScene(){
  glass.mount()
  home=!!document.querySelector('.landing')
  if(home){
    if(!waterToggle){
      viewer=riverView(toggleViewer)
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
    if(ready&&gpu)gpu.waves(activeView,light,seconds,[])
  }
  syncTraffic()
  if(waterToggle)waterToggle.hidden=!ready
  viewer?.enable(ready&&home)
}
function smooth(a:number,b:number,x:number){
  const s=Math.max(0,Math.min(1,(x-a)/(b-a)))
  return s*s*(3-2*s)
}
function showTime(now:Date){
  clock.textContent='NYC · '+format.format(now)
  clock.dateTime=now.toISOString()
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
  viewer?.enable(ready&&home)
  if(!ready||!gpu||document.hidden){refreshZoom();return}
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  const pixels=viewer?.open?(w<=760?720000:1600000):(w<=760?4200000:12600000)
  const ratio=Math.min(devicePixelRatio,3,Math.sqrt(pixels/(w*h)))
  const W=Math.round(w*ratio),H=Math.round(h*ratio)
  const line=Math.round(h*Number(getComputedStyle(canvas).getPropertyValue('--shore-ratio')))
  const focal=line*1.26
  const view=[41*Math.PI/180,Math.max(focal/w,.41),focal/h,1-line/h]
  const key=[W,H,...view,...light,viewer?.open].join()
  if(key===lastKey){schedule();return}
  if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
  try{
    // Compile all traffic programs before any camera starts travelling.
    if(viewer?.open)gpu.prepareTraffic(true)
    pierView=view
    aspect=w/h
    redraw()
    refreshZoom()
    schedule()
    lastKey=key
    progress.finish(true)
    if(!viewer?.open)glass.update(light,view)
  }catch(error){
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
function material(unit:number,file:string,stage:Promise<ReturnType<typeof renderer>>){
  if(uploaded.has(unit))return
  const existing=pending.get(unit)
  if(existing)return existing
  const load=async()=>{
    // Let the small opening still reach the screen before multi-megabyte maps.
    const response=await fetch('/assets/scenes/'+file,{priority:'low'})
    if(!response.ok)throw Error('Material unavailable: '+file)
    const image=await createImageBitmap(await progress.read(unit,response))
    try{
      const engine=await stage
      if(engine===gpu&&!staticMode){
        engine.upload(unit,image)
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
  if(staticMode){ready=false;progress.finish(false);lastKey='';render();return}
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:true})
  if(!gl||gl.isContextLost()){render();return}
  textureLimit ||= gl.getParameter(gl.MAX_TEXTURE_SIZE)
  if(textureLimit<4096){render();return}
  if(!stage){
    const current:Promise<ReturnType<typeof renderer>>=fetch('/assets/scenes/pier.json',{priority:'low'}).then(r=>{
      if(!r.ok)throw Error('Skyline model unavailable')
      return r.json()
    }).then(rows=>{
      if(gl.isContextLost())throw Error('Lost skyline context')
      const instance=renderer(gl,rows)
      if(stage===current)gpu=instance
      return instance
    }).catch(error=>{
      if(stage===current)stage=undefined
      throw error
    })
    stage=current
  }
  const [altitude,,day]=next
  const full=innerWidth>760&&textureLimit>=8192
  const walls=full?'walls.webp':'walls-phone.webp'
  const windows=full?'windows.webp':'windows-phone.webp'
  progress.begin([4,...(day>0?[2]:[]),...(day<1?[3]:[])])
  // Keep the previous fully lit frame until every map needed for the new
  // solar position is resident. Never flash the poster at dusk or dawn.
  if(!ready)render()
  try{
    await Promise.all([stage,
      material(4,'clouds.webp',stage),
      day>0&&material(2,walls,stage),
      day<1&&material(3,windows,stage)
    ])
    if(request!==generation)return
    light=next
    ready=true
    // Start the second atlas a few degrees before the transition.
    if(day===1&&altitude<13)material(3,windows,stage)?.catch(console.warn)
    if(day===0&&altitude> -8)material(2,walls,stage)?.catch(console.warn)
  }catch(error){
    if(request!==generation)return
    progress.finish(false)
    console.warn(String(error))
  }
  // During flight the next animation frame already rebuilds the skyline.
  // Use the fresh solar uniforms there instead of submitting the city twice.
  if(viewer?.open&&viewer.moving&&!stopped()&&frame)return
  render()
}
canvas.addEventListener('webglcontextlost',e=>{
  e.preventDefault()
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
canvas.addEventListener('webglcontextrestored',sync)
reduced.addEventListener('change',event=>{
  staticMode=event.matches||!!saveData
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
