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
