import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {mobileLimits} from '../../src/mobile.ts'
import {buildCell,blocks} from '../../src/island-mesh.ts'
const read=async file=>JSON.parse(await readFile(new URL('../../assets/scenes/'+file+'.json',import.meta.url)))
const cells=await read('island/index'),shops=await read('island/shops'),counts=await read('island/counts')
const seen=new Set((await read('city')).shells.map(h=>h[0])),initial=seen.size,weight=new Map()
let triangles=0,fronts=0,trees=0
for(const key of ['horizon',...cells]){
  const cell=await read('island/'+key)
  for(const h of cell.b){
    assert.ok(!seen.has(h[0])&&h[0]>=1000000&&h[0]<2000000,key)
    assert.ok(h[1]>=3&&h[4].length%3===0)
    assert.ok(h[4].every(i=>i>=0&&2*i<h[3].length))
    seen.add(h[0])
  }
  trees+=cell.t.length/3
  const {mesh,proxies}=buildCell(cell)
  if(key==='horizon'){
    assert.equal(proxies.length,mesh.count.length)
    assert.ok(proxies.some(owner=>!owner)) // retain ground
    assert.ok(proxies.every(owner=>!owner||cells.includes(owner)))
    assert.equal(mesh.count.reduce((n,c,i)=>n+(proxies[i]?c:0),0),cell.far.length*30)
  }else assert.equal(proxies,undefined)
  assert.ok(mesh.boxes.every(Number.isFinite))
  assert.equal(mesh.data.byteLength%96,0)
  weight.set(key,mesh.data.byteLength)
  triangles+=mesh.data.byteLength/96
}
for(const k of shops){
  const rows=await read('island/shop'+k)
  assert.ok(rows.length<=64)
  for(const [x,z,X,Z,name,bin,id] of rows){
    assert.ok(name&&seen.has(bin)&&/^(DOHMH|NYS)-[0-9]+$/.test(id))
    assert.equal(Math.floor((x+X)/256)+'_'+Math.floor((z+Z)/256),k)
    fronts++
  }
}
assert.equal(fronts,counts.fronts)
assert.equal(trees,counts.trees+counts.illustrativeTrees)
assert.equal(seen.size-initial,counts.buildings)
const house=[1000001,20,1900,[0,0,100,0,100,100,0,100],[],[4]]
assert.ok(blocks(house,5,6,5,1)&&blocks(house,-.2,4,2,1)&&!blocks(house,20,4,5,1)&&!blocks(house,5,40,5,1))
for(const key of cells){
  const [x,z]=key.split('_').map(Number)
  let n=weight.get('horizon')
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)n+=weight.get((x+i)+'_'+(z+j))||0
  assert.ok(n<=mobileLimits(true).mesh,'mobile neighborhood exceeds budget at '+key)
}
const budgets=cells.map(k=>{
  const [x,z]=k.split('_').map(Number)
  let n=weight.get('horizon')
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)n+=weight.get((x+i)+'_'+(z+j))||0
  return n
})
console.log(JSON.stringify({cells:cells.length,shells:seen.size,fronts,trees,triangles,peakResidentMeshMiB:Math.max(...budgets)/1048576}))
