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
  // Reuse the stream buffer. Far figures need only four sides per limb.
  let mesh=new Float32Array(0)
  const rings=[4,7].map(n=>Array.from({length:n},(_,i)=>{
    const a=i*Math.PI*2/n
    return [Math.cos(a),Math.sin(a)]
  }))
  const corners=new Float32Array(24)
  const faces=[[0,1,5,4,.8],[2,3,7,6,.96],[0,2,6,4,.72],[1,3,7,5,.9],[4,5,7,6,1]]
  const order=[0,1,3,0,3,2],boxOrder=[0,1,2,0,2,3]
  // 17 seven-sided tapered segments and at most four five-face boxes.
  const reserve=6*(17*7*6+4*5*6)
  const skinTones=[0x885037,0xe4b18a,0xb87951,0x654030,0xd09876]
  const hair=[0x291b18,0x553422,0x19181f,0x967049,0x77726a]
  const trousers=[0x182232,0x46403c,0x24384e,0x232326]
  const palette=[0x253b51,0x933e2b,0x426754,0xb18454,0x2c2e37,0xe3d9bd]
  return (eye:number[],view:number[],near:number[],seconds:number,day:number,cells:IterableIterator<{routes:Route[]}>,hour:number):boolean=>{
    if(eye[1]>95)return false
    let at=0
    const rush=hour>=7&&hour<10||hour>=11.5&&hour<14||hour>=16&&hour<19
    const spacing=rush?14:hour>=22||hour<6?22:15
    function vertex(x:number,y:number,z:number,tint:number,light:number){
      mesh[at++]=x;mesh[at++]=y;mesh[at++]=z
      mesh[at++]=(tint>>16)*light;mesh[at++]=((tint>>8)&255)*light;mesh[at++]=(tint&255)*light
    }
    let count=0,visible=0
    cellsLoop:for(const {routes} of cells)for(const [x,z,X,Z,width,reverse] of routes){
      // Reject distant road segments before computing lengths or animation.
      if(Math.min(x,X)>eye[0]+125||Math.max(x,X)<eye[0]-125||
         Math.min(z,Z)>eye[2]+125||Math.max(z,Z)<eye[2]-125)continue
      const length=Math.hypot(X-x,Z-z)
      if(Math.hypot(eye[0]-(x+X)/2,eye[2]-(z+Z)/2)>125+length/2)continue
      const dx=(X-x)/length,dz=(Z-z)/length
      for(let j=0;j<Math.min(8,Math.ceil(length/(z<=1350?spacing:16)));j++){
        const seed=Math.abs(Math.round(x*3+z*9+j*71)),side=seed%2?1:-1
        const car=j===0&&z>1350&&width>=7
        // A pair shares a speed and a route, with slightly staggered steps.
        const pair=z<=1350&&j%4===1&&rush&&seed%3!==0
        const pace=pair?Math.abs(Math.round(x*3+z*9+(j-1)*71)):seed
        const speed=1.10+.075*(pace%6)
        const phase=(seconds*(car?6:speed*.5)/length+pace*.133)%1
        const progress=car?(reverse?1-phase:phase):1-Math.abs(phase-0.5)*2
        const off=car?(reverse?-1:1)*width*.23:(pair?-side:side)*(width*.5+(pair?2.38:1.65)+.06*(pace%3))
        const a=x+(X-x)*progress+dz*off,b=z+(Z-z)*progress-dx*off
        const distance=Math.hypot(a-eye[0],b-eye[2])
        if(distance>135)continue
        if(count++>=72)break cellsLoop
        const r=car?2.5:.65
        if(!sees(a-r,2.6,b-r,a+r,4.6,b+r))continue
        if(visible++>=48)break cellsLoop
        if(at+reserve>mesh.length){
          const larger=new Float32Array(Math.max(2*reserve,mesh.length*2))
          larger.set(mesh);mesh=larger
        }
        const ground=z<=1350?2.42:2.67
        const height=car?1:.9+(seed%13)*.014
        function box(u:number,h:number,w:number,l:number,rise:number,depth:number,tint:number){
          for(let i=0;i<8;i++){
            const U=u+((i&1)-.5)*l,W=w+(((i>>1)&1)-.5)*depth
            corners[3*i]=a+dx*U+dz*W
            corners[3*i+1]=ground+height*(h+((i>>2)-.5)*rise)
            corners[3*i+2]=b+dz*U-dx*W
          }
          for(const face of faces)for(const k of boxOrder){
            const p=3*face[k]
            vertex(corners[p],corners[p+1],corners[p+2],tint,face[4]/255)
          }
        }
        if(car){
          box(0,.53,0,4.4,.77,1.83,seed%3?0x394252:0xeaa923)
          box(0,1.14,0,2.59,.62,1.61,0x344459)
          for(const end of [-1,1])for(const edge of [-1,1])box(end*1.44,.32,edge*.87,.61,.62,.22,0x17181c)
        }else{
          const close=distance<38,ring=rings[close?1:0]
          const dir=phase<.5?1:-1
          const cycle=seconds*speed*4.52+seed,bob=.018*Math.cos(2*cycle)
          const step=.265*Math.sin(cycle)*dir
          const coat=palette[Math.floor(seed/5)%palette.length],pants=trousers[seed%4]
          const skin=skinTones[seed%5],collar=hair[Math.floor(seed/7)%hair.length]
          const widthScale=.85+.045*(seed%8)
          function limb(u:number,y:number,w:number,U:number,Y:number,W:number,r:number,R:number,tint:number){
            for(let i=0;i<ring.length;i++)for(const k of order){
              const q=ring[(i+k%2)%ring.length],radius=(k>1?R:r)*widthScale
              const along=(k>1?U:u)+q[0]*radius*.78,side=(k>1?W:w)+q[1]*radius
              vertex(a+along*dx+side*dz,ground+height*(k>1?Y:y),b+along*dz-side*dx,tint,(.81+.18*q[0])/255)
            }
          }
          const lean=.042*dir
          limb(0,.76+bob,0,lean,1.32+bob,0,.18,.237,coat)
          limb(lean,1.32+bob,0,lean,1.47+bob,0,.237,.082,coat)
          limb(lean,1.47+bob,0,lean*1.6,1.64+bob,0,.074,.112,skin)
          limb(lean*1.6,1.64+bob,0,lean,1.76+bob,0,.115,.044,collar)
          if(close){
            limb(lean,1.76+bob,0,lean,1.774+bob,0,.044,0,collar)
            if(seed%3===0)box(-.15*dir,1.15+bob,0,.18,.416,.32,0x262c38)
            if(seed%4===0)box(lean,1.446+bob,0,.212,.079,.295,0x99482b)
          }
          for(const sign of [-1,1]){
            const u=step*sign,w=.093*sign*widthScale
            const swing=Math.max(0,Math.cos(cycle)*sign),lift=.12*swing
            const knee=u*.49+dir*(.043+.13*swing)
            limb(0,.86+bob,w,knee,.46+lift*.31,w,.104,.078,pants)
            limb(knee,.46+lift*.31,w,u,.077+lift,w,.078,.056,pants)
            box(u+.048*dir,.052+lift,w,.26,.105,.125,0x191e26)
            const elbow=lean-u*.45-.066*dir,hand=lean-u*.81+.071*dir
            limb(lean,1.35+bob,w*2,elbow,1.075+bob,w*2.46,.083,.065,coat)
            limb(elbow,1.075+bob,w*2.46,hand,.86+bob+lift*.4,w*2.38,.065,.049,coat)
            if(close)limb(hand,.86+bob+lift*.4,w*2.38,hand,.76+bob+lift*.4,w*2.38,.049,.035,skin)
          }
        }
      }
    }
    // A pedestrian outside the frustum now can walk into it later. Keep
    // the overlay clock alive even when this frame has no visible mesh.
    if(!at)return count>0
    if(!program){
      program=link(vs,fs);vao=gl.createVertexArray();buffer=gl.createBuffer()
      gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
      for(const i of [0,1]){
        gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,i*12)
      }
    }
    gl.useProgram(program)
    gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
    gl.bufferData(gl.ARRAY_BUFFER,mesh,gl.STREAM_DRAW,0,at)
    gl.uniform4fv(gl.getUniformLocation(program,'camera'),view)
    gl.uniform4fv(gl.getUniformLocation(program,'observer'),eye)
    gl.uniform2fv(gl.getUniformLocation(program,'near'),near)
    gl.uniform1f(gl.getUniformLocation(program,'day'),day)
    gl.uniform1i(gl.getUniformLocation(program,'sceneDepth'),6)
    gl.uniform2f(gl.getUniformLocation(program,'size'),gl.canvas.width,gl.canvas.height)
    gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST)
    gl.drawArrays(gl.TRIANGLES,0,at/6)
    gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(null)
    return true
  }
}
