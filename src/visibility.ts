// What the camera can see, worked out before anything is drawn or simulated.
//
// Three tests, cheapest first, all conservative: they may keep something
// hidden but never drop something visible.
//   1. Tiles. The city is one vertex buffer sorted into map tiles, so any part
//      of it can be skipped as a range.
//   2. View frustum. A tile whose bounding box is wholly outside one side of
//      the view is skipped (Assarsson and Möller, 2000).
//   3. Occlusion horizon. Marching outward over the roofs gives the skyline
//      seen in each direction. Whatever stays below the skyline of nearer
//      buildings is skipped (Downs, Möller and Séquin, 2001).
// Everything runs on the CPU for the current camera, without queries to the
// GPU, so nothing arrives a frame late when the view turns.
import {packedStride} from './mesh.ts'
import type {Flat} from './shells.ts'

// Bounding box: low and high east, up and north.
export type Sees=(x:number,y:number,z:number,X:number,Y:number,Z:number)=>boolean
type Sides=Float64Array
const words=packedStride/4

// Sort triangles into map tiles. Street furniture, mid-rise walls and towers
// get separate boxes, because a tower stays in view long after the street
// around it is hidden. Large ground triangles go to coarser tiles, or they
// would stretch the box of everything beside them.
export type Tiles={data:Uint32Array,boxes:Float32Array,first:Int32Array,count:Int32Array}
export function tiles(packed:ArrayBuffer,cell=128,groups?:number[],inPlace=false):Tiles & {groups?:number[]}{
  const labels:number[]=[]
  const source=new Uint32Array(packed),at=new Float32Array(packed),n=source.length/(3*words)
  const sizes=[cell,cell*4,cell*64],owner=new Uint32Array(n),numbers=new Map<number,number>(),keys:number[]=[],sum:number[]=[]
  for(let t=0;t<n;t++){
    const a=t*3*words,b=a+words,c=b+words
    const x=Math.min(at[a],at[b],at[c]),X=Math.max(at[a],at[b],at[c])
    const z=Math.min(at[a+2],at[b+2],at[c+2]),Z=Math.max(at[a+2],at[b+2],at[c+2])
    const top=Math.max(at[a+1],at[b+1],at[c+1]),span=Math.max(X-x,Z-z)
    const level=span<cell*.6?0:span<cell*2.4?1:2,size=sizes[level]
    const layer=top<22?0:top<80?1:2
    const key=(groups?.[t]??0)*2**26+((level*4+layer)*1024+Math.floor((z+Z)/2/size)+512)*1024+Math.floor((x+X)/2/size)+512
    let tile=numbers.get(key)
    if(tile===undefined){numbers.set(key,tile=keys.length);keys.push(key);sum.push(0);if(groups)labels.push(groups[t]??0)}
    owner[t]=tile
    sum[tile]++
  }
  // Neighbouring tiles sit side by side in the buffer. Triangles keep their
  // order inside a tile, so coplanar surfaces resolve the same every time.
  const order=keys.map((_,i)=>i).sort((a,b)=>keys[a]-keys[b]),place=new Uint32Array(keys.length),next=new Uint32Array(keys.length)
  const first=new Int32Array(keys.length),count=new Int32Array(keys.length)
  let run=0
  order.forEach((tile,i)=>{place[tile]=i;next[tile]=run;first[i]=3*run;count[i]=3*sum[tile];run+=sum[tile]})
  const data=inPlace?source:new Uint32Array(source.length),boxes=new Float32Array(6*keys.length)
  for(let i=0;i<boxes.length;i++)boxes[i]=i%6<3?Infinity:-Infinity
  for(let t=0;t<n;t++){
    const from=t*3*words,to=next[owner[t]]++*3*words,k=place[owner[t]]*6
    if(inPlace)owner[t]=to/(3*words)
    else for(let i=0;i<3*words;i++)data[to+i]=source[from+i]
    for(let v=0;v<3;v++)for(let i=0;i<3;i++){
      const p=at[from+v*words+i]
      if(p<boxes[k+i])boxes[k+i]=p
      if(p>boxes[k+3+i])boxes[k+3+i]=p
    }
  }
  // Each input triangle has one unique destination. Follow permutation
  // cycles with one triangle of scratch instead of a second full city copy.
  if(inPlace){
    const size=3*words,scratch=new Uint32Array(size)
    for(let t=0;t<n;t++){
      if(owner[t]===t)continue
      scratch.set(source.subarray(t*size,(t+1)*size))
      let i=t
      do{
        const to=owner[i]
        owner[i]=i
        for(let j=0;j<size;j++){
          const old=data[to*size+j]
          data[to*size+j]=scratch[j]
          scratch[j]=old
        }
        i=to
      }while(i!==t)
    }
  }
  return {data,boxes,first,count,groups:groups?order.map(i=>labels[i]):undefined}
}

