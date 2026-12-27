// Bake oriented shells from NYC Building Footprints. Preserve the Pier 1
// survey and add just the reverse view of DUMBO and the Lower East Side.
import {readFile,writeFile} from 'node:fs/promises'
const url=new URL('https://data.cityofnewyork.us/resource/5zhs-2jue.json')
url.search=new URLSearchParams({
  $select:'the_geom,height_roof,ground_elevation,construction_year,bin',
  $where:'within_box(the_geom,40.723,-74.012,40.689,-73.977) AND height_roof > 28',
  $limit:'13000'
})
const source=process.argv[2]?JSON.parse(await readFile(process.argv[2])):await (await fetch(url)).json()
const skip=new Set(JSON.parse(await readFile('assets/scenes/pier.json')).map(r=>r[0]))
const banks=[]
for(const row of source){
  if(skip.has(+row.bin))continue
  const points=row.the_geom.coordinates[0][0].map(([lon,lat])=>[(lon+73.99744)*84400,(lat-40.7015)*111100])
  let angle=0,longest=0
  for(let i=1;i<points.length;i++){
    const x=points[i][0]-points[i-1][0],z=points[i][1]-points[i-1][1]
    if(Math.hypot(x,z)>longest){angle=Math.atan2(z,x);longest=Math.hypot(x,z)}
  }
  const c=Math.cos(angle),s=Math.sin(angle)
  const u=points.map(([x,z])=>x*c+z*s),v=points.map(([x,z])=>-x*s+z*c)
  const mid=a=>(Math.min(...a)+Math.max(...a))/2
  const x=mid(u)*c-mid(v)*s,z=mid(u)*s+mid(v)*c
  const w=Math.max(...u)-Math.min(...u),d=Math.max(...v)-Math.min(...v)
  const height=row.height_roof*.3048,top=height+(+row.ground_elevation||0)*.3048
  if(Math.min(w,d)<5||Math.max(w,d)>170||!Number.isFinite(top))continue
  const brooklyn=z<350&&x>Math.max(-670,z*.59+138)&&x<1260&&
    (height>42||(z> -440&&w*d>370)||(z>0&&w*d>150))
  const manhattan=x>=-220&&x<970&&z>900&&(height>37||(z<1530&&w*d>460))
  if(brooklyn||manhattan)banks.push([x,z,w*.94,d*.94,top,angle*1000,+row.construction_year||1950].map(Math.round))
}
if(banks.length<100)throw Error('Incomplete survey')
banks.sort(([x,z],[X,Z])=>x-X||z-Z)
console.log(banks.length,'bank buildings')
await writeFile('src/bridge-banks.json','[\n'+banks.map(a=>JSON.stringify(a)).join(',\n')+'\n]\n')
