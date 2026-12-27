// Positions use the same east/north metre grid as city.json. Run slightly
// behind the receiver so most frames interpolate two real observations.
type Fix={at:number,x:number,z:number,h:number,speed:number,course:number|null,size?:number}
type Feed={available:boolean,tracks:Fix[][]}
type Snapshot={now:number,ferries:Feed,helicopters:Feed,airplanes?:Feed}
export type Vehicle={x:number,z:number,h:number,yaw:number,speed:number,alpha:number,air:boolean,wake?:number[],size?:number,climb?:number}

const arc=(radians:number)=>Math.atan2(Math.sin(radians),Math.cos(radians))
const expiry=(air:boolean)=>air?20:40
// Metres per second. Airplanes carry a length, helicopters do not.
const fastest=(air:boolean,size?:number)=>size?300:air?100:22

export function sample(trail:Fix[],clock:number,air:boolean):Vehicle|undefined{
  const last=trail.at(-1)
  if(!last)return
  const age=clock-last.at,ttl=expiry(air)
  if(age>=ttl||age< -3)return
  // Include polling and transport delay around 15 s ferry / 8 s air gaps.
  const at=clock-(air?12:20)
  if(at<trail[0].at&&trail[0].speed>=.5)return
  const i=trail.findIndex(p=>p.at>=at)
  const b=i<0?last:trail[i],a=i>0?trail[i-1]:b
  const t=a===b?0:(at-a.at)/(b.at-a.at)
  const mix=(u:number,v:number)=>u+(v-u)*t
  const dx=b.x-a.x,dz=b.z-a.z,distance=Math.hypot(dx,dz)
  const heading=distance>4?Math.atan2(dx,dz):undefined
  const from=a.course===null?heading:a.course*Math.PI/180
  const to=b.course===null?heading:b.course*Math.PI/180
  if(from===undefined&&to===undefined)return
  const idle=!air&&a.speed<.5&&b.speed<.5&&distance<4
  const yaw=from===undefined?to!:from+(idle||to===undefined?0:t*arc(to-from))
  const extra=idle?0:Math.min(air?1:2,Math.max(0,at-last.at))
  const travel=extra*last.speed
  const x=idle?a.x:mix(a.x,b.x)+Math.sin(yaw)*travel
  const z=idle?a.z:mix(a.z,b.z)+Math.cos(yaw)*travel
  const h=mix(a.h,b.h)
  // The GTFS speed field is optional. A real displacement still moves the
  // boat when the feed encodes a missing measurement as zero.
  const speed=idle?0:mix(a.speed,b.speed)||(distance>4?distance/(b.at-a.at):0)
  if(![x,z,h,yaw,speed].every(Number.isFinite)||(!air&&z-x>1200))return
  const movingFade=speed>=.5?1-Math.max(0,at-last.at-(air?1:2))/4:1
  if(movingFade<=0)return
  const pose:Vehicle={x,z,h,yaw,speed,air,alpha:Math.min(movingFade,(ttl-age)/4)}
  if(last.size){
    pose.size=last.size
    pose.climb=distance>4?Math.atan2(b.h-a.h,distance):0
  }
  return pose
}

type Track={trail:Fix[],air:boolean,pose?:Vehicle,stern:number[][]}

// Sample the displayed stern path every two metres. Offsets at 15, 30 and
// 45 metres behind the hull let the wake follow a turn instead of rotating
// rigidly with the next bearing. Nothing persists beyond a track's lifetime.
function wake(v:Vehicle,history:number[][],now:number){
  const s=Math.sin(v.yaw),c=Math.cos(v.yaw)
  const x=v.x-11*s,z=v.z-11*c
  while(history.length&&now-history.at(-1)![2]>14)history.pop()
  if(!history.length||Math.hypot(x-history[0][0],z-history[0][1])>=2){
    history.unshift([x,z,now])
    if(history.length>37)history.pop()
  }
  const offsets:number[]=[]
  let last=0,side=0
  for(const [X,Z] of history){
    const along=(x-X)*s+(z-Z)*c,lateral=(X-x)*c-(Z-z)*s
    if(along<last)break
    while(offsets.length<3&&along>=15*(offsets.length+1)){
      const t=(15*(offsets.length+1)-last)/(along-last)
      offsets.push(Math.max(-8,Math.min(8,side+t*(lateral-side))))
    }
    last=along
    side=lateral
  }
  while(offsets.length<3)offsets.push(Math.max(-8,Math.min(8,side)))
  // The wash can only extend over the observed, recently travelled path.
  offsets.push(Math.min(62,last))
  return offsets
}