// Keep material ranges contiguous within the city and bridge buffers.
// Only the first vertex needs testing: a triangle has one surface kind.
export function materialTiles(packed:ArrayBuffer,inPlace=false){
  const bytes=new Uint8Array(packed),n=bytes.length/(3*packedStride)
  const groups=new Array<number>(n)
  let split=0
  for(let i=0;i<n;i++){
    const kind=bytes[i*3*packedStride+22]
    const wall=kind<4||kind===11||kind===14
    groups[i]=wall?1:0
    if(!wall)split+=3
  }
  return {...tiles(packed,128,groups,inPlace),split}
}

// Clip a sorted, visible set of vertex ranges to a material span. The
// prepass still consumes the complete set and uses the same projection.
export function sliceSelection(seen:Selection,lo:number,hi:number){
  const {starts,counts}=seen
  let i=0
  while(i<starts.length&&starts[i]+counts[i]<=lo)i++
  let j=i
  while(j<starts.length&&starts[j]<hi)j++
  if(i===j)return
  const ends=starts[j-1]+counts[j-1]
  const start=starts[i],first=counts[i],last=counts[j-1]
  const left=Math.max(0,lo-start),right=Math.max(0,ends-hi)
  starts[i]+=left;counts[i]-=left;counts[j-1]-=right
  return {i,n:j-i,restore(){
    starts[i]=start;counts[i]=first;counts[j-1]=last
  }}
}

// The five sides of the view that harbor.ts projects, as inward planes. There
// is no far side: haze hides distance, but towers show through it.
export function frustum(view:number[],eye:number[],near:number,base=0,region:number[]=[0,0,1,1]):Sides{
  const [angle,fx,fy,water]=view,dx=-Math.cos(angle),dz=Math.sin(angle),c=Math.cos(eye[3]),s=Math.sin(eye[3])
  const depth=[dx*c,s,dz*c],across=[.5*depth[0]+fx*dz,.5*depth[1],.5*depth[2]-fx*dx]
  const up=[-dx*s,c,-dz*s].map((v,i)=>(water*depth[i]+fy*v-base*depth[i])/(1-base))
  const [x,y,w,h]=region,out=new Float64Array(20)
  const side=(i:number,n:number[],d=0)=>{
    // Unit normals, with a hand's width of slack for the shader's precision.
    const l=Math.hypot(...n)
    for(let k=0;k<3;k++)out[4*i+k]=n[k]/l
    out[4*i+3]=(-n[0]*eye[0]-n[1]*eye[1]-n[2]*eye[2]-d)/l+.1
  }
  side(0,depth,near)
  side(1,across.map((v,i)=>v-x*depth[i]))
  side(2,across.map((v,i)=>(x+w)*depth[i]-v))
  side(3,up.map((v,i)=>v-y*depth[i]))
  side(4,up.map((v,i)=>(y+h)*depth[i]-v))
  return out
}
// The footprint of a solar shadow map, matching solarBox() in harbor.ts.
// Buildings outside it cannot cast into the map.
export function shaft(sun:number[],[x,y,z]:number[],[w,h]:number[]):Sides{
  const dx=-Math.cos(sun[1]),dz=Math.sin(sun[1]),a=sun[0]*Math.PI/180,out=new Float64Array(16)
  const across=[dz,0,-dx],up=[-dx*Math.sin(a),Math.cos(a),-dz*Math.sin(a)]
  ;[across,across,up,up].forEach((n,i)=>{
    const sign=i%2?-1:1
    for(let k=0;k<3;k++)out[4*i+k]=sign*n[k]
    out[4*i+3]=(i<2?w:h)-sign*(n[0]*x+n[1]*y+n[2]*z)+.1
  })
  return out
}
// Only the corner furthest along each inward normal needs testing.
export function within(p:Sides,x:number,y:number,z:number,X:number,Y:number,Z:number){
  for(let i=0;i<p.length;i+=4)
    if(p[i]*(p[i]>0?X:x)+p[i+1]*(p[i+1]>0?Y:y)+p[i+2]*(p[i+2]>0?Z:z)+p[i+3]<0)return false
  return true
}

