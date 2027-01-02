// Node 22.12: node --experimental-strip-types scripts/scenes/test-pier.mjs
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {brooklyn,city,downtown,stride} from '../../src/city.ts'
import {axis,bridge,mid,railHeight} from '../../src/bridge.ts'
import {pack,packedStride} from '../../src/mesh.ts'
import {styleTable,surveyed} from '../../src/shells.ts'
import {manhattan} from './manhattan.mjs'
import {bake} from './bake-sky.mjs'

const model=JSON.parse(await readFile(new URL('../../assets/scenes/city.json',import.meta.url)))
const {shells,styles,ground}=model
const triangles=mesh=>mesh.length/(stride*3)
assert.ok(shells.length>950)
// Manhattan only. Building numbers start with 1 there, and nothing on the
// ground may lie across the river either.
assert.ok(shells.every(s=>String(s[0])[0]==='1'&&manhattan(s[1]/10,s[2]/10)),'a building outside Manhattan')
for(const kind of ['land','roads','green','deck','raised']){
  const [points,index]=ground[kind]
  assert.ok(index.length&&index.every(i=>manhattan(points[2*i]/10,points[2*i+1]/10)),kind+' outside Manhattan')
}
for(const kind of ['trees','bents'])assert.ok(ground[kind].every(([x,z])=>manhattan(x/10,z/10)),kind+' outside Manhattan')
assert.equal(ground.jersey,undefined)
assert.equal(styles.length,shells.length)
assert.equal(new Set(shells.map(s=>s[0])).size,shells.length)
for(const [bin,x,z,roof,,storey,bank,points,walls,roofs] of shells){
  assert.ok([bin,x,z,roof,...points].every(Number.isSafeInteger),bin)
  assert.ok(roof>0&&(bank===0||bank===1),bin)
  assert.ok(storey>2500&&storey<6700,'implausible storey height for '+bin)
  assert.ok(walls.length>2&&roofs.length>0,bin)
  for(const face of [...walls,...roofs]){
    assert.equal(face.length%3,0)
    assert.ok(face.every(i=>i>=0&&3*i<points.length),bin)
  }
  // Every shell reaches the street so no tower floats above the quay.
  assert.ok(points.some((y,i)=>i%3===1&&y===0),'floating shell '+bin)
}
for(const s of styles){
  assert.equal(s.length,18)
  assert.ok(s.every(Number.isFinite)&&s.slice(0,8).every(v=>v>=0&&v<=1))
}
// Published roof heights in metres above the river, within three per cent.
const height=bin=>shells.find(s=>s[0]===bin)[3]/10
for(const [bin,expected,name] of [[1000871,132,'120 Wall Street'],[1001007,254,'70 Pine Street'],
  [1088797,329,'3 World Trade Center'],[1088795,298,'4 World Trade Center'],[1088646,250,'56 Leonard Street'],
  [1087167,241,'Woolworth Building'],[1001018,248,'40 Wall Street']]){
  assert.ok(Math.abs(height(bin)-expected)<.03*expected+3,name+' is '+height(bin))
}

// An east-facing receiver sees a nearby wall, but not one behind it.
// Shared corners are packed only once and are interpolated on both triangles.
assert.ok(model.sky?.length>0,'run bake-sky.mjs after manhattan.mjs')
function testLight(offset){
  const wall=(bin,x,h)=>[bin,x,0,h,0,4000,0,[0,0,-100,0,h,-100,0,h,100,0,0,100],[[0,1,2,0,2,3]],[]]
  const sample={shells:[wall(1,0,200),wall(2,5*offset,100)],styles:styles.slice(0,2)}
  sample.sky=bake(sample,[])
  const mesh=downtown(sample)
  return Array.from({length:6},(_,i)=>mesh[stride*i+9])
}
const shaded=testLight(1)
assert.equal(shaded[0],shaded[3])
assert.equal(shaded[2],shaded[4])
assert.ok(shaded[0]<.65&&shaded[1]===1,'nearby wall should shade only the lower floor')
assert.ok(testLight(-1).every(v=>v===1),'back-facing blocker')
assert.throws(()=>downtown({...model,sky:'AA=='}),/Rebuild sky/)
const landmarks=city(model),near=downtown(model),span=bridge()
for(const mesh of [landmarks,near,span]){
  assert.equal(mesh.length%(3*stride),0)
  assert.ok(mesh.every(Number.isFinite))
  // Vertex clipping in the two material passes must agree for a whole triangle.
  for(let i=6;i<mesh.length;i+=3*stride){
    assert.equal(mesh[i],mesh[i+stride])
    assert.equal(mesh[i],mesh[i+2*stride])
  }
}
assert.deepEqual(city(model),landmarks)
assert.deepEqual(downtown(model),near)
console.log(shells.length,'surveyed buildings,',triangles(near)+triangles(landmarks),'triangles in Manhattan,',
  triangles(span),'more for the Manhattan Bridge')
assert.ok(triangles(near)+triangles(landmarks)<320000,'review the city geometry budget')
assert.ok(triangles(span)<40000,'review the bridge geometry budget')

