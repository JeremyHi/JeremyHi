import assert from 'node:assert/strict'
import {skylineCrop,hasAtlasFace} from '../../src/zoom.ts'

const phone={left:0,top:0,width:390,height:890}
const viewport={scale:4,offsetLeft:162,offsetTop:286,width:97.5,height:211}
const crop=(vv={},rect=phone)=>skylineCrop(rect,{...viewport,...vv},469,1170,2670,3)
assert.equal(crop({scale:1}),undefined)
assert.equal(crop({offsetTop:470}),undefined)
assert.equal(crop({offsetLeft:392}),undefined)
const c=crop()
assert.deepEqual([c.x,c.y,c.w,c.h,c.W,c.H],[162,286,97.5,183,1170,2196])
assert.equal(c.region[1],0)
const view=[41*Math.PI/180,1.35658,.59446,.473]
assert.ok(hasAtlasFace(c,view))
assert.ok(!hasAtlasFace(crop({offsetTop:0,height:80}),view))
for(const scale of [1.2,2,3,4,8,12]){
  for(const offsetLeft of [0,30,145]){
    const r=crop({scale,offsetLeft,width:390/scale,height:844/scale,offsetTop:32},{...phone,top:-28})
    assert.ok(r.W*r.H<=3000000&&r.W<=1170&&r.H<=2670)
    // Off-axis projection must reconstruct the original layout position.
    for(const t of [0,.25,.5,1]){
      const [x,y,w,h]=r.region
      assert.ok(Math.abs((x+t*w)*390-(r.x+t*r.w))<1e-6)
      assert.ok(Math.abs((1-y-t*h)*469-(r.y+(1-t)*r.h))<1e-6)
    }
  }
}
const big=skylineCrop({left:0,top:0,width:3000,height:1800},
  {...viewport,width:750,height:450},1100,6000,3600,2)
assert.ok(big.W*big.H<=5000000)
console.log('PASS zoom projection, shoreline clipping, visible atlas and memory bounds')