// Plan of solid buildings and of dry ground, in four-metre cells. A cell only
// counts when it and all eight neighbours are covered. That margin is wider
// than the gap between two marched directions, so nothing slips between them.
const cell=4,x0=-1950,z0=-350,columns=1040,rows=800,tallest=545
const reach=3300,spread=.0022
export function plan(shells:ArrayLike<number>,step:number,ground:Flat[]){
  // Rasterise at half size, then keep the lowest of each four samples, so an
  // alley is never bridged.
  const fine=2,W=columns*fine,H=rows*fine,size=cell/fine
  const heights=new Float32Array(W*H),land=new Uint8Array(W*H)
  function fill(ax:number,az:number,bx:number,bz:number,cx:number,cz:number,put:(k:number,s:number,t:number)=>void){
    const area=(bx-ax)*(cz-az)-(cx-ax)*(bz-az)
    if(Math.abs(area)<1e-6)return
    const j0=Math.max(0,Math.ceil(Math.min(az,bz,cz)-.5)),j1=Math.min(H-1,Math.floor(Math.max(az,bz,cz)-.5))
    const i0=Math.max(0,Math.ceil(Math.min(ax,bx,cx)-.5)),i1=Math.min(W-1,Math.floor(Math.max(ax,bx,cx)-.5))
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
      const x=i+.5-ax,z=j+.5-az,s=((bx-ax)*z-x*(bz-az))/area,t=(x*(cz-az)-(cx-ax)*z)/area
      if(s>=0&&t>=0&&s+t<=1)put(j*W+i,s,t)
    }
  }
  for(let v=0;v<shells.length;v+=3*step){
    const a=v,b=v+step,c=b+step,u=(k:number)=>(shells[k]-x0)/size,w=(k:number)=>(shells[k+2]-z0)/size
    fill(u(a),w(a),u(b),w(b),u(c),w(c),(k,s,t)=>{
      const y=shells[a+1]+t*(shells[b+1]-shells[a+1])+s*(shells[c+1]-shells[a+1])
      if(y>heights[k])heights[k]=y
    })
  }
  for(const [points,index] of ground)for(let i=0;i<index.length;i+=3){
    const u=(k:number)=>(points[2*index[k]]/10-x0)/size,w=(k:number)=>(points[2*index[k]+1]/10-z0)/size
    fill(u(i),w(i),u(i+1),w(i+1),u(i+2),w(i+2),k=>{land[k]=1})
  }
  const solid=new Float32Array(columns*rows),dry=new Uint8Array(columns*rows)
  for(let j=0;j<rows;j++)for(let i=0;i<columns;i++){
    const k=j*fine*W+i*fine,q=j*columns+i
    solid[q]=Math.min(heights[k],heights[k+1],heights[k+W],heights[k+W+1])
    dry[q]=land[k]&land[k+1]&land[k+W]&land[k+W+1]
  }
  // Lowest of each cell and its neighbours, along one axis and then the other.
  for(const map of [solid,dry])for(const [step,length,across,lines] of [[1,columns,columns,rows],[columns,rows,1,columns]])for(let l=0;l<lines;l++){
    let before=0,here=map[l*across]
    for(let i=0,k=l*across;i<length;i++,k+=step){
      const after=i+1<length?map[k+step]:0
      map[k]=Math.min(before,here,after)
      before=here;here=after
    }
  }
  return {solid,dry}
}

