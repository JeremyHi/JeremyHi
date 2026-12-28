// Keep the scene and its opening stills paired with the matching renderer.
import {cards,links,hash} from './share-cards.cjs'
import {readFile,writeFile,copyFile,mkdir,readdir,rename} from 'node:fs/promises'
const root='_site/assets'
const bundle=root+'/js/dist/flight.js', style=root+'/css/style.css'
let js=await readFile(bundle,'utf8'),css=await readFile(style,'utf8')
await mkdir(root+'/scenes/maps',{recursive:true})
for(const name of ['city.json','streets.json','clouds.webp','clouds-phone.webp','materials.webp','pier-night-phone.webp','pier-day-phone.webp','pier-blue-phone.webp','pier-day.webp','pier-night.webp','pier-blue.webp']){
  const source=root+'/scenes/'+name
  const url='maps/'+name.replace('.', '.'+hash(await readFile(source))+'.')
  if(!js.includes(name)&&!css.includes(name))throw Error('Missing scene reference '+name)
  js=js.replaceAll(name,url)
  css=css.replaceAll('/assets/scenes/'+name,'/assets/scenes/'+url)
  await copyFile(source,root+'/scenes/'+url)
}
// Keep all detail tiles paired with the surveyed walls even across a CDN refresh.
const district=root+'/scenes/district'
const names=(await readdir(district)).sort()
const revision=hash(Buffer.concat(await Promise.all(names.map(name=>readFile(district+'/'+name)))))
const source='/assets/scenes/district/'
if(!js.includes(source))throw Error('Missing district path')
await rename(district,root+'/scenes/district-'+revision)
js=js.replaceAll(source,'/assets/scenes/district-'+revision+'/')
const island=root+'/scenes/island'
const cells=(await readdir(island)).sort()
const digest=hash(Buffer.concat(await Promise.all(cells.map(name=>readFile(island+'/'+name)))))
await rename(island,root+'/scenes/island-'+digest)
js=js.replaceAll('/assets/scenes/island/','/assets/scenes/island-'+digest+'/')
await writeFile(bundle,js)
await writeFile(style,css)

// Inline only the solar clock. Navigation stays canonical, copy links retain card versions.
const {build}=await import('vite')
const result=await build({configFile:false,logLevel:'silent',build:{
  write:false,lib:{entry:'src/opening.ts',name:'opening',formats:['iife']}
}})
const clock=(Array.isArray(result)?result[0]:result).output[0].code
if (!clock || /<\/script/i.test(clock)) throw Error('Invalid opening clock')

// Keep the old JPEG paths usable for clients holding a previous HTML response.
const replacements = new Map()
for (const card of cards) {
  const {source,image,share} = links(card)
  await copyFile('_site'+source, root+'/og/'+card.id+'.jpg')
  await rename('_site'+source, '_site'+image)
  replacements.set(source, image)
  replacements.set('href="'+card.url+'" data-copy-link', 'href="'+share+'" data-copy-link')
}

// Keep the OS defaults available while updating explicit icon and manifest URLs.
let manifest = await readFile('_site/site.webmanifest','utf8')
for (const name of await readdir(root+'/favicon')) {
  const source = '/assets/favicon/'+name
  const digest = hash(await readFile('_site'+source))
  const icon = source.replace(/\.[^.]+$/, '.'+digest+'$&')
  await copyFile('_site'+source, '_site'+icon)
  replacements.set(source,icon)
  manifest = manifest.replaceAll(source,icon)
}
await writeFile('_site/site.webmanifest',manifest)
for (const path of ['/site.webmanifest','/assets/css/style.css','/assets/js/dist/flight.js']) {
  replacements.set(path,path+'?v='+hash(await readFile('_site'+path)))
}
for (const card of cards) {
  const file = '_site'+card.url+'index.html'
  let html = await readFile(file,'utf8')
  for (const [source,versioned] of replacements) html = html.replaceAll(source,versioned)
  if(!html.includes('<!-- opening-phase -->'))throw Error('Missing clock in '+file)
  await writeFile(file,html.replace('<!-- opening-phase -->',()=>'<script>'+clock+'</script>'))
}

// A separate reader must remain reachable even when WebGL kills the tab.
await mkdir('_site/diagnostics',{recursive:true})
await copyFile('scripts/diagnostics.html','_site/diagnostics/index.html')
