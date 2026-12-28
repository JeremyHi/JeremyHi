import {vehicles,vehicleStride} from './vehicles'
import type {Vehicle} from './traffic'
import {screen,projection} from './harbor'

const vertex=`#version 300 es
layout(location=0) in vec3 pos;
layout(location=1) in vec3 normal;
layout(location=2) in float material;
${projection}
uniform vec4 tile, pose;
uniform bool mirrored;
uniform vec2 plane; // length in metres and climb angle, or zero
uniform vec4 sun;
out vec3 local, surface, projection;
flat out int part;
void main(){
  float s=sin(pose.w),c=cos(pose.w);
  mat2 turn=mat2(c,-s,s,c);
  vec3 body=pos;
  vec3 facing=normal;
  if(plane.x>0.){
    float a=sin(plane.y),b=cos(plane.y);
    mat2 pitch=mat2(b,-a,a,b);
    body.yz=pitch*(pos.yz*plane.x);
    facing.yz=pitch*normal.yz;
    // A landing light carries for miles. Keep each lamp about a pixel wide
    // after dark however far away the airplane is.
    if(material>3.5&&material<6.5)body+=normalize(facing)*distance(pose.xyz,observer.xyz)*.0007*(1.-.95*sun.z);
  }
  vec2 offset=turn*body.xz;
  projection=projectPoint(pose.xyz+vec3(offset.x,mirrored?-body.y:body.y,offset.y));
  float depth=projection.z;
  gl_Position=vec4((projection.xy-tile.xy*depth)*2./tile.zw-depth,depth-2.*near.x,depth);
  part=int(material);
  surface=facing;
  surface.xz=turn*facing.xz;
  local=pos;
}`
const fragment=`#version 300 es
precision highp float;
uniform highp sampler2D cityDepth;
uniform vec4 camera,sun;
uniform vec2 plane;
uniform float time, speed, cityBase;
uniform vec4 wake;
in vec3 local, surface, projection;
flat in int part;
out vec4 color;
void main(){
  vec2 uv=projection.xy/projection.z;
  uv.y=(uv.y-cityBase)/(1.-cityBase);
  if(uv.y>0. && texture(cityDepth,uv).r<gl_FragCoord.z)discard;
  float day=sun.z;
  if(part==9){
    // The two hulls throw bow waves before the propeller wash begins.
    // Bend the wake along the observed stern path and advect foam aft.
    float aft=-local.z-11.,edge=abs(local.x);
    vec3 bend=clamp(vec3(aft/15.)-vec3(0.,1.,2.),0.,1.);
    float lateral=local.x-dot(bend,wake.xyz-vec3(0.,wake.xy));
    float wash=abs(lateral),drive=smoothstep(.4,6.,speed);
    float travel=aft-time*3.8;
    float chop=sin(2.1*travel+sin(lateral*1.7))+.6*sin(4.1*lateral+.8*travel);
    float bow=13.-local.z;
    float crest=abs(edge-(3.2+.21*max(0.,bow)+.14*chop));
    float spray=exp(-crest*crest*2.4)*smoothstep(-1.,2.,bow)*(1.-smoothstep(4.,26.,bow));
    float reach=min(wake.w,12.+51.*drive);
    float trail=smoothstep(-3.,2.,aft)*(1.-smoothstep(.12*reach,max(1.,reach),aft));
    float spread=max(aft,0.);
    float ridge=abs(wash-(3.4+.29*spread+.28*chop));
    float jets=abs(wash-3.05-.44*chop)/(1.1+.064*spread);
    float churn=.5+.25*chop+.23*sin(5.*travel+cos(lateral*3.8));
    float bubbles=exp(-jets*jets)*(.46+.54*churn);
    float waves=exp(-ridge*ridge*.72)*(.57+.39*churn);
    float foam=sqrt(drive)*(.7*spray+trail*(waves+bubbles));
    float shade=(1.-smoothstep(3.,7.,edge+.36*chop))*(1.-smoothstep(11.,15.,abs(local.z)));
    vec3 tint=mix(vec3(.24,.37,.49)+sun.w*.12,vec3(.83,.93,.99),day);
    float alpha=clamp(.51*shade+foam,0.,.96);
    color=vec4((vec3(.013,.029,.045)*shade+min(foam,.96)*tint),alpha);
    return;
  }
  if(part==8){
    // Integrate the rotating blade through part of a turn for motion blur.
    vec2 p=local.z> -6.?local.xz/5.6:(local.zy-vec2(-7.02,.95))/.98;
    float r=length(p);
    if(r>1.)discard;
    float blade=pow(abs(cos(2.*atan(p.y,p.x)+time*17.)),9.);
    float alpha=.085+.21*blade+.18*smoothstep(.94,1.,r);
    color=vec4(vec3(.10,.13,.16)*alpha,alpha);
    return;
  }
  vec3 N=normalize(surface);
  if(dot(N,vec3(cos(camera.x),0.,-sin(camera.x)))<0.)N=-N;
  float alt=radians(sun.x);
  vec3 L=vec3(-cos(sun.y)*cos(alt),sin(alt),sin(sun.y)*cos(alt));
  float direct=max(0.,dot(N,L))*smoothstep(-.2,5.,sun.x);
  vec3 paint=vec3(.89,.91,.91);
  if(part==1)paint=vec3(.052,.105,.18);
  if(part==3)paint=vec3(.39,.46,.53);
  if(part==10)paint=vec3(.055,.46,.75);
  if(part==11)paint=vec3(1.,.29,.05);
  bool pane=part==2;
  if(part==12){
    // White over a grey belly, with the window line and cockpit glass.
    paint=mix(vec3(.50,.53,.57),vec3(.90,.91,.92),smoothstep(-.024,-.012,local.y));
    float row=step(.0,local.y-.006)*step(local.y,.0135)*step(-.33,local.z)*step(local.z,.40);
    float ports=row*step(.45,fract(local.z*92.));
    paint=mix(paint,vec3(.09,.11,.14),ports*.8);
    if(local.z>.447&&local.z<.474&&local.y>.008)paint=vec3(.05,.07,.09);
  }
  if(part==13)paint=local.y>.075?vec3(.16,.27,.45):vec3(.66,.69,.72);
  if(part==14)paint=vec3(.72,.74,.77);
  if(part==7){
    paint=mix(vec3(.12,.18,.26),vec3(.92,.88,.77),smoothstep(-.59,-.48,local.y));
    if(local.y>-.53&&local.y<-.38)paint=vec3(.72,.16,.084);
    pane=local.y>-.25&&local.y<.83&&local.z>-.6&&
         abs(local.z-.5)>.06&&abs(local.z-1.65)>.069&&abs(local.x)>.06;
  }
  vec3 col=paint*(vec3(.102,.15,.24)+sun.w*.23+day*(.46+.09*N.y));
  col+=paint*mix(vec3(.69,.27,.09),vec3(.58,.53,.46),day)*direct;
  if(pane){
    float bar=step(.061,fract((local.x+local.z)*.66));
    float sky=clamp(.43+N.y+.18*sin((local.x+local.z)*1.8),.0,1.);
    vec3 glass=vec3(.036,.091,.147)+vec3(.18,.26,.34)*sky;
    glass+=pow(direct,16.)*vec3(.83,.74,.53);
    if(part==2){
      float blind=.59+.36*fract(sin(floor((local.x+local.z)*.66)*1.31)*37.);
      glass=mix(vec3(1.,.78,.45)*blind,glass,day);
    }
    col=mix(vec3(.059,.082,.1),glass,bar);
  }
  if(plane.x>0.&&part==12&&day<1.){
    float row=step(.006,local.y)*step(local.y,.0135)*step(-.33,local.z)*step(local.z,.40);
    col+=(1.-day)*row*vec3(.75,.58,.36);
  }
  if(part>=4&&part<=6){
    col=part==4?vec3(1.,.09,.03):part==5?vec3(.06,1.,.47):vec3(1.,.93,.68);
    if(part==4&&local.z<0.&&plane.x==0.)col*=.29+.71*step(.82,fract(time*1.1));
    // Anti-collision beacon and the double flash of the tail strobe.
    if(plane.x>0.&&part==4&&abs(local.x)<.01)col*=step(.86,fract(time*.93));
    if(plane.x>0.&&part==6&&local.z<-.4)col*=.35+3.*(step(.94,fract(time*.8))+step(.94,fract(time*.8+.12)));
  }
  vec3 haze=mix(vec3(.1,.155,.24)+sun.w*.25,vec3(.73,.82,.92),day);
  color=vec4(mix(col,haze,1.-exp(-projection.z*(plane.x>0.?.000085:.00016))),1.);
}`

