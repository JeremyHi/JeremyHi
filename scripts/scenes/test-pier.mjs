// Node 22.12: node --experimental-strip-types scripts/scenes/test-pier.mjs
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {city,stride} from '../../src/city.ts'

const rows=JSON.parse(await readFile(new URL('../../assets/scenes/pier.json',import.meta.url)))
assert.equal(rows.length,775)
assert.equal(new Set(rows.map(row=>row[0])).size,rows.length)
let holes=0
for(const row of rows){
  const bin=row[0], count=row[13], base=14+count
  assert.ok(row.every(Number.isSafeInteger) && count>0 && row[11]>0 && row[12]>0, bin)
  // Compare signed double-areas in exact integer units. Interior rings
  // must subtract from the plan and be absent from the triangle coverage.
  const x=i=>row[base+2*i], z=i=>row[base+2*i+1]
  const edge=(i,j)=>x(i)*z(j)-x(j)*z(i)
  let start=0, area=0, roof=0
  for(const size of row.slice(14,base)){
    assert.ok(size>=3, bin)
    let signed=0
    for(let i=0;i<size;i++){
      const a=start+i,b=start+(i+1)%size
      assert.ok(x(a)!==x(b)||z(a)!==z(b), bin)
      signed+=edge(a,b)
    }
    assert.notEqual(signed,0)
    if(signed<0)holes++
    area+=signed
    start+=size
  }
  const faces=base+2*start
  assert.equal((row.length-faces)%3,0)
  for(let i=faces;i<row.length;i+=3){
    const a=row[i],b=row[i+1],c=row[i+2]
    assert.ok(Math.min(a,b,c)>=0 && Math.max(a,b,c)<start, bin)
    const triangle=edge(a,b)+edge(b,c)+edge(c,a)
    assert.ok(triangle>0, bin)
    roof+=triangle
  }
  assert.ok(area>0, bin)
  assert.equal(roof,area,'Incorrect roof coverage for '+bin)
}
assert.equal(holes,23)
const mesh=city(rows)
assert.equal(mesh.length%(3*stride),0)
assert.ok(mesh.every(Number.isFinite))
assert.deepEqual(city(rows),mesh)
console.log(rows.length,'buildings,',holes,'courtyard rings,',mesh.length/(3*stride),'deterministic triangles')

// The waterfront façades use one recessed pane per elevation and setback.
// For every pane check the following jamb starts at the glass and returns
// to a projecting stone pier. A flat substitute would lose this depth.
const panes=new Map()
for(let i=0;i<mesh.length;i+=stride*3){
  const kind=mesh[i+6]
  if(kind!==14)continue
  const tile=mesh[i+8]
  const jamb=i+stride*6
  assert.equal(mesh[jamb+6],16)
  assert.deepEqual(mesh.slice(jamb,jamb+3),mesh.slice(i,i+3))
  const dx=mesh[jamb+stride]-mesh[jamb],dz=mesh[jamb+stride+2]-mesh[jamb+2]
  const outward=dx*Math.sin(mesh[i+5])-dz*Math.cos(mesh[i+5])
  assert(outward>.4&&outward<.52,'incorrect jamb depth')
  panes.set(tile,(panes.get(tile)||0)+1)
  i+=stride*3
}
assert.equal(panes.get(30),16,'two visible walls on each of eight 120 Wall tiers')
assert.equal(panes.get(51),7,'seven 70 Pine tiers')
assert(mesh.length/(stride*3)<150000,'review the Pier 1 geometry budget')

// Overhangs are seen from the river, so every projecting volume needs an
// underside. Foliage stays opaque geometry for the depth and shadow passes.
const counts=new Map()
for(let i=6;i<mesh.length;i+=stride*3)counts.set(mesh[i],(counts.get(mesh[i])||0)+1)
assert.ok(counts.get(17)>4000,'missing soffits')
assert.ok(counts.get(23)>20000,'missing esplanade foliage')
for(const kind of [22,24,25,26,27])assert.ok(counts.get(kind)>50,'missing waterfront kind '+kind)
assert.ok(!counts.has(9),'the photographic quay wall is retired')

// Count the precast trim independently from other roofs. Four mechanical
// bands include two concrete bands and two shadow strips. The cap and
// paired ribs on the two façades use the same precast material.
let precast=0,drips=0
for(let i=0;i<mesh.length;i+=stride*3){
  if(mesh[i+6]===21)precast++
  if(mesh[i+6]===15&&mesh[i+8]===30){
    const y=[mesh[i+1],mesh[i+stride+1],mesh[i+2*stride+1]]
    if(Math.abs(Math.max(...y)-Math.min(...y)-.105)<.0001)drips++
  }
}
// Four sides of two triangles, plus the matching cap.
assert.equal(precast,(2*(8+11)+2+1)*10,'55 Water ribs, mechanical bands and cap')
assert.ok(drips>=140,'120 Wall drip edges missing')

// The architectural grid is independent of the cropped photograph. Every
// textured triangle must span a nonzero area in window coordinates, even on
// tapered faces. Rectangular walls must end on a whole bay at the corner.
const elevations=new Set()
for(let i=0;i<mesh.length;i+=stride*3){
  const kind=mesh[i+6],tile=mesh[i+8]
  if(kind>3)continue
  const x=j=>mesh[i+stride*j+10],y=j=>mesh[i+stride*j+11]
  const area=(x(1)-x(0))*(y(2)-y(0))-(x(2)-x(0))*(y(1)-y(0))
  assert.ok(Math.abs(area)>0,'collapsed window grid on tile '+tile)
  if(tile!==58&&kind!==3){
    assert.ok([0,1,2].every(j=>Number.isInteger(x(j))))
  }
  elevations.add(tile)
}
for(const tile of [0,34,39,43,44,47,48,55,58,59,60,61]){
  assert.ok(elevations.has(tile),'missing architectural coordinates for tile '+tile)
}
