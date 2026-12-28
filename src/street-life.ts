import type {Sees} from './visibility'
import type {Route} from './island-mesh'
import {projection} from './harbor'

// Animated geometry draws against the cached city depth. At rest only the
// resolve and moving objects repeat, never the static island or its shadows.
const vs=`#version 300 es
layout(location=0) in vec3 pos;
layout(location=1) in vec3 tint;
out vec3 color;
${projection}
void main(){
  vec3 p=projectPoint(pos);
  gl_Position=vec4(p.xy*2.-p.z,p.z-2.*near.x,p.z);
  color=tint;
}`
const fs=`#version 300 es
precision highp float;
uniform sampler2D sceneDepth;
uniform vec2 size;
uniform float day;
in vec3 color;
out vec4 result;
void main(){
  if(gl_FragCoord.z>texture(sceneDepth,gl_FragCoord.xy/size).r+.000001)discard;
  result=vec4(color*(.34+.66*day),1.);
}`
export function activity(gl:WebGL2RenderingContext,link:(v:string,f:string)=>WebGLProgram,sees:Sees){
  let program:WebGLProgram|undefined,vao:WebGLVertexArrayObject|null=null,buffer:WebGLBuffer|null=null
  const mesh:number[]=[]
  const palette=[0x253b51,0x933e2b,0x426754,0xb18454,0x2c2e37,0xe3d9bd]
  return (eye:number[],view:number[],near:number[],seconds:number,day:number,cells:IterableIterator<{routes:Route[]}>):boolean=>{
    if(eye[1]>95)return false
    mesh.length=0
    let count=0
    cellsLoop:for(const {routes} of cells)for(const [x,z,X,Z,width,reverse] of routes){
      // Reject distant road segments before computing lengths or animation.
      if(Math.min(x,X)>eye[0]+125||Math.max(x,X)<eye[0]-125||
         Math.min(z,Z)>eye[2]+125||Math.max(z,Z)<eye[2]-125)continue
      const length=Math.hypot(X-x,Z-z)
      if(Math.hypot(eye[0]-(x+X)/2,eye[2]-(z+Z)/2)>125+length/2)continue
      const dx=(X-x)/length,dz=(Z-z)/length
      for(let j=0;j<Math.min(8,Math.ceil(length/16));j++){
        const seed=Math.abs(Math.round(x*3+z*9+j*71)),side=seed%2?1:-1
        const car=j===0&&z>1350&&width>=7
        const phase=(seconds*(car?6:.56+.04*(seed%5))/length+seed*.133)%1
        const progress=car?(reverse?1-phase:phase):1-Math.abs(phase-0.5)*2
        const off=car?(reverse?-1:1)*width*.23:side*(width*.5+1.8)
        const a=x+(X-x)*progress+dz*off,b=z+(Z-z)*progress-dx*off
        if(Math.hypot(a-eye[0],b-eye[2])>135)continue
        if(count++>=72)break cellsLoop
        const r=car?2.5:.65
        if(!sees(a-r,2.6,b-r,a+r,4.6,b+r))continue
        function box(u:number,h:number,w:number,l:number,rise:number,depth:number,tint:number){
          const corners=Array.from({length:8},(_,i)=>{
            const U=u+((i&1)-.5)*l,W=w+(((i>>1)&1)-.5)*depth
            return [a+dx*U+dz*W,2.67+h+((i>>2)-.5)*rise,b+dz*U-dx*W]
          })
          for(const [i,k,m,n,f] of [[0,1,5,4,.8],[2,3,7,6,.96],[0,2,6,4,.72],[1,3,7,5,.9],[4,5,7,6,1]])
            for(const p of [i,k,m,i,m,n])mesh.push(...corners[p],(tint>>16)*f/255,((tint>>8)&255)*f/255,(tint&255)*f/255)
        }
        if(car){
          box(0,.53,0,4.4,.77,1.83,seed%3?0x394252:0xeaa923)
          box(0,1.14,0,2.59,.62,1.61,0x344459)
          for(const end of [-1,1])for(const edge of [-1,1])box(end*1.44,.32,edge*.87,.61,.62,.22,0x17181c)
        }else{
          const step=.21*Math.sin(seconds*6+seed),coat=palette[Math.floor(seed/5)%palette.length]
          const skin=seed%2?0x9a6446:0xd3a080
          const limb=(u:number,y:number,w:number,U:number,Y:number,W:number,r:number,R:number,tint:number)=>{
            for(let i=0;i<6;i++){
              const angle=i*Math.PI/3
              for(const k of [0,1,3,0,3,2]){
                const q=angle+(k%2)*Math.PI/3,s=Math.cos(q),t=Math.sin(q)
                const along=(k>1?U:u)+s*(k>1?R:r)*.74,side=(k>1?W:w)+t*(k>1?R:r)
                const f=(.82+.16*s)/255
                mesh.push(a+along*dx+side*dz,2.67+(k>1?Y:y),b+along*dz-side*dx,(tint>>16)*f,((tint>>8)&255)*f,(tint&255)*f)
              }
            }
          }
          limb(0,.79,0,0,1.35,0,.17,.25,coat)
          limb(0,1.35,0,0,1.48,0,.25,.1,coat)
          limb(0,1.48,0,0,1.69,0,.08,.135,skin)
          limb(0,1.66,0,0,1.79,0,.14,.02,0x31231d)
          for(const sign of [-1,1]){
            const u=step*sign,w=.105*sign
            limb(0,.87,w,u*.55,.45,w,.103,.084,0x242931)
            limb(u*.55,.45,w,u,.07,w,.084,.063,0x242931)
            box(u,.05,w,.2,.1,.13,0x1b2026)
            limb(0,1.35,w*2,-u*.55,1.08,w*2.4,.085,.063,coat)
            limb(-u*.55,1.08,w*2.4,-u,.84,w*2.4,.066,.047,coat)
          }
        }
      }
    }
    // A pedestrian outside the frustum now can walk into it later. Keep
    // the overlay clock alive even when this frame has no visible mesh.
    if(!mesh.length)return count>0
    if(!program){
      program=link(vs,fs);vao=gl.createVertexArray();buffer=gl.createBuffer()
      gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
      for(const i of [0,1]){
        gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,i*12)
      }
    }
    gl.useProgram(program)
    gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(mesh),gl.STREAM_DRAW)
    gl.uniform4fv(gl.getUniformLocation(program,'camera'),view)
    gl.uniform4fv(gl.getUniformLocation(program,'observer'),eye)
    gl.uniform2fv(gl.getUniformLocation(program,'near'),near)
    gl.uniform1f(gl.getUniformLocation(program,'day'),day)
    gl.uniform1i(gl.getUniformLocation(program,'sceneDepth'),6)
    gl.uniform2f(gl.getUniformLocation(program,'size'),gl.canvas.width,gl.canvas.height)
    gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST)
    gl.drawArrays(gl.TRIANGLES,0,mesh.length/6)
    gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(null)
    return true
  }
}
