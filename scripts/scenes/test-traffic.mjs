import assert from 'node:assert/strict'
import {motion,sample} from '../../src/traffic.ts'
import {vehicles,vehicleStride} from '../../src/vehicles.ts'
import {estimate,railMotion} from '../../src/trains.ts'

const start={at:100,x:-350,z:120,h:0,course:350,speed:6}
const end={...start,at:110,x:-350,z:180,course:10}
const middle=sample([start,end],125,false)
assert.equal(middle.z,150)
assert.ok(Math.abs(Math.sin(middle.yaw))<1e-6,'heading takes the short arc across north')
assert.equal(sample([start,end],150,false),undefined)
assert.equal(sample([{...end,speed:0}],148,false).alpha,.5)
assert.equal(sample([{...end,course:null}],130,false),undefined,'no fabricated heading')
assert.ok(sample([end],133,false).z<=192,'stop after two seconds of prediction')
assert.equal(sample([{...end,x:-2100}],130,false),undefined,'exclude the Hudson')
assert.equal(sample([{...end,z:NaN}],130,false),undefined)
assert.equal(sample([{...start,h:100},{...end,h:150}],117,true).h,125)
assert.equal(sample([{...end,h:150}],130,true),undefined)
assert.equal(sample([],0,false),undefined)

assert.equal(sample([start],103,false),undefined,'wait for the presentation clock')
assert.equal(sample([end],137,false),undefined,'fade moving reports after prediction')
const packet=(now,...tracks)=>({now,ferries:{tracks},helicopters:{tracks:[]}})
const first={...start,x:-600,speed:8,course:90},second={...first,at:115,x:-480}
for(const delivery of [117,126]){
  const m=motion()
  m.ingest(packet(100,[first]),0)
  let previous
  for(let i=1;i<=35*60;i++){
    const elapsed=i/60
    if(elapsed===delivery-100)m.ingest(packet(delivery,[first,second]),elapsed)
    if(elapsed===28)m.ingest(packet(105,[first]),elapsed) // stale cache
    const [v]=m.frame(elapsed)
    if(!v)continue
    if(previous)assert.ok(v.x>=previous.x&&v.x-previous.x<=22/60+.001,'bounded corrections at 60 Hz')
    previous=v
  }
  assert.ok(Math.abs(previous.x-second.x)<3)
  assert.deepEqual(m.frame(56),[],'expire even if the relay goes offline')
}
// Reordering the anonymous relay arrays must not exchange boats. A large
// server-clock correction may slow playback but must never rewind motion.
const reordered=motion()
const other=[first,second].map(p=>({...p,z:p.z+180}))
reordered.ingest(packet(120,[first,second],other),0)
for(let i=0;i<300;i++)reordered.frame(i/60)
const old=reordered.frame(5)
reordered.ingest(packet(123,other,[first,second]),5)
const current=reordered.frame(5+1/60)
assert.deepEqual(current.map(v=>v.z),old.map(v=>v.z).reverse())
assert.ok(current.every((v,i)=>v.x>=old[1-i].x&&v.alpha===1))
const noSpeed=sample([{...first,speed:0},{...second,speed:0}],125,false)
assert.equal(noSpeed.speed,8,'derive missing GTFS speed from displacement')

const turn=motion()
const north={...first,course:0}
const corner={...north,at:110,z:200}
const east={...corner,at:120,x:-520,course:90}
turn.ingest(packet(120,[north,corner,east]),0)
for(let i=0;i<15*60;i++)turn.frame(i/60)
const [turning]=turn.frame(15)
assert.ok(turning.wake.slice(0,3).some(x=>Math.abs(x)>1))
assert.ok(turning.wake.slice(0,3).every(x=>Math.abs(x)<=8))
assert.ok(turning.wake[3]>10&&turning.wake[3]<=62,'foam follows only recent travel')
const dock=motion()
const still={...start,speed:0}
dock.ingest(packet(100,[still]),0)
for(let i=0;i<=15*60;i++)dock.frame(i/60)
dock.ingest(packet(115,[still,{...still,at:115,x:still.x+2,course:90}]),15)
for(let i=15*60+1;i<=36*60;i++)dock.frame(i/60)
const [moored]=dock.frame(36)
assert.equal(moored.x,still.x)
assert.equal(moored.speed,0)
assert.equal(moored.wake[3],0)
assert.equal(moored.yaw,still.course*Math.PI/180)
assert.equal(sample([{...first,course:null},{...second,course:null}],125,false).yaw,Math.PI/2)
const invalid=motion()
invalid.ingest(packet(115,[second,first],[first,{...second,x:1000}]),0)
assert.deepEqual(invalid.frame(1),[])

