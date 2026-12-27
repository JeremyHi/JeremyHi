// GTFS station events have no GPS. Keep the source reports separate from
// the estimated distance along the tracks. Distances to midspan in metres
// follow the B/D and N/Q polylines in MTA supplemented shapes.txt.
type Report={origin:string,destination:string,route:string,at:number,arrival:number}
type Group={timestamp:number,reports:Report[]}
type Snapshot={now:number,groups:(Group|null)[]}
export type Train={track:number,along:number,route:string,direction:number}
const metres:Record<string,number>={D22:1303,Q01:1534,R30:2000,R31:2925}

export function estimate(r:Report,now:number){
  const sixth=r.route==='B'||r.route==='D'
  if(!sixth&&r.route!=='N'&&r.route!=='Q')return
  const a=r.origin.slice(0,-1),b=r.destination.slice(0,-1)
  const south=r.origin.endsWith('S'),city=sixth?'D22':'Q01'
  if(!r.origin.endsWith(south?'S':'N')||!r.destination.endsWith(south?'S':'N')||
    (south?a:b)!==city||!['R30','R31'].includes(south?b:a))return
  const duration=r.arrival-r.at
  if(!Number.isFinite(duration)||duration<240||duration>840||now<r.at||now>=r.arrival)return
  const speed=(metres[a]+metres[b])/duration
  const direction=south?1:-1
  const along=(speed*(now-r.at)-metres[a])*direction
  const track=(sixth?10:-10)+direction*2
  return {route:r.route,track,direction,along,speed}
}

export function railMotion(){
  type Run={key:string,report:Report,stamp:number,along:number}
  let runs:Run[]=[],offset=0,previous=0
  function ingest(snapshot:Snapshot,t:number){
    offset=snapshot.now-t
    const next:Run[]=[]
    for(const feed of snapshot.groups){
      if(!feed||!Number.isFinite(feed.timestamp)||snapshot.now-feed.timestamp>=60||
          feed.timestamp>snapshot.now+3)continue
      for(const report of feed.reports){
        const p=estimate(report,snapshot.now)
        if(!p||Math.abs(p.along)>950)continue
        const key=[report.origin,report.destination,report.route,report.at].join('/')
        const old=runs.find(run=>run.key===key)
        // Large revisions are evidence of a hold, never teleport a train.
        if(old&&Math.abs(old.along-p.along)>150)continue
        next.push({key,report,stamp:feed.timestamp,along:old?.along??p.along})
      }
    }
    runs=next
    if(!previous)previous=t
  }
  function frame(t:number){
    const dt=t-previous,now=t+offset
    previous=t
    const visible:Train[]=[]
    for(const run of runs){
      if(now-run.stamp>=60)continue
      const p=estimate(run.report,now)
      if(!p)continue
      const error=(p.along-run.along)*p.direction
      if(dt>1)run.along=p.along
      else run.along+=p.direction*dt*Math.max(0,Math.min(19,1.4*p.speed,p.speed+.26*error))
      // Reject estimates whose timing uncertainty could put a car outside
      // the open approaches, or overlap another consist on the same track.
      if(Math.abs(run.along)+92+p.speed*15>875)continue
      if(!visible.some(other=>other.track===p.track&&Math.abs(other.along-run.along)<210))
        visible.push({...p,along:run.along})
    }
    return visible
  }
  return {ingest,frame}
}

export function subway(){
  let playback=railMotion(),timer=0,controller:AbortController|undefined
  let stamps:number[]=[],checking=false
  let label:Element|null=null
  function status(value:string){
    label??=document.querySelector('#rail-status')
    if(label&&label.textContent!==value)label.textContent=value
  }
  async function poll(){
    const current=controller=new AbortController()
    const timeout=setTimeout(()=>current.abort(),6500)
    try{
      const response=await fetch('/api/pier-traffic?trains=1',{signal:current.signal,cache:'no-store',priority:'low'})
      if(!response.ok)throw Error()
      const data:Snapshot=await response.json()
      if(current!==controller)return
      if(!Number.isFinite(data.now)||!Array.isArray(data.groups))throw Error()
      const t=performance.now()/1000
      playback.ingest(data,t)
      checking=false
      stamps=data.groups.flatMap(f=>f&&Number.isFinite(f.timestamp)?[t+f.timestamp-data.now]:[])
    }catch{
      if(controller===current){checking=false;stamps=[];playback=railMotion()}
    }finally{
      clearTimeout(timeout)
      if(controller===current)timer=window.setTimeout(poll,12000)
    }
  }
  return {
    enable(on:boolean){
      if(on){
        if(!controller){checking=true;status('Checking MTA updates…');void poll()}
      }else if(controller){
        controller.abort()
        clearTimeout(timer)
        controller=undefined
        playback=railMotion()
        stamps=[]
      }
    },
    frame(){
      if(!controller||checking)return []
      const now=performance.now()/1000
      const trains=playback.frame(now)
      const routes=Array.from(new Set(trains.map(t=>t.route))).sort().join(' · ')
      status(routes?routes+' · Estimated from MTA updates':stamps.some(s=>now-s<60)?
        'No crossing currently estimated':'MTA updates unavailable')
      return trains
    }
  }
}