const composite=`#version 300 es
precision highp float;
uniform sampler2D model;
uniform vec2 size;
uniform vec2 offset;
uniform float opacity;
uniform vec4 river; // projected metre in patch coordinates, night, wave time
in vec2 uv;
out vec4 color;
void main(){
  vec2 margin=.5/vec2(textureSize(model,0));
  vec2 p=clamp(uv*size,margin,size-margin);
  vec2 d=offset;
  vec4 paint=.25*(texture(model,p+d)+texture(model,p-d)+
    texture(model,p+vec2(d.x,-d.y))+texture(model,p+vec2(-d.x,d.y)));
  if(river.y>0.){
    // The upper tile contains the same lit ferry mirrored across y=0.
    // Break the image in narrow, irregular bands at the scale of the hull.
    vec2 m=uv/river.xy;
    float phase=m.y*6.7+sin(m.x*1.3+river.w);
    float chop=sin(phase+river.w*2.9)+.53*sin(phase*2.24-river.w*2.);
    vec2 q=uv+vec2(chop*.52,sin(phase*.66)+chop*1.34)*river.xy;
    if(all(greaterThan(q,vec2(.0)))&&all(lessThan(q,vec2(1.)))){
      vec4 reflected=texture(model,clamp(q*size,margin,size-margin)+vec2(0.,size.y));
      float strength=(1.-paint.a)*(.35+.27*river.z)*(.85+.12*chop);
      paint+=reflected*strength;
    }
  }
  color=paint*opacity;
}`