// Airplanes share the helicopter clock, carry a length and may fly faster.
const jets=motion()
const jet={at:100,x:-9000,z:4000,h:1200,course:90,speed:120,size:39}
const later={...jet,at:108,x:-9000+960,h:1240}
jets.ingest({...packet(110),airplanes:{tracks:[[jet,later]]}},0)
for(let i=0;i<10*60;i++)jets.frame(i/60)
const [cruising]=jets.frame(8)??[]
assert.ok(!cruising||cruising.size===39)
const midway=sample([jet,later],116,true)
assert.equal(midway.x,-8520)
assert.equal(midway.size,39)
assert.ok(midway.climb>.04&&midway.climb<.043,'pitch follows the reported climb')
assert.equal(sample([{...jet,size:undefined},{...later,size:undefined}],116,true).size,undefined)
const older=motion()
older.ingest(packet(120,[first,second]),0)
assert.equal(older.frame(1).length,1,'a relay without airplanes still works')

const {data,split,hullCount,plane}=vehicles()
assert.equal(hullCount+6,split,'the mirrored hull must exclude both wake triangles')
assert.ok(data.every(Number.isFinite))
assert.equal(split%3,0)
assert.equal(data.length%(vehicleStride*3),0)
assert.ok(split>0&&split<plane&&plane<data.length/vehicleStride)
for(const [begin,stop,expected] of [[0,split,[2,9]],[split,plane,[7,8]],[plane,data.length/vehicleStride,[4,5,6,12,13,14]]]){
  const parts=new Set()
  for(let i=begin*vehicleStride;i<stop*vehicleStride;i+=vehicleStride){
    assert.ok(Math.hypot(...data.slice(i+3,i+6))>.01)
    parts.add(data[i+6])
  }
  for(const part of expected)assert.ok(parts.has(part))
}
const south={route:'D',origin:'D22S',destination:'R31S',at:845,arrival:1415}
const northbound={route:'Q',origin:'R30N',destination:'Q01N',at:775,arrival:1220}
assert.equal(estimate({...northbound,destination:'R29N'},1000),undefined,'tunnel')
assert.equal(estimate({...south,destination:'R31N'},1000),undefined,'reversed')
assert.equal(estimate({...south,route:'N'},1000),undefined,'wrong approach')
assert.equal(estimate(south,1416),undefined,'past arrival')
const trains=railMotion()
const reports=(now,...list)=>({now,groups:[{timestamp:now,reports:list},null]})
trains.ingest(reports(1000,south,northbound,south),5)
let pair=trains.frame(5)
assert.equal(pair.length,2,'reject duplicate trains')
assert.ok(pair[0].track>0&&pair[1].track<0)
for(let i=1;i<1800;i++){
  const t=5+i/60
  if(i===720)trains.ingest(reports(1012,{...south,arrival:1430},northbound),t)
  const next=trains.frame(t)
  for(const j of [0,1]){
    const step=(next[j].along-pair[j].along)*pair[j].direction
    assert.ok(step>=0&&step<.33,'revised arrivals must never rewind or teleport a train')
  }
  pair=next
}
assert.deepEqual(trains.frame(77),[],'expire the previous estimate even if the relay stops')
trains.ingest(reports(846,south),80)
assert.deepEqual(trains.frame(80),[],'unexposed approach')
console.log('PASS traffic interpolation, expiry, bridge crossings, position bounds and vehicle meshes')
