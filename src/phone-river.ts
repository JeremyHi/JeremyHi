import {navigation} from './navigation'
import {lighting} from './phase'
import {sceneStory} from './scene-story'
import {trace} from './trace.ts'

// Pick once so rotation, pinch and a connected mouse never start a second renderer.
// Fine-pointer laptops keep the complete skyline, including touch-capable laptops.
export function mobileScene(){
  return /iPhone|iPad|iPod|Android/i.test(navigator.userAgent)
    || (navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)
    || (navigator.maxTouchPoints>0&&matchMedia('(pointer: coarse)').matches)
}

export function phoneRiver(){
  const canvas=document.querySelector<HTMLCanvasElement>('#flight')!
  const clock=document.querySelector<HTMLTimeElement>('#ny-time')!
  const format=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hour:'numeric',minute:'2-digit'})
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const saveData=(navigator as Navigator&{connection?:{saveData?:boolean}}).connection?.saveData
  const viewport=window.visualViewport
  let button:HTMLButtonElement|null=null,story:HTMLDialogElement|undefined
  let paused=false,home=false,ready=false,gesture=false
  let key='',timer=0,sun=0,elapsed=0,last=0,rest=0
  const sample=document.createElement('canvas')
  const zoomed=()=>(viewport?.scale??1)>1.01
  const quiet=()=>reduced.matches||saveData
  canvas.dataset.renderer='river'
  canvas.style.top='var(--waterline)'
  // Overlap the bottom edge by one pixel for fractional viewport rounding.
  canvas.style.height='calc(100lvh - var(--waterline) + 1px)'
  canvas.style.bottom='auto'
  trace?.mark('mobile still',{phase:document.documentElement.dataset.phase})

  // Each strip samples the original reflection, with no readback or history.
  // Leave the land and the first row of piers fixed on the CSS background.
  function paint(){
    timer=0
    if(!ready||!home||paused||gesture||zoomed()||document.hidden||story?.open)return
    const ctx=canvas.getContext('2d')
    if(!ctx)return
    const now=performance.now()
    elapsed+=last?Math.min(now-last,100):0
    last=now
    const t=elapsed*.001,w=canvas.width,h=canvas.height
    for(let y=0;y<h;y+=2){
      const depth=Math.min(1,y/36)
      const dx=depth*(2*Math.sin(.41*y+1.7*t)+1.6*Math.sin(.16*y-1.2*t))
      const dy=depth*(1.1*Math.sin(.22*y+1.35*t)+.65*Math.sin(.57*y-t))
      ctx.drawImage(sample,4+dx,2+y+dy,w,2,0,y,w,2)
    }
    timer=window.setTimeout(paint,1000/15)
  }
  function schedule(){
    clearTimeout(timer)
    last=0
    if(button)button.hidden=!ready
    canvas.hidden=!ready||!home
    if(!canvas.hidden)paint()
  }
  function refresh(){
    if(quiet()||!home){
      key=''
      ready=false
      schedule()
      if(quiet())trace?.mark('still',{reduced:reduced.matches,saveData:!!saveData})
      return
    }
    if(document.hidden||zoomed()||gesture)return
    // The browser resolves the same fingerprinted asset used by the CSS still.
    const style=getComputedStyle(document.body,'::before')
    const url=style.backgroundImage.match(/^url\(["']?(.+?)["']?\)$/)?.[1]
    const width=parseFloat(style.width),height=parseFloat(style.height)
    const shore=height*Number(style.getPropertyValue('--shore-ratio'))
    if(!url||!width||!(shore>0&&shore<height))return
    const next=[url,width,height,shore].join()
    if(key===next)return
    key=next
    ready=false
    schedule()
    const image=new Image()
    image.onload=()=>{
      if(key!==next)return
      try{
        // One bounded source crop and one display surface. Neither scales with DPR.
        const w=Math.min(640,Math.round(width)),h=Math.min(240,Math.round(height-shore))
        const span=Math.max(width,shore*(matchMedia('(max-width:540px)').matches ? .68 : 2.34))
        const sw=image.width*width/span,sh=image.height*(height-shore)/(2*shore)
        sample.width=w+8
        sample.height=h+4
        canvas.width=w
        canvas.height=h
        const ctx=sample.getContext('2d')
        if(!ctx||!canvas.getContext('2d'))return
        ctx.drawImage(image,(image.width-sw)/2,image.height/2,sw,sh,0,0,w+8,h+4)
        ready=true
        trace?.mark('river ready',{w,h,phase:document.documentElement.dataset.phase})
        schedule()
      }catch{trace?.mark('river unavailable')}
    }
    image.onerror=()=>trace?.mark('still unavailable')
    image.src=url
  }
  function sync(){
    clearTimeout(sun)
    if(document.hidden){schedule();return}
    const now=new Date()
    lighting(now)
    clock.textContent='NYC · '+format.format(now)
    clock.dateTime=now.toISOString()
    clock.hidden=false
    const time=document.querySelector<HTMLTimeElement>('.scene-time')
    if(time){time.textContent=format.format(now);time.dateTime=clock.dateTime;time.hidden=false}
    refresh()
    sun=window.setTimeout(sync,15000-Date.now()%15000)
  }
  function settle(){
    clearTimeout(timer)
    clearTimeout(rest)
    rest=window.setTimeout(()=>{refresh();schedule()},320)
  }
  addEventListener('touchstart',e=>{if(e.touches.length>=2){gesture=true;clearTimeout(timer)}},{passive:true})
  function release(e:TouchEvent){
    if(gesture&&e.touches.length<2){gesture=false;settle()}
  }
  addEventListener('touchend',release,{passive:true})
  addEventListener('touchcancel',release,{passive:true})
  viewport?.addEventListener('resize',settle)
  addEventListener('resize',settle)
  addEventListener('scroll',settle,{passive:true})
  reduced.addEventListener('change',sync)
  document.addEventListener('visibilitychange',()=>{gesture=false;sync();schedule()})
  navigation(()=>{
    home=!!document.querySelector('.landing')
    if(home&&!button){
      story=sceneStory(schedule)
      const toggle=button=document.querySelector<HTMLButtonElement>('#water-toggle')!
      toggle.addEventListener('click',()=>{
        paused=!paused
        toggle.textContent=paused?'Resume water':'Pause water'
        schedule()
      })
    }
    sync()
    schedule()
  },()=>false)
}
