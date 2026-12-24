// Keep the scene and its opening stills paired with the matching renderer.
import {createHash} from 'node:crypto'
import {readFile,writeFile,copyFile,mkdir} from 'node:fs/promises'
const root='_site/assets'
const bundle=root+'/js/dist/flight.js', style=root+'/css/style.css'
let js=await readFile(bundle,'utf8'),css=await readFile(style,'utf8')
await mkdir(root+'/scenes/maps',{recursive:true})
const hash=data=>createHash('sha256').update(data).digest('hex').slice(0,16)
for(const name of ['pier.json','clouds.webp','windows.webp','windows-phone.webp','walls.webp','walls-phone.webp','pier-night-phone.webp','pier-day-phone.webp','pier-blue-phone.webp','pier-day.webp','pier-night.webp','pier-blue.webp']){
  const source=root+'/scenes/'+name
  const url='maps/'+name.replace('.', '.'+hash(await readFile(source))+'.')
  if(!js.includes(name)&&!css.includes(name))throw Error('Missing scene reference '+name)
  js=js.replaceAll(name,url)
  css=css.replaceAll('/assets/scenes/'+name,'/assets/scenes/'+url)
  await copyFile(source,root+'/scenes/'+url)
}
await writeFile(bundle,js)
await writeFile(style,css)
for(const page of ['','work/','crypto/','contact/','socials/']){
  const file='_site/'+page+'index.html'
  let html=await readFile(file,'utf8')
  for(const [path,content] of [[bundle,js],[style,css]]){
    const url=path.slice('_site'.length)
    html=html.replaceAll('"'+url+'"','"'+url+'?v='+hash(content)+'"')
  }
  await writeFile(file,html)
}
