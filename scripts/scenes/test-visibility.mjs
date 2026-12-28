// Node 22.12: node --experimental-strip-types scripts/scenes/test-visibility.mjs
// Culling may keep something hidden but must never drop something visible.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {city,downtown,stride} from '../../src/city.ts'
import {pack,packedStride} from '../../src/mesh.ts'
import {solid} from '../../src/solid.ts'
import {frustum,plan,shaft,tiles,visibility,within,materialTiles,sliceSelection} from '../../src/visibility.ts'

const model=JSON.parse(await readFile(new URL('../../assets/scenes/city.json',import.meta.url)))
const blocks=downtown(model),landmarks=city(model),packed=pack([landmarks,blocks]),mesh=tiles(packed),words=packedStride/4
const total=mesh.data.length/(3*words)

// Phone packing must preserve every vertex, range and ordering decision.
const copy=packed.slice(0),compact=tiles(copy,128,undefined,true)
assert.equal(compact.data.buffer,copy)
assert.deepEqual(compact,mesh)
assert.deepEqual(materialTiles(packed.slice(0),true),materialTiles(packed))
// Tiling reorders triangles and nothing else.
assert.equal(mesh.data.length,packed.byteLength/4)
assert.equal(mesh.count.reduce((a,b)=>a+b,0),3*total)
const sum=words=>{let a=0,b=0;for(const w of words){a=(a+w)>>>0;b=(b+Math.imul(w^w>>>13,2654435761))>>>0}return [a,b]}
assert.deepEqual(sum(mesh.data),sum(new Uint32Array(packed)))
const at=new Float32Array(mesh.data.buffer)
mesh.first.forEach((first,i)=>{
  for(let v=first;v<first+mesh.count[i];v++)for(let k=0;k<3;k++){
    const p=at[v*words+k]
    assert.ok(p>=mesh.boxes[6*i+k]&&p<=mesh.boxes[6*i+3+k],'vertex outside its tile')
  }
})

let seed=5
const random=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
// The projection in harbor.ts, written out again.
function project([angle,fx,fy,water],eye,p){
  const x=p[0]-eye[0],y=p[1]-eye[1],z=p[2]-eye[2],dx=-Math.cos(angle),dz=Math.sin(angle)
  const forward=x*dx+z*dz,across=x*dz-z*dx,c=Math.cos(eye[3]),s=Math.sin(eye[3]),depth=forward*c+y*s
  return [.5+fx*across/depth,water+fy*(y*c-forward*s)/depth,depth]
}
const camera=()=>({view:[random()*6.283,.675,1.08,.5],near:2,
  eye:[-1500+random()*2400,3+random()**3*400,-100+random()*1700,random()*.7-.4]})
for(let i=0;i<4000;i++){
  const {view,eye,near}=camera(),region=i%3?[0,0,1,1]:[random()*.5,random()*.5,.3,.3],base=i%5?0:.32
  const sides=frustum(view,eye,near,base,region),p=[eye[0]+(random()-.5)*900,random()*200,eye[2]+(random()-.5)*900]
  const [u,v,depth]=project(view,eye,p),y=(v-base)/(1-base)
  const seen=depth>near&&u>region[0]&&u<region[0]+region[2]&&y>region[1]&&y<region[1]+region[3]
  if(seen)assert.ok(within(sides,...p,...p),'a visible point failed the frustum')
  else if(depth<near-1||u<region[0]-.2||u>region[0]+region[2]+.2)assert.ok(depth>0&&depth<1.5*near||!within(sides,...p,...p)||Math.hypot(p[0]-eye[0],p[2]-eye[2])<30,'the frustum lets everything through')
}
// A solar map keeps every caster over its footprint.
{
  const sun=[26,-.6,1,0],focus=[-760,95,430],extent=[640,470],sides=shaft(sun,focus,extent),a=26*Math.PI/180
  for(let i=0;i<4000;i++){
    const p=[-1700+random()*2000,random()*300,-300+random()*1600],q=p.map((v,k)=>v-focus[k])
    const dx=-Math.cos(sun[1]),dz=Math.sin(sun[1]),along=q[0]*dx+q[2]*dz
    const u=(q[0]*dz-q[2]*dx)/extent[0],v=(q[1]*Math.cos(a)-along*Math.sin(a))/extent[1]
    assert.equal(within(sides,...p,...p),Math.abs(u)<=1+.1/extent[0]&&Math.abs(v)<=1+.1/extent[1])
  }
}

