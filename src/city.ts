// East, elevation and north in metres relative to Pier 1. Keep the material
// selection constant per face. Every wall has its own unwrapped coordinates.
export const stride=9
const landmarkMaterials:Record<number,number>={
  1000005:0,1000006:1,1083346:2,1000867:3,1000868:11,
  1000830:5,1000871:8,1000874:4,1001007:6,1001004:7,
  1001018:5,1090257:16,1088795:15,1088797:18,1001162:3,
  1090562:9,1087485:7,1001677:19,1001389:9,1087763:18,
  1090115:16,1089428:15,1001021:19,1001137:17,1001394:11
}
export function city(rows:number[][]) {
  const vertices:number[]=[]
  let seed=45
  const random=()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
  let material=0, roof=0
  function wall(x:number,z:number,b:number,X:number,Z:number,h:number,kind:number,id:number,top=h) {
    const width=Math.hypot(X-x,Z-z)
    const normal=Math.atan2(Z-z,X-x)
    // The first three patches cover wide towers. Narrow walls use a portion
    // of a patch, and setbacks keep the adjacent floors at the same elevation.
    const side=width<70&&material===2?13:width<62&&material===0?14:material
    const span=Math.min(1,width/(material<3?64:40))
    const floors=Math.min(1,Math.max(roof,1)/(material<3?138:88))
    for(const i of [0,1,2,0,2,3]){
      const end=i===1||i===2
      const y=i<2?b:end?top:h
      const u=.5+(end?.5:-.5)*span
      const v=kind===9?1-y/12:(roof-y)*floors/Math.max(1,roof)
      vertices.push(end?X:x,y,end?Z:z,u,v,normal,kind,id,side)
    }
  }
  function block(x:number,z:number,y:number,w:number,d:number,h:number,a:number,kind:number,id:number){
    const c=Math.cos(a),s=Math.sin(a)
    const X=[-1,1,1,-1].map((u,i)=>x+(u*w*c-(i<2?-1:1)*d*s)/2)
    const Z=[-1,1,1,-1].map((u,i)=>z+(u*w*s+(i<2?-1:1)*d*c)/2)
    for(let i=0;i<4;i++)wall(X[i],Z[i],y,X[(i+1)%4],Z[(i+1)%4],h,kind,id)
    for(const i of [0,1,2,0,2,3])vertices.push(X[i],h,Z[i],0,0,0,4,id,0)
  }
  for(const [bin,x,z,height,width,depth,angle,year,base] of rows){
    const id=random()*100, a=angle*.001, h=height+base
    const stone=year<1950
    const options=stone?[5,8,11,6,20]:year<1980?[9,1,3,7,8,19]:[15,4,7,12,3,16,17,18]
    material=landmarkMaterials[bin]??options[bin%options.length]
    if(stone&&h<38)material=bin%2?11:5
    roof=h
    const tower=(b:number,t:number,k:number,kind:number)=>block(x,z,b,width*k,depth*k,t,a,kind,id)
    if(bin===1085792||bin===1000003){
      // Ferry terminals have recessed windows and a projecting roofline.
      const span=bin===1085792?124:78
      block(x,z,0,72,span,5,0,4,id)
      block(x,z,5,57,span,16,0,11,id)
      block(x,z,16,61,span+3,18,0,10,id)
      block(x,z,18,49,span-19,22,0,4,id)
      for(let i=-span/2;i<=span/2;i+=13)block(x+29,z+i,3,3,2,17,0,10,id)
      continue
    }
    if(bin===1090548||bin===1090738){
      material=3
      // Seaport: recessed glazing and horizontal slabs.
      tower(0,h,1,3)
      for(let floor=0;floor<=h;floor+=5) tower(floor,floor+.8,1.015,4)
      tower(h,h+1,1,4)
      tower(h+1,h+3,.4,4)
      continue
    }
    if(bin===1088469){
      // Eight triangles connect the square plinth to the rotated crown.
      tower(0,57,1,4)
      const ring=(i:number,r:number,y:number)=>[x+r*Math.cos(a+i*Math.PI/4),y,z+r*Math.sin(a+i*Math.PI/4)]
      for(let i=0;i<8;i++){
        for(const j of [i,i+1,i+2]){
          const low=j%2
          vertices.push(...(low?ring(j,45,57):ring(j,32,417)),(j-i)*.5,low,a+(i+1)*Math.PI/4+Math.PI/2,3,id,10)
        }
      }
      tower(416,421,.61,5)
      tower(421,434,.38,4)
      tower(434,492,.071,6)
      tower(492,540,.048,5)
      tower(540,544,.07,7)
      continue
    }
    if(bin===1083346){
      // 55 Water Street. The city footprint includes the plaza and annex.
      block(x,z,0,101,102,32,a,1,id)
      block(x,z,32,86,61,h,a,1,id)
      block(x,z,h,53,32,h+7,a,4,id)
      block(x,z,h+7,17,23,h+10,a,4,id)
      for(let j=-3;j<=3;j++){
        block(x+j*5,z+3,h+7,2,9,h+8+j%2,a,4,id)
      }
      continue
    }
    if(bin===1000005){
      tower(0,78,1.05,1)
      tower(78,85,1.06,4)
      tower(85,h-6,.9,1)
      tower(h-6,h,.98,1)
      tower(h,h+6,.48,4)
      for(let j=-4;j<=4;j++)block(x+j*3,z-4,h+6,1.4,5,h+8,a,4,id)
      continue
    }
    if(bin===1000874){
      // Chamfered green glass tower on the riverfront.
      for(let j=0;j<4;j++){
        const r=a+j*Math.PI/2
        const dx=Math.cos(r),dz=Math.sin(r)
        const X=x+dx*27,Z=z+dz*27
        wall(X+dz*18,Z-dx*18,0,X-dz*18,Z+dx*18,h,2,id)
        wall(X-dz*18,Z+dx*18,0,x+dx*18-dz*27,z+dz*18+dx*27,h,2,id)
      }
      tower(h,h+1,.76,4)
      tower(h+1,h+9,.47,4)
      for(const dx of [-9,-6,4,8])block(x+dx,z,h+9,2,4,h+10+dx%3,0,4,id)
      tower(h+9,h+16,.008,4)
      continue
    }
    if(bin===1090257){
      // A stepped mechanical crown on the narrow waterfront tower.
      tower(0,h-8,1,2)
      tower(h-8,h,.8,2)
      tower(h,h+4,.44,4)
      for(let i=-2;i<=2;i++)block(x+i*2,z,h+4,.75,1.8,h+6+(i+2)%3,a,4,id)
      continue
    }
    if(stone&&h>75){
      tower(0,h*.54,1,0)
      tower(h*.54,h*.73,.81,0)
      tower(h*.73,h*.92,.58,0)
      tower(h*.92,h*.97,.46,0)
      tower(h*.97,h,.32,4)
      if(h>180){
        for(let i=0;i<10;i++)tower(h+i*1.6,h+(i+1)*1.6,.31-i*.028,bin===1001007?8:4)
        tower(h+16,h+25,.035,6)
      }
    }else{
      tower(0,h,1,stone?0:year<1980?1:2)
      if(h>80){
        tower(h-1,h,1.01,4)
        tower(h,h+2,.68,4)
      }
    }
    if(h>22 && (!stone||h<75)){
      const equipment=3+random()*6
      tower(h,h+equipment,.46,4)
      if(h>60){
        for(let i=0;i<4;i++){
          block(x+(random()-.5)*width*.58,z+(random()-.5)*depth*.58,h,3+random()*5,5,h+random()*8,a,4,id)
        }
        if(random()>.53){
          const mast=h+equipment+random()*11
          tower(h,mast,.015,4)
          tower(mast,mast+1.2,.022,7)
        }
      }
    }
  }

  // Hazy low-rise silhouettes across the harbor.
  for(let i=0;i<700;i++){
    const x=-7800+random()*900,z=i*11-5990
    roof=15+random()**3*38+12*Math.sin(i*.4)
    material=8
    block(x,z,-12,38,16+random()*19,roof,0,0,i)
  }
  // Manhattan esplanade, roadway and pier lights.
  const shore=[[-1320,-98],[-1130,-38],[-994,61],[-780,243],[-610,382],[-466,531],[-330,705],[-187,995],[120,1550]]
  for(let j=1;j<shore.length;j++){
    const [x,z]=shore[j-1],[X,Z]=shore[j], n=Math.ceil(Math.hypot(X-x,Z-z)/8)
    wall(x+5,z-5,-10,X+5,Z-5,12,9,0)
    wall(x,z,7,X,Z,10,4,1)
    for(let i=0;i<n;i++){
      const u=x+(X-x)*i/n,v=z+(Z-z)*i/n
      block(u,v,0,2,2,9,0,4,1)
      block(u+1,v-1,3,1+random()*3,1,4.5,0,random()<.8?5:7,2)
      if(i%3===0)block(u+1,v-1,11,1.6,1,13,0,5,2)
    }
  }
  // Suspension bridge in deck coordinates. Build continuous inclined
  // segments rather than horizontal steps along each cable.
  const point=(t:number,u=0)=>[-383+.77*t+.638*u,754-.638*t+.77*u]
  function beam(t:number,u:number,b:number,w:number,d:number,h:number,k=4){
    const [x,z]=point(t,u)
    block(x,z,b,w,d,h,-.692,k,3)
  }
  function ribbon(t:number,u:number,b:number,T:number,h:number,thickness:number,k=4){
    const [x,z]=point(t,u),[X,Z]=point(T,u)
    for(const i of [0,1,2,0,2,3]){
      const end=i===1||i===2
      vertices.push(end?X:x,(end?h:b)+(i<2?0:thickness),end?Z:z,0,0,-.692,k,3,0)
    }
  }
  for(const t of [0,486]){
    beam(t,0,-6,26,47,15,10)
    for(const u of [-16,0,16])beam(t,u,15,14,6,82,10)
    for(const u of [-8,8])for(let j=0;j<13;j++){
      for(const sign of [-1,1])beam(t,u+sign*(5-j*.19),58+j,14,.8+j*.38,71,10)
    }
    beam(t,0,71,14,38,81,10)
    for(const u of [-19,19])for(const x of [-6,0,6])beam(t+x,u,14,1.7,1.5,80,10)
    for(const h of [15,31,70,80])beam(t,0,h,16,40,h+1.4,10)
    beam(t,0,81,15,38,82,5)
    beam(t,0,82,.5,.5,90)
  }
  const cable=(t:number)=>t<0?79+t*.136:42+37*((t-243)/243)**2
  for(let t=-345;t<510;t+=5){
    beam(t,0,32,5.02,26,35)
    for(const u of [-12,12]){
      beam(t,u,35,.29,.29,cable(t))
      ribbon(t,u,cable(t),t+5,cable(t+5),.74)
      ribbon(t,u,37,t+5,37,.35)
      ribbon(t,u,35,t+2.5,37,.3)
      ribbon(t+2.5,u,37,t+5,35,.3)
      if(t%15===0)beam(t,u,cable(t)+.74,1.2,1.2,cable(t)+1.94,5)
    }
    if(t%10===0)beam(t,-13,37,1.6,1,38,5)
  }
  for(const pivot of [0,486])for(const sign of [-1,1])for(let i=1;i<17;i++){
    ribbon(pivot,-12,76,pivot+sign*i*9,37,.23)
  }
  return new Float32Array(vertices)
}