// Match by an overlapping observation, never by feed order or nearest hull.
// A fresh anonymous history cannot steer a previous vessel across the river.
export function motion(){
  let tracks:Track[]=[],clock=0,received=0,offset=0,lastSnapshot=0,painted=0
  function advance(now:number){
    const dt=Math.max(0,now-received)
    received=now
    // Slew to relay time over successive frames. A slow request must never
    // rewind the scene or advance every vehicle by a whole network round trip.
    clock+=dt+Math.max(-dt*.05,Math.min(dt*.05,now+offset-clock-dt))
  }
  function ingest(data:Snapshot,now:number){
    if(clock&&data.now<lastSnapshot)return
    lastSnapshot=data.now
    if(!clock){clock=data.now;painted=now}
    else advance(now)
    received=now
    offset=data.now-now
    const old=new Set(tracks)
    tracks=[]
    for(const [air,feed] of [[false,data.ferries],[true,data.helicopters],[true,data.airplanes]] as const){
      for(const trail of feed?.tracks??[]){
        if(!trail.length||trail.some((p,i)=>{
          if(!i)return false
          const prev=trail[i-1],dt=p.at-prev.at
          return dt<=0||dt>expiry(air)||Math.hypot(p.x-prev.x,p.z-prev.z)>fastest(air,p.size)*dt+25
        }))continue
        let previous:Track|undefined
        for(const other of old){
          const last=other.trail.at(-1)!
          if(air===other.air&&trail.some(p=>p.at===last.at&&p.x===last.x&&p.z===last.z&&p.h===last.h)){
            previous=other
            old.delete(other)
            break
          }
        }
        tracks.push({trail,air,pose:previous?.pose,stern:previous?.stern??[]})
      }
    }
  }
  function frame(now:number){
    const vehicles:Vehicle[]=[]
    if(!clock)return vehicles
    advance(now)
    const dt=now-painted
    painted=now
    for(const track of tracks){
      const {air,trail,pose}=track
      const next=sample(trail,clock,air)
      if(!next){track.pose=undefined;track.stern.length=0;continue}
      if(pose&&dt<1){
        const dx=next.x-pose.x,dz=next.z-pose.z,dh=next.h-pose.h
        const distance=Math.hypot(dx,dz,dh)
        const limit=fastest(air,next.size)
        // Fade through a gap that cannot be reconciled within two seconds.
        if(distance>limit*2){
          pose.alpha=Math.max(0,pose.alpha-dt*2)
          if(!pose.alpha)track.pose=undefined
          else vehicles.push(pose)
          continue
        }
        const docked=!air&&!next.speed&&distance<4
        const gain=docked?0:Math.min(1-Math.exp(-dt*4),limit*dt/Math.max(.001,distance))
        next.x=pose.x+gain*dx
        next.z=pose.z+gain*dz
        next.h=pose.h+gain*dh
        const turn=arc(next.yaw-pose.yaw),rate=air?1.5:.45
        next.yaw=pose.yaw+(docked?0:Math.sign(turn)*Math.min(Math.abs(turn),dt*rate))
        if(next.climb!==undefined)next.climb=(pose.climb??0)+((next.climb-(pose.climb??0))*(1-Math.exp(-dt)))
        // Foam follows actual motion and dissipates after prediction ends.
        next.speed=pose.speed+(distance*gain/Math.max(.001,dt)-pose.speed)*(1-Math.exp(-dt*2))
      }
      next.alpha=Math.min(next.alpha,(pose?.alpha??0)+Math.min(.1,dt)*2)
      if(!air){
        if(!pose||dt>=1||next.speed<.3)track.stern.length=0
        next.wake=wake(next,track.stern,now)
      }
      track.pose=next
      vehicles.push(next)
    }
    return vehicles
  }
  return {ingest,frame}
}

export function traffic(){
  let playback=motion(),timer=0
  let controller:AbortController|undefined
  const status=(text:string)=>{
    const el=document.querySelector('.traffic-status')
    if(el)el.textContent=text
  }
  async function poll(){
    const request=controller=new AbortController()
    const started=performance.now()
    const timeout=setTimeout(()=>request.abort(),6000)
    let delay=5000
    try{
      const response=await fetch('/api/pier-traffic',{signal:request.signal,cache:'no-store',priority:'low'})
      if(!response.ok)throw Error()
      const data:Snapshot=await response.json()
      if(!Number.isFinite(data.now)||![data.ferries,data.helicopters,...(data.airplanes?[data.airplanes]:[])].every(f=>
        Array.isArray(f?.tracks)&&f.tracks.every(trail=>Array.isArray(trail)&&trail.every(p=>
          p&&[p.at,p.x,p.z,p.h,p.speed].every(Number.isFinite)&&(p.course===null||Number.isFinite(p.course))&&(p.size===undefined||(p.size>=5&&p.size<=80))))))throw Error()
      if(controller!==request)return
      const now=performance.now()
      // Relay timestamps are taken after upstream fetches. Bound the RTT
      // estimate so an upstream timeout can't age fresh observations by seconds.
      data.now+=Math.min(.15,(now-started)/2000)
      playback.ingest(data,now/1000)
      const sources=[data.ferries.available&&'NYC Ferry',data.helicopters.available&&'adsb.fi'].filter(Boolean)
      status(sources.length?'Connected to '+sources.join(' and ')+'.':'Traffic feeds unavailable.')
    }catch{
      if(controller!==request)return
      delay=30000
      status('Traffic feeds unavailable.')
    }finally{
      clearTimeout(timeout)
      if(controller===request)timer=window.setTimeout(poll,delay)
    }
  }
  return {
    enable(active:boolean,clear=false){
      if(active){
        if(!controller)void poll()
      }else{
        clearTimeout(timer)
        controller?.abort()
        controller=undefined
        playback=motion()
        if(clear)status('')
      }
    },
    frame:()=>playback.frame(performance.now()/1000)
  }
}
