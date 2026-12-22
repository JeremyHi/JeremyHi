// Local visual QA only. No original photos or review routes are published.
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { homedir } from 'node:os'
import { extname } from 'node:path'
const originals = ['mountain-sky', 'tropical-green-leaves'].map(name =>
  homedir()+'/Downloads/'+name+'-background.jpg')
const useOriginals = originals.every(path=>existsSync(path))
const port = Number(process.env.COMPARE_PORT||4010)
const host = '127.0.0.1:'+port
const allowed = new Map([
  ['/', 'scripts/scenes/compare.html'],
  ['/light.jpg', useOriginals?originals[0]:'assets/scenes/light-still.webp'],
  ['/dark.jpg', useOriginals?originals[1]:'assets/scenes/dark-still.webp'],
  ['/flight.js','_site/assets/js/dist/flight.js']
])
const mime={'.html':'text/html; charset=utf-8','.jpg':'image/jpeg','.js':'text/javascript','.webp':'image/webp','.png':'image/png'}
createServer(async(req,res)=>{
  if(req.headers.host!==host){res.writeHead(403).end();return}
  const path=new URL(req.url,'http://'+host).pathname
  const file=allowed.get(path)||(/^\/assets\/scenes\/[a-z-]+\.(webp|png)$/.test(path)?'_site'+path:null)
  try{
    if(!file)throw Error()
    let content=await readFile(file)
    if(path==='/'&&!useOriginals)content=content.toString().replace('>Original<','>WebP still<')
    res.writeHead(200,{'Content-Type':mime[extname(file)],'Cross-Origin-Resource-Policy':'same-origin','Cache-Control':'no-store'})
    res.end(content)
  }catch{res.writeHead(404).end()}
}).listen(port,'127.0.0.1',()=>console.log('Local comparison at http://'+host+'/'))
