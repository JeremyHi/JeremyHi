import {vehicles,vehicleStride} from './vehicles'
import type {Vehicle} from './traffic'
import {screen,projection} from './harbor'

const vertex=`#version 300 es
layout(location=0) in vec3 pos;
layout(location=1) in vec3 normal;
layout(location=2) in float material;
${projection}
uniform vec4 tile, pose;
out vec3 local, surface, projection;
flat out int part;
void main(){
  float s=sin(pose.w),c=cos(pose.w);
  mat2 turn=mat2(c,-s,s,c);
  projection=projectPoint(pose.xyz+vec3((turn*pos.xz).x,pos.y,(turn*pos.xz).y));
  float depth=projection.z;
  gl_Position=vec4((projection.xy-tile.xy*depth)*2./tile.zw-depth,depth-100.,depth);
  part=int(material);
  surface=normal;
  surface.xz=turn*normal.xz;
  local=pos;
}`
const fragment=`#version 300 es
precision highp float;
uniform highp sampler2D cityDepth;
uniform vec4 camera,sun;
uniform float time, speed, cityBase;
uniform vec3 wake;
in vec3 local, surface, projection;
flat in int part;
out vec4 color;
void main(){
  vec2 uv=projection.xy/projection.z;
  uv.y=(uv.y-cityBase)/(1.-cityBase);
  if(uv.y>0. && texture(cityDepth,uv).r<gl_FragCoord.z)discard;
  float day=sun.z;
  if(part==9){
    // Two diverging ridges with a broken propeller wash between them.
    float aft=-local.z-11., edge=abs(local.x);
    vec3 bend=clamp(vec3(aft/15.)-vec3(0.,1.,2.),0.,1.);
    float wash=abs(local.x-dot(bend,wake-vec3(0.,wake.xy)));
    float drive=smoothstep(.3,5.5,speed);
    float pulse=sin(.74*aft-3.*time+cos(local.x*2.))+.6*sin(aft*2.1+time+local.x);
    float front=smoothstep(-24.,-10.,aft);
    float trail=1.-smoothstep(2.,47.*sqrt(drive)+10.,aft);
    float ridge=abs(wash-(3.6+.22*aft+.36*pulse));
    float foam=sqrt(drive)*front*trail*(.62*exp(-ridge*ridge*.38)+
      .32*(1.-smoothstep(.3,3.6+.06*max(aft,0.),abs(wash-2.9-.5*pulse))));
    float shade=(1.-smoothstep(3.,7.,edge+.43*pulse))*(1.-smoothstep(11.,15.,abs(local.z)));
    // Break the warm saloon reflection toward the eye over the nearby water.
    float reflection=(1.-smoothstep(3.,15.,edge+.84*pulse))*(1.-smoothstep(8.,15.,abs(local.z)));
    float light=reflection*max(0.,.46+.37*pulse)*(1.-day);
    float alpha=clamp(.48*shade+foam+.26*light,0.,.93);
    vec3 tint=mix(vec3(.24,.35,.46),vec3(.85,.94,1.),day);
    color=vec4(.048*shade+foam*tint+vec3(.42,.26,.13)*light,alpha);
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
  bool pane=part==2;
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
    vec3 glass=vec3(.052,.119,.19)+vec3(.13,.22,.28)*max(0.,N.y);
    glass+=pow(direct,16.)*vec3(.83,.74,.53);
    if(part==2){
      float blind=.59+.36*fract(sin(floor((local.x+local.z)*.66)*1.31)*37.);
      glass=mix(vec3(1.,.78,.45)*blind,glass,day);
    }
    col=mix(vec3(.059,.082,.1),glass,bar);
  }
  if(part>=4&&part<=6){
    col=part==4?vec3(1.,.09,.03):part==5?vec3(.06,1.,.47):vec3(1.,.93,.68);
    if(part==4&&local.z<0.)col*=.29+.71*step(.82,fract(time*1.1));
  }
  vec3 haze=mix(vec3(.1,.155,.24)+sun.w*.25,vec3(.73,.82,.92),day);
  color=vec4(mix(col,haze,1.-exp(-projection.z*.00016)),1.);
}`

const composite=`#version 300 es
precision highp float;
uniform sampler2D model;
uniform vec2 size;
uniform vec2 offset;
uniform float opacity;
uniform vec4 river; // waterline, height in patch units, night, wave time
in vec2 uv;
out vec4 color;
void main(){
  vec2 p=uv*size;
  vec2 d=vec2(offset);
  vec4 paint=.25*(texture(model,p+d)+texture(model,p-d)+
    texture(model,p+vec2(d.x,-d.y))+texture(model,p+vec2(-d.x,d.y)));
  if(river.y>0. && uv.y<river.x){
    // Reflect the actual saloon lights below the twin hulls. Wider, broken
    // strokes toward the eye approximate rays scattered by the short waves.
    float t=(river.x-uv.y)/river.y;
    float chop=sin(47.*t+2.6*river.w+sin(uv.x*38.))+.53*sin(18.*t-3.*river.w);
    vec2 q=vec2(uv.x+.012*chop,river.x+(.48*t+.17*chop)*river.y);
    vec4 reflected=texture(model,clamp(q,.002,.998)*size);
    float strength=(1.-paint.a)*(.24+.34*river.z)*(1.-smoothstep(.04,1.,t));
    paint+=reflected*strength;
  }
  color=paint*opacity;
}`

