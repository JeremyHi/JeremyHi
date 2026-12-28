// Node 22.12: node --experimental-strip-types scripts/scenes/test-cars.mjs
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {cars,carStride,idm} from '../../src/cars.ts'
import {city,downtown} from '../../src/city.ts'
import {solid} from '../../src/solid.ts'

// Car following: pull away on an open road, settle at the limit, brake for a
// stopped car and never accelerate into one.
assert.ok(idm(0,9,1e3,0)>1.4)
assert.ok(Math.abs(idm(9,9,1e3,0))<.01)
assert.ok(idm(9,9,14,9)<-3)
assert.ok(idm(0,9,2,0)<=0)

const streets=JSON.parse(await readFile(new URL('../../assets/scenes/streets.json',import.meta.url)))
assert.ok(streets.edges.length>1600&&streets.signals.length>200)
const sim=cars(streets,500)
sim.warm(17)
const rush=sim.drivers.length
let travelled=0,overlaps=0,pairs=0
const last=new Map()
for(let frame=0;frame<3600;frame++){
  sim.step(1/30,17)
  for(const d of sim.drivers){
    assert.ok(d.a>=-7.6&&d.a<=1.6,'implausible acceleration '+d.a)
    assert.ok(d.v>=0&&d.v<d.road.limit*1.9+9,'runaway car')
    travelled+=d.v/30
    // Steering is continuous: no car spins on the spot.
    const before=last.get(d)
    if(before!==undefined&&d.v<2){
      const turn=Math.abs(Math.atan2(Math.sin(d.turn-before),Math.cos(d.turn-before)))
      assert.ok(turn<.25,'car snapped round by '+turn)
    }
    last.set(d,d.turn)
  }
  if(frame%300)continue
  const f=sim.frame()
  assert.ok(f.every(Number.isFinite))
  for(let i=0;i<f.length;i+=carStride)for(let j=i+carStride;j<f.length;j+=carStride){
    if(Math.abs(f[i+1]-f[j+1])>2)continue
    const range=Math.hypot(f[i]-f[j],f[i+2]-f[j+2])
    if(range<30)pairs++
    if(range<2.2)overlaps++
  }
}
const mean=travelled/120/sim.drivers.length
assert.ok(mean>3.5&&mean<11,'mean speed '+mean)
assert.ok(sim.drivers.filter(d=>d.stuck>100).length<12,'gridlock')
assert.ok(overlaps<pairs*.004,overlaps+' overlapping cars')
const night=cars(streets,500)
night.warm(3)
assert.ok(night.drivers.length<rush*.4,'traffic ignores the hour')
const paint=sim.markings()
assert.equal(paint.length%36,0)
assert.ok(paint.every(Number.isFinite))
for(let i=6;i<paint.length;i+=36){
  assert.equal(paint[i],paint[i+12])
  assert.equal(paint[i],paint[i+24])
}

// Only streets in view are simulated. Look at the blocks around Wall Street,
// turn away to the north, then look back.
{
  const box=(a,b,c,d)=>(x,y,z,X,Y,Z)=>X>a&&x<b&&Z>c&&z<d
  const wall=box(-1100,-700,200,600),north=box(-900,-500,1500,1900)
  const view=cars(streets,500)
  view.focus(wall,17)
  const count=view.drivers.length,near=d=>{const f=d.road.path;return f[0]>-1500&&f[0]<-300&&f[2]>-200&&f[2]<1000}
  assert.ok(count>15&&count<rush*.45,count+' cars simulated for a few blocks')
  assert.ok(view.drivers.every(near),'a car is simulated out of view')
  let low=count
  for(let i=0;i<1800;i++){view.focus(wall,17);view.step(1/30,17);low=Math.min(low,view.drivers.length)}
  assert.ok(low>count*.6,'traffic in view drained away to '+low)
  assert.ok(view.drivers.filter(d=>d.stuck>45).length<count*.15,'cars queue for a sleeping street')
  const asleep=view.drivers.slice(),held=asleep.map(d=>[d.road,d.s,d.v])
  view.focus(north,17)
  assert.ok(view.drivers.length>5&&!view.drivers.some(d=>asleep.includes(d)),'the old streets are still awake')
  for(let i=0;i<300;i++)view.step(1/30,17)
  assert.ok(asleep.every((d,i)=>d.road===held[i][0]&&d.s===held[i][1]&&d.v===held[i][2]),'a sleeping car moved')
  view.focus(wall,17)
  assert.ok(asleep.every(d=>view.drivers.includes(d)),'a sleeping car was lost')
  view.focus(()=>false,17)
  view.step(1/30,17)
  assert.equal(view.drivers.length,0)
  assert.equal(view.frame().length,0)
  const time=(s,n=600)=>{const t=performance.now();for(let i=0;i<n;i++)s.step(1/60,17);return (performance.now()-t)/n}
  view.focus(wall,17)
  console.log('PASS streets in view:',view.drivers.length,'of',sim.drivers.length,'cars,',time(view).toFixed(3),'ms a step instead of',time(sim).toFixed(3))
}

// The free camera cannot enter a building but can pass under a bridge.
const model=JSON.parse(await readFile(new URL('../../assets/scenes/city.json',import.meta.url)))
const map=solid([downtown(model)],[city(model)])
for(const [name,x,y,z] of [['55 Water Street',-960,40,195],['One World Trade Center',-1330,120,1262],['120 Wall Street',-719,30,364]])
  assert.ok(map.hit(x,y,z),name+' is hollow')
for(const [name,x,y,z] of [['the river',0,20,300],['under the Brooklyn Bridge',93,15,464],['beneath the FDR Drive',-640,5,262],['above the city',-900,480,600]])
  assert.ok(!map.hit(x,y,z),name+' is blocked')
console.log('PASS traffic physics:',sim.drivers.length,'cars at',mean.toFixed(1),'m/s,',overlaps,'overlaps in',pairs,'close pairs; camera collision')
