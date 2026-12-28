import assert from 'node:assert/strict'
import {frameBudget} from '../../src/frame-budget.ts'
const budget=frameBudget()
const sample=(n,ms)=>{for(let i=0;i<n;i++)budget.sample(ms)}
sample(1,80);sample(5,16.67)
assert.equal(budget.scale,1)
sample(4,33)
assert.equal(budget.scale,.85)
sample(40,20)
assert.equal(budget.scale,.55)
sample(89,16.67);budget.rest();sample(1,16.67)
assert.equal(budget.scale,.55)
sample(89,16.67)
assert.equal(budget.scale,.61)
sample(500,8.33)
assert.equal(budget.scale,1)
sample(4,22);budget.reset()
assert.equal(budget.scale,1)
console.log('PASS motion budget, floor, settling and recovery')

import {phoneSize,mobileLimits,phoneViewport,queue,recovery} from '../../src/mobile.ts'
assert.ok(phoneViewport(390,844,true)&&phoneViewport(844,390,true))
assert.ok(!phoneViewport(1440,900,false)&&!phoneViewport(844,390,false))
assert.equal(mobileLimits(false).city,2400000)
assert.ok(mobileLimits(true).canvas<mobileLimits(false).canvas)
for(const tight of [true,false]){
  const limit=mobileLimits(tight).loads,run=queue(limit)
  let peak=0,active=0
  const results=await Promise.allSettled(Array.from({length:26},(_,i)=>run(async()=>{
    peak=Math.max(peak,++active)
    await new Promise(resolve=>setImmediate(resolve))
    active--
    if(!i)throw Error('failed tile')
  })))
  assert.equal(peak,limit)
  assert.equal(results.filter(r=>r.status==='fulfilled').length,25)
}
let marker=null,time=1
const store={getItem:()=>marker,setItem:(_,value)=>{marker=value},removeItem:()=>{marker=null}}
const load=()=>recovery(store,()=>time)
load().arm()
assert.ok(load().retry&&!load().blocked)
load().arm()
assert.ok(load().blocked)
time+=120001
assert.ok(!load().retry)
load().arm()
load().clear()
assert.ok(!load().retry)
console.log('PASS mobile budgets, bounded tile work and crash recovery')
for(const [w,h] of [[390,844],[700,390],[844,390],[390,700],[320,568]]){
  for(const software of [true,false])for(const pixels of [1200000,720000,850000,500000]){
    const [W,H]=phoneSize(w,h,3,pixels,software,pixels>720000)
    assert.ok(Math.abs(W/H-w/h)<.002)
    assert.ok(W*H<=pixels)
  }
}
assert.deepEqual(phoneSize(390,844,1,1200000,true,true),[390,844])

for(const dpr of [1,2,3]){
  const [w,h]=phoneSize(390,844,dpr,720000,true,false)
  assert.ok(w*h<=144000,'software flight exceeded its 20% budget')
  const [W,H]=phoneSize(390,844,dpr,720000,false,false)
  assert.ok(W*H>320000&&W*H<=720000)
}