// Shoot rays at real triangles and collect what they hit first. The tile of
// every first hit has to be in the selection for that camera.
const cell=32,columns=160,grid=Array.from({length:columns*columns},()=>[])
for(let t=0;t<total;t++){
  const o=t*3*words,xs=[0,1,2].map(v=>at[o+v*words]),zs=[0,1,2].map(v=>at[o+v*words+2])
  for(let j=Math.floor((Math.min(...zs)+1000)/cell);j<=(Math.max(...zs)+1000)/cell;j++)
    for(let i=Math.floor((Math.min(...xs)+2500)/cell);i<=(Math.max(...xs)+2500)/cell;i++)if(i>=0&&j>=0&&i<columns&&j<columns)grid[j*columns+i].push(t)
}
function hit(t,o,d,near){
  const k=t*3*words,a=[at[k],at[k+1],at[k+2]],u=[0,1,2].map(i=>at[k+words+i]-a[i]),v=[0,1,2].map(i=>at[k+2*words+i]-a[i])
  const cross=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]],dot=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2]
  const h=cross(d,v),det=dot(u,h)
  if(Math.abs(det)<1e-9)return Infinity
  const s=o.map((x,i)=>x-a[i]),m=dot(s,h)/det,q=cross(s,u),n=dot(d,q)/det,r=dot(v,q)/det
  return m>=0&&n>=0&&m+n<=1&&r>near?r:Infinity
}
function first(o,d,near){
  let i=Math.floor((o[0]+2500)/cell),j=Math.floor((o[2]+1000)/cell),best=Infinity,found=-1
  const next=(p,v,k,offset)=>v>0?((k+1)*cell-offset-p)/v:v<0?(k*cell-offset-p)/v:Infinity
  while(i>=0&&j>=0&&i<columns&&j<columns){
    for(const t of grid[j*columns+i]){const r=hit(t,o,d,near);if(r<best){best=r;found=t}}
    const x=next(o[0],d[0],i,2500),z=next(o[2],d[2],j,1000)
    if(best<Math.min(x,z))break
    if(x<z)i+=Math.sign(d[0]);else j+=Math.sign(d[2])
  }
  return found
}
const visible=visibility(plan(blocks,stride,[model.ground.land,model.ground.deck]))
const owner=new Int32Array(total),obstacles=solid([blocks],[landmarks])
mesh.first.forEach((v,i)=>owner.fill(i,v/3,(v+mesh.count[i])/3))
let rays=0,drawn=0,framed=0,dry=0
for(let n=0;n<90;n++){
  const {view,eye}=camera()
  // Half the cameras stand in the street, where most of the city is hidden.
  if(n%2){eye[1]=4+random()*8;eye[3]=random()*.3-.1}
  // The free camera's own limits: at least 3.9 m up, never inside a building,
  // and a near plane that stays short of the closest surface.
  eye[1]=Math.max(3.9,eye[1])
  if(obstacles.hit(...eye)){n--;continue}
  const near=Math.max(.6,Math.min(50,Math.min(eye[1]-2.4,obstacles.clearance(...eye))*.5))
  visible.aim(view,eye,near,0)
  const chosen=visible.select(mesh),keep=new Uint8Array(3*total)
  chosen.starts.forEach((s,i)=>keep.fill(1,s,s+chosen.counts[i]))
  drawn+=chosen.counts.reduce((a,b)=>a+b,0)/3
  framed+=visible.select(mesh,undefined,false).counts.reduce((a,b)=>a+b,0)/3
  dry+=!visible.river
  const c=Math.cos(eye[3]),s=Math.sin(eye[3]),dx=-Math.cos(view[0]),dz=Math.sin(view[0])
  for(let k=0;k<160;k++){
    const x=(random()-.5)/view[1],y=(random()-.5)/view[2],f=c-y*s,d=[dx*f+dz*x,s+y*c,dz*f-dx*x]
    const t=first(eye.slice(0,3),d,near)
    if(t<0){
      // Clear down to the river means the river is in view.
      const w=-eye[1]/d[1]
      if(d[1]<0&&w<2500&&eye[2]+w*d[2]<2700)assert.ok(visible.river,'missed the river')
      continue
    }
    rays++
    assert.ok(keep[3*t],'tile '+owner[t]+' is visible but was culled')
  }
}
assert.ok(rays>5000)
assert.ok(framed/90<total*.6&&drawn<framed*.8,'culling keeps too much')
assert.ok(dry>5,'every street view still draws reflections')
console.log('PASS visibility:',mesh.first.length,'tiles,',rays,'sight lines,',Math.round(framed/90),'of',total,'triangles in frame and',Math.round(drawn/90),'in sight')

// The two color passes must partition the depth pass exactly.
const sorted=materialTiles(packed)
const raw=new Uint8Array(sorted.data.buffer)
for(let i=0;i<total*3;i+=3){
  const k=raw[i*packedStride+22]
  assert.equal(i>=sorted.split,k<4||k===11||k===14)
}
const ranges={starts:Int32Array.of(3,12,36),counts:Int32Array.of(6,21,9)}
const original=structuredClone(ranges)
for(const [lo,hi] of [[0,6],[6,18],[18,27],[27,45],[45,Infinity]]){
  const part=sliceSelection(ranges,lo,hi)
  if(!part){assert.equal(lo,45);continue}
  const {i,n}=part
  assert.equal(ranges.starts[i],Math.max(lo,3))
  assert.equal(ranges.starts[i+n-1]+ranges.counts[i+n-1],hi)
  part.restore()
  assert.deepEqual(ranges,original)
}
