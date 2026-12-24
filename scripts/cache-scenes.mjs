// Fingerprint the static output only. Keep the original URLs for older clients
// and the local comparison tools. CSS and WebGL must request the same still.
import {createHash} from 'node:crypto'
import {readFile,writeFile,copyFile,mkdir} from 'node:fs/promises'
const root='_site/assets'
const bundle=root+'/js/dist/flight.js', style=root+'/css/style.css'
let js=await readFile(bundle,'utf8'),css=await readFile(style,'utf8')
await mkdir(root+'/scenes/maps',{recursive:true})
for(const name of ['air.png','vapor.png','range.png','slopes.png','relief.webp','exposure.png','strata.webp','aconcagua.webp','wisps.png','canopy.png','understory.png','foliage-compact.webp','foliage-large.webp',
  'light-small.webp','light-still.webp','dark-small.webp','dark-still.webp']){
  const source=root+'/scenes/'+name
  const hash=createHash('sha256').update(await readFile(source)).digest('hex').slice(0,16)
  const url='maps/'+name.replace('.', '.'+hash+'.')
  if((!name.startsWith('dark-')&&!js.includes(name))||(/^(light|dark)-/.test(name)&&!css.includes(name)))throw Error('Missing scene reference '+name)
  js=js.replaceAll(name,url)
  css=css.replaceAll('/assets/scenes/'+name,'/assets/scenes/'+url)
  await copyFile(source,root+'/scenes/'+url)
}
await writeFile(bundle,js)
await writeFile(style,css)
// Keep the new dialog markup paired with its CSS and renderer even when
// a returning visitor still has the previous five-minute bundle cached.
const home='_site/index.html'
let html=await readFile(home,'utf8')
for(const [path,content] of [[bundle,js],[style,css]]){
  const version=createHash('sha256').update(content).digest('hex').slice(0,16)
  const url=path.slice('_site'.length)
  html=html.replaceAll('"'+url+'"','"'+url+'?v='+version+'"')
}
await writeFile(home,html)
