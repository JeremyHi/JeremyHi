declare const __RIVER_PATH__:number[][]
const path=__RIVER_PATH__
const rad=Math.PI/180
export const pierEye=path[0].concat(0)

// Focal zoom runs through the same projection as geometry, occlusion,
// reflections and traffic. Blend through a high waypoint over both spans.
type Shot={rise:number,landing:number,bridge:number}
const stops:Record<string,Shot>={
  pier:{rise:0,landing:0,bridge:0},rise:{rise:1,landing:0,bridge:0},
  landing:{rise:0,landing:1,bridge:0},bridge:{rise:0,landing:0,bridge:1}
}
export function camera(view:number[],aspect:number,{rise,landing,bridge}:Shot,zoom=1){
  if(!rise&&!landing&&!bridge&&zoom===1)return
  const index=Math.min(1,rise/Math.max(1-landing-bridge,1e-8))*(path.length-1)
  const i=Math.min(Math.floor(index),path.length-2)
  const berth=[-532,48,181],span=[1065,86,657]
  const eye=path[i].map((x,k)=>{
    const point=x+(path[i+1][k]-x)*(index-i)
    return point+(berth[k]-point)*landing+(span[k]-point)*bridge
  })
  const arc=bridge*(1-bridge)
  eye[1]+=485*arc
  eye[2]+=104*landing*(1-landing)-180*arc
  eye.push((-6*rise-10*landing-4.8*bridge-32*arc)*rad)
  const focal=Math.min(1.55,2.05*aspect)
  const wide=[35*rad,1.08/aspect,1.08,.5],near=[8*rad,focal/aspect,focal,.5]
  // Frame the Manhattan tower on phones. Zoom towards midspan on every lens.
  const portrait=Math.max(0,Math.min(1,(1.15-aspect)/.7))
  const lens=1.47-.47*portrait
  const rail=[(-1+(-3+14*portrait)/zoom**2)*rad,lens/aspect,lens,.5]
  const frame=view.map((x,k)=>x+(wide[k]-x)*rise+(near[k]-x)*landing+(rail[k]-x)*bridge)
  frame[1]*=zoom
  frame[2]*=zoom
  return {eye:rise||landing||bridge?eye:pierEye,view:frame}
}

// Smooth acceleration for 28% at either end, with a constant cruising speed.
// The integral of smoothstep keeps velocity and acceleration continuous.
function ease(t:number):number{
  const ramp=.28
  if(t>.5)return 1-ease(1-t)
  const x=t/ramp
  return (t<ramp?ramp*x*x*x*(1-.5*x):t-.5*ramp)/(1-ramp)
}

export function riverView(refresh:()=>void){
  const trigger=document.querySelector<HTMLButtonElement>('#river-rise')!
  const dialog=document.querySelector<HTMLDialogElement>('#river-view')!
  const pause=document.querySelector<HTMLButtonElement>('#river-pause')!
  const scenes=dialog.querySelectorAll<HTMLButtonElement>('[data-view]')
  const zooms=dialog.querySelectorAll<HTMLButtonElement>('[data-zoom]')
  const label=dialog.querySelector<HTMLElement>('#rail-status')!
  let zoom=0,target=0,origin=0,zoomTime=1
  let current=stops.pier,from=current,goal=current,selected=current
  let elapsed=0,duration=0,brake=0,paused=false,closing=false
  function controls(){
    label.hidden=selected!==stops.bridge&&current.bridge<.6
    for(const b of zooms)b.disabled=+b.dataset.zoom!>0?target===3:target===0
    pause.title=paused?'Resume scene':'Pause scene'
    pause.setAttribute('aria-label',pause.title)
    pause.querySelector('path')!.setAttribute('d',paused?'M6 4l13 8-13 8Z':'M8 5v14M16 5v14')
    for(const button of scenes)button.setAttribute('aria-pressed',String(stops[button.dataset.view!]===selected))
  }
  function enter(){
    current=from=goal=selected=stops.pier
    elapsed=duration=brake=zoom=target=origin=0
    zoomTime=1
    paused=false
    controls()
    dialog.showModal()
    refresh()
  }
  function exit(){
    closing=false
    dialog.close()
    trigger.focus({preventScroll:true})
    refresh()
  }
  function close(){
    if(closing)return
    closing=true
    if(history.state?.riverRise)history.back()
    else exit()
  }
  function depart(){
    from=current
    goal=selected
    elapsed=brake=0
    const distance=Math.max(Math.abs(goal.rise-from.rise),Math.abs(goal.landing-from.landing),Math.abs(goal.bridge-from.bridge))
    duration=(goal.bridge||from.bridge?20:goal.landing||from.landing?18:14)*Math.sqrt(distance)
  }
  function magnify(level:number){
    target=Math.max(0,Math.min(3,level))
    origin=zoom
    zoomTime=origin===target?1:0
  }
  for(const button of zooms)button.addEventListener('click',()=>{
    magnify(target+Number(button.dataset.zoom))
    paused=false
    controls()
    refresh()
  })
  for(const button of scenes)button.addEventListener('click',()=>{
    const next=stops[button.dataset.view!]
    if(next===selected)return
    selected=next
    magnify(0)
    // Ease out of the current move before redirecting from this exact pose.
    if(elapsed<duration&&!paused)brake=brake||.48
    else depart()
    paused=false
    controls()
    refresh()
  })
  trigger.addEventListener('click',()=>{
    history.pushState({...history.state,riverRise:true},'')
    enter()
  })
  dialog.addEventListener('cancel',event=>{event.preventDefault();close()})
  dialog.querySelector('#river-close')!.addEventListener('click',close)
  pause.addEventListener('click',()=>{
    paused=!paused
    controls()
    refresh()
  })
  return {
    get open(){return dialog.open},
    get paused(){return paused},
    get shot(){return current},
    get bridge(){return selected===stops.bridge||current.bridge>.01},
    get zoom(){return 1.5**zoom},
    get zoomed(){return target>0},
    get moving(){return elapsed<duration||zoomTime<1},
    enable(active:boolean){
      trigger.hidden=!active||typeof dialog.showModal!=='function'
      if(dialog.open&&trigger.hidden)close()
    },
    historyChange(){
      if(dialog.open){exit();return location.pathname==='/'}
      if(history.state?.riverRise&&!trigger.hidden&&trigger.isConnected){enter();return true}
      return false
    },
    advance(dt:number){
      const zooming=zoomTime<1
      if(zooming){
        zoomTime=Math.min(1,zoomTime+dt/(.65+.22*Math.abs(target-origin)))
        zoom=zoomTime===1?target:origin+(target-origin)*ease(zoomTime)
      }
      if(elapsed>=duration)return zooming
      elapsed=Math.min(duration,elapsed+dt*(brake?(.5-.5*Math.cos(Math.PI*brake/.48)):1))
      const u=ease(elapsed/duration)
      current=elapsed===duration?goal:{
        rise:from.rise+(goal.rise-from.rise)*u,
        landing:from.landing+(goal.landing-from.landing)*u,
        bridge:from.bridge+(goal.bridge-from.bridge)*u
      }
      if(brake&&((brake-=dt)<=0||elapsed===duration))depart()
      if(selected!==stops.bridge&&current.bridge<.6&&!label.hidden)label.hidden=true
      return true
    }
  }
}
