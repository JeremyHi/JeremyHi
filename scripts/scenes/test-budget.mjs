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

import {mobileLimits,phoneViewport,queue,recovery} from '../../src/mobile.ts'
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
