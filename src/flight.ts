import {getPosition} from 'suncalc'
import {renderer} from './pier'
import {openingProgress} from './skyline-progress'

const root=document.documentElement
const canvas=document.querySelector<HTMLCanvasElement>('#flight')!
const modes=document.querySelectorAll<HTMLButtonElement>('[data-mode]')
const clock=document.querySelector<HTMLElement>('#ny-time')!
const format=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hour:'numeric',minute:'2-digit'})
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const saveData=(navigator as Navigator & {connection?:{saveData?:boolean}}).connection?.saveData
let staticMode=reduced.matches||!!saveData
const progress=openingProgress(document.querySelector('.sky-load'))
const slot=document.querySelector<HTMLElement>('.scene-slot')
const params=new URLSearchParams(location.search)
let mode=params.get('view')
try{mode??=localStorage.getItem('pier-mode')}catch{}
if(!['day','blue','night'].includes(mode||''))mode='live'
let light:number[]=[],gpu:ReturnType<typeof renderer>|undefined
let ready=false,lastKey=''
function smooth(a:number,b:number,x:number){
  const s=Math.max(0,Math.min(1,(x-a)/(b-a)))
  return s*s*(3-2*s)
}
function update(){
  const now=new Date()
  const pos=getPosition(now,40.7015,-73.99744)
  const elevation=mode==='day'?38:mode==='blue'?-4:mode==='night'?-25:pos.altitude
  const bearing=mode==='live'?pos.azimuth:mode==='day'?148:294
  const day=smooth(-3,9,elevation)
  light=[elevation,(bearing-270)*Math.PI/180,day,smooth(-14,-4,elevation)*(1-day)]
  root.dataset.scene=elevation>2?'light':'dark'
  root.dataset.phase=elevation>2?'day':elevation< -9?'night':'blue'
  clock.textContent=mode==='live'?'NYC · '+format.format(now):''
  modes.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)))
  prepare()
}

// Keep the full skyline and the still river above the project list.
// Keep the whole scene registered to the document when a phone toolbar moves.
function render(){
  const rect=slot?.getBoundingClientRect()
  const top=rect?Math.round(rect.bottom+scrollY):innerHeight*.65
  root.style.setProperty('--work-top',top+'px')
  if(rect)root.style.setProperty('--scene-bottom',(top-(innerWidth<=760?18:24))+'px')
  const river=rect?Math.round(Math.max(28,Math.min(51,document.documentElement.clientWidth*.029))):0
  root.style.setProperty('--river-height',river+'px')
  canvas.hidden=!ready
  if(!ready||!gpu||document.hidden)return
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  const ratio=Math.min(devicePixelRatio,3,Math.sqrt((w<=760?3600000:8400000)/(w*h)))
  const W=Math.round(w*ratio),H=Math.round(h*ratio)
  const line=h-river
  const focal=rect?Math.min((line-top+rect.height-23)*3.21,Math.max(w*.72,h*1.18)):h*1.05
  const view=[34*Math.PI/180,Math.max(focal/w,.41),focal/h,1-line/h]
  const key=[W,H,...view,...light].join()
  if(key===lastKey)return
  if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
  try{
    gpu.draw(view,light)
    lastKey=key
    progress.finish(true)
  }catch(error){
    ready=false
    canvas.hidden=true
    progress.finish(false)
    console.warn(String(error))
  }
}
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
async function prepare(){
  const request=++generation
  ready=false
  if(staticMode){progress.finish(false);lastKey='';render();return}
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:false})
  if(!gl||gl.isContextLost()||gl.getParameter(gl.MAX_TEXTURE_SIZE)<4096){render();return}
  if(!stage){
    const current:Promise<ReturnType<typeof renderer>>=fetch('/assets/scenes/pier.json').then(r=>{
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
  const day=light[2]
  const full=innerWidth>760&&gl.getParameter(gl.MAX_TEXTURE_SIZE)>=8192
  progress.begin([4,...(day>0?[2]:[]),...(day<1?[3]:[])])
  if((day>0&&!uploaded.has(2))||(day<1&&!uploaded.has(3))){lastKey='';render()}
  try{
    await Promise.all([stage,
      material(4,'clouds.jpg',stage),
      day>0&&material(2,full?'walls.webp':'walls-phone.webp',stage),
      day<1&&material(3,full?'windows.webp':'windows-phone.webp',stage)
    ])
    if(request!==generation)return
    ready=true
  }catch(error){
    if(request!==generation)return
    progress.finish(false)
    console.warn(String(error))
  }
  render()
}
modes.forEach(b=>b.onclick=()=>{
  mode=b.dataset.mode!
  try{localStorage.setItem('pier-mode',mode)}catch{}
  if(params.has('view')){
    const url=new URL(location.href)
    url.searchParams.delete('view')
    history.replaceState(null,'',url)
  }
  sync()
})
canvas.addEventListener('webglcontextlost',e=>{
  e.preventDefault()
  progress.finish(false)
  generation++
  lastKey=''
  stage=undefined
  gpu=undefined
  pending.clear()
  uploaded.clear()
  ready=false
  render()
})
canvas.addEventListener('webglcontextrestored',prepare)
reduced.addEventListener('change',event=>{
  staticMode=event.matches||!!saveData
  prepare()
})
let timer=0
function sync(){
  clearTimeout(timer)
  if(document.hidden)return
  update()
  if(mode==='live')timer=window.setTimeout(sync,15000-Date.now()%15000)
}
document.addEventListener('visibilitychange',sync)
window.addEventListener('resize',render)
if(slot)new ResizeObserver(render).observe(slot)
document.querySelector<HTMLElement>('.modes')!.hidden=false
sync()
