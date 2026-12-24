// Kloofendal 48d Partly Cloudy (Pure Sky), Greg Zaal & Jarod Guest, CC0.
// https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky
// Extract an unlit cloud mask from the half of the 8K panorama without the sun.
// Chroma distinguishes sky from clouds. A second channel preserves silver edges.
import sharp from 'sharp'
const image=sharp(process.argv[2])
const {width,height}=await image.metadata()
if(width!==8192||height!==4096)throw Error('Expected 8192 by 4096 tonemapped JPG')
const w=4096,h=1600
const source=await image.extract({left:548,top:448,width:w,height:h}).removeAlpha().raw().toBuffer()
const clamp=x=>Math.max(0,Math.min(1,x))
for(let i=0;i<source.length;i+=3){
  const r=source[i]/255,g=source[i+1]/255,b=source[i+2]/255
  const fraction=1-Math.floor(i/3/w)/h
  const saturation=clamp((b-r)/Math.max(.15,b))
  const density=clamp(1-(saturation-.073)/(.22+.28*clamp(fraction*3.2)))
  const light=clamp((r*.34+g*.55+b*.11-.32)/.61)
  const mask=clamp((density-.13)*1.24)*clamp(fraction*8)
  source[i]=Math.round(255*mask)
  source[i+1]=Math.round(255*light*mask)
  source[i+2]=0
}
// The river uses a native-height crop of the small ripples and a long
// exposure for the grazing light. The shader adds the reflected geometry.
// Leave gutters so mip filtering near the shoreline never picks up clouds.
const clouds=await sharp(source,{raw:{width:w,height:h,channels:3}}).blur(.65).raw().toBuffer()
const strip=async(file,left,top,width,height)=>sharp(file)
  .extract({left,top,width,height}).resize(w,768,{fit:'fill'}).greyscale().raw().toBuffer()
const day=await strip(process.argv[3],5090,6890,6200,826)
const night=await strip(process.argv[4],0,1705,7804,875)
const river=Buffer.alloc(w*800*3)
for(let y=0;y<800;y++){
  const row=Math.max(0,Math.min(767,y-16))*w
  for(let x=0;x<w;x++){
    const i=(y*w+x)*3
    river[i]=day[row+x]
    river[i+1]=night[row+x]
  }
}
await sharp(Buffer.concat([clouds,river]),{raw:{width:w,height:h+800,channels:3}})
  .webp({lossless:true,effort:5}).toFile('assets/scenes/clouds.webp')