// Wall normals face away from their building. An inverted wall lights the
// wrong side and turns every pane into a perfect mirror.
let inverted=0
for(const mesh of [near]){
  const facing=new Map()
  for(let i=0;i<mesh.length;i+=3*stride){
    if(mesh[i+6]!==2&&mesh[i+6]!==3)continue
    const s=shells[mesh[i+8]-surveyed]
    const mean=k=>(mesh[i+k]+mesh[i+stride+k]+mesh[i+2*stride+k])/3
    const [a,b]=[1,2].map(j=>[0,1,2].map(k=>mesh[i+j*stride+k]-mesh[i+k]))
    const area=Math.hypot(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0])
    const out=(mean(0)-s[1]/10)*Math.sin(mesh[i+5])-(mean(2)-s[2]/10)*Math.cos(mesh[i+5])
    facing.set(s[0],(facing.get(s[0])??0)+Math.sign(out)*area)
    // Rectangular walls end on a whole bay at each corner.
    assert.ok([0,1,2].every(j=>mesh[i+j*stride+10]>=-1e-6))
  }
  for(const sum of facing.values())if(sum<0)inverted++
}
assert.ok(inverted<=2,inverted+' buildings face inward')

// Nine four-pane bays along the full river elevation of 111 Wall.
let panes=0
for(let i=0;i<near.length;i+=stride)if(near[i+6]===3)panes=Math.max(panes,near[i+10])
assert.equal(panes,36)

// The packed vertex keeps kinds, tiles and seeds exact. The shader compares them.
const packed=pack([landmarks,near]),bytes=new Uint8Array(packed),words=new Uint16Array(packed)
assert.equal(packed.byteLength,(landmarks.length+near.length)/stride*packedStride)
for(let v=0;v<landmarks.length/stride;v+=97){
  assert.equal(bytes[v*packedStride+22],landmarks[v*stride+6])
  assert.equal(words[v*packedStride/2+13],landmarks[v*stride+8])
  assert.ok(Math.abs(words[v*packedStride/2+12]/512-landmarks[v*stride+7])<.002)
}
assert.equal(styleTable(model).length,styles.length*20)

// Overhangs are seen from the river, so every projecting volume needs an
// underside. Foliage stays opaque geometry for the depth and shadow passes.
const counts=new Map()
for(let i=6;i<landmarks.length;i+=stride*3)counts.set(landmarks[i],(counts.get(landmarks[i])||0)+1)
assert.ok(counts.get(17)>1000,'missing soffits')
assert.ok(counts.get(44)>40000,'missing inventoried trees')
for(const kind of [22,23,24,25,26,27,28,32,43,45,46,47,49])assert.ok(counts.get(kind)>1,'missing waterfront kind '+kind)
assert.ok(ground.bents.length>80&&ground.trees.length>1700&&ground.shore>200)
assert.ok(ground.trees.every(t=>t.length===4&&t[3]>=0&&t[3]<=5),'tree species class')
assert.ok((ground.greenRoofs||[]).length>=40,'missing BIN-matched green roofs')
assert.ok((ground.greenRoofs||[]).every(([bin])=>shells.some(s=>s[0]===bin)),'green roof BIN')

// Both suspension bridges follow the city's surveyed outlines.
assert.equal(railHeight(224),railHeight(-224))
assert.ok(railHeight(224)>42&&railHeight(224)<railHeight(0))
assert.ok(Math.abs(Math.hypot(...axis)-1)<1e-9&&Math.abs(Math.hypot(...brooklyn.axis)-1)<1e-3)
assert.ok(mid[0]>580&&mid[0]<600)

// Precast trim on 55 Water. Four mechanical bands include two concrete bands
// and two shadow strips. The cap and ribs use the same material.
let precast=0
for(let i=0;i<landmarks.length;i+=stride*3)if(landmarks[i+6]===21)precast++
assert.equal(precast,(2*(8+11)+2+1)*10,'55 Water ribs, mechanical bands and cap')

// Projecting trim stays on its survey wall, even where a face turns by
// fractions of a degree. Compare both ends of every strip with the original
// wall triangles in plan, independently of the trim generator's bearing.
for(const bin of [1000865,1000875,1000871,1000868,1000006]){
  const [,x,z,,,,,p,walls]=shells.find(row=>row[0]===bin)
  const id=Math.fround(bin*7.31%100)
  const segments=[]
  for(const face of walls)for(let j=0;j<face.length;j+=3)for(let k=0;k<3;k++){
    const a=3*face[j+k],b=3*face[j+(k+1)%3]
    const dx=p[b]-p[a],dz=p[b+2]-p[a+2]
    if(dx||dz)segments.push([p[a],p[a+2],dx,dz])
  }
  let count=0
  for(let i=0;i<landmarks.length;i+=stride){
    if(landmarks[i+7]!==id||landmarks[i+6]!==15)continue
    count++
    const X=10*landmarks[i]-x,Z=10*landmarks[i+2]-z
    assert.ok(segments.some(([a,b,dx,dz])=>{
      const t=Math.min(1,Math.max(0,((X-a)*dx+(Z-b)*dz)/(dx*dx+dz*dz)))
      return Math.hypot(X-a-t*dx,Z-b-t*dz)<6
    }),'detached trim on '+bin)
  }
  assert.ok(count>0&&count<3000,'trim budget for '+bin)
}