type Rect=[number,number,number,number]
const full:Rect=[0,0,1,1]
const tw=1024,th=512

// Crop tightly around the projected vehicle, including its wake. Supersample
// this patch instead of allocating another full-resolution city framebuffer.
function bounds(v:Vehicle,view:number[],eye:number[],region:number[],w:number,h:number,close:number){
  const [angle,fx,fy,water]=view,[left,bottom,width,height]=region
  const s=Math.sin(angle-v.yaw),c=Math.cos(angle-v.yaw)
  const x=v.x-eye[0],z=v.z-eye[2],up=v.h-eye[1]
  const tilt=Math.sin(eye[3]),level=Math.cos(eye[3])
  const forward=z*Math.sin(angle)-x*Math.cos(angle)
  const depth=forward*level+up*tilt
  if(depth<(v.size?Math.min(400,8*close):close+15))return
  const across=x*Math.sin(angle)+z*Math.cos(angle)
  let l=w,r=0,b=h,t=0
  // Only the hull reaches mast height. Extending that box down the entire
  // wake wasted most of the tile during oblique views of a close ferry.
  function include(span:number,aft:number,bow:number,low:number,high:number){
    for(const u of [-span,span])for(const f of [aft,bow])for(const y of [low,high]){
      const along=forward-u*c+f*s
      const d=Math.max(close,along*level+(up+y)*tilt)
      const X=(.5+fx*(across+u*s+f*c)/d-left)*w/width
      const Y=(water+fy*((up+y)*level-along*tilt)/d-bottom)*h/height
      l=Math.min(l,Math.floor(X)-1)
      r=Math.max(r,Math.ceil(X)+1)
      b=Math.min(b,Math.floor(Y)-1)
      t=Math.max(t,Math.ceil(Y)+1)
    }
  }
  if(v.size)include(.48*v.size,-.52*v.size,.51*v.size,-.17*v.size,.26*v.size)
  else if(v.air)include(6,-8,6,-2,3)
  else{
    include(7,-16,16,-15,11)
    const reach=v.wake?.[3]??0
    include(Math.min(27,14+.29*reach),-Math.max(16,11+reach),16,0,0)
  }
  l=Math.max(l,0);r=Math.min(w,r);b=Math.max(b,0);t=Math.min(h,t)
  if(l>=r||b>=t)return
  return {rect:[l,b,r-l,t-b] as Rect,depth,v}
}

export const vesselShaders=[[vertex,fragment],[screen,composite]] as const

