import {trace} from './trace.ts'
import type {Solid} from './solid'
declare const __RIVER_PATH__:number[][]
const path=__RIVER_PATH__
const rad=Math.PI/180
export const pierEye=path[0].concat(0)

// Focal zoom runs through the same projection as geometry, occlusion,
// reflections and traffic. Blend through a high waypoint over both spans.
type Shot={rise:number,landing:number,bridge:number}
// Viewpoints beyond the first four: eye and target in metres.
const places:Record<string,[number[],number[]]>={
  wall:[[-806,5.8,374],[-1018,34,545]],
  seaport:[[-292,9,528],[-52,40,640]],
  chinatown:[[-106,185,1370],[122,13,1611]],
  soho:[[-435,217,2310],[-332,15,2630]],
  village:[[-338,185,3110],[15,6,3270]],
  east:[[842,211,2550],[1134,15,2833]],
  chelsea:[[-970,310,4570],[-554,22,5055]],
  flatiron:[[891,276,4690],[662,80,4400]],
  midtown:[[1620,465,4520],[988,182,5210]],
  central:[[2180,385,8180],[2620,18,9060]],
  west:[[1220,314,8900],[1556,40,9277]],
  upperEast:[[3200,330,7330],[2738,25,7610]],
  heights:[[3990,260,14850],[4342,24,15387]],
  harlem:[[3720,285,11990],[4270,15,12570]],
  inwood:[[5980,310,17970],[6350,20,18560]],
  overlook:[[-330,318,120],[-900,60,800]]
}
const ground={rise:0,landing:0,bridge:0}
const stops:Record<string,Shot>={
  pier:{rise:0,landing:0,bridge:0},rise:{rise:1,landing:0,bridge:0},
  landing:{rise:0,landing:1,bridge:0},bridge:{rise:0,landing:0,bridge:1}
}
// A pose is the whole camera in one list, so any two can be blended:
// x, y, z, pitch, bearing, the two focal lengths, horizon and bank crop.
type Pose=number[]
export const crop=(y:number)=>{const s=Math.max(0,Math.min(1,(y-5)/11));return 5*(1-s*s*(3-2*s))}
const lensFor=(aspect:number)=>1.08-.26*Math.max(0,Math.min(1,(1.15-aspect)/.7))
function look([eye,target]:number[][],aspect:number):Pose{
  const [x,y,z]=target.map((v,i)=>v-eye[i]),lens=lensFor(aspect)
  return [...eye,Math.atan2(y,Math.hypot(x,z)),Math.atan2(z,-x),lens/aspect,lens,.5,0]
}
const smooth=(a:number,b:number,x:number)=>{const s=Math.max(0,Math.min(1,(x-a)/(b-a)));return s*s*(3-2*s)}
export type Placement={eye:number[],view:number[],near:number[],free:boolean}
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

type Flight={from:Pose,to:Pose,lift:number,time:number,duration:number,arrive:()=>void}
// Movement keys follow their position, not the letter printed on them.
const keys:Record<string,[number,number]>={KeyW:[2,1],ArrowUp:[2,1],KeyS:[2,-1],ArrowDown:[2,-1],KeyD:[0,1],ArrowRight:[0,1],
  KeyA:[0,-1],ArrowLeft:[0,-1],KeyE:[1,1],KeyQ:[1,-1]}
const pad:Record<string,[number,number]>={forward:[2,1],back:[2,-1],right:[0,1],left:[0,-1],up:[1,1],down:[1,-1]}
// Camera limits for the main island plus the original river viewpoints.
const bounds=[[-1900,7420],[3.9,650],[-560,19650]]

