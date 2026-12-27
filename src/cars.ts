// Simulated street traffic on the real network. No public feed reports
// individual cars, so this fills the surveyed lanes with drivers who follow
// the Intelligent Driver Model (Treiber, Hennecke and Helbing, 2000), brake
// for corners, signals and each other, and choose a turn at each junction.
//
// Only streets in view are simulated. A street out of sight sleeps: its cars
// keep their places at no cost and drive on when it comes back into view.
// Cars that drive into a sleeping street leave, and others take their place
// where awake streets begin, so the traffic in view keeps its density.
import type {Sees} from './visibility'
export type Streets={edges:[number,number,number,number,number,number,number[]][],signals:number[]}
// x, y, z, bearing, pitch, roll, model, colour, brake, opacity.
export type Car=number[]
export const carStride=10
type Edge={from:number,to:number,level:number,lanes:number,two:boolean,speed:number,length:number,path:number[],at:number[],trimA:number,trimB:number,phase:number,major:number}
// A lane belongs to one street, or joins two of them across a junction.
type Lane={path:Float32Array,at:Float32Array,length:number,limit:number,cars:Driver[],edge:number,lane:number,to:number,joins:[number,number]}
type Driver={road:Lane,s:number,v:number,a:number,size:number,model:number,paint:number,next?:Lane,after?:Lane,
  pitch:number,roll:number,turn:number,fade:number,leaving:boolean,stuck:number,eager:number,tail:number[]}

const laneWidth=3.3,spacing=2,headway=1.25,brake=2
// Length in metres and share of the fleet: sedan, taxi or SUV, van, truck, bus.
const fleet=[[4.7,.40],[4.8,.36],[5.6,.13],[8.4,.08],[12.2,.03]]
// Share of peak traffic by New York hour, following the usual two peaks.
const demand=[.34,.25,.2,.18,.21,.33,.55,.8,.95,.94,.9,.9,.92,.93,.95,.98,1,1,.96,.86,.75,.66,.56,.45]

export function idm(v:number,desired:number,gap:number,closing:number,pull=1.5){
  const wanted=spacing+Math.max(0,v*headway+v*closing/(2*Math.sqrt(pull*brake)))
  const free=1-(v/Math.max(.1,desired))**4
  return Math.max(-7.5,pull*(free-(wanted/Math.max(.1,gap))**2))
}

