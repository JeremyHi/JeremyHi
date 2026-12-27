import {carStride} from './cars'
import {projection,solarProjection,shadowed} from './harbor'

// Four bodies lofted through measured side profiles. Each station is
// [z, sill, belt, roof, belt half-width, roof half-width] in metres from the
// middle, nose first. Wheels and lamps are separate parts of the same mesh.
type Station=[number,number,number,number,number,number]
const profiles:{wheels:[number,number],stations:Station[]}[]=[
  {wheels:[1.42,.33],stations:[[2.35,.36,.62,.64,.62,.6],[2.27,.24,.70,.73,.80,.7],[1.75,.19,.82,.86,.90,.76],[.98,.18,.93,.97,.92,.74],
    [.28,.18,.96,1.36,.92,.62],[-.1,.18,.96,1.44,.92,.61],[-.75,.18,.97,1.43,.92,.61],[-1.55,.2,.99,1.13,.91,.68],[-2.0,.24,1.0,1.05,.88,.72],[-2.32,.36,.86,.9,.78,.68]]},
  {wheels:[1.42,.36],stations:[[2.38,.4,.86,.92,.72,.66],[2.3,.28,.98,1.04,.88,.78],[1.7,.22,1.06,1.12,.94,.8],[1.05,.21,1.09,1.15,.95,.8],
    [.45,.21,1.09,1.6,.95,.7],[.1,.21,1.1,1.7,.95,.7],[-1.5,.21,1.12,1.69,.95,.7],[-2.0,.26,1.12,1.6,.93,.7],[-2.3,.32,1.1,1.22,.9,.78],[-2.4,.42,.9,.95,.84,.74]]},
  {wheels:[1.75,.36],stations:[[2.8,.42,.9,.95,.8,.72],[2.68,.3,1.12,1.2,.93,.82],[2.0,.24,1.3,1.38,.99,.84],[1.35,.24,1.36,2.2,1.0,.82],
    [1.0,.24,1.36,2.42,1.0,.84],[-2.6,.24,1.36,2.44,1.0,.86],[-2.76,.3,1.34,2.38,.99,.85],[-2.8,.4,1.2,2.2,.96,.82]]},
  {wheels:[2.75,.5],stations:[[4.2,.5,1.3,1.4,.98,.94],[4.12,.4,1.6,2.4,1.1,1.0],[3.9,.4,1.62,2.62,1.12,1.04],[2.55,.4,1.62,2.64,1.12,1.04],[2.5,.62,2.4,2.5,.9,.9],
    [2.36,.62,2.4,2.5,.9,.9],[2.34,.92,3.3,3.52,1.26,1.24],[-4.1,.92,3.3,3.55,1.26,1.24],[-4.2,.95,3.25,3.5,1.25,1.22]]},
  {wheels:[3.4,.5],stations:[[6.1,.45,1.2,2.9,1.2,1.14],[6.02,.34,1.18,3.05,1.27,1.2],[5.6,.32,1.16,3.12,1.29,1.22],[-5.7,.32,1.16,3.12,1.29,1.22],[-6.0,.34,1.18,3.02,1.28,1.2],[-6.1,.45,1.2,2.85,1.24,1.14]]}
]
// Parts: 0 paint, 1 glass, 2 tyre, 3 head lamp, 4 tail lamp, 5 trim, 6 box,
// 20 contact shadow, 21 head lamp pool.
function meshes(){
  const data:number[]=[],ranges:[number,number][]=[]
  type P=[number,number,number]
  function tri(a:P,b:P,c:P,part:number,n?:P[]){
    const u=b.map((v,i)=>v-a[i]),v=c.map((w,i)=>w-a[i])
    const f=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]
    ;[a,b,c].forEach((p,i)=>data.push(...p,...(n?.[i]??f),part))
  }
  const start=()=>data.length/7
  profiles.forEach(({wheels:[axle,radius],stations},model)=>{
    const first=start()
    // Eleven points from sill to sill over the roof.
    const ring=([z,sill,belt,roof,w,r]:Station):P[]=>{
      const half:P[]=[[w*.9,sill,z],[w,sill+.16,z],[w*1.005,(sill+belt)/2+.06,z],[w*.985,belt-.03,z],[w*.955,belt,z],[r+.03,roof-.055,z],[r*.86,roof,z],[0,roof+.02,z]]
      return [...half,...half.slice(0,-1).reverse().map(([x,y,q]):P=>[-x,y,q])]
    }
    const rings=stations.map(ring),n=rings[0].length
    const normal=(i:number,j:number):P=>{
      const a=rings[Math.max(0,i-1)][j],b=rings[Math.min(rings.length-1,i+1)][j],c=rings[i][Math.max(0,j-1)],d=rings[i][Math.min(n-1,j+1)]
      const u=b.map((v,k)=>v-a[k]),v=d.map((w,k)=>w-c[k])
      const f=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...f)||1
      const out=f[0]*rings[i][j][0]+f[1]*(rings[i][j][1]-.8)<0?-1:1
      return f.map(x=>x/l*out) as P
    }
    for(let i=1;i<rings.length;i++)for(let j=1;j<n;j++){
      const a=rings[i-1][j-1],b=rings[i-1][j],c=rings[i][j],d=rings[i][j-1]
      const tall=Math.max(stations[i-1][3]-stations[i-1][2],stations[i][3]-stations[i][2])>.3
      const side=j===5||j===n-5,over=j>5&&j<n-5
      const box=model===3&&i>=6
      const cut=Math.abs((stations[i-1][3]-stations[i][3])/(stations[i-1][0]-stations[i][0]))>.32
      const part=box?6:model===3&&i>3?5:side&&tall?1:over&&cut&&tall?1:0
      const N=[normal(i-1,j-1),normal(i-1,j),normal(i,j),normal(i,j-1)]
      tri(a,b,c,part,[N[0],N[1],N[2]]);tri(a,c,d,part,[N[0],N[2],N[3]])
    }
    for(const [r,s] of [[rings[0],1],[rings.at(-1)!,-1]] as const)for(let j=2;j<n;j++){
      const flat:P=[0,.05,s]
      tri(r[0],r[j-1],r[j],model===4&&j>4&&j<n-4?1:model===3&&s<0?6:0,[flat,flat,flat])
    }
    const width=Math.max(...stations.map(s=>s[4]))
    for(const x of [-1,1])for(const z of [-1,1])for(let k=0;k<12;k++){
      const at=(k:number,r:number,X:number):P=>[X,radius+r*Math.sin(k*Math.PI/6),z*axle+r*Math.cos(k*Math.PI/6)]
      const X=x*(width+.012),I=x*(width-.24),side:P=[x,0,0]
      tri([X,radius,z*axle],at(k,radius,X),at(k+1,radius,X),2,[side,side,side])
      const N=[k,k+1].map((q):P=>[0,Math.sin(q*Math.PI/6),Math.cos(q*Math.PI/6)])
      tri(at(k,radius,X),at(k,radius,I),at(k+1,radius,I),2,[N[0],N[0],N[1]])
      tri(at(k,radius,X),at(k+1,radius,I),at(k+1,radius,X),2,[N[0],N[1],N[1]])
    }
    for(const [end,part] of [[stations[1],3],[stations.at(-2)!,4]] as const)for(const x of [-1,1]){
      const s=part===3?1:-1,z=(part===3?stations[0][0]:stations.at(-1)![0])+s*.015,y=(end[1]+end[2])/2+.1,w=end[4]*.93,N:P=[x*.2,0,s]
      const q:P[]=[[x*w,y-.07,z-s*.09],[x*w*.62,y-.07,z],[x*w*.62,y+.08,z],[x*w,y+.08,z-s*.09]]
      tri(q[0],q[1],q[2],part,[N,N,N]);tri(q[0],q[2],q[3],part,[N,N,N])
    }
    ranges.push([first,start()-first])
  })
  const decal=start(),up:P[]=[[0,1,0],[0,1,0],[0,1,0]]
  for(const part of [20,21]){tri([-1,0,-1],[1,0,-1],[1,0,1],part,up);tri([-1,0,-1],[1,0,1],[-1,0,1],part,up)}
  return {data:new Float32Array(data),ranges,decal}
}
const vertex=`#version 300 es
layout(location=0) in vec3 pos;
layout(location=1) in vec3 normal;
layout(location=2) in float material;
layout(location=3) in vec4 place;   // x, y, z, bearing
layout(location=4) in vec4 motion;  // pitch, roll, model, colour
layout(location=5) in vec2 lamp;    // brake, opacity
${projection}
uniform vec4 region,sun;
uniform float cityBase;
flat out vec4 look;
flat out int part;
out vec3 local,world,facing;
void main(){
  part=int(material+.5);
  float s=sin(place.w),c=cos(place.w);
  vec3 q=pos,n=normal;
  float size=motion.z<.5?4.7:motion.z<1.5?4.8:motion.z<2.5?5.6:motion.z<3.5?8.4:12.2;
  float tall=motion.z<.5?1.45:motion.z<1.5?1.7:motion.z<2.5?2.4:3.4;
  if(part==20){
    // One soft patch under the sills, stretched away from the sun.
    q=vec3(pos.x*1.35,.03,pos.z*(size*.5+.45));
  }else if(part==21)q=vec3(pos.x*3.4,.05,size*.5+7.5+pos.z*8.);
  else{
    // The body moves on its springs. The tyres stay planted.
    if(part!=2){
      q.y+=pos.z*sin(motion.x)+pos.x*sin(motion.y);
      n.z-=n.y*motion.x;n.x-=n.y*motion.y;
    }
    q.y=max(q.y,.0);
  }
  world=place.xyz+vec3(q.x*c+q.z*s,q.y,-q.x*s+q.z*c);
  // Lamps stay about a pixel wide after dark however far away the car is.
  if(part==3||part==4){
    float grow=distance(world,observer.xyz)*.00075*(1.-sun.z);
    world+=vec3(sign(pos.x)*c+sign(pos.z)*s,.0,-sign(pos.x)*s+sign(pos.z)*c)*grow;
    world.y+=(pos.y>(motion.z>2.5?1.1:.72)?1.:-.3)*grow;
  }
  if(part==20&&sun.x>0.){
    float reach=min(3.2,tall*.5/tan(radians(max(6.,sun.x))));
    world.xz+=vec2(cos(sun.y),-sin(sun.y))*reach*.55;
  }
  facing=vec3(n.x*c+n.z*s,n.y,-n.x*s+n.z*c);
  local=part>=20?pos:q;
  look=vec4(motion.zw,lamp);
  vec3 p=projectPoint(world);
  vec2 uv=vec2(p.x,(p.y-cityBase*p.z)/(1.-cityBase));
  gl_Position=vec4((uv-region.xy*p.z)*2./region.zw-p.z,p.z-2.*near.x,p.z);
}`
const fragment=`#version 300 es
precision highp float;
precision highp int;
uniform highp sampler2D cityDepth;
uniform highp sampler2DShadow occluders,sharp;
uniform vec4 region,sun,observer;
uniform vec2 near,frameSize,frameAt;
${solarProjection}
${shadowed}
flat in vec4 look;
flat in int part;
in vec3 local,world,facing;
out vec4 color;
void main(){
  vec2 uv=region.xy+(gl_FragCoord.xy-frameAt)/frameSize*region.zw;
  float d=1./gl_FragCoord.w;
  // Tyres touch the road, so allow them a hand's width into its depth.
  float slack=near.x*(part>=20?.5:.12)/(d*d);
  if(uv.y<0.||textureLod(cityDepth,uv,0.).r<gl_FragCoord.z-slack-(part>=20?6e-7:0.))discard;
  float day=sun.z,night=1.-day;
  vec3 up=vec3(0.,1.,0.);
  float alt=radians(sun.x);
  vec3 L=vec3(-cos(sun.y)*cos(alt),sin(alt),sin(sun.y)*cos(alt));
  if(part==20){
    vec2 e=1.-smoothstep(vec2(.45,.72),vec2(1.),abs(local.xz));
    float open=sun.x>0.?visibility(world,up):0.;
    color=vec4(0.,0.,0.,e.x*e.y*mix(.34,.62,open*day)*look.w);
    return;
  }
  if(part==21){
    // Two dipped beams that merge a few metres ahead.
    float z=local.z*.5+.5,x=local.x*3.4;
    float beams=exp(-pow((abs(x)-.62)/(.35+1.5*z),2.));
    float glow=beams*smoothstep(0.,.16,z)*pow(1.-z,1.6)*night;
    color=vec4(vec3(1.,.91,.74)*glow*.30*look.w,0.);
    return;
  }
  vec3 N=normalize(facing),V=normalize(world-observer.xyz);
  if(dot(N,V)>0.)N=normalize(N-1.02*dot(N,V)*V);
  // Widen the highlight where the surface curves inside a pixel
  // (Tokuyoshi and Kaplanyan, 2019), which stops small bodies sparkling.
  vec3 nx=dFdx(N),ny=dFdy(N);
  float curve=min(.18,.5*(dot(nx,nx)+dot(ny,ny)));
  float k=look.y,m=look.x;
  // Fleet colours by share: white, black, grey, silver, then blue and red.
  vec3 paint=k<.25?vec3(.72,.73,.73):k<.47?vec3(.018,.019,.022):k<.66?vec3(.11,.115,.125):k<.80?vec3(.42,.43,.45):
    k<.90?vec3(.03,.07,.17):k<.96?vec3(.28,.025,.02):vec3(.05,.10,.075);
  if(m>.5&&m<1.5&&k>.42&&k<.70)paint=vec3(.86,.50,.02); // yellow cab
  if(m>1.5&&m<3.5)paint=k<.6?vec3(.74,.75,.75):k<.8?vec3(.16,.10,.055):vec3(.05,.09,.2);
  if(m>3.5)paint=local.y>1.05&&local.y<1.2?vec3(.75,.55,.05):local.y<1.05?vec3(.03,.09,.28):vec3(.05,.16,.42);
  float rough=.34,coat=.04,metal=0.;
  if(part==1){
    paint=vec3(.010,.012,.014);rough=.06;
    // Pillars between the side windows.
    if(m<1.5&&abs(local.x)>.5&&min(abs(local.z+.28),abs(local.z+1.32))<.045){paint=vec3(.02);rough=.5;}
  }
  if(part==2){float r=length(vec2(local.y-.35,abs(abs(local.z)-1.42)));paint=vec3(.017);rough=.85;
    if(m<2.5&&r<.21&&abs(N.y)<.5){paint=vec3(.17,.175,.18);rough=.4;}}
  if(part==5){paint=vec3(.03);rough=.7;}
  if(part==6){paint=k<.7?vec3(.70,.71,.70):vec3(.30,.22,.13);rough=.6;}
  if(part==0&&local.y<.34)paint*=.35;
  rough=sqrt(clamp(rough*rough+curve,0.,1.));
  float shade=sun.x>0.?visibility(world+up*.3,N):0.;
  vec3 light=mix(vec3(1.7,.66,.22),vec3(2.35,2.16,1.86),smoothstep(0.,22.,sun.x))*shade*smoothstep(-.3,4.,sun.x);
  vec3 sky=mix(vec3(.012,.018,.036)+sun.w*vec3(.16,.12,.17),vec3(.40,.54,.74),day);
  // Down in the streets the buildings hide about half the sky.
  float access=mix(.42,1.,smoothstep(4.,11.,world.y));
  sky*=access;
  vec3 road=mix(vec3(.030,.021,.013),vec3(.11,.11,.105)*(.35+shade),day)+sun.w*.02;
  vec3 lamps=night*vec3(.40,.28,.16)*.34;
  vec3 ambient=mix(road,sky,.5+.5*N.y)+lamps*(.4+.6*max(0.,N.y));
  vec3 H=normalize(L-V);
  float a=rough*rough,n=max(0.,dot(N,H)),q=n*n*(a*a-1.)+1.;
  float ggx=min(18.,a*a/(3.1416*q*q)*.25/max(.12,.5*dot(N,-V)+.1));
  float F=coat+(1.-coat)*pow(1.-clamp(dot(N,-V),0.,1.),5.);
  vec3 R=reflect(V,N);
  vec3 mirror=mix(road,mix(sky*.62,sky*1.5,smoothstep(0.,.5,R.y)),smoothstep(-.12,.10,R.y));
  vec3 col=paint*(ambient+light*max(0.,dot(N,L))/3.1416*2.2)*(1.-F)+F*(1.-.6*rough)*mirror+coat*ggx*light*max(0.,dot(N,L));
  if(part==1&&m>3.5)col+=night*vec3(.62,.55,.42)*.55;
  if(part==3)col=mix(vec3(.55,.57,.58)*(ambient+.3*light),vec3(3.2,2.9,2.3),max(night,.0)*.95)+day*.12;
  if(part==4)col=vec3(.16,.008,.006)*(ambient+.4*light)+vec3(1.9,.05,.02)*(night*.34+look.z*.85);
  vec3 display=max(col,vec3(0.)),shoulder=max(vec3(0.),display-.6);
  display-=shoulder*shoulder/(.4+shoulder);
  display=mix(display*12.92,1.055*pow(display,vec3(1./2.4))-.055,step(.0031308,display));
  vec3 haze=mix(vec3(.095,.121,.175)+sun.w*vec3(.656,.338,.223),vec3(.848,.904,.933),day);
  display=mix(display,haze,1.-exp(-d*.00016));
  color=vec4(display*look.w,look.w);
}`
export const carShaders=[vertex,fragment] as const

