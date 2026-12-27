// Offline bake of the tiling façade materials. Sources are CC0 scans from
// Poly Haven (1K JPEG: <name>_diff, <name>_nor_gl, <name>_rough) in one folder.
// node /path/to/pier-materials.mjs /path/to/scans   (needs sharp alongside)
//
// Each 512px layer stores colour relative to its own mean on the left, so the
// shader can tint one scan for many buildings, and normal.xy + roughness on
// the right. Layers are stacked top to bottom for a WebGL texture array.
import sharp from 'sharp'
const folder=process.argv[2],N=512
// name, contrast, low-frequency flattening. Order matches LAYER_* in facade.ts.
const layers=[
  ['plastered_wall_04',1.5,.55],   // 0 limestone and smooth precast
  ['red_bricks_04',.85,.75],       // 1 brick
  ['concrete_wall_008',1.15,.6],   // 2 board-marked concrete panels
  ['granite_tile_03',.75,.7],      // 3 polished granite
  ['factory_wall',.7,.7],          // 4 ribbed metal cladding
  ['concrete_wall_003',.62,0],     // 5 stains and rain streaks
  ['bitumen',1.1,.3],              // 6 roofing
  ['green_metal_rust',1.2,.35]     // 7 oxidised sheet copper
]
const out=Buffer.alloc(N*2*N*layers.length*3)
const raw=async(name,map)=>{
  const {data,info}=await sharp(`${folder}/${name}_${map}.jpg`).resize(N,N,{kernel:'lanczos3'}).toColourspace('srgb').removeAlpha().raw().toBuffer({resolveWithObject:true})
  if(info.channels===3)return data
  return Buffer.from(Array.from({length:N*N*3},(_,i)=>data[Math.floor(i/3)*info.channels]))
}
for(const [layer,[name,contrast,flatten]] of layers.entries()){
  const [diff,normal,rough]=await Promise.all(['diff','nor_gl','rough'].map(m=>raw(name,m)))
  // Wrap the blur so the flattened tile still repeats without a seam.
  const tiled=await sharp({create:{width:N*2,height:N*2,channels:3,background:'#000'}})
    .composite([0,1,2,3].map(i=>({input:diff,raw:{width:N,height:N,channels:3},left:i%2*N,top:(i>>1)*N}))).raw().toBuffer()
  const blurred=await sharp(tiled,{raw:{width:N*2,height:N*2,channels:3}}).blur(60).extract({left:N/2,top:N/2,width:N,height:N}).raw().toBuffer()
  const mean=[0,0,0],tone=new Float32Array(N*N*3)
  const luma=(d,i)=>.2126*d[i]+.7152*d[i+1]+.0722*d[i+2]
  for(let i=0;i<diff.length;i++)mean[i%3]+=diff[i]/(N*N)
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    const s=3*(y*N+x),b=3*(((y+N/2)%N)*N+(x+N/2)%N),d=3*((layer*N+y)*N*2+x)
    // Keep most variation in brightness. A saturated scan would otherwise
    // push its own hue through the tint of every building that borrows it.
    const local=[0,1,2].map(c=>mean[c]*(1-flatten)+blurred[b+c]*flatten)
    const light=luma(diff,s)/Math.max(6,luma(local,0))
    for(let c=0;c<3;c++){
      const ratio=light*.82+.18*Math.min(2,diff[s+c]/Math.max(20,local[c]))
      tone[3*(y*N+x)+c]=Math.max(.05,1+contrast*(ratio-1))
    }
    out[d+N*3]=normal[s];out[d+N*3+1]=normal[s+1];out[d+N*3+2]=rough[s]
  }
  // The shader squares the stored value. Normalise so its average is one.
  for(let c=0;c<3;c++){
    let sum=0
    for(let i=c;i<tone.length;i+=3)sum+=tone[i]**2
    const gain=1/Math.sqrt(sum/(N*N))
    for(let y=0;y<N;y++)for(let x=0;x<N;x++)
      out[3*((layer*N+y)*N*2+x)+c]=Math.max(0,Math.min(255,Math.round(127.5*gain*tone[3*(y*N+x)+c])))
  }
}
const image=sharp(out,{raw:{width:N*2,height:N*layers.length,channels:3}})
await image.clone().webp({quality:90,smartSubsample:true,effort:6}).toFile('assets/scenes/materials.webp')
if(process.argv[3])await image.resize(512).jpeg().toFile(process.argv[3])
