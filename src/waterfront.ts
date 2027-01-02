// The river front in metres, from the city's planimetric survey: land, piers,
// streets and parks, the elevated FDR Drive, inventoried trees and the ships
// berthed at the Seaport. Ferries are live traffic and never modelled here.
import type {Ground,Flat} from './shells.ts'
type Point=[number,number,number]
export type Block=(x:number,z:number,y:number,w:number,d:number,h:number,a:number,kind:number,id:number,tile?:number)=>void
export function waterfront(vertices:number[],block:Block,ground:Ground){
  // A separate generator keeps the seeded landmarks unchanged.
  let seed=977
  const random=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
  function quad(p:Point[],kind:number,id:number,tile=0,light=1,uv=[0,0,1,0,1,1,0,1]){
    const [a,b]=p,angle=Math.atan2(b[2]-a[2],b[0]-a[0])
    for(const i of [0,1,2,0,2,3])vertices.push(...p[i],uv[2*i],uv[2*i+1],angle,kind,id,tile,light,0,0)
  }
  function flat([points,index]:Flat,y:number,kind:number,light=1){
    for(const i of index){
      const x=points[2*i]/10,z=points[2*i+1]/10
      vertices.push(x,y,z,x,z,0,kind,2,0,light,0,0)
    }
  }
  // Vertical faces around surveyed rings, with u in metres along the edge.
  function edge(rings:number[][],y:number,Y:number,kind:number,inset=0,light=1){
    for(const ring of rings){
      let run=0
      for(let i=2;i<ring.length;i+=2){
        let [x,z,X,Z]=[ring[i-2]/10,ring[i-1]/10,ring[i]/10,ring[i+1]/10]
        const length=Math.hypot(X-x,Z-z)
        if(length<.05)continue
        if(inset){
          const u=(X-x)/length*inset,v=(Z-z)/length*inset
          x-=v;X-=v;z+=u;Z+=u
        }
        quad([[x,y,z],[X,y,Z],[X,Y,Z],[x,Y,z]],kind,2,0,light,[run,y,run+length,y,run+length,Y,run,Y])
        run+=length
      }
    }
  }
  flat(ground.land,2.4,22)
  flat(ground.green,2.5,49)
  flat(ground.roads,2.46,23)
  flat(ground.deck,2.3,25)
  edge(ground.quay,-3,2.4,32)
  edge(ground.quay,2.4,2.75,24)
  edge(ground.berths,-1.5,2.3,30)
  // Railings along the water, inside the coping.
  for(const [y,Y] of [[3.44,3.5],[2.98,3.02]]){
    edge(ground.quay,y,Y,4,.5)
    edge(ground.berths,y-.1,Y-.1,4,.35)
  }
  // Elevated roads: deck, plate girders and concrete parapets.
  flat(ground.raised,9.9,23)
  flat(ground.raised,8.3,17,.35)
  edge(ground.parapet,8.1,9.75,46)
  edge(ground.parapet,9.75,11,43)
  edge(ground.parapet,9.75,11,43,.35)
  ground.bents.forEach(([X,Z,w,r],i)=>{
    const x=X/10,z=Z/10,half=Math.min(13,w/20),a=r/1000,u=-Math.sin(a),v=Math.cos(a)
    const place=(o:number)=>[x+u*o,z+v*o]
    for(const o of [-half*.72,half*.72]){
      const [p,q]=place(o)
      block(p,q,2.3,1.05,1.05,7.3,a,46,2)
    }
    block(x,z,7.2,1.15,2*half-1.2,8.3,a,46,2)
    // Fixtures wash the promenade below the deck.
    const [p,q]=place(half*.35)
    block(p,q,7.95,2.6,.5,8.1,a,5,2)
    if(i%2===0)for(const s of [-1,1]){
      const [m,n]=place(s*(half-.2)),[M,N]=place(s*(half-1.6))
      block(m,n,11,.16,.16,18.4,a,4,2)
      block((m+M)/2,(n+N)/2,18.35,.16,1.6,18.5,a,4,2)
      block(M,N,18.2,.4,.95,18.36,a,5,2)
    }
  })
  // Ramps between the street and the elevated FDR Drive.
  for(const [w,path] of ground.ramps??[]){
    const half=w/20
    const across=(i:number)=>{
      const j=Math.max(0,i-3),k=Math.min(path.length-3,i+3),u=path[k]-path[j],v=path[k+2]-path[j+2],n=Math.hypot(u,v)||1
      return [-v/n*half,u/n*half]
    }
    let run=0
    for(let i=3;i<path.length;i+=3){
      const [x,y,z,X,Y,Z]=[path[i-3]/10,path[i-2]/100-.05,path[i-1]/10,path[i]/10,path[i+1]/100-.05,path[i+2]/10]
      if(Math.max(y,Y)<2.6)continue
      const [a,b]=across(i-3),[c,d]=across(i),length=Math.hypot(X-x,Z-z)
      quad([[x-a,y,z-b],[X-c,Y,Z-d],[X+c,Y,Z+d],[x+a,y,z+b]],23,2,0,1,[x-a,z-b,X-c,Z-d,X+c,Z+d,x+a,z+b])
      quad([[x+a,y-.9,z+b],[X+c,Y-.9,Z+d],[X-c,Y-.9,Z-d],[x-a,y-.9,z-b]],17,2,0,.35)
      for(const s of [-1,1])for(const [o,O] of [[-.9,.85]])
        quad([[x+a*s,y+o,z+b*s],[X+c*s,Y+o,Z+d*s],[X+c*s,Y+O,Z+d*s],[x+a*s,y+O,z+b*s]],24,2,0,.9,[run,y+o,run+length,Y+o,run+length,Y+O,run,y+O])
      run+=length
    }
  }
  // Promenade lamps every 24 m where the survey has open quay.
  for(const ring of [...ground.quay,...ground.berths]){
    let left=12
    for(let i=2;i<ring.length;i+=2){
      const [x,z,X,Z]=[ring[i-2]/10,ring[i-1]/10,ring[i]/10,ring[i+1]/10],length=Math.hypot(X-x,Z-z)
      for(;left<length;left+=24){
        const u=(X-x)/length,v=(Z-z)/length,px=x+u*left-v*2.4,pz=z+v*left+u*2.4
        if(px<-1450||px>1300||pz>1300||pz<-900)continue
        block(px,pz,2.3,.14,.14,7.1,0,4,2)
        block(px,pz,7.1,.5,.5,7.65,0,5,2)
      }
      left-=length
    }
  }
  // Opaque 2–3 tier crowns follow the Forestry species class. Cards stay
  // triangles so the depth prepass and shadow maps need no alpha test.
  ground.trees.forEach(([X,Z,dbh,species],i)=>{
    const x=X/10,z=Z/10,id=random()*100,near=i<ground.shore,kind=species|0
    const conifer=kind===2,column=kind===3,open=kind===1,oak=kind===4,small=kind===5
    const height=Math.min(21,4.6+dbh*.46)*(column?1.1:small?.84:1)
    const spread=Math.min(6.4,1.5+dbh*.17)*(column?.52:conifer?.58:open?1.14:oak?1.06:small?.76:1)
    const tone=conifer?2:kind===1||kind===3?1:0
    block(x,z,2.3,.16+dbh*.02,.16+dbh*.02,height-spread*(conifer?.32:column?.42:.68),random(),47,id,0)
    const tiers=near||conifer||column?3:2,cards=near?(conifer?84:column?90:102):conifer?16:20,scale=near?1:2.55
    for(let k=0;k<cards;k++){
      const t=k%tiers,u=tiers<2?0:t/(tiers-1)
      const rad=spread*(conifer?1-.3*t:column?.7+.06*t:open?.52+.5*u:oak?.68+.32*Math.sin(Math.PI*(.2+.6*u)):small?.9-.18*t:1-.2*t)
      const Y=conifer?3.2+t*height*.2:column?height*(.4+.16*t):height-spread*(.12+.42*(1-u))
      const a=random()*6.283,h=random()*2-1,q=Math.sqrt(1-h*h)*rad*(.28+.7*random())
      const c=[x+q*Math.cos(a),Math.max(3.2,Y+h*rad*(column?.55:.78)),z+q*Math.sin(a)]
      const w=(.24+.28*random())*scale*(column?.82:conifer?.7:1),b=random()*6.283,tilt=random()*1.4-.7
      const ux=Math.cos(b)*w,uy=tilt*w*.6,uz=Math.sin(b)*w,vx=-Math.sin(b)*w*tilt,vy=w*.85,vz=Math.cos(b)*w*tilt
      const light=Math.max(.3,Math.min(1,.58+.18*u+.36*h+(oak?.04:0)-(conifer?.06:0)))
      for(const [m,n] of [[-1,-.45],[.9,-.7],[.05,1.05]])
        vertices.push(c[0]+m*ux+n*vx,c[1]+m*uy+n*vy,c[2]+m*uz+n*vz,m,n,b,44,id,tone,light,0,0)
    }
  })
  // Downtown Manhattan Heliport terminal and windsock on Pier 6.
  block(-990,0,2.3,17,12,6.8,-1.05,1,2,60)
  block(-990,0,6.8,18,13,7.1,-1.05,12,2)
  block(-950,-58,2.3,.16,.16,10,0,4,2)
  block(-949.2,-58,9.5,1.8,.4,9.95,0,45,2,5)
  // Hull lofted from bow to stern. Sections give half width and sheer.
  function hull(px:number,pz:number,a:number,length:number,beam:number,deck:number,color:number,boot=2){
    const c=Math.cos(a),q=Math.sin(a),n=14
    const at=(i:number,side:number,y:number,flare:number):Point=>{
      const t=i/n,u=(t-.5)*length
      const w=.5*beam*Math.min(1,Math.pow(Math.max(0,1-t)*3.1,.62))*Math.min(1,.72+t*1.6)*flare
      return [px+u*c-side*w*q,y,pz+u*q+side*w*c]
    }
    for(let i=0;i<n;i++){
      const lift=(j:number)=>deck+1.5*Math.pow(j/n,3)+.5*Math.pow(1-j/n,4)
      for(const side of [-1,1]){
        quad([at(i,side,.3,.84),at(i+1,side,.3,.84),at(i+1,side,lift(i+1),1),at(i,side,lift(i),1)],45,id(),color)
        quad([at(i,side,lift(i),1),at(i+1,side,lift(i+1),1),at(i+1,side,lift(i+1)+.7,1),at(i,side,lift(i)+.7,1)],45,id(),boot)
      }
      quad([at(i,-1,lift(i),1),at(i+1,-1,lift(i+1),1),at(i+1,1,lift(i+1),1),at(i,1,lift(i),1)],47,2)
    }
    return (u:number,v:number,y:number,w:number,d:number,Y:number,kind:number,tile=0)=>
      block(px+u*c-v*q,pz+u*q+v*c,y,w,d,Y,a,kind,2,tile)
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
  function rigged(px:number,pz:number,a:number,length:number,masts:number[][],color:number){
    const part=hull(px,pz,a,length,length*.15,5.6,color,8)
    part(-length*.33,0,5.6,length*.14,length*.09,7.6,45,0)
    part(length*.05,0,5.6,length*.08,length*.07,7.3,45,0)
    const c=Math.cos(a),q=Math.sin(a)
    const place=(u:number,v:number,y:number):Point=>[px+u*c-v*q,y,pz+u*q+v*c]
    for(const [u,top,yards] of masts){
      spar(place(u,0,4),place(u-.6,0,top),.34,47)
      for(let i=0;i<yards;i++){
        const y=12+i*(top-16)/Math.max(1,yards-1),w=length*.13*(1-.13*i)
        spar(place(u,-w,y),place(u,w,y),.17,47)
      }
      for(const v of [-1,1])for(const e of [-3,-1,1.5])spar(place(u+e,v*length*.072,6),place(u-.3,0,top*.72),.045,45,3)
      spar(place(u,0,top*.95),place(u+length*.17,0,Math.max(8,top*.30)),.05,45,3)
    }
    spar(place(length*.46,0,7),place(length*.62,0,10.5),.24,47)
  }
  // Wavertree lies along Pier 16 and Ambrose in the next slip.
  rigged(-468,398,-.89,84,[[24,39,5],[0,41,5],[-23,34,4]],3)
  rigged(-398,404,-.89,40,[[9,24,1],[-8,21,1]],2)
  rigged(-487,374,-.89,30,[[5,25,1],[-6,23,1]],1)
}

// Finishes for Pier 11 and the Manhattan Bridge: albedo in linear light, with
// roughness in the fourth channel. Seams and rivets stay analytic so they
// hold up on zoom, and integrate away once they are finer than a pixel.
export const structure=`
float seam(float p,float width){
  float fw=max(.0001,fwidth(p));
  return clamp((floor(p+.5*fw+width)-floor(p-.5*fw-width))*min(1.,2.*width/fw)*step(2.*width,fw)
    +(1.-smoothstep(width,width+.5*fw,abs(fract(p+.5)-.5)))*step(fw,2.*width),0.,1.);
}
// Five columns per letter, bottom row in the least significant bit.
float terminalSign(vec2 p){
  const int letters[35]=int[35](127,72,72,72,48, 0,65,127,65,0,
    127,73,73,73,65, 127,72,76,74,49, 0,0,0,0,0,
    0,33,127,1,0, 0,33,127,1,0);
  vec2 g=vec2((p.x+3.)*2.6,(p.y-6.65)*3.);
  if(g.x<0.||g.x>=41.||g.y<0.||g.y>=7.)return 0.;
  int col=int(g.x),x=col%6;
  if(x==5)return 0.;
  return float((letters[(col/6)*5+x]>>int(g.y))&1);
}
vec4 structure(float k,vec2 p){
  float y=world.y;
  if(k==26.)return vec4(.03,.05,.06,.2);
  if(k==27.)return vec4(vec3(.50,.54,.56)*(1.-.24*seam(p.x/.71,.03)-.19*seam(p.y/3.6,.016)),.42);
  if(k==28.)return vec4(mix(vec3(.78,.45,.03),vec3(.012,.02,.035),terminalSign(vec2(p.x,y))),.45);
  if(k==29.)return vec4(vec3(.62,.63,.62),.4);
  if(k==31.)return vec4(.72,.38,.03,.5);
  if(k==38.)return vec4(vec3(.075,.068,.062)*(1.-.4*seam(p.x/.6,.22)),.9);
  if(k==39.)return vec4(.035,.05,.06,.8);
  if(k==40.)return vec4(vec3(.24,.30,.34)*(.80+.2*seam(p.x/.34,.2)),.5);
  if(k==41.){
    float row=floor(y/.58);
    vec2 block=vec2(p.x/1.36+.5*mod(row,2.),y/.58);
    vec3 stone=mix(vec3(.25,.215,.175),vec3(.40,.355,.285),hash(floor(block)));
    return vec4(stone*(1.-.4*max(seam(block.x,.014),seam(block.y,.02))),.9);
  }
  // Rolled sections in the bridge's blue: plate seams, flanges and rivets.
  vec2 fw=max(fwidth(p),vec2(.0001));
  vec3 paint=mix(vec3(.030,.085,.135),vec3(.062,.150,.215),step(.5,mod(k,2.)));
  if(k==42.)paint=vec3(.045,.115,.17)*(.85+.4*seam(p.x/.74,.056));
  float bolt=length((fract(p/vec2(.26,.8))-.5)*vec2(.26,.8));
  float rivet=(1.-smoothstep(.021,.032+.3*fw.x,bolt))*min(1.,.047/max(fw.x,fw.y));
  return vec4(paint*(1.+.35*rivet+.22*seam(p.y/.8,.055)-.25*seam(p.x/3.,.008)),.52);
}
`