export function cars(model:Streets,capacity=620,seed=20261){
  const random=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
  const lit=new Set(model.signals)
  const out=new Map<number,number[]>(),into=new Map<number,number[]>()
  const edges:Edge[]=model.edges.map(([from,to,level,lanes,two,speed,points],i)=>{
    const path:number[]=[],at=[0]
    for(let k=0;k<points.length;k+=3){
      path.push(points[k]/10,points[k+1]/100,points[k+2]/10)
      if(k)at.push(at.at(-1)!+Math.hypot(path[k]-path[k-3],path[k+2]-path[k-1]))
    }
    for(const [map,node] of [[out,from],[into,to]] as const)map.set(node,[...(map.get(node)??[]),i])
    // Opposite approaches share a phase. Crossing streets land in the other.
    const n=path.length,bearing=Math.atan2(path[n-1]-path[n-4],path[n-3]-path[n-6])*180/Math.PI
    const phase=((bearing-75)%180+180)%180<90?0:1
    return {from,to,level,lanes,two:!!two,speed:speed/100,length:at.at(-1)!,path,at,trimA:0,trimB:0,phase,major:speed*lanes}
  })
  const reverse=(a:Edge,b:Edge)=>a.from===b.to&&a.to===b.from
  const legs=(node:number)=>new Set([...(out.get(node)??[]).map(i=>edges[i].to),...(into.get(node)??[]).map(i=>edges[i].from)]).size
  // Stop short of the crossing street, leaving room for the turning curve.
  for(const e of edges){
    const cut=(node:number)=>legs(node)>2?Math.min(9,e.length*.36):Math.min(3,e.length*.3)
    e.trimA=out.get(e.from)&&into.get(e.from)?cut(e.from):0
    e.trimB=out.get(e.to)&&into.get(e.to)?cut(e.to):0
  }
  function sample(path:ArrayLike<number>,at:ArrayLike<number>,s:number){
    let i=1
    while(i<at.length-1&&at[i]<s)i++
    const f=Math.max(0,Math.min(1,(s-at[i-1])/Math.max(.001,at[i]-at[i-1]))),k=3*i
    const dx=path[k]-path[k-3],dz=path[k+2]-path[k-1],n=Math.hypot(dx,dz)||1
    return [path[k-3]+dx*f,path[k-2]+(path[k+1]-path[k-2])*f,path[k-1]+dz*f,dx/n,dz/n]
  }
  function build(points:number[],limit:number,edge:number,lane:number,to:number,joins:[number,number]=[edge,edge]):Lane{
    const at=new Float32Array(points.length/3)
    for(let i=1;i<at.length;i++)at[i]=at[i-1]+Math.hypot(points[3*i]-points[3*i-3],points[3*i+2]-points[3*i-1])
    return {path:new Float32Array(points),at,length:at.at(-1)!,limit,cars:[],edge,lane,to,joins}
  }
  const lanes=edges.map((e,i)=>Array.from({length:e.lanes},(_,lane)=>{
    // Lane 0 is the right-hand one. Traffic keeps right of the centreline.
    const side=e.two?(e.lanes-lane-.5)*laneWidth:((e.lanes-1)/2-lane)*laneWidth
    const points:number[]=[],marks=[e.trimA,...e.at.filter(s=>s>e.trimA+.5&&s<e.length-e.trimB-.5),e.length-e.trimB]
    for(const s of marks){
      // Average the directions either side of a bend so offsets never cross.
      const [x,y,z]=sample(e.path,e.at,s),a=sample(e.path,e.at,s-1.5),b=sample(e.path,e.at,s+1.5)
      const u=a[3]+b[3],v=a[4]+b[4],n=Math.hypot(u,v)||1
      points.push(x+v/n*side,y,z-u/n*side)
    }
    return build(points,e.speed,i,lane,e.to)
  }))
  const links=new Map<string,Lane>()
  function link(from:Lane,edge:number,lane:number){
    const key=from.edge+','+from.lane+','+edge+','+lane,found=links.get(key)
    if(found)return found
    const goal=lanes[edge][lane],n=from.path.length
    const a=sample(from.path,from.at,from.length),b=sample(goal.path,goal.at,0)
    const span=Math.hypot(b[0]-a[0],b[2]-a[2]),turn=Math.max(-1,Math.min(1,a[3]*b[3]+a[4]*b[4]))
    const pull=span*(.36+.1*(1-turn)),points:number[]=[]
    const steps=turn>.995?2:10
    for(let i=0;i<=steps;i++){
      const t=i/steps,q=1-t,w=[q*q*q,3*q*q*t,3*q*t*t,t*t*t]
      points.push(w[0]*a[0]+w[1]*(a[0]+a[3]*pull)+w[2]*(b[0]-b[3]*pull)+w[3]*b[0],
        from.path[n-2]+(b[1]-from.path[n-2])*t,
        w[0]*a[2]+w[1]*(a[2]+a[4]*pull)+w[2]*(b[2]-b[4]*pull)+w[3]*b[2])
    }
    // Comfortable cornering is about 2.2 m/s² of lateral acceleration.
    const angle=Math.acos(turn),radius=angle>.06?Math.max(3.5,span/(2*Math.sin(angle/2))):1e4
    const made=build(points,Math.min(edges[edge].speed,edges[from.edge].speed,Math.sqrt(2.2*radius)),-1,lane,edges[from.edge].to,[from.edge,edge])
    links.set(key,made)
    return made
  }
  function choose(road:Lane):[Lane,Lane]|undefined{
    const e=edges[road.edge],n=e.path.length
    const u=[e.path[n-3]-e.path[n-6],e.path[n-1]-e.path[n-4]],l=Math.hypot(...u)||1
    let total=0
    const options=(out.get(e.to)??[]).filter(i=>!reverse(e,edges[i])).map(i=>{
      const p=edges[i].path,v=[p[3]-p[0],p[5]-p[2]],m=Math.hypot(...v)||1
      const straight=(u[0]*v[0]+u[1]*v[1])/(l*m),left=(u[0]*v[1]-u[1]*v[0])/(l*m)
      // Prefer to continue, avoid hairpins and stay on the larger road.
      const weight=straight<-.75?0:(straight>.8?3:.8)*(edges[i].level===e.level?1:.6)*Math.sqrt(edges[i].lanes)
      total+=weight
      return {i,weight,straight,left}
    })
    if(!total)return
    let pick=random()*total
    const {i,straight,left}=options.find(o=>(pick-=o.weight)<=0&&o.weight>0)??options.find(o=>o.weight>0)!
    const count=edges[i].lanes
    const lane=straight>.8?Math.min(count-1,Math.round(road.lane*(count-1)/Math.max(1,e.lanes-1))):left>0?count-1:0
    return [link(road,i,lane),lanes[i][lane]]
  }
  const open=lanes.flat().filter(l=>edges[l.edge].level!==2&&l.length>12)
  // Parkways and bridges carry several times the flow of a side street.
  const share=(l:Lane)=>edges[l.edge].level%2?1:.34
  // Streets reach a little past their lanes. Cars turn up at a corner before
  // the corner itself is in view, and brake for a queue just out of it.
  const margin=45
  const boxes=edges.map(({path}):Parameters<Sees>=>{
    const box=[Infinity,Infinity,Infinity,-Infinity,-Infinity,-Infinity]
    path.forEach((v,i)=>{box[i%3]=Math.min(box[i%3],v);box[i%3+3]=Math.max(box[i%3+3],v)})
    return [box[0]-margin,box[1]-1,box[2]-margin,box[3]+margin,box[4]+4,box[5]+margin]
  })
  const seen=new Uint8Array(edges.length).fill(1)
  const awake=(l:Lane)=>!!(seen[l.joins[0]]||seen[l.joins[1]])
  const flow=(l:Lane)=>l.length*share(l)
  const total=open.reduce((n,l)=>n+flow(l),0)
  let streets=open,sources:Lane[]=[],portion=1,started=false
  // Awake lanes that traffic enters from beyond the simulated streets.
  function gates(){
    sources=streets.filter(l=>!into.get(edges[l.edge].from)?.some(i=>seen[i]&&!reverse(edges[i],edges[l.edge])))
  }
  gates()
  // Every driver on an awake street.
  const everyone:Driver[]=[]
  function enter(road:Lane,s:number){
    let pick=random(),model=0
    while(model<fleet.length-1&&(pick-=fleet[model][1])>0)model++
    // Buses and trucks keep off the parkway.
    if(model>2&&edges[road.edge].level===1){model=1}
    const length=fleet[model][0]
    if(s<length+1)s=Math.min(length+1,road.length)
    if(road.cars.some(c=>Math.abs(c.s-s)<Math.max(length,c.size)+5))return
    const [x,y,z,dx,dz]=sample(road.path,road.at,s)
    const driver:Driver={road,s,v:road.limit*.6,a:0,size:length,model,paint:random(),pitch:0,roll:0,turn:0,fade:0,leaving:false,
      stuck:0,eager:.86+.26*random(),tail:[x-dx*length*.6,y,z-dz*length*.6]}
    road.cars.push(driver)
    road.cars.sort((a,b)=>b.s-a.s)
    everyone.push(driver)
  }
  function leave(d:Driver){
    d.road.cars.splice(d.road.cars.indexOf(d),1)
    everyone.splice(everyone.indexOf(d),1)
    for(const [node,h] of held)if(h===d)held.delete(node)
  }
  const held=new Map<number,Driver>()
  // Wake the streets the camera can see and put the rest to sleep.
  function focus(sees:Sees,hour:number){
    let changed=!started
    const woken=new Set<number>()
    for(let i=0;i<edges.length;i++){
      const on=+sees(...boxes[i])
      if(on===seen[i])continue
      seen[i]=on
      changed=true
      if(on)woken.add(i)
    }
    if(!changed)return
    streets=open.filter(awake)
    portion=streets.reduce((n,l)=>n+flow(l),0)/total
    gates()
    everyone.length=0
    for(const l of lanes.flat())if(l.cars.length&&awake(l))everyone.push(...l.cars)
    for(const l of links.values())if(l.cars.length&&awake(l))everyone.push(...l.cars)
    // A claim on a junction lapses with the driver who made it.
    for(const [node,d] of held)if(!awake(d.road))held.delete(node)
    if(!started){warm(hour);return}
    // Streets seen for the first time already have traffic on them. The
    // margin keeps this out of the picture.
    const before=everyone.length
    const fresh=streets.filter(l=>woken.has(l.edge)&&!l.cars.length)
    for(let tries=0;fresh.length&&everyone.length<target(hour)&&tries<fresh.length*6;tries++){
      const road=fresh[Math.floor(random()*fresh.length)]
      if(random()<Math.min(1,road.length/120)*share(road))enter(road,random()*road.length)
    }
    for(let i=before;i<everyone.length;i++)everyone[i].fade=1
  }
  let clock=0
  // A 90 s cycle, offset along the street like a green wave.
  function green(e:Edge,left:number,v:number){
    const n=e.path.length,offset=(e.path[n-3]*.5+e.path[n-1]*.85)/9
    const t=(((clock-offset)%90)+90)%90,mine=e.phase?t-45:t
    if(mine>=0&&mine<39)return true
    // On amber, go only when stopping would be harsh.
    return mine>=39&&mine<42&&v*v/(2*Math.max(.5,left))>3
  }
  function mayGo(d:Driver,e:Edge,left:number){
    const arrivals=into.get(e.to)??[],node=e.to
    const target=d.after!,back=awake(target)?target.cars.at(-1):undefined
    // Never block the box: the far side needs room for this car.
    if(legs(node)>2&&back&&back.s-back.size<d.size+2.5&&back.v<2.5)return false
    if(lit.has(node))return green(e,left,d.v)
    const rivals=arrivals.filter(i=>edges[i]!==e&&!reverse(edges[i],e))
    if(!rivals.length||legs(node)<3)return true
    const top=Math.max(...rivals.map(i=>edges[i].major))
    if(e.major>top*1.2)return true
    if(e.major<top){
      // Yield to the larger road until there is a gap.
      for(const i of rivals)if(seen[i]&&edges[i].major>e.major)for(const lane of lanes[i]){
        const first=lane.cars[0]
        if(first&&lane.length-first.s<first.v*3.2+4&&first.v>1)return false
      }
      if(awake(target)&&target.cars.some(c=>c.s-c.size<9&&c.v>4))return false
    }
    const holder=held.get(node)
    // Lanes of one approach cross together. A claim lapses if unused.
    if(holder&&holder!==d&&holder.road.edge!==d.road.edge&&!(holder.road.edge>=0&&holder.stuck>3))return false
    if(left<14)held.set(node,d)
    return left<14
  }
  function plan(d:Driver){
    if(d.road.edge>=0&&!d.next){
      const route=choose(d.road)
      if(route)[d.next,d.after]=route
    }
  }
  function step(dt:number){
    clock+=dt
    for(const d of everyone){
      plan(d)
      const {road}=d,left=road.length-d.s
      let desired=road.limit*d.eager,gap=1e3,closing=0
      const ahead=road.cars[road.cars.indexOf(d)-1]
      if(ahead){gap=ahead.s-ahead.size-d.s;closing=d.v-ahead.v}
      else{
        let reach=left
        for(const next of road.edge<0?[d.after]:[d.next,d.after]){
          if(!next||reach>70||!awake(next))break
          const last=next.cars.at(-1)
          if(last){gap=reach+last.s-last.size;closing=d.v-last.v;break}
          reach+=next.length
        }
      }
      // Slow for the corner in time to take it comfortably.
      if(d.next)desired=Math.min(desired,Math.sqrt(d.next.limit**2+2*1.7*Math.max(0,left)))
      let a=idm(d.v,desired,gap,closing)
      if(road.edge>=0&&d.next&&left<75){
        const e=edges[road.edge]
        const stopping=d.v*d.v/(2*Math.max(.3,left-.6))
        if(stopping<5.5&&!mayGo(d,e,left))a=Math.min(a,idm(d.v,desired,left+spacing-.8,d.v))
      }
      d.a+=(a-d.a)*(1-Math.exp(-dt*9))
    }
    for(const d of [...everyone]){
      d.v=Math.max(0,d.v+d.a*dt)
      if(d.v===0&&d.a<0)d.a=0
      d.s+=d.v*dt
      d.stuck=d.v<.15?d.stuck+dt:0
      if(d.s>=d.road.length){
        const goal=d.road.edge>=0?d.next:d.after
        if(!goal||!awake(goal)){leave(d);continue}
        const over=d.s-d.road.length
        d.road.cars.splice(d.road.cars.indexOf(d),1)
        if(d.road.edge<0){
          if(held.get(d.road.to)===d)held.delete(d.road.to)
          d.next=d.after=undefined
        }
        d.road=goal
        d.s=over
        goal.cars.push(d)
        goal.cars.sort((a,b)=>b.s-a.s)
      }
      // Fade at the edge of the model rather than vanishing in the road.
      const last=!d.next&&d.road.edge>=0&&!choose(d.road)
      if(last&&d.road.length-d.s<18||d.stuck>150)d.leaving=true
      d.fade=Math.max(0,Math.min(1,d.fade+(d.leaving?-dt:dt)*1.2))
      if(d.leaving&&d.fade===0){leave(d);continue}
      // The front follows the lane and the rear axle trails behind it, so a
      // long bus swings wide while a car turns in.
      const [x,y,z]=sample(d.road.path,d.road.at,d.s),base=d.size*.62
      let u=x-d.tail[0],v=z-d.tail[2]
      const n=Math.hypot(u,v)||1,before=d.turn
      u/=n;v/=n
      d.tail=[x-u*base,y,z-v*base]
      d.turn=Math.atan2(u,v)
      let yaw=d.turn-before
      yaw-=2*Math.PI*Math.round(yaw/(2*Math.PI))
      // Weight transfer on the springs: dive under braking, lean in a bend.
      const ease=1-Math.exp(-dt*5),lateral=before?yaw/Math.max(dt,.001)*d.v:0
      d.pitch+=(-d.a*.0085-d.pitch)*ease
      d.roll+=(Math.max(-4,Math.min(4,lateral))*.011-d.roll)*ease
    }
  }
  // The awake streets' share of the city's traffic at this hour.
  function target(hour:number){
    const h=((hour%24)+24)%24,i=Math.floor(h),f=h-i
    return Math.round(capacity*portion*(demand[i]*(1-f)+demand[(i+1)%24]*f))
  }
  function populate(hour:number,dt=1){
    const wanted=target(hour)
    // Replace cars that drove off the map at its edges; top up elsewhere.
    for(let tries=0;streets.length&&everyone.length<wanted&&tries<(dt>1?4000:3);tries++){
      const pool=dt<=1&&random()<.8&&sources.length?sources:streets
      const road=pool[Math.floor(random()*pool.length)]
      if(random()>(pool===streets?Math.min(1,road.length/120):1)*share(road))continue
      enter(road,pool===sources?1:random()*road.length)
    }
  }
  // Lane lines, centre lines, stop bars and crosswalks as thin quads in the
  // city mesh. Broken lines are 10 ft with 30 ft gaps (MUTCD 3A.06).
  function markings(){
    const mesh:number[]=[],white=0,yellow=6
    function bar(e:Edge,s:number,S:number,u:number,U:number,color:number){
      const [x,y,z,dx,dz]=sample(e.path,e.at,s),[X,Y,Z,DX,DZ]=sample(e.path,e.at,S)
      const p=[[x+dz*u,y,z-dx*u],[X+DZ*u,Y,Z-DX*u],[X+DZ*U,Y,Z-DX*U],[x+dz*U,y,z-dx*U]]
      for(const i of [0,1,2,0,2,3])mesh.push(p[i][0],p[i][1]+.03,p[i][2],p[i][0],p[i][2],0,45,2,color,1,0,0)
    }
    for(const e of edges){
      if(e.level===2)continue
      const half=e.lanes*laneWidth/2,left=e.two?0:-half,right=e.two?2*half:half,begin=e.trimA+(e.trimA>4?1.2:0),end=e.length-e.trimB-(e.trimB>4?1.2:0)
      for(let k=1;k<e.lanes;k++)for(let s=begin;s+3.05<end;s+=12.2)bar(e,s,s+3.05,left+k*laneWidth-.06,left+k*laneWidth+.06,white)
      if(e.two)for(let s=begin;s<end-.5;s+=9)bar(e,s,Math.min(end,s+9),.08,.19,yellow)
      if(e.level||e.speed>14)continue
      if(e.trimB>5){
        bar(e,e.length-e.trimB+.1,e.length-e.trimB+.6,left+.2,right-.2,white)
        for(let u=left-1.3;u<right+1.1;u+=1.05)bar(e,e.length-e.trimB+1.7,e.length-e.trimB+4.7,u,u+.42,white)
      }
      if(e.trimA>5&&!e.two)for(let u=left-1.3;u<right+1.1;u+=1.05)bar(e,e.trimA-4.7,e.trimA-1.7,u,u+.42,white)
    }
    return mesh
  }
  // Drive half a minute before the first frame so queues have formed.
  function warm(hour:number){
    started=true
    populate(hour,9)
    for(let i=0;i<300;i++)step(.1)
    for(const d of everyone)d.fade=1
  }
  const frame=new Float32Array(capacity*2*carStride)
  return {
    focus,
    warm,
    step(dt:number,hour:number){populate(hour);step(dt)},
    get drivers(){return everyone},
    markings,
    frame(){
      let n=0
      for(const d of everyone){
        if(d.road.edge>=0&&edges[d.road.edge].level===2||n>=frame.length)continue
        const [x,y,z]=sample(d.road.path,d.road.at,d.s),half=d.size/2,s=Math.sin(d.turn),c=Math.cos(d.turn)
        const slope=(y-sample(d.road.path,d.road.at,Math.max(0,d.s-4))[1])/4
        frame.set([x-s*half,y-slope*half,z-c*half,d.turn,d.pitch+slope,d.roll,d.model,d.paint,d.a<-.45||d.v<.3?1:0,d.fade],n)
        n+=carStride
      }
      return frame.subarray(0,n)
    }
  }
}
