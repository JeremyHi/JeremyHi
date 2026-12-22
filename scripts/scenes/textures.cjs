// Offline texture preparation. The project itself has no imaging dependencies.
const sharp = require('sharp')
const fs = require('node:fs')
const base = process.env.SCENE_CACHE
if(!base) throw Error('Set SCENE_CACHE to the offline working directory')
const assets='assets/scenes/'
async function bake(){
 for(const [mode,file] of [['light','mountain-sky'],['dark','tropical-green-leaves']]){
  const src=sharp(process.env.HOME+'/Downloads/'+file+'-background.jpg')
  const {width,height}=await src.metadata()
  for(const size of [1024,1536,2560]){
   fs.writeFileSync(base+'/'+mode+size+'.rgb',await src.clone().resize(size,Math.round(height*size/width)).removeAlpha().raw().toBuffer())
  }
  await src.clone().resize(2400).webp({quality:88}).toFile(assets+mode+'-still.webp')
  await src.clone().resize(1500).webp({quality:85}).toFile(assets+mode+'-small.webp')
 }
}
bake()
