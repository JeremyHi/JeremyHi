// Offline material bake. The originals and licensing are linked in _layouts/home.html.
// Reference widths are 1600 for the panoramas, 1200 for Hałun's DSLR views
// and 1920 or 2304 for the June 2025 studies, in order 038, 036 and 028.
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
    ],
    // Second row: daylight materials particular to the waterfront. Keep the
    // return faces separate where the camera sees both sides of a tower.
    details:[
      {input:process.argv[4],width:5340,height:2528,quads:[
        [77,206,128,199,389,390],       // 21 One New York Plaza, white return
        [166,237,213,230,386,386],      // 22 Two New York Plaza
        [357,184,377,195,370,370],      // 23 55 Water Street, narrow elevation
        [483,258,532,258,395,395],      // 24 horizontal stone bands
        [384,302,442,302,325,325],      // 25 terracotta
        [978,254,1016,254,380,380],     // 26 concrete punched windows
        [1083,175,1117,175,321,321],    // 27 rippling stainless steel
        [882,166,897,166,286,286]       // 28 residential balconies
      ]},
      {input:process.argv[5],width:5825,height:3641,quads:[
        [40,374,177,370,585,585],       // 29 deep bronze grid
        [270,455,382,455,571,571],      // 30 stepped limestone
        [470,206,533,206,454,454],      // 31 emerald glazing
        [536,210,567,214,428,428],      // 32 adjacent reflective face
        [716,353,805,352,438,438],      // 33 red granite spandrels
        [920,165,953,162,294,291],      // 34 One WTC fins
        [851,210,882,210,290,290],      // 35 steel curtain wall
        [1087,219,1139,218,340,339]     // 36 recessed office windows
      ]}
    ]
  },
  {
    input:process.argv[3], name:'windows', width:12800, height:4000, size:8192, rows:1024,
    quay:[53,351,1430,351,365,365],
    quads:[
      [781,220,843,214,346,346],
      [112,225,143,225,349,349],
      [185.5,155,224,166,350,350],
      [342,244,401,240,351,351],
      [284,185,305,186,343,343],
      [481,255,506,255,348,348],
      [978,153,1003,155,275,275],
      [678,229,719,228,335,335],
      [447,264,477,264,347,347],
      [794,215,844,215,336,336],
      [761,146,776,144,191,191],
      [626,163,651,163,224,224],
      [1165,290,1184,290,329,329],
      [149.8,162,185,155,349,349],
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
for(const {input,name,width,height,size,rows,quads,quay,details} of sources){
  async function original(path,w,h,referenceWidth){
    const image=sharp(path)
    const meta=await image.metadata()
    if(meta.width!==w||meta.height!==h)throw Error('Unexpected dimensions: '+path)
    return {data:await image.removeAlpha().raw().toBuffer(),width:w,scale:w/referenceWidth}
  }
  const panorama=await original(input,width,height,1600)
  const unit=size/32, apron=size/512
  const H=rows+size/64+(details?768+1024:0)
  const atlas=Buffer.alloc(size*H*3)
  // Bilinear reconstruction at four subpixel locations. Replicate each
  // edge into a gutter before making smaller levels to isolate neighbours.
  function patch([l,tl,r,tr,bl,br,L=l,R=r],x,y,w,h,{data,width,scale}=panorama){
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
  patch(quay,0,rows,size,size/64)
  if(details){
    let x=0
    for(const ref of details){
      const photo=await original(ref.input,ref.width,ref.height,1200)
      for(const quad of ref.quads){
        patch(quad,x,rows+size/64,512,768,photo)
        x+=512
      }
    }
    if(x!==size)throw Error('Incorrect detail row')
    // Rectify the two visible elevations independently, preserving changes
    // in floor height and the deep podiums at the base of the towers.
    const south=await original(process.argv[6],4608,2072,1920)
    const north=await original(process.argv[7],4608,2072,1920)
    const wide=await original(process.argv[8],4608,2072,2304)
    const survey=[
      [south,[435,144,519,139,519,515,427,514]], // 37 55 Water, south
      [south,[521,140,602,181,410,410,518,598]], // 38 east
      [south,[840,322,967,319,509,508]],         // 39 180 Maiden Lane vicinity
      [south,[1578,270,1718,267,508,497]],       // 40 Water Street offices
      [north,[1093,112,1227,127,497,489,1100,1234]], // 41 Pearl Street
      [wide,[172,539,348,545,574,574]],           // 42 ferry terminal
      [south,[195,238,244,226,393,393]],          // 43 One New York Plaza
      [south,[335,256,389,268,493,491]],          // 44 Two New York Plaza
      [south,[275,271,314,261,503,503,266,311]],   // 45 return
      [south,[594,421,680,421,490,489,584,669]],   // 46 annex
      [south,[730,321,782,321,483,483]],          // 47 Old Slip banding
      [south,[781,200,803,202,302,302]],          // 48 smoked glass
      [south,[881,207,910,208,309,309]],          // 49 limestone
      [south,[1047,217,1123,216,253,253]],        // 50 silver cladding
      [south,[1161,166,1184,166,296,296]],        // 51 Pine Street
      [south,[1191,189,1233,177,496,496]],        // 52 green glass
      [south,[1238,177,1264,177,496,496]],        // 53 polished bevel
      [south,[1268,175,1310,182,490,490]],        // 54 shadowed plane
      [south,[1384,102,1407,102,432,432]],        // 55 One Seaport
      [south,[1440,304,1498,303,456,456]],        // 56 granite
      [wide,[1876,245,1934,244,461,461]],         // 57 dark office glass
      [north,[72,3,161,3,345,345,77,175]],        // 58 stainless steel
      [north,[225,501,411,484,606,606]],          // 59 Pier 17, west
      [north,[421,486,548,486,603,602]],          // 60 east
      [north,[363,354,425,354,448,448]],          // 61 apartments
      [north,[1036,124,1090,115,487,487,1041,1095]] // 62 Pearl Street return
    ]
    x=0
    for(const [i,[photo,quad]] of survey.entries()){
      const span=i<6?512:256
      patch(quad,x,H-1024,span,1024,photo)
      x+=span
    }
    if(x!==size)throw Error('Incorrect waterfront row')
    patch([151,505,1418,506,537,536],0,rows,6144,128,south)
    patch([800,553,1730,544,620,599],6144,rows,2048,128,north)
  }
  const source=sharp(atlas,{raw:{width:size,height:H,channels:3}})
  await source.clone().resize(1300).png().toFile('test-results/'+name+'-proof.png')
  for(const w of new Set([size,4096])){
    const prefix=name+(w<size?'-phone':'')
    const map=source.clone().resize(w,w===size?H:Math.round(H*.8),{fit:"fill"})
    await map.clone().webp({quality:94,smartSubsample:true,effort:5}).toFile(output+prefix+'.webp')
    await map.clone().jpeg({quality:97,chromaSubsampling:'4:4:4',optimiseCoding:true}).toFile('test-results/'+prefix+'.jpg')
  }
}
