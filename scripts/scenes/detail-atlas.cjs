// Offline only, like pier-textures. Extract the existing CC BY-SA elevations
// at desktop density. Keep the baked gutters for filtering at oblique angles.
const sharp=require('sharp')
async function bake(){
  const source=sharp('assets/scenes/walls.webp')
  const {width,height}=await source.metadata()
  if(width!==8192||height!==3456)throw Error('Unexpected walls atlas size')
  // 111 Wall, both faces of 32 Old Slip, 120 Wall, 55 Water.
  const regions=[[1024,2432,512,1024],[4096,2432,512,1024],
                 [4608,1664,512,768],[0,2432,512,1024]]
  const layers=[]
  for(const [left,top,width,height] of regions){
    const input=await source.clone().extract({left,top,width,height}).png().toBuffer()
    layers.push({input,left:layers.length*512,top:0})
  }
  await sharp({create:{width:2048,height:1024,channels:3,background:'#333'}})
    .composite(layers).webp({quality:93,effort:5}).toFile('assets/scenes/detail.webp')
}
bake().catch(error=>{console.error(error);process.exitCode=1})
