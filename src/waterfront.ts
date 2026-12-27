// South Street in metres: the elevated highway, esplanade planting, piers and
// moored vessels. The camera sits five metres above the river, so anything
// lower than that is hidden by the waterline and never modelled.
type Point=[number,number,number]
export type Block=(x:number,z:number,y:number,w:number,d:number,h:number,a:number,kind:number,id:number,tile?:number)=>void
export const shoreline=[[-1320,-98],[-1130,-38],[-994,61],[-780,243],[-610,382],[-466,531],[-330,705],[-187,995],[120,1550]]
// Offset of the highway centreline from that line, positive toward the river.
// It hugs the towers, then swings out around the Seaport's low blocks.
const route=[[0,-22],[1000,-22],[1060,2],[1120,25],[1180,34],[1235,44],[1300,60],[1420,40],[2260,40]]
const steps=(table:number[][],s:number)=>{
  for(let i=1;i<table.length;i++)if(s<=table[i][0]||i===table.length-1){
    const [a,p]=table[i-1],[b,q]=table[i],t=Math.max(0,Math.min(1,(s-a)/(b-a)))
    return p+(q-p)*t*t*(3-2*t)
  }
  return 0
}
export function shore(s:number,off=0){
  let left=s
  for(let i=1;i<shoreline.length;i++){
    const [x,z]=shoreline[i-1],[X,Z]=shoreline[i],length=Math.hypot(X-x,Z-z)
    if(left<=length||i===shoreline.length-1){
      const u=(X-x)/length,v=(Z-z)/length
      return {x:x+u*left+v*off,z:z+v*left-u*off,a:Math.atan2(v,u)}
    }
    left-=length
  }
  throw Error('Shoreline')
}
export function waterfront(vertices:number[],block:Block){
  // A separate generator keeps the seeded skyline unchanged.
  let seed=977
  const random=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
  function quad(p:Point[],kind:number,id:number,tile=0,light=1,uv=[0,0,1,0,1,1,0,1]){
    const [a,b]=p,angle=Math.atan2(b[2]-a[2],b[0]-a[0])
    for(const i of [0,1,2,0,2,3])vertices.push(...p[i],uv[2*i],uv[2*i+1],angle,kind,id,tile,light,0,0)
  }
  // Extruded strip along the highway between two offsets and two heights.
  function strip(from:number,to:number,o:number,O:number,y:number,Y:number,kind:number,tile=0,light=1){
    for(let s=from;s<to;s+=12){
      const e=Math.min(to,s+12),p=shore(s,steps(route,s)+o),q=shore(e,steps(route,e)+o),r=shore(e,steps(route,e)+O),t=shore(s,steps(route,s)+O)
      quad([[p.x,y,p.z],[q.x,y,q.z],[r.x,Y,r.z],[t.x,Y,t.z]],kind,2,tile,light)
    }
  }
  function box(s:number,off:number,y:number,along:number,across:number,Y:number,kind:number,tile=0,id=2,turn=0){
    const p=shore(s,off)
    block(p.x,p.z,y,along,across,Y,p.a+turn,kind,id,tile)
  }
  // FDR Drive viaduct: slab, plate girders, bents, barriers and lighting.
  const start=236,end=2240,half=9.2
  for(const side of [-1,1]){
    strip(start,end,side*half,side*half,8.15,9.75,25)
    strip(start,end,side*half,side*(half+.42),9.75,9.75,22)
    strip(start,end,side*(half+.42),side*(half+.42),9.75,11.0,22)
    strip(start,end,side*(half+.42),side*(half+.05),11.0,11.0,22)
    strip(start,end,side*(half+.05),side*(half-.05),11.0,9.9,22)
  }
  strip(start,end,-half,half,8.9,8.9,17,0,.35)
  strip(start,end,-half,half,9.9,9.9,22)
  strip(start,end,-.3,-.3,9.9,10.8,22)
  strip(start,end,.3,.3,9.9,10.8,22)
  for(let s=start+6;s<end;s+=18){
    const c=steps(route,s)
    for(const o of [-6.4,6.4])box(s,c+o,2,1.05,1.05,7.3,25)
    box(s,c,7.2,1.15,17.6,8.3,25)
    // Fixtures wash the promenade below the deck.
    box(s+9,c+5,7.95,2.6,.5,8.1,5)
    if(s%36<18){
      box(s,c+half+.2,11,.16,.16,18.4,4)
      box(s,c+half-1,18.35,.16,2.5,18.5,4)
      box(s,c+half-2.1,18.2,.4,.95,18.36,5)
    }
  }
  // Traffic frozen for this frame: cars, vans and the odd box truck.
  for(let s=start+20;s<end;s+=11+random()*34){
    for(const lane of [-6.6,-3.3,3.3,6.6])if(random()>.52){
      const at=s+random()*8,off=steps(route,at)+lane,color=[0,7,3,7,1,2,6,0][Math.floor(random()*8)]
      if(random()>.90){
        box(at,off,10.4,6.4,2.4,13.1,24,random()>.4?0:7)
        box(at+(lane>0?4.2:-4.2),off,10.3,1.9,2.2,12.3,27,0)
        continue
      }
      const van=random()>.72?.45:0
      box(at,off,10.25,4.6,1.84,10.98+van*.5,27,color)
      box(at-.2,off,10.98+van*.5,2.5+van*2,1.62,11.48+van,27,color)
    }
  }
  // Dark street wall under the deck. Shopfronts light it after sunset.
  for(let s=start;s<1010;s+=9){
    const c=steps(route,s)
    if(random()>.36)box(s+4,c-half-5.5,2,7.6,.5,6.9,11,42,2+Math.floor(random()*40))
  }
  // Foliage as small leaf cards around several boughs. Cards are opaque
  // triangles, so the depth prepass and shadow map need no alpha test.
  function tree(s:number,off:number,height:number,spread:number,tone:number){
    const root=shore(s,off),id=random()*100
    block(root.x,root.z,2,.34,.34,height-spread*.9,random(),26,id,0)
    const boughs=Array.from({length:7},()=>{
      const a=random()*6.283,r=spread*.52*Math.sqrt(random())
      return [root.x+r*Math.cos(a),height-spread*(.15+.95*random()),root.z+r*Math.sin(a),spread*(.42+.26*random())]
    })
    for(let i=0;i<250;i++){
      const [x,y,z,r]=boughs[i%boughs.length]
      const a=random()*6.283,h=random()*2-1,q=Math.sqrt(1-h*h)*r*(.62+.36*random())
      const c:Point=[x+q*Math.cos(a),y+h*r*.82,z+q*Math.sin(a)]
      if(c[1]<4.4)continue
      const w=.2+.24*random(),b=random()*6.283,tilt=random()*1.2-.6
      const u=[Math.cos(b)*w,tilt*w*.6,Math.sin(b)*w],v=[-Math.sin(b)*w*tilt,w*.85,Math.cos(b)*w*tilt]
      const corner=(m:number,n:number):Point=>[c[0]+m*u[0]+n*v[0],c[1]+m*u[1]+n*v[1],c[2]+m*u[2]+n*v[2]]
      // Inner and lower cards see less of the sky.
      const light=Math.max(.3,Math.min(1,.62+.42*h))
      quad([corner(-1,-.3),corner(.2,-1),corner(1,.2),corner(-.1,1)],23,id,tone,light)
    }
  }
  for(let s=300;s<1010;s+=8.5+random()*8){
    if(s>575&&s<640)continue // Wall Street ferry slip
    tree(s,-5+random()*7,9+random()*4.2,2.6+random()*1.1,random()>.8?1:0)
  }
  // Promenade lamps and railing.
  for(let s=285;s<1040;s+=21){
    box(s,6,2,.14,.14,7.1,4)
    box(s,6,7.1,.5,.5,7.65,5)
  }
  // Heliport at Pier 6, with a windsock and one parked machine.
  box(318,48,3,20,12,6.4,1,60,7)
  box(318,48,6.4,21,13,6.75,12,60)
  box(300,80,3,.16,.16,11,4)
  box(299,80,10.5,1.8,.4,10.95,24,5)
  // Pier 15, two glazed pavilions under a planted upper deck.
  for(const o of [52,104])box(886,o,3,12,34,7.2,1,60,11)
  box(886,82,7.2,24,118,7.75,12,60)
  box(886,82,7.75,23.6,117.6,7.95,22)
  for(const o of [-11.7,11.7])for(let i=26;i<140;i+=3.5)box(886+o,i,7.95,.07,.07,9.0,4)
  for(const o of [-11.7,11.7])box(886+o,82,8.98,.08,117,9.06,4)
  for(let o=36;o<136;o+=16)tree(886+(random()-.5)*12,o,10.2+random()*1.4,1.7,0)
  // Hull lofted from bow to stern. Sections give half width and sheer.
  function hull(s:number,off:number,turn:number,length:number,beam:number,deck:number,color:number,boot=2){
    const p=shore(s,off),a=p.a+turn,c=Math.cos(a),q=Math.sin(a),n=14
    const at=(i:number,side:number,y:number,flare:number):Point=>{
      const t=i/n,u=(t-.5)*length
      const w=.5*beam*Math.min(1,Math.pow(Math.max(0,1-t)*3.1,.62))*Math.min(1,.72+t*1.6)*flare
      return [p.x+u*c-side*w*q,y,p.z+u*q+side*w*c]
    }
    for(let i=0;i<n;i++){
      const lift=(j:number)=>deck+1.5*Math.pow(j/n,3)+.5*Math.pow(1-j/n,4)
      for(const side of [-1,1]){
        quad([at(i,side,.3,.84),at(i+1,side,.3,.84),at(i+1,side,lift(i+1),1),at(i,side,lift(i),1)],24,id(),color)
        quad([at(i,side,lift(i),1),at(i+1,side,lift(i+1),1),at(i+1,side,lift(i+1)+.7,1),at(i,side,lift(i)+.7,1)],24,id(),boot)
      }
      quad([at(i,-1,lift(i),1),at(i+1,-1,lift(i+1),1),at(i+1,1,lift(i+1),1),at(i,1,lift(i),1)],26,2)
    }
    return (u:number,v:number,y:number,w:number,d:number,Y:number,kind:number,tile=0)=>
      block(p.x+u*c-v*q,p.z+u*q+v*c,y,w,d,Y,a,kind,2,tile)
  }
  let number=200
  const id=()=>number++%90+4
  function spar(p:Point,q:Point,r:number,kind:number,tile=0){
    // Triangular tube between any two points.
    const d=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],l=Math.hypot(...d)
    const flat=Math.hypot(d[0],d[2]),u=flat>.001?[-d[2]/flat,0,d[0]/flat]:[1,0,0]
    const v=[(d[1]*u[2]-d[2]*u[1])/l,(d[2]*u[0]-d[0]*u[2])/l,(d[0]*u[1]-d[1]*u[0])/l]
    const ring=(c:Point,i:number,k:number):Point=>{
      const a=i*2.0944
      return [0,1,2].map(j=>c[j]+k*(Math.cos(a)*u[j]+Math.sin(a)*v[j])) as Point
    }
    for(let i=0;i<3;i++)quad([ring(p,i,r),ring(p,i+1,r),ring(q,i+1,r*.7),ring(q,i,r*.7)],kind,2,tile)
  }
  // Three-masted Wavertree and the red lightship Ambrose at Pier 16.
  function rigged(s:number,off:number,turn:number,length:number,masts:number[][],color:number){
    const part=hull(s,off,turn,length,length*.15,5.6,color,8)
    part(-length*.33,0,5.6,length*.14,length*.09,7.6,24,0)
    part(length*.05,0,5.6,length*.08,length*.07,7.3,24,0)
    const p=shore(s,off),a=p.a+turn,c=Math.cos(a),q=Math.sin(a)
    const place=(u:number,v:number,y:number):Point=>[p.x+u*c-v*q,y,p.z+u*q+v*c]
    for(const [u,top,yards] of masts){
      spar(place(u,0,4),place(u-.6,0,top),.34,26)
      for(let i=0;i<yards;i++){
        const y=12+i*(top-16)/Math.max(1,yards-1),w=length*.13*(1-.13*i)
        spar(place(u,-w,y),place(u,w,y),.17,26)
      }
      for(const v of [-1,1])for(const e of [-3,-1,1.5])spar(place(u+e,v*length*.072,6),place(u-.3,0,top*.72),.045,24,3)
      spar(place(u,0,top*.95),place(u+length*.17,0,Math.max(8,top*.30)),.05,24,3)
    }
    spar(place(length*.46,0,7),place(length*.62,0,10.5),.24,26)
  }
  rigged(985,92,1.45,84,[[24,39,5],[0,41,5],[-23,34,4]],3)
  rigged(1014,104,1.45,40,[[9,24,1],[-8,21,1]],2)
  rigged(955,66,1.5,30,[[5,25,1],[-6,23,1]],1)
  // Moored commuter ferries at Pier 11 and a water taxi.
  function ferry(s:number,off:number,turn:number,trim:number){
    const part=hull(s,off,turn,27,8.4,4.2,0,trim)
    part(-1.5,0,4.6,20,7.4,7.1,1,60)
    part(-1.5,0,7.1,20.6,7.9,7.35,24,0)
    part(-3,0,7.35,12,6.2,9.3,1,60)
    part(-3,0,9.3,12.8,6.8,9.5,24,trim)
    part(4.6,0,7.35,3.6,4.6,10.1,27,0)
    part(4.4,0,10.1,4.2,5,10.3,24,0)
    part(1.5,0,10.3,.14,.14,13.4,4)
    part(1.5,0,13.4,.24,.24,13.6,5)
  }
  ferry(560,58,1.5,1);ferry(578,92,1.62,1);ferry(652,66,1.52,4);ferry(676,38,1.4,1)
  ferry(752,34,.1,6);ferry(438,40,.06,4)
}
