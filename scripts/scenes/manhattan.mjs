// Keep only Manhattan in the baked model. Run after city_model.py and
// streets.py: node --experimental-strip-types scripts/scenes/manhattan.mjs
//
// Brooklyn, Governors Island and Jersey City are left out entirely, so they
// are never downloaded, meshed, lit or driven through. Both bridges stop
// inside their Brooklyn anchorages. Running it again changes nothing.
import {readFile,writeFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import {brooklyn,brooklynEnd} from '../../src/city.ts'
import {axis,mid,brooklynPortal} from '../../src/bridge.ts'

// Down the middle of the East River and the Upper Bay, west to east, in
// metres from Pier 1. Manhattan lies north of it and east of the Hudson.
const channel=[[-2600,-500],[-800,-400],[-300,200],[300,520],[900,620],[1700,900],[2600,1000]]
export function manhattan(x,z){
  if(x<-2000)return false
  const i=Math.max(1,channel.findIndex((p,k)=>k&&x<=p[0])),[a,b]=channel[i-1],[c,d]=channel[i]
  return z>b+(d-b)*(x-a)/(c-a)
}
const inside=(x,z)=>manhattan(x/10,z/10)
// Distance past the point where each bridge ends, negative towards Manhattan.
const past=[(x,z)=>(x-brooklyn.origin[0])*brooklyn.axis[0]+(z-brooklyn.origin[1])*brooklyn.axis[1]-brooklynEnd,
  (x,z)=>(x-mid[0])*axis[0]+(z-mid[1])*axis[1]-brooklynPortal]

export function trimCity(model){
  const kept=model.shells.map(shell=>String(shell[0])[0]==='1'&&inside(shell[1],shell[2]))
  const g=model.ground
  // Survey polygons never cross the river, so a triangle is on one bank.
  const flat=([points,index])=>{
    const at=new Map(),out=[[],[]]
    for(let i=0;i<index.length;i+=3){
      const corners=[index[i],index[i+1],index[i+2]]
      const sides=corners.map(k=>inside(points[2*k],points[2*k+1]))
      assert.ok(sides.every(s=>s===sides[0]),'a surface spans the river')
      if(sides[0])for(const k of corners){
        if(!at.has(k)){at.set(k,at.size);out[0].push(points[2*k],points[2*k+1])}
        out[1].push(at.get(k))
      }
    }
    return out
  }
  const rings=list=>list.filter(ring=>{
    let north=0
    for(let i=0;i<ring.length;i+=2)north+=inside(ring[i],ring[i+1])
    assert.ok(north===0||north===ring.length/2,'an edge spans the river')
    return north
  })
  const points=list=>list.filter(([x,z])=>inside(x,z))
  const {jersey,...ground}=g
  return {...model,
    shells:model.shells.filter((_,i)=>kept[i]),styles:model.styles.filter((_,i)=>kept[i]),
    ground:{...ground,land:flat(g.land),roads:flat(g.roads),green:flat(g.green),deck:flat(g.deck),raised:flat(g.raised),
      quay:rings(g.quay),berths:rings(g.berths),parapet:rings(g.parapet),bents:points(g.bents),trees:points(g.trees),
      shore:points(g.trees.slice(0,g.shore)).length,
      ramps:g.ramps?.filter(([,p])=>inside(p[0],p[2]))}}
}

// Bridge roadways run from bank to bank as one edge. Cut them at the portal.
function cut(edge){
  const p=edge[6],at=k=>[p[3*k]/10,p[3*k+2]/10],n=p.length/3
  const side=past.reduce((a,b)=>{
    const near=f=>Math.min(...Array.from({length:n},(_,k)=>Math.abs(f(...at(k)))))
    return near(a)<=near(b)?a:b
  })
  const path=[]
  for(let k=0;k<n;k++){
    const here=side(...at(k)),before=k?side(...at(k-1)):here
    if(k&&here>0!==before>0){
      const t=before/(before-here)
      for(let i=0;i<3;i++)path.push(Math.round(p[3*k-3+i]+(p[3*k+i]-p[3*k-3+i])*t))
    }
    if(here<=0)path.push(p[3*k],p[3*k+1],p[3*k+2])
  }
  return [...edge.slice(0,6),path]
}
export function trimStreets(model){
  const edges=model.edges.flatMap(edge=>{
    if(edge[2]===3)return [cut(edge)]
    const p=edge[6],ends=[inside(p[0],p[2]),inside(p.at(-3),p.at(-1))]
    assert.equal(ends[0],ends[1],'a street spans the river')
    return ends[0]?[edge]:[]
  })
  const nodes=new Set(edges.flatMap(e=>[e[0],e[1]]))
  return {...model,edges,signals:model.signals.filter(node=>nodes.has(node))}
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
  for(const [name,trim] of [['city',trimCity],['streets',trimStreets]]){
    const file=new URL('../../assets/scenes/'+name+'.json',import.meta.url),text=await readFile(file,'utf8')
    const out=JSON.stringify(trim(JSON.parse(text)))
    await writeFile(file,out)
    console.log(name,(text.length/1e6).toFixed(2),'MB to',(out.length/1e6).toFixed(2),'MB')
  }
}
