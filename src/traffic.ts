// Positions use the same east/north metre grid as pier.json. Run slightly
// behind the receiver so most frames interpolate two real observations.
type Fix={at:number,x:number,z:number,h:number,speed:number,course:number|null}
type Feed={available:boolean,tracks:Fix[][]}
type Snapshot={now:number,ferries:Feed,helicopters:Feed}
export type Vehicle={x:number,z:number,h:number,yaw:number,speed:number,alpha:number,air:boolean}

export function sample(trail:Fix[],clock:number,air:boolean):Vehicle|undefined{
  const last=trail.at(-1)
  if(!last)return
  const age=clock-last.at,ttl=air?20:40
  if(age>=ttl||age< -3)return
  const at=clock-(air?6:12)
  const i=trail.findIndex(p=>p.at>=at)
  const b=i<0?last:trail[i],a=i>0?trail[i-1]:b
  const t=a===b?0:(at-a.at)/(b.at-a.at)
  const mix=(u:number,v:number)=>u+(v-u)*t
  const from=(a.course??b.course??45)*Math.PI/180
  const angle=b.course===null?0:b.course*Math.PI/180-from
  const yaw=from+t*Math.atan2(Math.sin(angle),Math.cos(angle))
  // Allow a little dead reckoning between packets, never a synthetic route.
  const extra=last.course===null?0:Math.min(air?1:2,Math.max(0,at-last.at))
  const travel=extra*last.speed
  const x=mix(a.x,b.x)+Math.sin(yaw)*travel,z=mix(a.z,b.z)+Math.cos(yaw)*travel
  const h=mix(a.h,b.h),speed=mix(a.speed,b.speed)
  if(![x,z,h,yaw,speed].every(Number.isFinite)||(!air&&z-x>1200))return
  return {x,z,h,yaw,speed,air,alpha:Math.min(1,(ttl-age)/4)}
}

export function traffic(){
  let snapshot:Snapshot|undefined,received=0,timer=0
  let controller:AbortController|undefined
  const status=(text:string)=>{
    const el=document.querySelector('.traffic-status')
    if(el)el.textContent=text
  }
  async function poll(){
    const request=controller=new AbortController()
    const timeout=setTimeout(()=>request.abort(),6000)
    let delay=5000
    try{
      const response=await fetch('/api/pier-traffic',{signal:request.signal,cache:'no-store',priority:'low'})
      if(!response.ok)throw Error()
      const data:Snapshot=await response.json()
      if(!Number.isFinite(data.now)||![data.ferries,data.helicopters].every(f=>
        Array.isArray(f?.tracks)&&f.tracks.every(trail=>Array.isArray(trail)&&trail.every(p=>
          p&&[p.at,p.x,p.z,p.h,p.speed].every(Number.isFinite)&&(p.course===null||Number.isFinite(p.course))))))throw Error()
      if(controller!==request)return
      snapshot=data
      received=performance.now()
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
        if(clear){snapshot=undefined;status('')}
      }
    },
    frame(){
      const vehicles:Vehicle[]=[]
      if(snapshot){
        const clock=snapshot.now+(performance.now()-received)/1000
        for(const feed of [snapshot.ferries,snapshot.helicopters]){
          for(const trail of feed.tracks){
            const vehicle=sample(trail,clock,feed===snapshot.helicopters)
            if(vehicle)vehicles.push(vehicle)
          }
        }
      }
      return vehicles
    }
  }
}
