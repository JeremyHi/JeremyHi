declare const __RIVER_PATH__:number[][]
const path=__RIVER_PATH__
const rad=Math.PI/180
export const pierEye=path[0].concat(0)

// Blend in the triangle formed by the three shots. The Pier 1 → River rise
// edge follows the baked curve. The other two approach the landing obliquely.
type Shot={rise:number,landing:number}
const stops:Record<string,Shot>={
  pier:{rise:0,landing:0},rise:{rise:1,landing:0},landing:{rise:0,landing:1}
}
export function camera(view:number[],aspect:number,{rise,landing}:Shot){
  if(!rise&&!landing)return
  const index=Math.min(1,rise/Math.max(1-landing,1e-8))*(path.length-1)
  const i=Math.min(Math.floor(index),path.length-2)
  const berth=[-532,48,181]
  const eye=path[i].map((x,k)=>{
    const point=x+(path[i+1][k]-x)*(index-i)
    return point+(berth[k]-point)*landing
  })
  // Sweep north near the floats. Keep the roof and water on screen in portrait.
  eye[2]+=104*landing*(1-landing)
  eye.push((-6*rise-10*landing)*rad)
  const focal=Math.min(1.55,2.05*aspect)
  const wide=[35*rad,1.08/aspect,1.08,.5],near=[8*rad,focal/aspect,focal,.5]
  return {eye,view:view.map((x,k)=>x+(wide[k]-x)*rise+(near[k]-x)*landing)}
}

export function riverView(refresh:()=>void){
  const trigger=document.querySelector<HTMLButtonElement>('#river-rise')!
  const dialog=document.querySelector<HTMLDialogElement>('#river-view')!
  const pause=document.querySelector<HTMLButtonElement>('#river-pause')!
  const scenes=dialog.querySelectorAll<HTMLButtonElement>('[data-view]')
  let current=stops.pier,from=current,goal=current,selected=current
  let elapsed=0,duration=0,brake=0,paused=false,closing=false
  function controls(){
    pause.title=paused?'Resume scene':'Pause scene'
    pause.setAttribute('aria-label',pause.title)
    pause.querySelector('path')!.setAttribute('d',paused?'M6 4l13 8-13 8Z':'M8 5v14M16 5v14')
    for(const button of scenes)button.setAttribute('aria-pressed',String(stops[button.dataset.view!]===selected))
  }
  function enter(){
    current=from=goal=selected=stops.pier
    elapsed=duration=brake=0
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
    const distance=Math.max(Math.abs(goal.rise-from.rise),Math.abs(goal.landing-from.landing))
    duration=(goal.landing||from.landing?18:14)*Math.sqrt(distance)
  }
  for(const button of scenes)button.addEventListener('click',()=>{
    const next=stops[button.dataset.view!]
    if(next===selected)return
    selected=next
    // Ease out of the current move before redirecting from this exact pose.
    if(elapsed<duration&&!paused)brake=.36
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
    get moving(){return elapsed<duration},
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
      if(elapsed>=duration)return false
      elapsed=Math.min(duration,elapsed+dt*(brake?brake/.36:1))
      const t=elapsed/duration,u=t*t*t*(10+t*(-15+6*t))
      current=elapsed===duration?goal:{
        rise:from.rise+(goal.rise-from.rise)*u,
        landing:from.landing+(goal.landing-from.landing)*u
      }
      if(brake&&((brake-=dt)<=0||elapsed===duration))depart()
      return true
    }
  }
}
