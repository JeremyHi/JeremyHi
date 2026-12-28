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
