// Offline material bake. The originals and licensing are linked in _layouts/home.html.
// Coordinates are measured against 1600-wide reference views of each panorama.
// Each pair of quads represents a material, not a second layer of synthetic windows.
import sharp from 'sharp'
import {mkdir} from 'node:fs/promises'
const output='assets/scenes/'
const sources=[
  {
    input:process.argv[2], name:'walls', width:17404, height:7739, size:8192, rows:1536,
    quay:[20,598,1560,607,612,624],
    // left, top left, right, top right, bottom left, bottom right, optional bottom x values
    quads:[
      [114,274,234,263,452,450,115,232],        // 0 deep square bays
      [328,320,435,315,600,600,326,433],        // 1 fluted limestone
      [600,216,688,222,591,590,596,686],        // 2 enclosing ribs and mechanical floors
      [1001,429,1104,433,599,599],              // 3 dark glass
      [1248,346,1296,344,472,472],              // 4 reflective curtain wall
      [1023,332,1040,328,421,421],              // 5 stone
      [749,301,766,301,446,446],                // 6 narrow setbacks
      [905,385,954,385,576,576],                // 7 horizontal silver
      [1177,519,1230,519,594,594],              // 8 pale masonry
      [1443,444,1471,444,577,577],              // 9 warm concrete
      [784,236,816,236,285,285],                // 10 One World Trade Center
      [277,484,322,484,593,593],                // 11 brick
      [1533,541,1562,539,578,578],              // 12 steel
      [556,249,594,221,496,492,554,593],        // 13 west return of 55 Water
      [249,275,270,282,457,460],                // 14 recessed side bays
      [878,304,911,302,344,344],                // 15 mirrored sky
      [1329,331,1348,326,431,433],              // 16 narrow apartment tower
      [76,398,110,393,540,541],                 // 17 dark curtain wall
      [959,319,975,319,378,378],                // 18 blue glass
      [137,486,203,483,548,546],                // 19 honeycomb bays
      [469,420,521,418,534,534]                 // 20 brown masonry
    ]
  },
  {
    input:process.argv[3], name:'windows', width:12800, height:4000, size:8192, rows:1024,
    quay:[53,351,1430,351,365,365],
    quads:[
      [187,157,245,170,299,299],
      [112,225,143,225,349,349],
      [149.8,162,185,155,349,349],
      [342,244,401,240,351,351],
      [284,185,305,186,343,343],
      [481,255,506,255,348,348],
      [978,153,1003,155,275,275],
      [678,229,719,228,335,335],
      [447,264,477,264,347,347],
      [794,215,844,215,336,336],
      [761,148,776,146,217,207],
      [626,163,651,163,224,224],
      [1165,290,1184,290,329,329],
      [188,158,242,170,300,300],
      [78,219,89,214,341,341],
      [548,153,596,158,335,336],
      [975,155,999,156,286,285],
      [528,221,545,216,325,325],
      [274,244,304,239,342,342],
      [776,222,805,220,340,340],
      [459,252,475,248,339,339]
    ]
  }
]
await mkdir('test-results',{recursive:true})
for(const {input,name,width,height,size,rows,quads,quay} of sources){
  const image=sharp(input)
  const meta=await image.metadata()
  if(meta.width!==width||meta.height!==height)throw Error('Expected the original panorama')
  const scale=width/1600
  const unit=size/32, apron=size/512
  const H=rows+size/64
  const atlas=Buffer.alloc(size*H*3)
  const data=await image.removeAlpha().raw().toBuffer()
  // Bilinear reconstruction at four subpixel locations. Replicate each
  // edge into a gutter before making smaller levels to isolate neighbours.
  function patch([l,tl,r,tr,bl,br,L=l,R=r],x,y,w,h){
    const left=x+apron,right=x+w-apron,top=y+apron,bottom=y+h-apron
    for(let j=y;j<y+h;j++){
      for(let i=x;i<x+w;i++){
        const px=Math.max(left,Math.min(right-1,i)), py=Math.max(top,Math.min(bottom-1,j))
        let red=0,green=0,blue=0
        for(let n=0;n<4;n++){
          const u=(px-left+.25+.5*(n%2))/(right-left)
          const v=(py-top+.25+.5*(n>>1))/(bottom-top)
          const sx=((l+(r-l)*u)*(1-v)+(L+(R-L)*u)*v)*scale-.5
          const sy=((tl+(tr-tl)*u)*(1-v)+(bl+(br-bl)*u)*v)*scale-.5
          const offset=3*(Math.floor(sy)*width+Math.floor(sx))
          const fx=sx%1,fy=sy%1
          for(let k=0;k<4;k++){
            const q=offset+(k%2)*3+(k>>1)*width*3
            const weight=(k%2?fx:1-fx)*(k>>1?fy:1-fy)
            red+=data[q]*weight
            green+=data[q+1]*weight
            blue+=data[q+2]*weight
          }
        }
        const index=3*(j*size+i)
        atlas[index]=Math.round(red/4)
        atlas[index+1]=Math.round(green/4)
        atlas[index+2]=Math.round(blue/4)
      }
    }
  }
  let offset=0
  for(const [i,quad] of quads.entries()){
    const span=(i<3?4:i<5?2:1)*unit
    patch(quad,offset,0,span,rows)
    offset+=span
  }
  if(offset!==size)throw Error("Incorrect atlas packing")
  patch(quay,0,rows,size,H-rows)
  const source=sharp(atlas,{raw:{width:size,height:H,channels:3}})
  await source.clone().resize(1300).png().toFile('test-results/'+name+'-proof.png')
  for(const w of new Set([size,4096])){
    const prefix=name+(w<size?'-phone':'')
    const map=source.clone().resize(w,w===size?H:Math.round(H*.8),{fit:"fill"})
    await map.clone().webp({lossless:true,effort:5}).toFile(output+prefix+'.webp')
    await map.clone().jpeg({quality:97,chromaSubsampling:'4:4:4',optimiseCoding:true}).toFile('test-results/'+prefix+'.jpg')
  }
}
