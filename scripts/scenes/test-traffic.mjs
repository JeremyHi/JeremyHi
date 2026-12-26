import assert from 'node:assert/strict'
import {sample} from '../../src/traffic.ts'
import {vehicles,vehicleStride} from '../../src/vehicles.ts'

const start={at:100,x:-350,z:120,h:0,course:350,speed:6}
const end={...start,at:110,x:-350,z:180,course:10}
const middle=sample([start,end],117,false)
assert.equal(middle.z,150)
assert.ok(Math.abs(Math.sin(middle.yaw))<1e-6,'heading takes the short arc across north')
assert.equal(sample([start,end],150,false),undefined)
assert.equal(sample([end],148,false).alpha,.5)
assert.equal(sample([{...end,course:null}],130,false).z,180)
assert.ok(sample([end],142,false).z<=192,'stop after two seconds of prediction')
assert.equal(sample([{...end,x:-2100}],115,false),undefined,'exclude the Hudson')
assert.equal(sample([{...end,z:NaN}],110,false),undefined)
assert.equal(sample([{...start,h:100},{...end,h:150}],111,true).h,125)
assert.equal(sample([{...end,h:150}],130,true),undefined)
assert.equal(sample([],0,false),undefined)

const {data,split}=vehicles()
assert.ok(data.every(Number.isFinite))
assert.equal(split%3,0)
assert.equal(data.length%(vehicleStride*3),0)
assert.ok(split>0&&split<data.length/vehicleStride)
for(const [begin,stop,expected] of [[0,split,[2,9]],[split,data.length/vehicleStride,[7,8]]]){
  const parts=new Set()
  for(let i=begin*vehicleStride;i<stop*vehicleStride;i+=vehicleStride){
    assert.ok(Math.hypot(...data.slice(i+3,i+6))>.01)
    parts.add(data[i+6])
  }
  for(const part of expected)assert.ok(parts.has(part))
}
console.log('PASS traffic interpolation, expiry, position bounds and vehicle meshes')