type Rect=[number,number,number,number]
const full:Rect=[0,0,1,1]
const tw=1024,th=512

// Crop tightly around the projected vehicle, including its wake. Supersample
// this patch instead of allocating another full-resolution city framebuffer.
function bounds(v:Vehicle,view:number[],eye:number[],region:number[],w:number,h:number){
  const [angle,fx,fy,water]=view,[left,bottom,width,height]=region
  const s=Math.sin(angle-v.yaw),c=Math.cos(angle-v.yaw)
  const x=v.x-eye[0],z=v.z-eye[2],up=v.h-eye[1]
  const tilt=Math.sin(eye[3]),level=Math.cos(eye[3])
  const forward=z*Math.sin(angle)-x*Math.cos(angle)
  const depth=forward*level+up*tilt
  if(depth<65)return
  const line=water+fy*(up*level-forward*tilt)/depth
  const across=x*Math.sin(angle)+z*Math.cos(angle)
  let l=w,r=0,b=h,t=0
  const span=v.air?6:27
  for(const u of [-span,span])for(const f of v.air?[-8,6]:[-70,16]){
    const along=forward-u*c+f*s
    for(const y of v.air?[-2,3]:[-12,11]){
      const d=Math.max(50,along*level+(up+y)*tilt)
      const X=(.5+fx*(across+u*s+f*c)/d-left)*w/width
      const Y=(water+fy*((up+y)*level-along*tilt)/d-bottom)*h/height
      l=Math.min(l,Math.floor(X)-1)
      r=Math.max(r,Math.ceil(X)+1)
      b=Math.min(b,Math.floor(Y)-1)
      t=Math.max(t,Math.ceil(Y)+1)
    }
  }
  l=Math.max(l,0);r=Math.min(w,r);b=Math.max(b,0);t=Math.min(h,t)
  if(l>=r||b>=t)return
  return {rect:[l,b,r-l,t-b] as Rect,depth,line,v}
}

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
  const trail=loc('wake')
  const size=gl.getUniformLocation(blend,'size'),opacity=gl.getUniformLocation(blend,'opacity')
  const offset=gl.getUniformLocation(blend,'offset'),river=gl.getUniformLocation(blend,'river')
  gl.useProgram(draw)
  gl.uniform1i(loc('cityDepth'),6)
  gl.useProgram(blend)
  gl.uniform1i(gl.getUniformLocation(blend,'model'),7)
  gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
  return (actors:Vehicle[],view:number[],eye:number[],cityBase:number,light:number[],seconds:number,w:number,h:number,region:number[]=full)=>{
    const visible=actors.map(v=>bounds(v,view,eye,region,w,h)).filter(v=>v!==undefined)
      .sort((a,b)=>b.depth-a.depth)
    for(const {rect,v,depth,line} of visible){
      const [x,y,W,H]=rect
      const scale=Math.min(4,tw/W,th/H)
      const width=Math.floor(W*scale),height=Math.floor(H*scale)
      gl.bindFramebuffer(gl.FRAMEBUFFER,frame)
      gl.viewport(0,0,width,height)
      gl.enable(gl.SCISSOR_TEST)
      gl.scissor(0,0,width,height)
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
      gl.disable(gl.SCISSOR_TEST)
      gl.enable(gl.DEPTH_TEST)
      gl.enable(gl.BLEND)
      gl.useProgram(draw)
      gl.uniform4fv(camera,view)
      gl.uniform4fv(observer,eye)
      gl.uniform1f(base,cityBase)
      gl.uniform4fv(sun,light)
      gl.uniform4f(tile,region[0]+x/w*region[2],region[1]+y/h*region[3],W/w*region[2],H/h*region[3])
      gl.uniform4f(pose,v.x,v.h,v.z,v.yaw)
      gl.uniform1f(speed,v.speed)
      if(v.wake)gl.uniform3fv(trail,v.wake)
      gl.uniform1f(clock,seconds)
      gl.bindVertexArray(vao)
      const start=v.air?mesh.split:0
      gl.drawArrays(gl.TRIANGLES,start,v.air?mesh.data.length/vehicleStride-start:mesh.split)
      gl.bindVertexArray(null)
      gl.disable(gl.DEPTH_TEST)
      gl.bindFramebuffer(gl.FRAMEBUFFER,null)
      gl.viewport(x,y,W,H)
      gl.useProgram(blend)
      gl.uniform2f(size,width/tw,height/th)
      gl.uniform1f(opacity,v.alpha)
      const level=((line-region[1])*h/region[3]-y)/H
      gl.uniform4f(river,level,v.air?0:12*view[2]*h/(depth*region[3]*H),1-light[2],seconds)
      gl.uniform2f(offset,scale>=3.99?1/tw:0,scale>=3.99?1/th:0)
      gl.drawArrays(gl.TRIANGLES,0,3)
      gl.disable(gl.BLEND)
    }
    gl.viewport(0,0,w,h)
    return visible.map(o=>o.rect)
  }
}
