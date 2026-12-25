// Offline import. Run with the JSON response from the NYC Building Footprints query below.
// Only the offline bake needs Python 3 with shapely==2.2.0. No geometry library ships.
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {readFile, writeFile} from 'node:fs/promises'
const url = new URL('https://data.cityofnewyork.us/resource/5zhs-2jue.json')
url.search = new URLSearchParams({
  $select:'the_geom,height_roof,ground_elevation,construction_year,bin',
  $where:'within_box(the_geom,40.723,-74.019,40.699,-73.992) AND height_roof > 15',
  $limit:'10000'
})
const rows = process.argv[2] ? JSON.parse(await readFile(process.argv[2])) : await (await fetch(url)).json()
if(!Array.isArray(rows)||!rows.length)throw Error("No NYC building data")
const buildings = []
for(const row of rows){
  const polygons = row.the_geom.coordinates.map(poly=>poly.map(ring=>
    ring.map(([lon,lat])=>[(lon+73.99744)*84400,(lat-40.7015)*111100])))
  const points = polygons[0][0]
  const h = row.height_roof*.3048
  // Keep original local axes and volume metrics for landmark overrides and sky access.
  let longest=0, angle=0
  for(let i=1;i<points.length;i++){
    const x=points[i][0]-points[i-1][0], z=points[i][1]-points[i-1][1]
    if(Math.hypot(x,z)>longest){longest=Math.hypot(x,z); angle=Math.atan2(z,x)}
  }
  const c=Math.cos(angle),s=Math.sin(angle)
  const u=points.map(([x,z])=>x*c+z*s), v=points.map(([x,z])=>z*c-x*s)
  const extent=a=>Math.max(...a)-Math.min(...a)
  const center=a=>Math.min(...a)+extent(a)/2
  const x=center(u)*c-center(v)*s,z=center(u)*s+center(v)*c
  if(x>-220 || (x>-500 && z<300) || (h<32 && Math.hypot(x,z)>1400))continue
  buildings.push([[+row.bin,x,z,h,extent(u)*.91,extent(v)*.91,angle*1000,+row.construction_year||1960,Math.max(0,+row.ground_elevation*.3048||0)].map(Math.round),polygons])
}
buildings.sort((a,b)=>a[0][0]-b[0][0])
const model=execFileSync('python3',[fileURLToPath(new URL('pier_outlines.py',import.meta.url))],{
  input:JSON.stringify(buildings),maxBuffer:16*1024*1024
})
console.log(buildings.length)
await writeFile('assets/scenes/pier.json',model)