export function vesselPass(gl:WebGL2RenderingContext,link:(v:string,f:string)=>WebGLProgram){
  const mesh=vehicles(),vao=gl.createVertexArray(),frame=gl.createFramebuffer()
  gl.bindVertexArray(vao)
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER,mesh.data,gl.STATIC_DRAW)
  for(const [i,n,at] of [[0,3,0],[1,3,3],[2,1,6]]){
    gl.enableVertexAttribArray(i)
    gl.vertexAttribPointer(i,n,gl.FLOAT,false,vehicleStride*4,at*4)
  }
  gl.bindVertexArray(null)
  const tex=gl.TEXTURE_2D
  gl.activeTexture(gl.TEXTURE7)
  const image=gl.createTexture()
  gl.bindTexture(tex,image)
  gl.texStorage2D(tex,1,gl.RGBA8,tw,th)
  gl.texParameteri(tex,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
  gl.activeTexture(gl.TEXTURE0)
  gl.bindFramebuffer(gl.FRAMEBUFFER,frame)
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,tex,image,0)
  const depth=gl.createRenderbuffer()
  gl.bindRenderbuffer(gl.RENDERBUFFER,depth)
  gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,tw,th)
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth)
  gl.bindFramebuffer(gl.FRAMEBUFFER,null)
  const draw=link(vertex,fragment),blend=link(screen,composite)
  const loc=(name:string)=>gl.getUniformLocation(draw,name)
  const tile=loc('tile'),pose=loc('pose'),speed=loc('speed'),clock=loc('time')
  const camera=loc('camera'),sun=loc('sun'),observer=loc('observer'),base=loc('cityBase')
  const range=loc('near'),trail=loc('wake'),mirror=loc('mirrored'),plane=loc('plane')
  const size=gl.getUniformLocation(blend,'size'),opacity=gl.getUniformLocation(blend,'opacity')
  const offset=gl.getUniformLocation(blend,'offset'),river=gl.getUniformLocation(blend,'river')
  gl.useProgram(draw)
  gl.uniform1i(loc('cityDepth'),6)
  gl.useProgram(blend)
  gl.uniform1i(gl.getUniformLocation(blend,'model'),7)
  gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
  return (actors:Vehicle[],view:number[],eye:number[],cityBase:number,light:number[],seconds:number,w:number,h:number,region:number[]=full,near:number[]=[50,0])=>{
    const visible=actors.map(v=>bounds(v,view,eye,region,w,h,near[0])).filter(v=>v!==undefined)
      .sort((a,b)=>b.depth-a.depth)
    for(const {rect,v,depth} of visible){
      const [x,y,W,H]=rect
      const tiles=v.air?1:2
      // Supersample each axis independently. A long horizontal trail must
      // not reduce the vertical resolution of the cabin or its reflection.
      const width=Math.min(tw,4*W),height=Math.min(th/tiles,4*H)
      gl.bindFramebuffer(gl.FRAMEBUFFER,frame)
      gl.viewport(0,0,width,height)
      gl.enable(gl.SCISSOR_TEST)
      gl.scissor(0,0,width,tiles*height)
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
      gl.disable(gl.SCISSOR_TEST)
      gl.enable(gl.DEPTH_TEST)
      gl.enable(gl.BLEND)
      gl.useProgram(draw)
      gl.uniform4fv(camera,view)
      gl.uniform4fv(observer,eye)
      gl.uniform1f(base,cityBase)
      gl.uniform2fv(range,near)
      gl.uniform4fv(sun,light)
      gl.uniform4f(tile,region[0]+x/w*region[2],region[1]+y/h*region[3],W/w*region[2],H/h*region[3])
      gl.uniform4f(pose,v.x,v.h,v.z,v.yaw)
      gl.uniform1f(speed,v.speed)
      gl.uniform2f(plane,v.size??0,v.climb??0)
      if(v.wake)gl.uniform4fv(trail,v.wake)
      gl.uniform1f(clock,seconds)
      gl.bindVertexArray(vao)
      if(!v.air){
        gl.viewport(0,height,width,height)
        gl.uniform1i(mirror,1)
        gl.drawArrays(gl.TRIANGLES,0,mesh.hullCount)
        gl.viewport(0,0,width,height)
      }
      gl.uniform1i(mirror,0)
      const last=mesh.data.length/vehicleStride
      const [start,end]=v.size?[mesh.plane,last]:v.air?[mesh.split,mesh.plane]:[0,mesh.split]
      gl.drawArrays(gl.TRIANGLES,start,end-start)
      gl.bindVertexArray(null)
      gl.disable(gl.DEPTH_TEST)
      gl.bindFramebuffer(gl.FRAMEBUFFER,null)
      gl.viewport(x,y,W,H)
      gl.useProgram(blend)
      gl.uniform2f(size,width/tw,height/th)
      gl.uniform1f(opacity,v.alpha)
      gl.uniform4f(river,view[1]*w/(depth*region[2]*W),v.air?0:view[2]*h/(depth*region[3]*H),1-light[2],seconds)
      gl.uniform2f(offset,width>2*W?width/(4*W*tw):0,height>2*H?height/(4*H*th):0)
      gl.drawArrays(gl.TRIANGLES,0,3)
      gl.disable(gl.BLEND)
    }
    gl.viewport(0,0,w,h)
    return visible.map(o=>o.rect)
  }
}