export function riverView(refresh:()=>void,solid:()=>Solid|undefined){
  const trigger=document.querySelector<HTMLButtonElement>('#river-rise')!
  const dialog=document.querySelector<HTMLDialogElement>('#river-view')!
  const pause=document.querySelector<HTMLButtonElement>('#river-pause')!
  const scenes=dialog.querySelectorAll<HTMLButtonElement>('[data-view]')
  const zooms=dialog.querySelectorAll<HTMLButtonElement>('[data-zoom]')
  const moves=dialog.querySelector<HTMLElement>('.river-pad')!
  const label=dialog.querySelector<HTMLElement>('#rail-status')!
  let zoom=0,target=0,origin=0,zoomTime=1
  let current=stops.pier,from=current,goal=current,selected='pier'
  let elapsed=0,duration=0,brake=0,paused=false
  let leaving=false,abrupt=false
  // Free flight. A pose replaces the blended shot while it is set.
  let pose:Pose|undefined,flight:Flight|undefined
  let base:number[]=[],shape=1
  const held=new Set<string>(),speed=[0,0,0],nudge=[0,0,0],turn=[0,0]
  let boost=false,active=false,rest=0,nearest=50

  function controls(){
    trace?.mark('camera',{selected,paused})
    label.hidden=selected!=='bridge'&&current.bridge<.6
    for(const b of zooms)b.disabled=+b.dataset.zoom!>0?target===3:target===0
    pause.title=paused?'Resume scene':'Pause scene'
    pause.setAttribute('aria-label',pause.title)
    pause.querySelector('path')!.setAttribute('d',paused?'M6 4l13 8-13 8Z':'M8 5v14M16 5v14')
    for(const button of scenes)button.setAttribute('aria-pressed',String(button.dataset.view===selected))
    moves.hidden=selected!=='free'
    dialog.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'})
  }
  function reset(){
    current=from=goal=stops.pier
    selected='pier'
    elapsed=duration=brake=zoom=target=origin=0
    zoomTime=1
    pose=flight=undefined
    paused=leaving=abrupt=active=boost=false
    held.clear()
    speed.fill(0);nudge.fill(0);turn.fill(0)
    dialog.removeAttribute('data-leaving')
    dialog.removeAttribute('data-arriving')
  }
  function enter(){
    if(!dialog.open){reset();dialog.showModal()}
    controls()
    refresh()
  }
  function exit(){
    reset()
    dialog.close()
    trigger.focus({preventScroll:true})
    refresh()
  }
  // Fly home before handing the page back. A second Escape skips the flight.
  function leave(){
    if(abrupt||leaving||(selected==='pier'&&!pose&&elapsed>=duration&&zoom===0)){exit();return}
    leaving=true
    paused=false
    held.clear()
    selected='pier'
    dialog.setAttribute('data-leaving','')
    travel(home(),true,()=>exit())
    controls()
    refresh()
  }
  // Back is asynchronous. Never ask for it twice, or a quick second Escape
  // would leave the site.
  let returning=false
  function close(){
    if(returning)return
    if(!leaving&&history.state?.riverRise){returning=true;history.back()}
    else leave()
  }
  function home():Pose{return [...pierEye,...base,crop(pierEye[1])]}
  function snapshot():Pose{
    if(pose){const p=[...pose];p[5]*=1.5**zoom;p[6]*=1.5**zoom;return p}
    const shot=camera(base,shape,current,1.5**zoom)
    return shot?[...shot.eye,...shot.view,crop(shot.eye[1])]:home()
  }
  function near(p:Pose){
    const room=Math.min(p[1]-2.4,solid()?.clearance(p[0],p[1],p[2])??40)
    return Math.max(.6,Math.min(50,room*.5))
  }
  function travel(to:Pose,quick:boolean,arrive:()=>void){
    const start=snapshot(),map=solid()
    zoom=target=origin=0
    zoomTime=1
    const range=Math.hypot(to[0]-start[0],to[1]-start[1],to[2]-start[2])
    to=[...to]
    to[4]=start[4]+Math.atan2(Math.sin(to[4]-start[4]),Math.cos(to[4]-start[4]))
    // Climb only as far as the roofs in between require.
    let lift=0
    for(const height of range>1600?[660]:[0,25,60,110,180,270,370,480]){
      lift=height
      let clear=true
      for(let i=2;i<79&&clear;i++){
        const p=between(start,to,lift,i/80)
        clear=!map?.hit(p[0],p[1],p[2])
      }
      if(clear)break
    }
    const seconds=quick?1.7+Math.min(2.1,(range+2*lift)/620):3+Math.min(11,(range+2*lift)/105)
    flight={from:start,to,lift,time:0,duration:range<1&&Math.abs(to[4]-start[4])<.01?.5:seconds,arrive}
    pose=start
    elapsed=duration
    current=from=goal=ground
  }
  function between(a:Pose,b:Pose,lift:number,u:number):Pose{
    const across=lift>=660?smooth(.34,.66,u):lift?smooth(.1,.9,u):u,over=lift*smooth(0,.34,u)*(1-smooth(.66,1,u))
    const p=a.map((v,i)=>v+(b[i]-v)*(i===0||i===2?across:u))
    p[1]+=over
    // Glance down while high above the streets.
    p[3]-=Math.min(.42,over/620)
    return p
  }
  function depart(){
    from=current
    goal=stops[selected]
    elapsed=brake=0
    const distance=Math.max(Math.abs(goal.rise-from.rise),Math.abs(goal.landing-from.landing),Math.abs(goal.bridge-from.bridge))
    duration=(goal.bridge||from.bridge?20:goal.landing||from.landing?18:14)*Math.sqrt(distance)
  }
  function magnify(level:number){
    target=Math.max(0,Math.min(3,level))
    origin=zoom
    zoomTime=origin===target?1:0
  }
  // Hand the camera to the visitor from wherever it is now.
  function takeOver(){
    if(leaving)return false
    if(selected!=='free'||flight){
      pose=snapshot()
      const scale=Math.max(1,pose[6]/lensFor(shape))
      zoom=target=origin=Math.min(3,Math.log(scale)/Math.log(1.5))
      zoomTime=1
      pose[5]/=1.5**zoom;pose[6]/=1.5**zoom
      flight=undefined
      elapsed=duration
      brake=0
      current=from=goal=ground
      selected='free'
      paused=false
      controls()
    }
    wake()
    return true
  }
  function wake(){
    rest=0
    if(active&&!paused)return
    active=true
    if(paused){paused=false;controls()}
    refresh()
  }
  function show(view:string){
    if(view===selected&&!flight)return
    if(view==='free'){takeOver();return}
    const placed=places[view],before=pose||flight
    selected=view
    if(placed||before){
      const shot=stops[view]
      const to=placed?look(placed,shape):view==='pier'?home():(s=>[...s.eye,...s.view,crop(s.eye[1])])(camera(base,shape,shot)!)
      travel(to,false,()=>{
        // The four original stops hand back to their own blended path.
        if(shot){pose=undefined;current=from=goal=shot;controls()}
      })
    }else{
      magnify(0)
      // Ease out of the current move before redirecting from this exact pose.
      if(elapsed<duration&&!paused)brake=brake||.48
      else depart()
    }
    paused=false
    controls()
    refresh()
  }
  for(const button of zooms)button.addEventListener('click',()=>{
    magnify(target+Number(button.dataset.zoom))
    paused=false
    controls()
    refresh()
  })
  for(const button of scenes)button.addEventListener('click',()=>show(button.dataset.view!))
  // Hold a button to move, or press it once for a short step.
  for(const button of moves.querySelectorAll<HTMLButtonElement>('[data-move]')){
    const name=button.dataset.move!
    button.addEventListener('pointerdown',event=>{
      button.setPointerCapture(event.pointerId)
      if(takeOver())held.add(name)
    })
    for(const type of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(type,()=>held.delete(name))
    button.addEventListener('contextmenu',event=>event.preventDefault())
    button.addEventListener('click',event=>{
      if(event.detail===0&&takeOver()){const [axis,sign]=pad[name];nudge[axis]=sign*.45}
    })
  }
  dialog.addEventListener('keydown',event=>{
    if(event.metaKey||event.ctrlKey||event.altKey)return
    boost=event.shiftKey
    if(!keys[event.code])return
    event.preventDefault()
    if(!event.repeat&&takeOver())held.add(event.code)
  })
  dialog.addEventListener('keyup',event=>{boost=event.shiftKey;held.delete(event.code)})
  window.addEventListener('blur',()=>held.clear())

  // One finger or the mouse looks around, a tap turns toward that point, two
  // fingers move. Every gesture also has a button (WCAG 2.5.1 and 2.5.7).
  const touches=new Map<number,number[]>()
  let gesture=0,tapped=0
  const scene=(event:Event)=>!(event.target as Element).closest('button,.river-pad')
  function drag(dx:number,dy:number){
    if(!pose)return
    turn[0]-=dx/(innerWidth*pose[5]*1.5**zoom)
    turn[1]+=dy/(innerHeight*pose[6]*1.5**zoom)
  }
  const reach=()=>pose?Math.max(14,Math.min(420,(pose[1]-2)*1.7)):0
  dialog.addEventListener('pointerdown',event=>{
    if(!scene(event)||event.button>0)return
    dialog.setPointerCapture(event.pointerId)
    touches.set(event.pointerId,[event.clientX,event.clientY])
    if(touches.size===1)gesture=0
    else takeOver()
  })
  dialog.addEventListener('pointermove',event=>{
    const last=touches.get(event.pointerId)
    if(!last)return
    const dx=event.clientX-last[0],dy=event.clientY-last[1]
    gesture+=Math.hypot(dx,dy)
    if(gesture<6)return
    if(touches.size===1){if(takeOver())drag(dx,dy)}
    else if(touches.size===2&&takeOver()){
      const other=[...touches].find(([id])=>id!==event.pointerId)![1]
      const before=Math.hypot(last[0]-other[0],last[1]-other[1]),after=Math.hypot(event.clientX-other[0],event.clientY-other[1])
      const scale=reach()
      shift(-dx/innerWidth*scale*.7,dy/innerHeight*scale*.7,Math.log(Math.max(20,after)/Math.max(20,before))*scale)
    }
    last[0]=event.clientX;last[1]=event.clientY
  })
  for(const type of ['pointerup','pointercancel'])dialog.addEventListener(type,e=>{
    const event=e as PointerEvent
    if(!touches.delete(event.pointerId)||type==='pointercancel'||touches.size||gesture>=6)return
    if(!takeOver()||!pose)return
    const u=event.clientX/innerWidth-.5,v=pose[7]===undefined?0:1-event.clientY/innerHeight-pose[7]
    const now=performance.now()
    if(now-tapped<380){
      // A second tap flies most of the way to whatever is there.
      tapped=0
      const to=approach()
      if(to){travel(to,false,()=>{});refresh()}
      return
    }
    tapped=now
    turn[0]+=Math.atan(u/(pose[5]*1.5**zoom))
    turn[1]+=Math.atan(v/(pose[6]*1.5**zoom))
  })
  dialog.addEventListener('wheel',event=>{
    if(!scene(event))return
    event.preventDefault()
    if(takeOver())nudge[2]=Math.max(-1,Math.min(1,nudge[2]-event.deltaY*(event.deltaMode?.03:.0022)))
  },{passive:false})
  dialog.addEventListener('contextmenu',event=>{if(scene(event))event.preventDefault()})

  function approach():Pose|undefined{
    if(!pose)return
    const [x,y,z]=pose,pitch=pose[3]+turn[1],angle=pose[4]+turn[0]
    const d=[-Math.cos(angle)*Math.cos(pitch),Math.sin(pitch),Math.sin(angle)*Math.cos(pitch)],map=solid()
    let t=6
    while(t<900&&y+d[1]*t>3.9&&!map?.hit(x+d[0]*t,y+d[1]*t,z+d[2]*t,2))t+=3
    t=Math.max(0,Math.min(t*.72,t-14))
    if(t<4)return
    const to=[...pose]
    ;[x,y,z].forEach((v,i)=>{to[i]=clamp(v+d[i]*t,i)})
    to[3]=pitch;to[4]=angle
    turn.fill(0)
    return to
  }
  const clamp=(v:number,axis:number)=>Math.max(bounds[axis][0],Math.min(bounds[axis][1],v))
  // Move along the camera's own axes, sliding along walls it meets.
  function shift(right:number,up:number,forward:number){
    if(!pose)return
    const [,,,pitch,angle]=pose,c=Math.cos(pitch)
    const step=[Math.sin(angle)*right-Math.cos(angle)*c*forward,up+Math.sin(pitch)*forward,Math.cos(angle)*right+Math.sin(angle)*c*forward]
    const map=solid(),n=Math.ceil(Math.hypot(...step)/1.8)||1,stuck=map?.hit(pose[0],pose[1],pose[2])
    for(let i=0;i<n;i++)for(const axis of [0,2,1]){
      const next=pose.slice(0,3)
      next[axis]=clamp(next[axis]+step[axis]/n,axis)
      if(stuck||!map?.hit(next[0],next[1],next[2]))pose[axis]=next[axis]
    }
  }
  function roam(dt:number){
    if(!pose)return false
    const wish=[0,0,0]
    for(const name of held){const [axis,sign]=keys[name]??pad[name];wish[axis]+=sign}
    for(let i=0;i<3;i++){wish[i]=Math.max(-1,Math.min(1,wish[i]+nudge[i]*2.2));nudge[i]*=Math.exp(-dt*6);if(Math.abs(nudge[i])<.01)nudge[i]=0}
    // Walking pace between buildings, a helicopter's above them.
    const pace=Math.max(7,Math.min(95,4+pose[1]*.34))*(boost?2.6:1),grip=1-Math.exp(-dt*(wish.some(Boolean)?4.5:7))
    for(let i=0;i<3;i++)speed[i]+=(wish[i]*pace*(i===1?.62:1)-speed[i])*grip
    const going=Math.hypot(...speed)
    if(going>.04)shift(speed[0]*dt,speed[1]*dt,speed[2]*dt)
    else speed.fill(0)
    const ease=1-Math.exp(-dt*13)
    for(const [i,axis] of [[0,4],[1,3]]){
      const amount=Math.abs(turn[i])<2e-4?turn[i]:turn[i]*ease
      pose[axis]+=amount;turn[i]-=amount
    }
    pose[3]=Math.max(-1.45,Math.min(.95,pose[3]))
    // Relax whatever lens the last stop used into the free one.
    const lens=lensFor(shape),settle=1-Math.exp(-dt*3.2)
    let drift=0
    for(const [i,v] of [[5,lens/shape],[6,lens],[7,.5],[8,0]]){
      const gap=v-pose[i]
      drift=Math.max(drift,Math.abs(gap))
      pose[i]=Math.abs(gap)<.002?v:pose[i]+gap*settle
    }
    const busy=held.size>0||touches.size>0&&gesture>=6||going>.04||nudge.some(Boolean)||turn.some(t=>Math.abs(t)>2e-4)||drift>.002
    rest=busy?0:rest+dt
    // Hold the moving resolution briefly so small corrections do not flicker.
    if(rest>.2)active=false
    return true
  }
  trigger.addEventListener('click',()=>{
    if(trigger.hidden)return
    history.pushState({...history.state,riverRise:true},'')
    enter()
  })
  dialog.addEventListener('cancel',event=>{event.preventDefault();close()})
  // Chrome closes a dialog on a repeated Escape even when cancel is prevented.
  dialog.addEventListener('close',()=>{if(leaving||selected!=='pier'||pose){reset();trigger.focus({preventScroll:true});refresh()}})
  dialog.querySelector('#river-close')!.addEventListener('click',close)
  pause.addEventListener('click',()=>{
    paused=!paused
    held.clear()
    controls()
    refresh()
  })
  return {
    get open(){return dialog.open},
    // Keep the homepage backing store until the visitor actually departs.
    get atPier(){return selected==='pier'&&!pose&&!flight&&elapsed>=duration&&zoom===0&&zoomTime===1},
    get paused(){return paused},
    get bridge(){return selected==='bridge'||selected==='free'||current.bridge>.01||!!flight},
    get moving(){return elapsed<duration||zoomTime<1||!!flight||active},
    enable(on:boolean){
      trigger.hidden=!on||typeof dialog.showModal!=='function'
      if(!dialog.open||!trigger.hidden)return
      if(leaving)exit()
      else{abrupt=true;close()}
    },
    historyChange(){
      returning=false
      if(dialog.open){
        if(history.state?.riverRise){
          // Forward again during the flight home: stay.
          if(leaving){leaving=false;dialog.removeAttribute('data-leaving');dialog.removeAttribute('data-arriving');flight!.arrive=()=>{pose=undefined;current=from=goal=stops.pier;controls()};controls()}
          return true
        }
        const here=location.pathname==='/'
        if(!here)abrupt=true
        leave()
        return here
      }
      if(history.state?.riverRise&&!trigger.hidden&&trigger.isConnected){enter();return true}
      return false
    },
    // The portfolio lens and shape of the window, then the camera in use.
    camera(view:number[],aspect:number):Placement|undefined{
      if(pose&&!flight&&selected!=='free'&&aspect!==shape&&places[selected])pose=look(places[selected],aspect)
      base=view
      shape=aspect
      if(!pose){
        const shot=camera(view,aspect,current,1.5**zoom)
        return shot&&{...shot,near:[50,crop(shot.eye[1])],free:false}
      }
      const eye=pose.slice(0,4),lens=pose.slice(4,8),scale=1.5**zoom
      lens[1]*=scale;lens[2]*=scale
      // Move the near plane gradually. A jump would show as a flicker in
      // distant surfaces that nearly coincide.
      const wanted=near(pose)
      nearest=Math.min(wanted,nearest*1.06)
      return {eye,view:lens,near:[nearest,pose[8]],free:true}
    },
    advance(dt:number){
      const zooming=zoomTime<1
      if(zooming){
        zoomTime=Math.min(1,zoomTime+dt/(.65+.22*Math.abs(target-origin)))
        zoom=zoomTime===1?target:origin+(target-origin)*ease(zoomTime)
      }
      if(flight){
        const trip=flight
        trip.time=Math.min(trip.duration,trip.time+dt)
        pose=trip.time===trip.duration?[...trip.to]:between(trip.from,trip.to,trip.lift,ease(trip.time/trip.duration))
        if(leaving&&trip.duration-trip.time<.55)dialog.setAttribute('data-arriving','')
        if(trip.time===trip.duration){flight=undefined;trip.arrive()}
        return true
      }
      if(active&&pose)return roam(dt)||zooming
      if(elapsed>=duration)return zooming
      elapsed=Math.min(duration,elapsed+dt*(brake?(.5-.5*Math.cos(Math.PI*brake/.48)):1))
      const u=ease(elapsed/duration)
      current=elapsed===duration?goal:{
        rise:from.rise+(goal.rise-from.rise)*u,
        landing:from.landing+(goal.landing-from.landing)*u,
        bridge:from.bridge+(goal.bridge-from.bridge)*u
      }
      if(brake&&((brake-=dt)<=0||elapsed===duration))depart()
      if(selected!=='bridge'&&current.bridge<.6&&!label.hidden)label.hidden=true
      return true
    }
  }
}
