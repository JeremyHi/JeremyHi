declare const __RIVER_PATH__:number[][]
const path=__RIVER_PATH__
const rad=Math.PI/180
export const pierEye=path[0].concat(0)

// Keep the shifted principal point of the CSS shoreline at the first stop.
// Ease the dolly and lens to rest together, independent of screen refresh.
export function camera(view:number[],aspect:number,t:number){
  const u=t*t*t*(10+t*(-15+6*t))
  const index=u*(path.length-1),i=Math.min(Math.floor(index),path.length-2)
  const eye=path[i].map((x,k)=>x+(path[i+1][k]-x)*(index-i))
  eye.push(-6*rad*u)
  const end=[35*rad,1.08/aspect,1.08,.5]
  return {eye,view:view.map((x,k)=>x+(end[k]-x)*u)}
}

export function riverView(refresh:()=>void){
  const trigger=document.querySelector<HTMLButtonElement>('#river-rise')!
  const dialog=document.querySelector<HTMLDialogElement>('#river-view')!
  const pause=document.querySelector<HTMLButtonElement>('#river-pause')!
  const direction=document.querySelector<HTMLButtonElement>('#river-direction')!
  let t=0,goal=1,paused=false,hold=0,velocity=1,closing=false
  function controls(){
    pause.textContent=paused?'Resume scene':'Pause scene'
    direction.textContent=goal?'Return to Pier 1':'Rise over the river'
  }
  function enter(){
    t=0;goal=1;paused=false;hold=.45;velocity=1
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
  direction.addEventListener('click',()=>{
    goal=1-goal
    hold=0
    paused=false
    controls()
    refresh()
  })
  return {
    get open(){return dialog.open},
    get paused(){return paused},
    get progress(){return t},
    get moving(){return t!==goal&&hold<=0},
    enable(active:boolean){
      trigger.hidden=!active||typeof dialog.showModal!=='function'
      if(dialog.open&&trigger.hidden)close()
    },
    // Consume only this dialog's history entry. Normal route navigation
    // keeps its own focus, scroll and page-cache behaviour.
    historyChange(){
      if(dialog.open){exit();return location.pathname==='/'}
      if(history.state?.riverRise&&!trigger.hidden&&trigger.isConnected){enter();return true}
      return false
    },
    advance(dt:number){
      if(hold>0){hold-=dt;return false}
      if(t===goal)return false
      // Brake before reversing partway through the climb. At either
      // endpoint the lens easing already brings the camera to rest.
      const target=goal?1:-1
      if(t===0||t===1)velocity=target
      else velocity+=Math.max(-dt*3,Math.min(dt*3,target-velocity))
      t=Math.max(0,Math.min(1,t+velocity*dt/14))
      return true
    }
  }
}
