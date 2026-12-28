import {readFile,readdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const dir=new URL('../../assets/scenes/',import.meta.url)
const json=async file=>JSON.parse(await readFile(new URL(file,dir)))
const {shells,surveyCount}=await json('city.json')
assert.ok(shells.length>surveyCount&&surveyCount>=966)
const buildings=new Map(shells.map(s=>[s[0],s]))
const index=await json('district/index.json')
assert.deepEqual((await readdir(new URL('district/',dir))).filter(s=>s!=='index.json').map(s=>s.slice(0,-5)).sort(),index)
const records=new Set(),bins=new Set(),names=new Set()
for(const key of index){
  const list=await json('district/'+key+'.json')
  assert.ok(list.length>0&&list.length<=64,'exceeds minimum WebGL 2 texture size')
  for(const [x,z,X,Z,name,bin,id,address] of list){
    assert.equal(key,Math.floor((x+X)/256)+'_'+Math.floor((z+Z)/256))
    assert.ok(name.trim()&&address.trim()&&!records.has(id)&&/^(DOHMH|NYS)-\d+$/.test(id))
    assert.ok(Math.hypot(x-X,z-Z)>2.7&&Math.hypot(x-X,z-Z)<10.01)
    const [,ox,oz,,,,,p,faces]=buildings.get(bin)
    const aligned=faces.some(face=>{
      const points=face.map(k=>[(ox+p[k*3])/10,(oz+p[k*3+2])/10])
      const [a,b]=points[0],other=points.find(([u,v])=>Math.hypot(u-a,v-b)>1)
      if(!other)return false
      const [c,d]=other,len=Math.hypot(c-a,d-b)
      return [[x,z],[X,Z]].every(([u,v])=>Math.abs((u-a)*(d-b)-(v-b)*(c-a))/len<.002)
    })
    assert.ok(aligned,'detached facade '+id)
    records.add(id);bins.add(bin);names.add(name)
  }
}
assert.ok(names.has("ADRIENNE'S PIZZA BAR")&&names.has('CAFE PATORO'))
console.log('PASS',records.size,'frontages,',bins.size,'buildings,',index.length,'tiles')