type Program=((view:number[],light:number[],seconds?:number,region?:number[])=>void)&{program:WebGLProgram}
export function carPass(gl:WebGL2RenderingContext,program:(v:string,f:string)=>Program){
  const mesh=meshes(),use=program(vertex,fragment),bodies=profiles.length
  const size=gl.getUniformLocation(use.program,'frameSize'),at=gl.getUniformLocation(use.program,'frameAt')
  const shape=gl.createBuffer(),fleet=gl.createBuffer(),vao=gl.createVertexArray(),limit=1240
  gl.bindVertexArray(vao)
  gl.bindBuffer(gl.ARRAY_BUFFER,shape)
  gl.bufferData(gl.ARRAY_BUFFER,mesh.data,gl.STATIC_DRAW)
  for(const [i,n,o] of [[0,3,0],[1,3,3],[2,1,6]]){
    gl.enableVertexAttribArray(i)
    gl.vertexAttribPointer(i,n,gl.FLOAT,false,28,o*4)
  }
  gl.bindBuffer(gl.ARRAY_BUFFER,fleet)
  gl.bufferData(gl.ARRAY_BUFFER,limit*carStride*4,gl.DYNAMIC_DRAW)
  for(const i of [3,4,5]){gl.enableVertexAttribArray(i);gl.vertexAttribDivisor(i,1)}
  gl.bindVertexArray(null)
  const sorted=new Float32Array(limit*carStride)
  const pointers=(first:number)=>{
    for(const [i,n,o] of [[3,4,0],[4,4,4],[5,2,8]])gl.vertexAttribPointer(i,n,gl.FLOAT,false,carStride*4,(first*carStride+o)*4)
  }
  // Draw the cars in view into the rectangle [x, y, w, h]. Returns the part
  // above the river horizon, which the caller restores before the next frame.
  return (cars:Float32Array,view:number[],eye:number[],light:number[],rect:number[],region:number[],horizon:number)=>{
    const [angle,fx,fy,h]=view,c=Math.cos(eye[3]),s=Math.sin(eye[3]),dx=-Math.cos(angle),dz=Math.sin(angle)
    const counts=new Array<number>(bodies).fill(0),seen:number[]=[],box=[1,1,0,0]
    for(let i=0;i<cars.length;i+=carStride){
      const x=cars[i]-eye[0],y=cars[i+1]+1-eye[1],z=cars[i+2]-eye[2]
      const forward=x*dx+z*dz,depth=forward*c+y*s
      if(depth<-6||depth>2600)continue
      const w=Math.max(2,depth),u=.5+fx*(x*dz-z*dx)/w,v=h+fy*(y*c-forward*s)/w,m=8*fx/w,n=5*fy/w
      if(u<-m||u>1+m||v<-n||v>1+n)continue
      if(v+n>horizon){
        box[0]=Math.min(box[0],u-m);box[2]=Math.max(box[2],u+m)
        box[1]=Math.min(box[1],v-n);box[3]=Math.max(box[3],v+n)
      }
      seen.push(i)
      counts[cars[i+6]]++
    }
    if(!seen.length)return
    const starts=counts.map((_,i)=>counts.slice(0,i).reduce((a,b)=>a+b,0)),next=[...starts]
    for(const i of seen)sorted.set(cars.subarray(i,i+carStride),next[cars[i+6]]++*carStride)
    gl.bindVertexArray(vao)
    gl.bindBuffer(gl.ARRAY_BUFFER,fleet)
    gl.bufferSubData(gl.ARRAY_BUFFER,0,sorted.subarray(0,seen.length*carStride))
    gl.viewport(rect[0],rect[1],rect[2],rect[3])
    use(view,light,0,region)
    gl.uniform2f(size,rect[2],rect[3])
    gl.uniform2f(at,rect[0],rect[1])
    gl.enable(gl.BLEND)
    pointers(0)
    gl.drawArraysInstanced(gl.TRIANGLES,mesh.decal,light[2]<1?12:6,seen.length)
    gl.enable(gl.DEPTH_TEST)
    counts.forEach((count,i)=>{
      if(!count)return
      pointers(starts[i])
      gl.drawArraysInstanced(gl.TRIANGLES,...mesh.ranges[i],count)
    })
    gl.disable(gl.DEPTH_TEST)
    gl.disable(gl.BLEND)
    gl.bindVertexArray(null)
    if(box[2]>box[0])return box
  }
}
