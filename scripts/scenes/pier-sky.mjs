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
// A fixed photographic strip under the skyline, packed into the same file.
// Red and green contain the luminance of the two stills credited on the site.
const clouds=await sharp(source,{raw:{width:w,height:h,channels:3}}).blur(1.15).raw().toBuffer()
const strip=async(file,left,top,width,height)=>sharp(file)
  .extract({left,top,width,height}).resize(w,192,{fit:'fill'}).greyscale().raw().toBuffer()
const day=await strip(process.argv[3],0,6860,17404,810)
const night=await strip(process.argv[4],180,2940,11200,540)
const river=Buffer.alloc(w*192*3)
for(let i=0;i<day.length;i++){
  river[i*3]=day[i]
  river[i*3+1]=night[i]
}
await sharp(Buffer.concat([clouds,river]),{raw:{width:w,height:h+192,channels:3}}).jpeg({quality:96,chromaSubsampling:'4:4:4'}).toFile('assets/scenes/clouds.jpg')
