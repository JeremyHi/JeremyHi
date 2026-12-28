// Compare CPU preparation on the same host, alternating order. Excludes GPU work.
import {readFile} from 'node:fs/promises'
import {gzipSync} from 'node:zlib'
import {city,downtown} from '../../src/city.ts'
import {pack,stride,packedStride} from '../../src/mesh.ts'
import {plan,visibility,tiles} from '../../src/visibility.ts'
import {solid} from '../../src/solid.ts'
const baseline=process.argv[2]
if(!baseline)throw Error('Pass the original city.json path')
const inputs=await Promise.all([baseline,'assets/scenes/city.json'].map(async file=>{
  const data=await readFile(file),text=data.toString()
  return {file,bytes:data.length,gzip:gzipSync(data).length,text,samples:[]}
}))
function run(input){
  const start=process.cpuUsage()
  const model=JSON.parse(input.text),blocks=downtown(model),landmarks=city(model)
  solid([blocks],[landmarks])
  const visible=visibility(plan(blocks,stride,[model.ground.land,model.ground.deck]))
  const mesh=tiles(pack([landmarks,blocks]))
  const elapsed=process.cpuUsage(start)
  const cpu=process.cpuUsage()
  let submitted=0
  for(let i=0;i<720;i++){
    const t=(i%72)/71
    const [x,z,dx,dz,d]=i%144<72?[-1089,315,.704,.710,13*t]:[-434,644,.832,.555,29*t]
    visible.aim([Math.atan2(dz,-dx)+.38+.48*t,.94*9/16,.94,.5],[x+d*dx,5.9-1.35*t,z+d*dz,.09-.1*t],.2,0)
    for(const count of visible.select(mesh).counts)submitted+=count/3
  }
  const selection=process.cpuUsage(cpu)
  input.shells=model.shells.length
  input.triangles=mesh.data.byteLength/packedStride/3
  input.meanSubmitted=Math.round(submitted/720)
  input.samples.push([(elapsed.user+elapsed.system)/1000,(selection.user+selection.system)/720])
}
for(let i=0;i<6;i++)for(const input of i%2?[...inputs].reverse():inputs)run(input)
for(const input of inputs){
  delete input.text
  input.samples.shift()
  input.medianBuildMs=input.samples.map(s=>s[0]).sort((a,b)=>a-b)[2]
  input.medianSelectionUs=input.samples.map(s=>s[1]).sort((a,b)=>a-b)[2]
}
console.log(JSON.stringify(inputs,null,2))
