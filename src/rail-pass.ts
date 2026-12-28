import {axis,brooklynPortal,mid} from './bridge'
import {projection} from './harbor'
import type {Train} from './trains'

// One immutable car profile, ten instances per train. The car centre
// follows the bridge grade. Bogies, roof and couplers share its transform.
const vertex=`#version 300 es
layout(location=0) in vec3 local;
layout(location=1) in float material;
${projection}
uniform vec2 rail,origin;
uniform vec3 run;
flat out int car,part;
out vec3 p;
void main(){
  car=gl_InstanceID;
  part=int(material);
  p=local;
  float center=run.x+(4.5-float(car))*18.55*run.z;
  float t=center+p.x*run.z;
  float height=44.-.000019*t*t+p.y;
  vec2 q=origin+rail*t+vec2(-rail.y,rail.x)*(run.y+p.z);
  vec3 clip=projectPoint(vec3(q.x,height,q.y));
  gl_Position=vec4(clip.xy*2.-clip.z,clip.z-2.*near.x,clip.z);
  // Cars past the Brooklyn anchorage have left the model.
  if(center>${brooklynPortal}.)gl_Position=vec4(0.,0.,2.,1.);
}`
const fragment=`#version 300 es
precision highp float;
uniform highp sampler2D cityDepth;
uniform vec2 pixels;
uniform vec4 sun;
in vec3 p;
flat in int car,part;
out vec4 color;
float band(float x,float a,float b,float fw){
  return smoothstep(a-fw,a+fw,x)*(1.-smoothstep(b-fw,b+fw,x));
}
void main(){
  // Test against the actual tower, road and truss depths, including on zoom.
  if(textureLod(cityDepth,gl_FragCoord.xy/pixels,0.).r<gl_FragCoord.z)discard;
  float day=sun.z,y=p.y;
  vec2 fw=max(fwidth(p.xy)*.48,vec2(.001));
  vec3 light=mix(vec3(.14,.19,.29)+sun.w*.19,vec3(.94,.97,1.),day);
  vec3 metal=vec3(.82,.845,.87)*light;
  vec3 col=metal;
  if(part==0){
    float bay=mod(p.x+8.76,4.38);
    float door=band(bay,.18,1.57,fw.x);
    float seam=band(bay,.83,.91,fw.x);
    float rib=cos(y*72.)*(1.-smoothstep(.01,.09,fw.y));
    col*=.77+rib*.09+.14*door-.39*seam+.12*sin(2.9*y);
    float pane=max(band(bay,1.91,4.02,fw.x)-.7*band(bay,2.92,3.01,fw.x),
      max(band(bay,.31,.72,fw.x),band(bay,1.03,1.43,fw.x)));
    float window=pane*band(y,1.64,2.84,fw.y);
    float lit=.86+.13*cos(float(car)*23.+floor((p.x+8.76)/4.38)*14.);
    float seed=fract(sin(floor(p.x/.63)+float(car)*17.)*188.73);
    float seat=abs(fract(p.x/.63)-.5);
    float rider=band(y,1.43,2.12+.5*seed,fw.y)*(1.-smoothstep(.18,.4+fw.x,seat));
    vec3 glass=mix(vec3(1.,.86,.61)*lit,vec3(.082,.157,.222)+.086*sin(p.x*.9),day);
    glass*=1.-rider*.57*step(.46,seed);
    glass+=vec3(.24,.32,.4)*day*band(y,2.52,2.82,fw.y);
    float gasket=band(y,1.55,2.92,fw.y)*band(bay,1.82,4.11,fw.x);
    col=mix(col*(1.-.64*gasket),glass,window);
    col*=1.-.36*band(y,3.01,3.13,fw.y)-.2*band(y,.7,.94,fw.y);
    col+=metal*.18*band(y,3.3,3.46,fw.y);
  }else if(part==1){
    col*=.81+.125*cos(p.z*2.);
  }else if(part==2){
    col=light*vec3(.105,.127,.147);
  }else if(part==3){
    col*=.52;
    col=mix(col,vec3(.018,.049,.073),band(y,1.7,3.,fw.y));
    if((car==0&&p.x>0.)||(car==9&&p.x<0.)){
      float r=length(vec2(abs(p.z)-1.06,y-1.28));
      vec3 lamp=car==0?vec3(1.,.98,.79):vec3(1.,.063,.017);
      col+=lamp*(1.-smoothstep(.13,.29+fw.y,r)+.32*exp(-3.8*r));
    }
  }
  color=vec4(col,1.);
}`

export const railShaders=[vertex,fragment] as const

export function railPass(gl:WebGL2RenderingContext,link:(vert:string,frag:string)=>WebGLProgram){
  const data:number[]=[]
  function body(x:number,length:number,width:number,base:number,top:number,part:number){
    const ring=(y:number)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*length/2,y,b*width/2])
    const b=ring(base),t=ring(top)
    function quad(i:number,j:number,k:number,l:number,pts:number[][],m:number){
      for(const index of [i,j,k,i,k,l])data.push(...pts[index],m)
    }
    for(let i=0;i<4;i++){
      const j=(i+1)%4
      quad(0,1,2,3,[b[i],b[j],t[j],t[i]],part===0&&i%2?3:part)
    }
    quad(0,1,2,3,t,part===2?2:1)
    quad(0,1,2,3,b,2)
  }
  body(0,18,3.03,.7,3.47,0)
  body(0,17.96,2.78,3.46,3.69,1)
  body(0,18.55,1.85,.45,.72,2)
  for(const x of [-6,6]){
    body(x,3.05,2.61,.02,.73,2)
    body(x,3.4,2.04,3.69,3.91,1)
  }
  const vao=gl.createVertexArray()
  gl.bindVertexArray(vao)
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW)
  for(const i of [0,1]){
    gl.enableVertexAttribArray(i)
    gl.vertexAttribPointer(i,i?1:3,gl.FLOAT,false,16,i*12)
  }
  gl.bindVertexArray(null)
  const program=link(vertex,fragment)
  const loc=(name:string)=>gl.getUniformLocation(program,name)
  const range=loc('near'),eye=loc('observer'),lens=loc('camera'),sun=loc('sun'),run=loc('run'),size=loc('pixels')
  gl.useProgram(program)
  gl.uniform1i(loc('cityDepth'),6)
  gl.uniform2fv(loc('rail'),axis)
  gl.uniform2fv(loc('origin'),mid)
  return (trains:Train[],observer:number[],view:number[],light:number[],near:number[])=>{
    gl.useProgram(program)
    gl.uniform4fv(eye,observer)
    gl.uniform2fv(range,near)
    gl.uniform4fv(lens,view)
    gl.uniform4fv(sun,light)
    gl.uniform2f(size,gl.canvas.width,gl.canvas.height)
    gl.bindVertexArray(vao)
    gl.clear(gl.DEPTH_BUFFER_BIT)
    gl.enable(gl.DEPTH_TEST)
    for(const train of trains){
      gl.uniform3f(run,train.along,train.track,train.direction)
      gl.drawArraysInstanced(gl.TRIANGLES,0,data.length/4,10)
    }
    gl.disable(gl.DEPTH_TEST)
    gl.bindVertexArray(null)
  }
}
