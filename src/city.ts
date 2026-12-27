// East, elevation and north in metres relative to Pier 1. Keep the material
// selection constant per face. Every wall has its own unwrapped coordinates.
export const stride=12
const landmarkMaterials:Record<number,number>={
  1000005:0,1000006:44,1083346:37,1000867:48,1000868:39,
  1000830:49,1000871:30,1000874:52,1001007:51,1001004:50,
  1001018:5,1090257:55,1088795:15,1088797:35,1001162:40,
  1090562:57,1087485:58,1001677:19,1001389:41,1087763:18,
  1090115:16,1089428:15,1001021:19,1001137:56,1001394:11,
  1083349:61,1083350:61,1001674:26
}
// Material, then face index around the footprint, then return elevation.
const returns:Record<number,Record<number,number>>={0:{2:43},37:{0:38},41:{3:62},44:{0:45},60:{0:59}}
export function city(rows:number[][]) {
  const vertices:number[]=[]
  let seed=45
  const random=()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
  let material=0, roof=0
  // Estimate the fraction of the sky visible to each corner. Approximate
  // neighboring towers as cylinders for indirect light only. Direct sunlight
  // still follows the precise mesh silhouettes in the solar shadow map.
  const buildings=rows.map(([bin,x,z,h,w,d])=>({bin,x,z,h,r:Math.sqrt(w*d)*.5}))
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
  // Keep the photographic UVs independent of the physical window grid.
  // Snap bay counts at corners, and use one storey datum across setbacks.
  function bays(tile:number,width:number,id:number){
    const pitch=tile===39?4.25/3:tile===0||tile===43?3.05:
      tile===44||tile===45?2.82:tile===47?1.52:tile===48?1.43:
      tile===61?3.18:tile===60||tile===59?2.25:
      [5,6,8,11,20,25,26,30,36,40,49,51,56,62].includes(tile)?
        2.4+id%1*.86:1.33+id%1*.58
    return Math.max(1,Math.round(width/pitch))
  }
  function storeys(tile:number,id:number){
    const pitch=tile===39?3.88:tile===0||tile===43?4.06:
      tile===44||tile===45?3.93:tile===47||tile===48?4.12:
      tile===55||tile===61?3.36:tile===60||tile===59?5.1:3.45+id%1*.66
    return Math.max(1,Math.round(roof/pitch))/Math.max(1,roof)
  }
  function wall(x:number,z:number,b:number,X:number,Z:number,h:number,kind:number,id:number,top=h,face=-1) {
    const width=Math.hypot(X-x,Z-z)
    const normal=Math.atan2(Z-z,X-x)
    const side=returns[material]?.[face]??material
    const span=side>=37?1:Math.min(1,width/(material<3?64:40))
    const floors=side>=37?1:Math.min(1,Math.max(roof,1)/(material<3?138:88))
    const nx=(Z-z)/width,nz=(x-X)/width
    const columns=kind<=3?bays(side,width,id):0
    const levels=kind<=3?storeys(side,id):0
    const access=kind<=3?[
      skyAccess(x,z,b,nx,nz),skyAccess(X,Z,b,nx,nz),
      skyAccess(X,Z,top,nx,nz),skyAccess(x,z,h,nx,nz)
    ]:null
    for(const i of [0,1,2,0,2,3]){
      const end=i===1||i===2
      const y=i<2?b:end?top:h
      const u=.5+(end?.5:-.5)*span
      const v=kind===9?1-y/16:(roof-y)*floors/Math.max(1,roof)
      vertices.push(end?X:x,y,end?Z:z,u,v,normal,kind,id,side,access?.[i]??1,end?columns:0,y*levels)
    }
  }
  function block(x:number,z:number,y:number,w:number,d:number,h:number,a:number,kind:number,id:number){
    const c=Math.cos(a),s=Math.sin(a)
    const X=[-1,1,1,-1].map((u,i)=>x+(u*w*c-(i<2?-1:1)*d*s)/2)
    const Z=[-1,1,1,-1].map((u,i)=>z+(u*w*s+(i<2?-1:1)*d*c)/2)
    for(let i=0;i<4;i++)wall(X[i],Z[i],y,X[(i+1)%4],Z[(i+1)%4],h,kind,id,h,i)
    for(const i of [0,1,2,0,2,3])vertices.push(X[i],h,Z[i],0,0,0,4,id,0,1,0,0)
  }
  for(const row of rows){
    const [bin,x,z,height,width,depth,angle,year,base]=row
    const id=random()*100, a=angle*.001, h=height+base
    if(bin===1087760)continue // Replace the survey extrusion with the open terminal below.
    neighbors=buildings.filter(o=>o.bin!==bin&&(o.x-x)**2+(o.z-z)**2<190**2)
    const stone=year<1950
    const options=stone?[5,8,11,6,20,25,30]:year<1980?[9,1,3,7,8,19,26,29,36]:[15,4,7,12,3,16,17,18,35]
    material=landmarkMaterials[bin]??options[bin%options.length]
    if(stone&&h<38&&!landmarkMaterials[bin])material=bin%2?11:5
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
    // Model the visible elevations as intersecting courses and jambs.
    // One continuous glass plane behind each face keeps the mesh cost
    // proportional to rows + columns, not the number of windows.
    function masonry(b:number,t:number,w:number,d:number,pine:boolean){
      const c=Math.cos(a),s=Math.sin(a)
      const X=(u:number,v:number)=>x+c*u-s*v
      const Z=(u:number,v:number)=>z+s*u+c*v
      const cols=Math.max(2,Math.round((pine?d:w)/(pine?2.35:2.96)))
      const floors=Math.max(1,Math.round((t-b)/(pine?3.76:3.55)))
      for(let face=0;face<4;face++){
        const length=face%2?d:w
        const u=(l:number,r:number)=>[l,w/2+r,-l,-w/2-r][face]
        const v=(l:number,r:number)=>[-d/2-r,l,d/2+r,-l][face]
        const point=(l:number,r:number)=>[X(u(l,r),v(l,r)),Z(u(l,r),v(l,r))]
        const edge=length/2
        const facing=pine?face===1:face===2||face===3
        if(!facing){
          const [A,B]=point(-edge,0),[C,D]=point(edge,0)
          wall(A,B,b,C,D,t,0,id)
          continue
        }
        const n=face===(pine?1:2)?cols:Math.max(2,Math.round(length/2.9))
        const pitch=(length-1.1)/n, rise=(t-b)/floors
        const inset=pine?.34:.27
        // Texture coordinates on the pane count bays and storeys.
        function strip(l:number,r:number,L:number,R:number,y:number,Y:number,k:number){
          const [A,B]=point(l,r),[C,D]=point(L,R)
          const angle=Math.atan2(D-B,C-A)
          for(const j of [0,1,2,0,2,3]){
            const end=j===1||j===2,level=j<2?y:Y
            vertices.push(end?C:A,level,end?D:B,((end?L:l)+edge-.55)/pitch,
              (level-b)/rise,angle,k,id+b,pine?51:30,1,0,0)
          }
        }
        strip(-edge,-inset,edge,-inset,b,t,14)
        for(let j=0;j<=n;j++){
          const mid=-edge+.55+j*pitch,half=pitch*(pine?.18:.239)
          const l=j?mid-half:-edge,r=j===n?edge:mid+half
          const lip=j%3===0?.16:.045
          strip(l,-inset,l,lip,b,t,16)
          strip(l,lip,r,lip,b,t,15)
          strip(r,lip,r,-inset,b,t,16)
        }
        // Continuous spandrels, with the underside and sill closing
        // each opening all the way back to the glazing.
        for(let j=0;j<=floors;j++){
          const mid=b+j*rise,lo=j?mid-rise*.18:b,hi=j===floors?t:mid+rise*.24
          strip(-edge,0,edge,0,lo,hi,pine?17:15)
          // A projecting drip edge catches light above the dark reveal.
          if(!pine&&j<floors){
            strip(-edge,.075,edge,.075,hi-.105,hi,15)
            strip(-edge,.076,edge,.076,hi-.14,hi-.105,16)
          }
          for(const level of [lo,hi]){
            if(level===b||level===t)continue
            for(const k of [0,1,2,0,2,3]){
              const [A,B]=point(k===1||k===2?edge:-edge,k<2?0:-inset)
              vertices.push(A,level,B,0,0,a,level===lo?16:15,id,30,1,0,0)
            }
          }
        }
      }
      for(const j of [0,1,2,0,2,3]){
        const u=(j===1||j===2?1:-1)*w/2,v=(j<2?-1:1)*d/2
        vertices.push(X(u,v),t,Z(u,v),0,0,0,4,id,0,1,0,0)
      }
      // Shadow line, projecting stone fascia and thin coping.
      for(const [y,Y,over,k] of [[-1.06,-.79,.44,17],[-.79,-.2,.74,15],[-.2,.14,1.08,12]])
        bay(0,0,t+y,w+over,d+over,t+Y,k)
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
      tower(416,420,.66,4)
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
    if(bin===1000005){
      tower(0,78,1.05,1)
      tower(78,85,1.06,4)
      tower(85,h-6,.9,1)
      tower(h-6,h,.98,1)
      tower(h,h+6,.48,4)
      for(let j=-4;j<=4;j++)block(x+j*3,z-4,h+6,1.4,5,h+8,a,4,id)
      rooftop(38,26,h+6)
      continue
    }
    if(bin===1000867){
      // 32 Old Slip. A continuous octagonal glass core shows through
      // progressively narrower granite piers as they climb the corners.
      for(let i=0;i<8;i++){
        const r=a+(i-.5)*Math.PI/4,s=r+Math.PI/4
        const dx=Math.cos(r),dz=Math.sin(r),ex=Math.cos(s),ez=Math.sin(s)
        const R=30
        material=48
        wall(x+dx*R,z+dz*R,0,x+ex*R,z+ez*R,h,2,id)
        // Close all eight roof sectors and project the parapet over the glass.
        for(const [X,Z] of [[x,z],[x+dx*R,z+dz*R],[x+ex*R,z+ez*R]])
          vertices.push(X,h,Z,0,0,0,4,id,0,1,0,0)
        const radial=(r+s)/2
        const pier=(offset:number,bottom:number,span:number,top:number,dist:number,kind:number)=>
          block(x+Math.cos(radial)*dist-Math.sin(radial)*offset,
                z+Math.sin(radial)*dist+Math.cos(radial)*offset,bottom,.55,span,top,radial,kind,id)
        pier(0,h-.68,23,h+.26,27.84,12)
        if(i%2){
          for(const side of [-1,1])pier(side*10.95,0,.48,h,27.85,4)
          continue
        }
        material=47
        const center=(r+s)/2
        for(let j=0;j<4;j++){
          const b=j===0?0:h-68+j*16
          const side=15-j*3,dist=28.4+(3-j)*.32
          const X=x+Math.cos(center)*dist,Z=z+Math.sin(center)*dist
          const ledge=h-52+j*16
          block(X,Z,b,2,side*2,ledge,center,1,id)
          pier(0,ledge-.46,side*2+.36,ledge+.18,dist+1.08,12)
          for(const sign of [-1,1])pier(sign*(side-.38),b,.66,ledge,dist+1,12)
        }
      }
      tower(h,h+1,.54,4)
      tower(h+1,h+3.5,.39,13)
      for(let i=-1;i<=1;i++)plant(i*5,0,h+3.5)
      continue
    }
    if(bin===1000830||bin===1001007){
      const pine=bin===1001007
      const top=pine?h-15:h
      const profile=pine?[.53,.66,.79,.89,.95,.98,1]:[.4,.53,.86,.94,.98,1]
      let bottom=0
      for(const [i,fraction] of profile.entries()){
        const w=(pine?[64,44,33,27,19,13,8]:[58,43,31,28,24,21])[i]
        const t=top*fraction
        if(pine)masonry(bottom,t,w,Math.min(depth,w),true)
        else{
          block(x,z,bottom,w,Math.min(depth,w),t,a,0,id)
          tower(t-.7,t,w/width+.015,12)
        }
        bottom=t
      }
      if(pine){
        // Faceted lantern and tapering ribs of the Art Deco spire.
        const rings=[[0,3.7],[4,3.7],[6,2.75],[10,1.9],[15,.72]]
        for(let i=0;i<8;i++){
          const r=a+i*Math.PI/4
          for(let j=1;j<rings.length;j++){
            for(const k of [0,1,2,0,2,3]){
              const [y,radius]=rings[k<2?j-1:j]
              const angle=r+(k===1||k===2?Math.PI/4:0)
              vertices.push(x+Math.cos(angle)*radius,top+y,z+Math.sin(angle)*radius,
                0,0,r+5*Math.PI/8,j===1?18:15,id,51,1,0,0)
            }
          }
          bay(3.7*Math.cos(r),3.7*Math.sin(r),top,.38,.38,top+4.4,12)
        }
        for(const [y,Y,w] of [[15,19,1.5],[19,24,.86],[24,35,.46]])bay(0,0,top+y,w,w,top+Y,4)
        continue
      }
      const count=4
      for(let i=0;i<count;i++)tower(top+1.4*i,top+1.4*(i+1),.11-i*.011,4)
      tower(top,top+10,.009,6)
      continue
    }
    if(bin===1001004){
      // 60 Wall: paired corner bays flank a continuous recessed curtain wall.
      tower(0,h-20,.94,19)
      for(const i of [-9,-7,-5,-3,3,5,7,9]){
        bay(i*width*.046,depth*.47,0,.79,.96,h-20,15)
        bay(-width*.47,i*depth*.046,0,.96,.79,h-20,15)
      }
      for(const u of [-.45,.45])for(const v of [-.45,.45]){
        bay(u*width,v*depth,0,3,3,h-18,12)
      }
      tower(h-21,h-18,.99,12)
      // A folded hipped roof with standing seams instead of stacked slabs.
      for(let i=0;i<4;i++){
        const corner=(j:number,scale:number)=>{
          const u=(j===1||j===2?1:-1)*width*scale/2,v=(j<2?-1:1)*depth*scale/2
          return [x+u*Math.cos(a)-v*Math.sin(a),z+u*Math.sin(a)+v*Math.cos(a)]
        }
        for(const j of [0,1,2,0,2,3]){
          const end=j===1||j===2
          const [X,Z]=corner(end?(i+1)%4:i,j<2?.97:.41)
          vertices.push(X,j<2?h-18:h,Z,end?1:0,j<2?0:1,a+i*Math.PI/2,20,id,50,1,0,0)
        }
      }
      tower(h,h+2,.42,13)
      for(const u of [-6,6])plant(u,0,h+2)
      tower(h+2,h+9,.033,8)
      continue
    }
    if(bin===1000871){
      // The river-facing limestone ziggurat at 120 Wall Street.
      const steps=[0,.46,.55,.63,.70,.77,.85,.94,1]
      for(let i=1;i<steps.length;i++){
        const b=h*steps[i-1],top=h*steps[i],scale=1.11-.105*i
        masonry(b,top,width*scale,depth*scale,false)
        for(const sign of [-1,1])for(const side of [-1,1])
          bay(sign*(width*scale/2-.46),side*(depth*scale/2-.46),b,1.26,1.26,top-.8,12)
      }
      bay(0,0,h,11,6,h+3,13)
      bay(0,0,h+3,11.4,6.4,h+3.36,15)
      for(const side of [-1,1])plant(side*2.55,0,h+3.36)
      continue
    }
    if(bin===1000874){
      // 180 Maiden. Fit the center chamfer to the Pier 1 reference (~23%
      // of projected shaft width), keeping the outer silhouette stable.
      const radius=25.823,halfFace=16.488
      for(let j=0;j<4;j++){
        // The oblique cut is the narrow, reflective center elevation.
        const r=.015+j*Math.PI/2
        const dx=Math.cos(r),dz=Math.sin(r)
        const X=x+dx*radius,Z=z+dz*radius
        material=j%2?54:52
        wall(X+dz*halfFace,Z-dx*halfFace,0,X-dz*halfFace,Z+dx*halfFace,h,2,id)
        material=53
        wall(X-dz*halfFace,Z+dx*halfFace,0,x+dx*halfFace-dz*radius,z+dz*halfFace+dx*radius,h,2,id)

        for(const sign of [-1,1])block(X+sign*dz*halfFace,Z-sign*dx*halfFace,0,.18,.18,h+.18,r,13,id)
      }
      tower(h-.5,h+.22,.63,4)
      tower(h,h+10.7,.47,13)
      tower(h+10.7,h+11.1,.475,4)
      for(let j=-4;j<=4;j++){
        bay(j*3,0,h,.21,depth*.47+.22,h+11.1,4)
        bay(0,j*3,h,width*.47+.2,.25,h+11.1,4)
      }
      for(let j=-2;j<=2;j++)plant(j*5,1,h+11.1)
      for(const side of [-1,1]){
        for(let j=1;j<=3;j++)bay(0,side*depth*.235,h+j*2.8,width*.47,.45,h+j*2.8+.18,4)
      }
      // Keep the eight former rooftop fixtures' seeded draws stable.
      for(let j=0;j<8*5;j++)random()
      continue
    }
    if(bin===1090257){
      // A stepped mechanical crown on the narrow waterfront tower.
      tower(0,h-8,1,2)
      for(let j=48;j<h-9;j+=3.36)bay(width*.43,-depth*.45,j,8.7,5.4,j+.45,12)
      for(const v of [-1,1])bay(6,v*(depth*.5+.45),0,1.4,1.1,h-2,12)
      tower(h-8,h,.8,2)
      tower(h,h+4,.44,4)
      for(let i=-2;i<=2;i++)block(x+i*2,z,h+4,.75,1.8,h+6+(i+2)%3,a,4,id)
      continue
    }
    if(bin===1001162){
      // Three separate wings with recessed corner glass and a central cap.
      for(const j of [-1,0,1]){
        const top=h-7*Math.abs(j)
        bay(j*23,Math.abs(j)*4,0,22,depth,top,1)
        bay(j*23,Math.abs(j)*4,top-.9,22.7,depth+1,top,12)
        bay(j*23,Math.abs(j)*4,top,14,18,top+4,4)
      }
      material=3
      bay(0,6,0,54,depth,h-9,2)
      rooftop(17,19)
      continue
    }
    if(bin===1090562||bin===1001389){
      tower(0,h,1,2)
      tower(h,h+9,.79,4)
      for(let j=-3;j<=3;j++)bay(j*5,3,h+8,3,8,h+10+(j*j)%4,4)
      if(bin===1001389)bay(18,-20,h-3,19,7,h+12,12)
      continue
    }
    if(bin===1001394){
      tower(0,h-57,1,0)
      tower(h-58,h-55,1.03,12)
      for(let j=0;j<5;j++){
        const b=h-55+10*j
        block(x,z,b,41-j*7,41-j*7,b+10,a,0,id)
        block(x,z,b+9,43-j*7,43-j*7,b+10.5,a,12,id)
      }
      tower(h-5,h+5,.05,10)
      tower(h+5,h+10,.02,5)
      continue
    }
    if(bin===1087485){
      // Contiguous stainless steel folds. Keep the texture continuous even
      // where the local surface normal turns sharply towards the sky.
      const folds=16,bands=22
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
      continue
    }
    // The first nine values still describe the landmark frame. Everything
    // after them is baked offline in 5 cm units. Support offsets are local
    // to that frame. Footprint offsets are in east/north world axes.
    const [u,v,w,d]=[row[9]/20,row[10]/20,row[11]/20,row[12]/20]
    const count=row[13], points=14+count
    if(!count)throw Error('Missing footprint for '+bin)
    const east=(i:number)=>x+row[points+2*i]/20
    const north=(i:number)=>z+row[points+2*i+1]/20
    const stepped=stone&&h>75, top=stepped?h*.54:h
    const kind=stone?0:year<1980?1:2
    // Exterior rings run counterclockwise, courtyard rings clockwise.
    // Winding therefore gives outward normals on both sets of walls.
    let start=0
    for(let r=0;r<count;r++){
      const end=start+row[14+r]
      for(let i=start;i<end;i++){
        const j=i+1<end?i+1:start
        const X=east(i),Z=north(i),dx=east(j)-X,dz=north(j)-Z
        wall(X,Z,0,east(j),north(j),top,kind,id)
        if(bin===1000868){
          // 111 Wall. Follow the four measured wall bearings, including
          // the slight skew. Split the glazed bays with projecting fins.
          const span=Math.hypot(dx,dz),bearing=Math.atan2(dz,dx)
          const bays=Math.max(1,Math.round(span/4.25))
          const trim=(u:number,b:number,w:number,t:number,k:number)=>
            block(X+u*dx+.13*dz/span,Z+u*dz-.13*dx/span,b,w,.5,t,bearing,k,id)
          for(let bay=0;bay<bays;bay++)trim(bay/bays,6,.24,top,12)
          trim(.5,5.55,span,6.1,12)
          trim(.5,top-3.4,span,top-2.9,4)
          trim(.5,top-.7,span,top+.38,12)
        }
      }
      start=end
    }
    // Pre-triangulated roofs leave all interior rings open.
    for(let i=points+start*2;i<row.length;i++){
      const j=row[i]
      vertices.push(east(j),top,north(j),0,0,0,4,id,0,1,0,0)
    }
    // Place setbacks and plant inside the largest tested rectangle of
    // solid roof. Retain the original random draw order across buildings.
    const cap=(b:number,t:number,k:number,part:number)=>bay(u,v,b,w*k,d*k,t,part)
    if(stepped){
      cap(top,h*.73,.81,0)
      cap(h*.73,h*.92,.58,0)
      cap(h*.92,h*.97,.46,0)
      cap(h*.97,h,.32,4)
      if(h>180){
        const copper=bin===1001018
        const rise=copper?2.3:1.6
        for(let i=0;i<10;i++)cap(h+i*rise,h+(i+1)*rise,.31-i*.028,copper?8:12)
        cap(h+rise*10,h+rise*10+11,.019,6)
      }
    }else if(h>80)cap(h,h+2,.68,4)
    if(h>22 && (!stone||h<75)){
      const equipment=3+random()*6
      cap(h,h+equipment,.46,4)
      if(h>60){
        for(let i=0;i<4;i++){
          const U=u+(random()-.5)*w*.58,V=v+(random()-.5)*d*.58
          bay(U,V,h,Math.min(3+random()*5,w*.4),Math.min(5,d*.4),h+random()*8,4)
        }
        if(random()>.53){
          const mast=h+equipment+random()*11
          cap(h,mast,.015,4)
          cap(mast,mast+1.2,.022,7)
        }
      }
    }
  }

  // Hazy low-rise silhouettes across the harbor.
  neighbors=[]
  for(let i=0;i<700;i++){
    const x=-7800+random()*900,z=i*11-5990
    roof=15+random()**3*38+12*Math.sin(i*.4)
    material=8
    // At seven kilometres only the silhouette survives. Spend the saved
    // backs and roofs on the ferry slips, railings and the viaduct.
    const half=16+random()*10
    wall(x+19,z-half,-12,x+19,z+half,roof,0,i)
  }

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
  const pier=rows.find(row=>row[0]===1087760)!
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

  // Vary the height and folded silhouette of each crown along the promenade.
  function planting(x:number,z:number,road:number){
    block(x,z,2.8,6.3,2.2,3.38,road,24,2)
    block(x,z,3.38,5.9,1.96,3.96,road,35,2)
    const height=6.2+random()*3.25
    block(x,z,3.4,.36,.34,height,road,30,2)
    const crown=(a:number,r:number,h:number)=>[x+r*Math.cos(a),h,z+r*Math.sin(a),r,h]
    const top=crown(0,0,height+2.42)
    let last=crown(0,2.04,height)
    for(let i=1;i<=7;i++){
      const next=i===7?crown(0,2.04,height):crown(i*2*Math.PI/7,1.8+random()*1.14,height+random()*1.4-.72)
      strip(last,top,next,crown(0,0,height-1.84),35)
      last=next
    }
  }
  // The road sits back from the seawall. Continue the paving, deck, coping
  // and parapets through each bend, so there are no open ends between tiles.
  const shore=[[-1320,-98],[-1130,-38],[-994,61],[-780,243],[-610,382],[-466,531],[-330,705],[-187,995],[120,1550]]
  let run=0
  for(let j=1;j<shore.length;j++){
    const [x,z]=shore[j-1],[X,Z]=shore[j],length=Math.hypot(X-x,Z-z)
    const point=(t:number,r:number,y:number)=>[x+(X-x)*t+r,y,z+(Z-z)*t-r,run+length*t,r]
    function band(r:number,y:number,R:number,Y:number,kind:number){
      strip(point(0,r,y),point(1,r,y),point(1,R,Y),point(0,R,Y),kind)
    }
    const far=[-2090,2,1490,0,0]
    for(const [x,y,z,u,v] of [point(0,-20,2),point(1,-20,2),far])
      vertices.push(x,y,z,u,v,0,22,0,0,1,0,0)
    band(9,-2,9,2.8,32)
    band(9,2.8,-20,2.8,33)
    band(9.12,2.45,9.12,2.86,24)
    band(8.7,3.91,8.7,4,29)
    band(8.7,3.34,8.7,3.4,29)
    wall(x-19,z+19,2.6,X-19,Z+19,10,9,0)
    band(-1,9.35,-1,11.4,34)
    band(-1,9.35,-19,9.35,30)
    band(-1,11.4,-19,11.4,23)
    for(const r of [-1,-10,-19])band(r,11.4,r,12.28,24)
    const n=Math.ceil(length/24)
    const road=Math.atan2(Z-z,X-x)
    for(let i=0;i<n;i++){
      const u=(i+.5)/n
      const [a,,b]=point(u,-3,0)
      block(a,b,2.8,1.65,2.25,9.35,road,24,2)
      const [A,,B]=point(u,6,0)
      block(A,B,2.8,.16,.16,8.1,road,17,2)
      block(A,B,8.1,1.36,.49,8.42,road,5,2)
      if(j>=2&&j<=6&&Math.abs(A-pier[1])>51){
        const [P,,Q]=point(u+.24/n,2.6,0)
        if(random()>.28)planting(P,Q,road)
        else block(P,Q,2.8,4.8,1,3.44,road,24,2)
      }
      for(let m=0;m<6;m++){
        const l=(i+m/6)/n
        strip(point(l,8.7,2.8),point(l+.001,8.7,2.8),point(l+.001,8.7,4),point(l,8.7,4),29)
      }
    }
    run+=length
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
      vertices.push(end?X:x,(end?h:b)+(i<2?0:thickness),end?Z:z,0,0,-.692,k,3,0,1,0,0)
    }
  }
  for(const t of [0,486]){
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
          for(const i of [0,1,2,0,2,3])vertices.push(...corners[i],0,0,-.692+face*Math.PI/2,10,3,0,1,0,0)
        }
        const underside=[arch(j,-1,false),arch(j,1,false),arch(j+1,1,false),arch(j+1,-1,false)]
        for(const i of [0,1,2,0,2,3])vertices.push(...underside[i],0,0,-.692,17,3,0,1,0,0)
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
    beam(t+2,0,90,4,.25,93,7)
  }
  const cable=(t:number)=>t<0?36+43*((t+345)/345)**2:42+37*((t-243)/243)**2
  for(let t=-345;t<510;t+=5){
    beam(t,0,32,5.02,26,35)
    for(const u of [-12,12]){
      beam(t,u,34.6,5.02,.5,34.97,12)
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
    for(const u of [-12,12])ribbon(pivot,u,76,pivot+sign*i*9,37,.29)
  }
  return new Float32Array(vertices)
}