// The skyline by direction and distance from one eye. Each direction stores
// the steepest sight line blocked so far, so a box is hidden once the value at
// its near edge is above its top.
function horizon({solid,dry}:ReturnType<typeof plan>){
  let blocked=new Float32Array(0),at=new Float64Array(0)
  let eye=[0,0,0,0],centre=0,left=0,bins=0,steps=0,pitch=1
  return {
    // Returns whether any open water is in view.
    look(view:number[],position:number[],near:number){
      eye=position
      bins=0
      const [angle,fx,fy,water]=view,c=Math.cos(eye[3]),s=Math.sin(eye[3])
      let l=Infinity,r=-Infinity,stretch=0,lowest=Infinity
      for(const u of [0,.5,1])for(const v of [0,1]){
        const x=(u-.5)/fx,y=(v-water)/fy,forward=c-y*s,flat=Math.hypot(x,forward)
        // Looking steeply up or down takes in every direction at once.
        if(forward<.12)return true
        l=Math.min(l,Math.atan2(x,forward));r=Math.max(r,Math.atan2(x,forward))
        stretch=Math.max(stretch,flat)
        lowest=Math.min(lowest,(s+y*c)/flat)
      }
      centre=angle;left=l
      bins=Math.ceil((r-l)/spread)
      pitch=(r-l)/bins
      // Nothing nearer than the near plane is drawn, so it hides nothing.
      const distances:number[]=[]
      for(let t=Math.max(3,near*stretch*1.02);t<reach;t+=Math.max(cell,t*.012))distances.push(t)
      at=Float64Array.from(distances)
      steps=at.length
      if(blocked.length<(bins+1)*steps)blocked=new Float32Array((bins+1)*steps)
      let river=false
      for(let b=0;b<=bins;b++){
        const a=left+b*pitch,dx=-Math.cos(angle+a),dz=Math.sin(angle+a),row=b*steps
        let most=-Infinity,k=0
        for(;k<steps;k++){
          const t=at[k],i=Math.floor((eye[0]+dx*t-x0)/cell),j=Math.floor((eye[2]+dz*t-z0)/cell)
          const known=i>=0&&j>=0&&i<columns&&j<rows,q=j*columns+i
          const h=known?solid[q]:0
          if(h){
            const slope=(h-eye[1])/t
            if(slope>most)most=slope
          }else if(!river&&-eye[1]/t>most&&-eye[1]/t>lowest-.01&&!(known&&dry[q]))river=true
          blocked[row+k]=most
          // No roof further out can rise above this one.
          if(most*t>tallest-eye[1]&&most>0){k++;break}
        }
        for(;k<steps;k++)blocked[row+k]=most
        // The bay runs on to the horizon past the end of the model.
        if(most<-eye[1]/reach&&lowest<0)river=true
      }
      return river
    },
    hides(x:number,z:number,X:number,Y:number,Z:number){
      if(!bins)return false
      const near=Math.hypot(Math.max(x-eye[0],0,eye[0]-X),Math.max(z-eye[2],0,eye[2]-Z))
      if(near<=at[0])return false
      // Directions covered by the footprint, measured from its middle so a
      // box behind the camera never wraps round.
      const s=Math.sin(centre),c=Math.cos(centre)
      const bearing=(px:number,pz:number)=>Math.atan2(px*s+pz*c,pz*s-px*c)
      const middle=bearing((x+X)/2-eye[0],(z+Z)/2-eye[2])
      let low=0,high=0,far=0
      for(let i=0;i<4;i++){
        const px=(i&1?X:x)-eye[0],pz=(i&2?Z:z)-eye[2]
        let d=bearing(px,pz)-middle
        if(d>Math.PI)d-=2*Math.PI
        if(d<-Math.PI)d+=2*Math.PI
        low=Math.min(low,d);high=Math.max(high,d)
        far=Math.max(far,Math.hypot(px,pz))
      }
      const from=Math.max(0,Math.floor((middle+low-left)/pitch)),to=Math.min(bins,Math.ceil((middle+high-left)/pitch))
      // Beyond the edge of the view the frustum has already decided.
      if(from>to)return false
      const slope=(Y-eye[1])/(Y>eye[1]?near:far)
      let a=0,b=steps-1
      while(a<b){const m=(a+b+1)>>1;if(at[m]<=near)a=m;else b=m-1}
      for(let i=from;i<=to;i++)if(blocked[i*steps+a]<slope)return false
      return true
    }
  }
}

// One view of the city. aim() once per camera, then ask for tiles, boxes or
// the river. Shadow maps and reflections use their own sides.
export function visibility(map:ReturnType<typeof plan>){
  const roofs=horizon(map)
  let sides=frustum([0,1,1,.5],[0,0,0,0],1),river=true
  const sees:Sees=(x,y,z,X,Y,Z)=>within(sides,x,y,z,X,Y,Z)&&!roofs.hides(x,z,X,Y,Z)
  return {
    sees,
    get river(){return river},
    aim(view:number[],eye:number[],near:number,base:number){
      sides=frustum(view,eye,near,base)
      // The opening crop is always half river.
      river=roofs.look(view,eye,near)||base>0
    },
    // Ranges to draw, with neighbours in the buffer joined together.
    select({boxes,first,count}:Omit<Tiles,'data'>,p=sides,occlusion=true,mirror?:number,omit?:(i:number)=>boolean){
      const starts:number[]=[],counts:number[]=[]
      for(let i=0,k=0;i<first.length;i++,k+=6){
        if(omit?.(i))continue
        const x=boxes[k],z=boxes[k+2],X=boxes[k+3],Z=boxes[k+5]
        let y=boxes[k+1],Y=boxes[k+4]
        // Reflections hang below the waterline and reach up to the cropped
        // horizon, as the vertex shader draws them.
        if(mirror!==undefined)[y,Y]=[-Math.max(0,Y),y>0?-y:mirror]
        if(!within(p,x,y,z,X,Y,Z)||occlusion&&roofs.hides(x,z,X,Y,Z))continue
        const n=starts.length-1
        if(n>=0&&starts[n]+counts[n]===first[i])counts[n]+=count[i]
        else{starts.push(first[i]);counts.push(count[i])}
      }
      return {starts:Int32Array.from(starts),counts:Int32Array.from(counts)}
    }
  }
}
export type Selection={starts:Int32Array,counts:Int32Array}
