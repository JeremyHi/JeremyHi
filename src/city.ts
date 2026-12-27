// Landmarks modelled by hand around the surveyed city: the ferry terminals,
// Pier 11, Pier 17, One World Trade Center, 55 Water Street, 8 Spruce Street
// and the Brooklyn Bridge. East, elevation and north in metres from Pier 1.
import {waterfront} from './waterfront.ts'
import {stride} from './mesh.ts'
import {shells} from './shells.ts'
import type {CityModel} from './shells.ts'
export {stride}
// Footprint frame: bin, east, north, height, width, depth, bearing in
// milliradians, year and ground elevation, from NYC Building Footprints.
const rows=[
  [1000003,-1205,-49,22,89,57,291,1900,0],[1085792,-1337,-40,28,126,172,923,1900,1],
  [1083346,-981,192,217,98,106,2292,1973,2],[1087485,-687,1044,262,55,50,2246,2010,8],
  [1088469,-1328,1279,429,57,57,2629,2014,2],[1090548,-348,447,21,94,54,-871,2018,4],
  [1090738,-404,518,18,60,30,-2509,2022,2]
]
const materials:Record<number,number>={1083346:37,1087485:58}
// Material, then face index around the footprint, then return elevation.
const returns:Record<number,Record<number,number>>={37:{0:38},60:{0:59}}
// Tower centres and bearing fitted to the city's surveyed bridge outline.
// Stationing runs from the Manhattan tower to the Brooklyn tower, 486 m.
export const brooklyn={origin:[-74.8,639.8],axis:[.6896,-.7242],span:486}
export function city(model:CityModel){
  const vertices:number[]=[]
  let seed=45
  const random=()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
  let material=0, roof=0
  // Estimate the fraction of the sky visible to each corner. Approximate
  // neighboring towers as cylinders for indirect light only. Direct sunlight
  // still follows the precise mesh silhouettes in the solar shadow map.
  const buildings=model.shells.map(([bin,x,z,h,,,,p])=>{
    let r=0
    for(let i=0;i<p.length;i+=3)r=Math.max(r,Math.hypot(p[i],p[i+2]))
    return {bin,x:x/10,z:z/10,h:h/10,r:r*.062}
  })
  let neighbors:typeof buildings=[]
  function skyAccess(x:number,z:number,y:number,nx:number,nz:number){
    let blocked=0
    for(const other of neighbors){
      const height=other.h-y
      if(height<=0)continue
      const dx=other.x-x,dz=other.z-z
      const front=dx*nx+dz*nz
      if(front<=0)continue
      const range=Math.sqrt(dx*dx+dz*dz)
      const distance=Math.max(1,range-other.r)
      const elevation=height/Math.sqrt(height*height+distance*distance)
      blocked+=front/range*Math.min(1,other.r/range)*elevation
    }
    return .36+.64*Math.exp(-.54*blocked)
  }
  function bays(tile:number,width:number){
    return Math.max(1,Math.round(width/(tile===60||tile===59?2.25:1.5)))
  }
  function storeys(tile:number){
    return Math.max(1,Math.round(roof/(tile===60||tile===59?5.1:3.9)))/Math.max(1,roof)
  }
  function wall(x:number,z:number,b:number,X:number,Z:number,h:number,kind:number,id:number,top=h,face=-1) {
    const width=Math.hypot(X-x,Z-z)
    const normal=Math.atan2(Z-z,X-x)
    const side=returns[material]?.[face]??material
    const span=side>=37?1:Math.min(1,width/(material<3?64:40))
    const floors=side>=37?1:Math.min(1,Math.max(roof,1)/(material<3?138:88))
    const nx=(Z-z)/width,nz=(x-X)/width
    const columns=kind<=3?bays(side,width):0
    const levels=kind<=3?storeys(side):0
    const access=kind<=3?[
      skyAccess(x,z,b,nx,nz),skyAccess(X,Z,b,nx,nz),
      skyAccess(X,Z,top,nx,nz),skyAccess(x,z,h,nx,nz)
    ]:null
    for(const i of [0,1,2,0,2,3]){
      const end=i===1||i===2
      const y=i<2?b:end?top:h
      const u=.5+(end?.5:-.5)*span
      const v=(roof-y)*floors/Math.max(1,roof)
      vertices.push(end?X:x,y,end?Z:z,u,v,normal,kind,id,side,access?.[i]??1,end?columns:0,y*levels)
    }
  }
  function block(x:number,z:number,y:number,w:number,d:number,h:number,a:number,kind:number,id:number,tile?:number){
    const outer=material
    if(tile!==undefined)material=tile
    const c=Math.cos(a),s=Math.sin(a)
    const X=[-1,1,1,-1].map((u,i)=>x+(u*w*c-(i<2?-1:1)*d*s)/2)
    const Z=[-1,1,1,-1].map((u,i)=>z+(u*w*s+(i<2?-1:1)*d*c)/2)
    for(let i=0;i<4;i++)wall(X[i],Z[i],y,X[(i+1)%4],Z[(i+1)%4],h,kind,id,h,i)
    // Trim keeps its own finish on top. Everything else ends in roofing.
    const top=kind>=8&&kind!==11&&kind!==13?kind:4
    for(const i of [0,1,2,0,2,3])vertices.push(X[i],h,Z[i],0,0,0,top,id,material,1,0,0)
    // The camera looks up at every overhang, so close it from below.
    if(y>5&&Math.min(w,d)>.6)for(const i of [0,2,1,0,3,2])vertices.push(X[i],y,Z[i],0,0,0,17,id,material,.45,0,0)
    material=outer
  }
  for(const row of rows){
    const [bin,x,z,height,width,depth,angle,,base]=row
    const id=random()*100, a=angle*.001, h=height+base
    neighbors=buildings.filter(o=>o.bin!==bin&&(o.x-x)**2+(o.z-z)**2<190**2)
    material=materials[bin]??0
    roof=h
    const tower=(b:number,t:number,k:number,kind:number)=>block(x,z,b,width*k,depth*k,t,a,kind,id)
    // Offset each volume in the building's own axes.
    const bay=(u:number,v:number,b:number,w:number,d:number,t:number,k:number)=>
      block(x+u*Math.cos(a)-v*Math.sin(a),z+u*Math.sin(a)+v*Math.cos(a),b,w,d,t,a,k,id)
    const rooftop=(w:number,d:number,level=h)=>{
      for(let j=0;j<8;j++){
        const u=(random()-.5)*w,v=(random()-.5)*d
        const top=level+1+random()*3
        bay(u,v,level,1+random()*3,2+random()*2,top,4)
        if(j%3===0)bay(u,v,top,.32,.32,top+2+j,6)
      }
    }
    // Screened air handlers with a plinth, overhanging hood and paired
    // exhaust collars. Dimensions are estimates in local roof coordinates.
    function plant(u:number,v:number,y:number){
      bay(u,v,y,4.5,3.4,y+.38,4)
      bay(u,v,y+.38,4,3,y+2.3,13)
      bay(u,v,y+2.3,4.25,3.23,y+2.55,15)
      for(const side of [-1,1]){
        bay(u+side,v,y+2.55,1.45,1.45,y+3.1,17)
        bay(u+side,v,y+3.1,1.58,1.58,y+3.25,4)
      }
    }
    if(bin===1085792||bin===1000003){
      // Ferry terminals have recessed windows and a projecting roofline.
      material=42
      const span=bin===1085792?124:78
      block(x,z,0,72,span,5,0,4,id)
      block(x,z,5,57,span,16,0,11,id)
      block(x,z,16,61,span+3,18,0,10,id)
      block(x,z,18,49,span-19,22,0,4,id)
      for(let i=-span/2;i<=span/2;i+=13)block(x+29,z+i,3,3,2,17,0,10,id)
      continue
    }
    if(bin===1090548||bin===1090738){
      material=60
      tower(0,h,.99,2)
      tower(h*.37,h*.4,1.015,4)
      tower(h-.8,h,1.012,12)
      for(const u of [-1,1])for(let i=0;i<=9;i++){
        bay(u*width*.498,depth*(i/9-.5),1,.8,.8,h,12)
      }
      // Timber piles sit below the cantilevered terraces, with a narrow
      // landing and steel rails above the high water mark.
      bay(width*.51,0,3,5,depth+5,4.3,4)
      bay(width*.53,0,5.5,.25,depth+5,5.8,12)
      for(let i=-depth/2;i<=depth/2;i+=3.2){
        bay(width*.527,i,-1,1.2,1.2,4,10)
        bay(width*.53,i,4,.26,.26,5.7,4)
      }
      bay(0,0,h,width*.62,depth*.58,h+1.1,4)
      for(let j=-3;j<4;j++)bay(j*6,4,h,5,6,h+2+j%2,4)
      rooftop(width*.76,depth*.62)
      continue
    }
    if(bin===1088469){
      // Eight triangles connect the square plinth to the rotated crown.
      tower(0,57,1,4)
      const ring=(i:number,r:number,y:number)=>[x+r*Math.cos(a+i*Math.PI/4),y,z+r*Math.sin(a+i*Math.PI/4)]
      for(let i=0;i<8;i++){
        for(const j of [i,i+1,i+2]){
          const low=j%2
          vertices.push(...(low?ring(j,45,57):ring(j,32,417)),(j-i)*.5,low,a+(i+1)*Math.PI/4+Math.PI/2,3,id,34,1,(j-i)*20,low?0:87)
        }
      }
      tower(416,420,.5,4)
      tower(420,429,.36,4)
      // One WTC. Sweep the communications rings, stepped antenna and
      // beacon around one axis, with a separate normal on every facet.
      function drum(y:number,Y:number,r:number,R:number,k:number,n=24){
        const at=(i:number,height:number,radius:number)=>{
          const angle=i*2*Math.PI/n
          return [x+radius*Math.cos(angle),height,z+radius*Math.sin(angle)]
        }
        for(let i=0;i<n;i++){
          const angle=(i+.5)*2*Math.PI/n+Math.PI/2
          const corners=[at(i,y,r),at(i+1,y,r),at(i+1,Y,R),at(i,Y,R)]
          for(const j of [0,1,2,0,2,3])
            vertices.push(...corners[j],0,0,angle,k,id,0,1,0,0)
        }
      }
      for(const y of [420,424,429]){
        drum(y,y+.87,15.9,15.9,4,40)
        drum(y+.87,y+1.19,16,16,5,40)
        drum(y+1.19,y+1.21,16,9,4,40)
      }
      for(const [lo,hi,r,R,k] of [[429,437,3.4,2.45,4],[437,458,2.45,1.75,4],
        [458,492,1.75,1.14,6],[492,526,1.14,.86,5],[526,540,.86,.52,6],
        [540,542,.72,.72,7],[542,543,.72,0,7]])drum(lo,hi,r,R,k)
      for(let y=444;y<535;y+=14){
        const r=2.7-(y-444)*.017
        drum(y,y+1.1,r,r,4,16)
      }
      for(const sign of [-1,1]){
        for(const i of [0,1,2,0,2,3]){
          vertices.push(x+(i<2?sign*14:0)+(i===1||i===2?.42:0),i<2?430:479,z,0,0,0,4,id,0,1,0,0)
        }
      }
      continue
    }
    if(bin===1083346){
      // 55 Water Street. The city footprint includes the plaza and annex.
      // The east wall has a separate gridded podium below the tall ribs.
      block(x,z,0,86,61,h,a,1,id)
      material=2
      bay(0,-30.6,0,86,.3,58,1)
      for(let i=0;i<=7;i++){bay(-43,-30.5+i*61/7,1,1.55,.94,h,21);bay(-43.78,-30.5+i*61/7,1,.10,.71,h-.4,21)}
      for(let i=0;i<=10;i++){bay(-43+i*8.6,-30.7,1,.94,1.42,h,21);bay(-43+i*8.6,-31.44,1,.71,.11,h-.4,21)}
      // Separate the mechanical grille, header and coping from the glass.
      // Recess the shadow line under the parapet on both visible elevations.
      for(const [level,rise,over,kind] of [[10.92,.32,.48,17],[9.02,.25,.6,21],[3.16,.38,.54,21],[1.3,.32,.82,17]]){
        bay(0,0,h-level,86+over,61+over,h-level+rise,kind)
      }
      bay(0,0,h-1,87,62,h+.5,12)
      bay(0,0,h+.5,87.34,62.34,h+.72,21)
      bay(-2,2,h,48,31,h+4,4)
      bay(-7,6,h+4,17,23,h+7,4)
      for(let j=-3;j<=3;j++)plant(j*6,-9,h+4)
      for(let j=0;j<40;j++)random() // preserve the seeded skyline
      // Shear all the vertices of the annex along the long axis so the
      // inclined columns stay continuous across floor plates.
      material=46
      roof=54
      const start=vertices.length
      bay(-4,-58,0,38,49,54,1)
      for(let i=start;i<vertices.length;i+=stride){
        const offset=9*(vertices[i+1]/54-1)
        vertices[i]+=offset*Math.cos(a)
        vertices[i+2]+=offset*Math.sin(a)
      }
      bay(-4,-57,54,35,47,55,12)
      bay(-4,-57,55,20,24,58,4)
      continue
    }
    {
      // Contiguous stainless steel folds. Keep the texture continuous even
      // where the local surface normal turns sharply towards the sky.
      const folds=44,bands=30
      for(let side=0;side<4;side++){
        const r=a+side*Math.PI/2,c=Math.cos(r),s=Math.sin(r)
        const point=(u:number,v:number)=>{
          const edge=Math.sin(Math.PI*u)
          const wave=2.1*edge*Math.sin(27*u+2*Math.sin(14*v)+side)
          const taper=1-.12*v
          const p=(u-.5)*(side%2?depth:width)*taper
          const q=-(side%2?width:depth)*taper/2-wave
          return [x+c*p-s*q,h*v,z+s*p+c*q]
        }
        for(let i=0;i<folds;i++)for(let j=0;j<bands;j++){
          const u=i/folds,v=j/bands,U=(i+1)/folds,V=(j+1)/bands
          const corners=[point(u,v),point(U,v),point(U,V),point(u,V)]
          const normal=Math.atan2(corners[1][2]-corners[0][2],corners[1][0]-corners[0][0])
          for(const k of [0,1,2,0,2,3]){
            vertices.push(...corners[k],k===1||k===2?U:u,1-(k<2?v:V),normal,2,id,58,.65+.35*v,(k===1||k===2?U:u)*Math.round((side%2?depth:width)/1.6),(k<2?v:V)*Math.round(h/3.35))
          }
        }
      }
      tower(h,h+.8,.88,12)
      tower(h,h+4,.38,4)
      rooftop(42,34)
    }
  }

  // Hazy low-rise silhouettes across the harbor.
  neighbors=[]
  for(let i=0;i<700;i++){
    const x=-7800+random()*900,z=i*11-5990
    roof=15+random()**3*38+12*Math.sin(i*.4)
    material=8
    // At seven kilometres only the silhouette survives.
    const half=16+random()*10
    wall(x+19,z-half,-12,x+19,z+half,roof,0,i%100)
  }
  // The far bank of the Hudson: real outlines and heights as plain blocks.
  const {towers=[],bank=[]}=model.ground.jersey??{}
  for(let i=1;i<bank.length;i++){
    const z=-1360+i*60
    for(const [x,q] of [[bank[i-1],z],[bank[i],z+60],[-9000,z+60],[bank[i-1],z],[-9000,z+60],[-9000,z]])vertices.push(x,2.6,q,x,q,0,22,2,0,.8,0,0)
  }
  towers.forEach(([x,z,w,d,h,turn],i)=>{
    const c=Math.cos(turn/1000),s=Math.sin(turn/1000)
    const ring=[[1,-1],[1,1],[-1,1],[-1,-1]].map(([a,b])=>[x+(a*w*c-b*d*s)/2,z+(a*w*s+b*d*c)/2])
    roof=h
    material=0
    ring.forEach(([X,Z],k)=>{const [U,V]=ring[(k+1)%4];wall(X,Z,2,U,V,h,0,i%97)})
    for(const k of [0,1,2,0,2,3])vertices.push(ring[k][0],h,ring[k][1],ring[k][0],ring[k][1],0,4,1,0,1,0,0)
  })
  material=0
  waterfront(vertices,block,model.ground)
  // For shore surfaces, UVs are local metres along and across each strip.
  // The material ids here correspond to waterfront() in waterfront.ts.
  function strip(a:number[],b:number[],c:number[],d:number[],kind:number){
    const points=[a,b,c,d]
    const angle=Math.atan2(b[2]-a[2],b[0]-a[0])
    for(const i of [0,1,2,0,2,3]){
      const [x,y,z,u,v]=points[i]
      vertices.push(x,y,z,u,v,angle,kind,0,0,1,0,0)
    }
  }
  // Pier 11. Use the survey orientation for the deck and local offsets for
  // the glazed waiting room, pitched roof, boarding bridges and paired floats.
  const pier=[1087760,-752,210,8,74,14,2285]
  const angle=pier[6]*.001,c=Math.cos(angle),s=Math.sin(angle)
  const pointOnPier=(u:number,v:number,y:number)=>[pier[1]+c*u-s*v,y,pier[2]+s*u+c*v,u,v]
  function berth(u:number,v:number,y:number,w:number,d:number,h:number,kind=4){
    block(pier[1]+c*u-s*v,pier[2]+s*u+c*v,y,w,d,h,angle,kind,3)
  }
  function slab(u:number,U:number,v:number,V:number,y:number,Y:number,kind:number){
    strip(pointOnPier(u,v,y),pointOnPier(U,v,y),pointOnPier(U,V,Y),pointOnPier(u,V,Y),kind)
  }
  berth(3,0,1.78,93,16,2.5,24)
  slab(-43.5,49.5,-8,8,2.52,2.52,25)
  berth(5,0,2.5,32,10,7.34,26)
  slab(-13,23,-7,7,9.5,7.54,27)
  slab(-12,22,-6.8,-6.8,6.1,9.5,28)
  for(const side of [-1,1]){
    const v=side*7,h=side===1?7.54:9.5
    berth(5,v,h-.24,36,.3,h+.1,29)
    for(let u=-42;u<=48;u+=5){
      berth(u,side*6.8,-1,.82,.82,1.8,30)
      if(u< -12||u>22)berth(u,side*2.8,2.52,.21,.21,6.38,29)
      else berth(u,side*6,2.52,.25,.25,h-.12,29)
      berth(u,side*7.65,2.5,.094,.094,3.52,29)
    }
    berth(3,side*7.65,3.48,92,.09,3.57,29)
    for(const u of [-24,10]){
      // Decks ride close to the water. Raised piles and rub strips project
      // through them, with a sloping gangway between pontoon and fixed deck.
      berth(u,side*13,.08,30,5.8,1.22,30)
      slab(u-15,u+15,side*10.1,side*15.9,1.23,1.23,25)
      berth(u,side*15.65,1.22,30,.22,1.36,31)
      slab(u-2,u+2,side*7.6,side*11.8,2.56,1.28,24)
      for(const edge of [-1,1]){
        slab(u+edge*1.95,u+edge*2.04,side*7.6,side*11.8,3.5,2.24,29)
        berth(u+edge*2,side*10,1.8,.09,.09,2.8,29)
      }
      slab(u-10,u+10,side*9,side*13,5.24,4.8,27)
      for(let i=-1;i<=1;i++){
        berth(u+i*9,side*10.6,1.23,.24,.24,5.15,29)
        berth(u+i*9,side*11.4,4.77,.2,3.9,4.96,29)
      }
      for(const end of [-1,1]){
        berth(u+end*12,side*14,-1,1.1,1.1,5.2,30)
        berth(u+end*12,side*14,4.7,1.15,1.15,5.24,29)
        berth(u+end*12,side*14,5.24,.42,.42,5.52,5)
      }
      for(let i=-14;i<=14;i+=4)berth(u+i,side*16,-.3,.52,.57,1.54,30)
    }
  }
  for(const [u,U] of [[-43,-11],[21,48]]){
    slab(u,U,-4,4,6.65,6.16,27)
    for(const v of [-3.9,3.9])berth((u+U)/2,v,v<0?6.43:5.94,U-u,.15,v<0?6.7:6.2,29)
    for(let i=u+1;i<U;i+=4){
      berth(i,0,6.02,.23,7.9,6.18,29)
      berth(i,0,5.94,.14,4.9,6.02,5)
    }
  }

  // Suspension bridge in deck coordinates. Build continuous inclined
  // segments rather than horizontal steps along each cable.
  const {origin,axis,span}=brooklyn,bearing=Math.atan2(axis[1],axis[0])
  const point=(t:number,u=0)=>[origin[0]+axis[0]*t-axis[1]*u,origin[1]+axis[1]*t+axis[0]*u]
  function beam(t:number,u:number,b:number,w:number,d:number,h:number,k=4){
    const [x,z]=point(t,u)
    block(x,z,b,w,d,h,bearing,k,3)
  }
  function ribbon(t:number,u:number,b:number,T:number,h:number,thickness:number,k=4){
    const [x,z]=point(t,u),[X,Z]=point(T,u)
    for(const i of [0,1,2,0,2,3]){
      const end=i===1||i===2
      vertices.push(end?X:x,(end?h:b)+(i<2?0:thickness),end?Z:z,0,0,bearing,k,3,0,1,0,0)
    }
  }
  for(const t of [0,span]){
    beam(t,0,-6,26,47,15,10)
    for(const u of [-16,0,16])beam(t,u,15,14,6,82,10)
    // Pointed stone arches. Join the front and rear curves with a
    // continuous soffit rather than stacking horizontal masonry blocks.
    for(const u of [-8,8])for(const sign of [-1,1]){
      const arch=(j:number,face:number,top:boolean)=>{
        const f=j/28
        const [x,z]=point(t+face*7,u+sign*5*(1-f*f))
        return [x,top?71:58+13*f,z]
      }
      for(let j=0;j<28;j++){
        for(const face of [-1,1]){
          const corners=[arch(j,face,false),arch(j+1,face,false),arch(j+1,face,true),arch(j,face,true)]
          for(const i of [0,1,2,0,2,3])vertices.push(...corners[i],0,0,bearing+face*Math.PI/2,10,3,0,1,0,0)
        }
        const underside=[arch(j,-1,false),arch(j,1,false),arch(j+1,1,false),arch(j+1,-1,false)]
        for(const i of [0,1,2,0,2,3])vertices.push(...underside[i],0,0,bearing,17,3,0,1,0,0)
      }
    }
    beam(t,0,71,14,38,81,10)
    for(const u of [-19,19])for(const x of [-6,0,6])beam(t+x,u,14,1.7,1.5,80,10)
    for(const h of [15,31,70,80])beam(t,0,h,16,40,h+1.4,10)
    beam(t,0,81,15,38,82,10)
    for(const u of [-16,0,16]){
      beam(t,u,82,12,6,83.2,10)
      beam(t,u,83.2,8,5,83.6,5)
    }
    beam(t,0,82,.5,.5,94)
    beam(t+1.6,0,91.6,3,.12,93.6,45)
  }
  // The roadway climbs from 36 m at the towers to 43 m over the channel and
  // falls to street level through the masonry approaches. The four cables
  // are anchored 283 m behind each tower.
  const back=283,ends=[-800,1180]
  const road=(t:number)=>t<0?36+Math.max(-1,t/back)*5+Math.min(0,(t+back)/(ends[0]+back)*-1)*18.5:
    t>span?36-Math.min(1,(t-span)/back)*5-Math.max(0,(t-span-back)/(ends[1]-span-back))*18.5:
    36+7*(1-((t-span/2)/(span/2))**2)
  const cable=(t:number)=>t<0?31+49.6*((t+back)/back)**1.75:t>span?31+49.6*((span+back-t)/back)**1.75:
    45.5+35.1*((t-span/2)/(span/2))**2
  function deck(t:number,T:number,u:number,U:number,y:number,Y:number,k:number){
    const [a,b]=[point(t,u),point(T,u)],[c,d]=[point(T,U),point(t,U)]
    const q=[[a[0],y,a[1]],[b[0],Y,b[1]],[c[0],Y,c[1]],[d[0],y,d[1]]]
    for(const i of [0,1,2,0,2,3])vertices.push(...q[i],i===1||i===2?T:t,i<2?u:U,bearing,k,3,0,1,0,0)
  }
  for(let t=ends[0];t<ends[1];t+=9){
    const T=Math.min(ends[1],t+9),y=road(t),Y=road(T),hung=t>=-back&&T<=span+back+4
    // Two carriageways either side of the raised promenade.
    for(const s of [-1,1]){
      deck(t,T,s*2.9,s*13,y,Y,23)
      ribbon(t,s*13,y-(hung?.9:3.2),T,Y-(hung?.9:3.2),hung?.95:3.2,hung?4:10)
      ribbon(t,s*13,y,T,Y,1.05,hung?4:10)
    }
    deck(t,T,-13,13,y-.9,Y-.9,17)
    deck(t,T,-2.4,2.4,y+4.6,Y+4.6,47)
    if(!hung){
      // Granite approach arches, every other bay carried to the ground.
      if(Math.round((t-ends[0])/9)%2===0&&y>9)beam(t,0,0,4.2,25.4,y-3.1,10)
      ribbon(t,-13,y-3.2,T,Y-3.2,3.2,10)
      continue
    }
    for(const u of [-12.9,-3.1,3.1,12.9]){
      const outer=Math.abs(u)>10,top=outer?3.6:5.2
      ribbon(t,u,y+top,T,Y+top,.42)
      for(const [m,n] of [[t,(t+T)/2],[(t+T)/2,T]] as const){
        const e=road(m),E=road(n)
        beam(m,u,e,.24,.24,cable(m))
        ribbon(m,u,cable(m),n,cable(n),.46)
        ribbon(m,u,m===t?e:e+top,n,m===t?E+top:E,.22)
      }
      if(outer&&Math.round((t+back)/9)%3===0)beam(t,u,cable(t)+.4,.5,.5,cable(t)+.95,5)
    }
    if(Math.round((t+back)/9)%2===0)for(const s of [-1,1]){
      beam(t,s*13,y,.16,.16,y+7.4)
      beam(t,s*12,y+7.3,.4,.9,y+7.6,5)
    }
  }
  // Limestone and granite anchorages.
  for(const t of [-back-18,span+back+18])beam(t,0,0,38,36,30,10)
  for(const pivot of [0,span])for(const sign of [-1,1])for(let i=1;i<15;i++){
    // Diagonal stays fan out from the saddles to the deck.
    const t=pivot+sign*i*9
    for(const u of [-12.9,-3.1,3.1,12.9])ribbon(pivot,u,79,t,road(t)+.6,.2)
  }
  return new Float32Array(vertices)
}

// The surveyed blocks the opening camera sees, then the banks behind it.
export const downtown=(model:CityModel)=>shells(model,0)
export const banks=(model:CityModel)=>shells(model,1)
