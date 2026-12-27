import {pierEye} from './river'
import {vesselPass} from './vessel-pass'
import type {Vehicle} from './traffic'
import type {Crop} from './zoom'
import {city,stride} from './city'
import {bridge} from './bridge'
import {railPass} from './rail-pass'
import type {Train} from './trains'
import {screen,project,shadow,building,sky,finish} from './harbor'

export function renderer(gl:WebGL2RenderingContext,rows:number[][]){
  const full=[0,0,1,1],reflection=[0,0,1,1]
  let eye=pierEye,cityBase=0
  let cw=0,ch=0,roomTime=0
  function link(v:string,f:string){
    const p=gl.createProgram()!
    for(const [type,source] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]] as const){
      const shader=gl.createShader(type)!
      gl.shaderSource(shader,source)
      gl.compileShader(shader)
      gl.attachShader(p,shader)
      gl.deleteShader(shader)
    }
    gl.linkProgram(p)
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p)+' '+gl.getAttachedShaders(p)?.map(s=>gl.getShaderInfoLog(s)))
    return p
  }
  function program(v:string,f:string){
    const p=link(v,f)
    const camera=gl.getUniformLocation(p,'camera'),sun=gl.getUniformLocation(p,'sun')
    const observer=gl.getUniformLocation(p,'observer'),base=gl.getUniformLocation(p,'cityBase')
    const atlas=gl.getUniformLocation(p,'useDetail')
    const mirror=gl.getUniformLocation(p,'mirror'),water=gl.getUniformLocation(p,'riverScale')
    const clock=gl.getUniformLocation(p,'waveTime'),rooms=gl.getUniformLocation(p,'roomTime')
    const crop=gl.getUniformLocation(p,'region'),size=gl.getUniformLocation(p,'skySize')
    gl.useProgram(p)
    gl.uniform1i(gl.getUniformLocation(p,'occluders'),1)
    gl.uniform1i(gl.getUniformLocation(p,'cityDepth'),6)
    gl.uniform1i(gl.getUniformLocation(p,'mirroredCity'),8)
    gl.uniform1i(gl.getUniformLocation(p,'stone'),2)
    gl.uniform1i(gl.getUniformLocation(p,'office'),3)
    gl.uniform1i(gl.getUniformLocation(p,'clouds'),4)
    gl.uniform1i(gl.getUniformLocation(p,'detailMap'),5)
    return (view:number[],light:number[],seconds=0,region=full)=>{
      gl.useProgram(p)
      const reflected=region===reflection
      if(atlas)gl.uniform1i(atlas,+(!reflected&&hasDetail))
      if(mirror)gl.uniform1i(mirror,+reflected)
      if(water)gl.uniform2f(water,reflection[3],gl.canvas.height)
      if(crop)gl.uniform4fv(crop,region)
      if(size)gl.uniform2f(size,cw,ch)
      if(observer)gl.uniform4fv(observer,eye)
      if(base)gl.uniform1f(base,reflected?0:cityBase)
      gl.uniform4fv(camera,view)
      gl.uniform4fv(sun,light)
      if(clock)gl.uniform1f(clock,seconds)
      if(rooms)gl.uniform1f(rooms,roomTime)
    }
  }
  const air=program(screen,sky), towers=program(project,building), resolve=program(screen,finish)
  const depthOnly=`#version 300 es
    precision highp float;
    void main(){}`
  const cast=program(shadow,depthOnly),surface=program(project,depthOnly)
  const mesh=city(rows),crossing=bridge()
  const cityCount=mesh.length/stride,total=cityCount+crossing.length/stride
  let count=cityCount
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER,mesh.byteLength+crossing.byteLength,gl.STATIC_DRAW)
  gl.bufferSubData(gl.ARRAY_BUFFER,0,mesh)
  gl.bufferSubData(gl.ARRAY_BUFFER,mesh.byteLength,crossing)
  for(const [location,size,offset] of [[0,3,0],[1,2,3],[2,4,5],[3,1,9],[4,2,10]]){
    gl.enableVertexAttribArray(location)
    gl.vertexAttribPointer(location,size,gl.FLOAT,false,stride*4,offset*4)
  }
  const maxSize=Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE),gl.getParameter(gl.MAX_RENDERBUFFER_SIZE))
  const ext=gl.getExtension('EXT_texture_filter_anisotropic')
  const anisotropy=ext?gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT):1
  const tex=gl.TEXTURE_2D
  function texture(unit:number){
    gl.activeTexture(gl.TEXTURE0+unit)
    const map=gl.createTexture()!
    gl.bindTexture(tex,map)
    for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(tex,axis,gl.CLAMP_TO_EDGE)
    return map
  }
  // One texel is sufficient for inactive samplers. In particular, a visit at
  // noon doesn't allocate or fetch an entire night texture (and vice versa).
  const materials=new Map<number,WebGLTexture>()
  let hasDetail=false
  function upload(unit:number,image?:ImageBitmap){
    if(unit===5)hasDetail=!!image
    const old=materials.get(unit)
    if(old)gl.deleteTexture(old)
    materials.set(unit,texture(unit))
    if(image){
      // Filter wall albedo and night radiance in linear light. The sky and
      // river store independent scalar masks rather than display colors.
      const format=unit===4?gl.RGBA8:gl.SRGB8_ALPHA8
      gl.texStorage2D(tex,Math.floor(Math.log2(image.width))+1,format,image.width,image.height)
      gl.texSubImage2D(tex,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,image)
      gl.texParameteri(tex,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
      if(ext)gl.texParameterf(tex,ext.TEXTURE_MAX_ANISOTROPY_EXT,anisotropy)
      gl.generateMipmap(tex)
    }else gl.texStorage2D(tex,1,gl.RGBA8,1,1)
    gl.activeTexture(gl.TEXTURE0)
  }
  upload(2)
  upload(3)
  upload(5)
  function framebuffer(){
    const frame=gl.createFramebuffer()!
    gl.bindFramebuffer(gl.FRAMEBUFFER,frame)
    return frame
  }
  function validate(){
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Incomplete skyline framebuffer')
  }
  const shadows=framebuffer()
  const shadowSize=innerWidth>760?4096:2048
  const shadowMap=texture(1)
  gl.texStorage2D(tex,1,gl.DEPTH_COMPONENT24,shadowSize,shadowSize)
  gl.texParameteri(tex,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
  gl.texParameteri(tex,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE)
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,tex,shadowMap,0)
  gl.drawBuffers([gl.NONE])
  gl.readBuffer(gl.NONE)
  validate()

  // Cache the lower resolution view of undersides and lights seen from
  // the water. The vehicle pass mirrors moving hulls separately.
  const mirrorFrame=framebuffer(),mirrorColor=texture(8),mirrorDepth=gl.createRenderbuffer()
  gl.bindRenderbuffer(gl.RENDERBUFFER,mirrorDepth)
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,tex,mirrorColor,0)
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,mirrorDepth)
  let mw=0,mh=0
  function reflect(view:number[],light:number[],seconds:number,quality:number){
    const {width,height}=gl.canvas
    // Change the crop as the horizon moves, never the allocation per frame.
    reflection[3]=Math.min(1,view[3]-view[2]*Math.tan(eye[3])+.04)
    const scale=Math.min(.54*(quality||1),Math.sqrt(510000/(width*height)),maxSize/Math.max(width,height))
    const w=Math.max(1,Math.round(width*scale)),h=Math.max(1,Math.round(height*scale*.68))
    gl.activeTexture(gl.TEXTURE8)
    gl.bindFramebuffer(gl.FRAMEBUFFER,mirrorFrame)
    if(mw!==w||mh!==h){
      mw=w;mh=h
      gl.texImage2D(tex,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
      gl.bindRenderbuffer(gl.RENDERBUFFER,mirrorDepth)
      gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h)
      validate()
    }
    gl.viewport(0,0,mw,mh)
    air(view,light,seconds,reflection)
    gl.drawArrays(gl.TRIANGLES,0,3)
    skyline(view,light,seconds,reflection)
    gl.invalidateFramebuffer(gl.FRAMEBUFFER,[gl.DEPTH_ATTACHMENT])
    gl.bindFramebuffer(gl.FRAMEBUFFER,null)
    gl.generateMipmap(tex)
    gl.activeTexture(gl.TEXTURE0)
  }

  // Keep the same Z buffer for the moving pass. Towers and bridge cables
  // can obscure aircraft without redrawing the 775 buildings each frame.
  const cityFrame=framebuffer(),depth=texture(6)
  gl.texParameteri(tex,gl.TEXTURE_MIN_FILTER,gl.NEAREST)
  gl.texParameteri(tex,gl.TEXTURE_MAG_FILTER,gl.NEAREST)
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,tex,depth,0)
  const image=texture(0)
  gl.texParameteri(tex,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,tex,image,0)
  gl.bindFramebuffer(gl.FRAMEBUFFER,null)
  let previousLight:number[]|undefined
  let traffic:ReturnType<typeof vesselPass>|undefined
  let railway:ReturnType<typeof railPass>|undefined
  let trains:Train[]=[]
  let previous:[number,number,number,number][]=[]
  let actors:Vehicle[]=[]
  function prepareTraffic(rail=false){
    traffic??=vesselPass(gl,link)
    if(rail)railway??=railPass(gl,link)
  }
  function overlay(view:number[],light:number[],seconds:number){
    if(count===total&&trains.length)railway?.(trains,eye,view,light)
    if(actors.length)prepareTraffic()
    previous=traffic?.(actors,view,eye,cityBase,light,seconds,gl.canvas.width,gl.canvas.height)??[]
  }
  // Early depth rejection keeps the expensive window shader off hidden
  // elevations. The prepass uses the exact same projection, including zoom.
  function skyline(view:number[],light:number[],seconds:number,region=full){
    gl.enable(gl.DEPTH_TEST)
    gl.clear(gl.DEPTH_BUFFER_BIT)
    gl.colorMask(false,false,false,false)
    surface(view,light,seconds,region)
    gl.drawArrays(gl.TRIANGLES,0,count)
    gl.colorMask(true,true,true,true)
    gl.depthFunc(gl.EQUAL)
    towers(view,light,seconds,region)
    gl.drawArrays(gl.TRIANGLES,0,count)
    gl.depthFunc(gl.LESS)
    gl.disable(gl.DEPTH_TEST)
  }
  function draw(view:number[],light:number[],seconds:number,next:Vehicle[],position=pierEye,quality=0,rail:Train[]=[]){
    actors=next
    trains=rail
    eye=position
    // The other three shots look west from the original Pier 1 longitude
    // or beyond it. Skip the eastern bank and suspension span there.
    const visible=eye[0]>pierEye[0]?total:cityCount
    if(visible!==count){count=visible;previousLight=undefined}
    cityBase=eye===pierEye?view[3]:0
    const {width,height}=gl.canvas
    const bottom=Math.round(height*cityBase)
    if(light[0]>0&&previousLight!==light){
      gl.bindFramebuffer(gl.FRAMEBUFFER,shadows)
      gl.viewport(0,0,shadowSize,shadowSize)
      gl.enable(gl.DEPTH_TEST)
      gl.clear(gl.DEPTH_BUFFER_BIT)
      cast(view,light)
      gl.drawArrays(gl.TRIANGLES,0,count)
      gl.disable(gl.DEPTH_TEST)
    }
    previousLight=light
    roomTime=Math.floor(Date.now()/15000)*15%86400
    // The direct view uses its own mip chain for window glow at night.
    const pixels=shadowSize===4096?15500000:7200000
    const scale=Math.min(quality||2,Math.sqrt(pixels/(width*(height-bottom))),maxSize/Math.max(width,height-bottom))
    const W=Math.floor(width*scale),H=Math.floor((height-bottom)*scale)
    gl.bindFramebuffer(gl.FRAMEBUFFER,cityFrame)
    if(cw!==W||ch!==H){
      cw=W;ch=H
      gl.texImage2D(tex,0,gl.RGBA,cw,ch,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
      gl.activeTexture(gl.TEXTURE6)
      gl.texImage2D(tex,0,gl.DEPTH_COMPONENT24,cw,ch,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null)
      gl.activeTexture(gl.TEXTURE0)
      validate()
    }
    gl.viewport(0,0,cw,ch)
    air(view,light)
    gl.drawArrays(gl.TRIANGLES,0,3)
    skyline(view,light,seconds)
    gl.bindFramebuffer(gl.FRAMEBUFFER,null)
    gl.generateMipmap(tex)
    reflect(view,light,seconds,quality)
    gl.viewport(0,0,width,height)
    resolve(view,light,seconds)
    gl.drawArrays(gl.TRIANGLES,0,3)
    overlay(view,light,seconds)
  }
  // Restore only the previous vehicle rectangles above the animated river.
  function waves(view:number[],light:number[],seconds:number,next:Vehicle[],rail:Train[]=[]){
    actors=next
    // In the high view the entire rail deck falls below the optical
    // horizon, so the regular river scissor also restores the train pixels.
    trains=rail
    const {width,height}=gl.canvas
    gl.enable(gl.SCISSOR_TEST)
    const shore=Math.ceil(height*(view[3]-view[2]*Math.tan(eye[3])))
    gl.scissor(0,0,width,shore)
    resolve(view,light,seconds)
    gl.drawArrays(gl.TRIANGLES,0,3)
    for(const [x,y,w,h] of previous){
      const bottom=Math.max(y,shore)
      if(y+h<=bottom)continue
      gl.scissor(x,bottom,w,y+h-bottom)
      gl.drawArrays(gl.TRIANGLES,0,3)
    }
    gl.disable(gl.SCISSOR_TEST)
    overlay(view,light,seconds)
  }
  // Borrow the default framebuffer for one synchronous crop. The full city
  // texture and shadows remain untouched. Restore before the next composite.
  // Resolve four coverage samples at thin zoomed edges without multiplying
  // the whole viewport allocation. Temporary color + depth stay <= 24 MiB
  // (12 MiB on phones) and are released after the synchronous crop.
  function zoomCity(view:number[],light:number[],seconds:number,{W,H,region}:Crop){
    const paint=()=>{
      air(view,light,seconds,region)
      gl.drawArrays(gl.TRIANGLES,0,3)
      skyline(view,light,seconds,region)
    }
    if(gl.getParameter(gl.MAX_SAMPLES)>=4){
      const resolved=framebuffer(),image=gl.createRenderbuffer()
      const frame=framebuffer(),color=gl.createRenderbuffer(),z=gl.createRenderbuffer()
      const w=Math.min(W,innerWidth>760?1024:768),h=Math.min(H,innerWidth>760?672:448)
      try{
        gl.bindFramebuffer(gl.FRAMEBUFFER,resolved)
        gl.bindRenderbuffer(gl.RENDERBUFFER,image)
        gl.renderbufferStorage(gl.RENDERBUFFER,gl.RGBA8,w,h)
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,image)
        const complete=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE
        gl.bindFramebuffer(gl.FRAMEBUFFER,frame)
        gl.bindRenderbuffer(gl.RENDERBUFFER,color)
        gl.renderbufferStorageMultisample(gl.RENDERBUFFER,4,gl.RGBA8,w,h)
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,color)
        gl.bindRenderbuffer(gl.RENDERBUFFER,z)
        gl.renderbufferStorageMultisample(gl.RENDERBUFFER,4,gl.DEPTH_COMPONENT24,w,h)
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,z)
        if(complete&&gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE){
          for(let y=0;y<H;y+=h)for(let x=0;x<W;x+=w){
            gl.bindFramebuffer(gl.FRAMEBUFFER,frame)
            gl.viewport(-x,-y,W,H)
            paint()
            // WebGL requires identical bounds and formats for MSAA resolves.
            // Only a single-sampled tile can move to the destination offset.
            const u=Math.min(W-x,w),v=Math.min(H-y,h)
            gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,resolved)
            gl.blitFramebuffer(0,0,u,v,0,0,u,v,gl.COLOR_BUFFER_BIT,gl.NEAREST)
            gl.bindFramebuffer(gl.READ_FRAMEBUFFER,resolved)
            gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,null)
            gl.blitFramebuffer(0,0,u,v,x,y,x+u,y+v,gl.COLOR_BUFFER_BIT,gl.NEAREST)
          }
          return
        }
      }finally{
        gl.bindFramebuffer(gl.FRAMEBUFFER,null)
        gl.deleteFramebuffer(resolved)
        gl.deleteRenderbuffer(image)
        gl.deleteFramebuffer(frame)
        gl.deleteRenderbuffer(color)
        gl.deleteRenderbuffer(z)
      }
    }
    gl.viewport(0,0,W,H)
    paint()
  }
  function detail(view:number[],light:number[],seconds:number,crop:Crop,target:CanvasRenderingContext2D){
    const {W,H,region}=crop
    const canvas=gl.canvas as HTMLCanvasElement
    if(gl.isContextLost()||!gl.getContextAttributes()?.depth)throw Error('No depth buffer')
    try{
      zoomCity(view,light,seconds,crop)
      if(actors.length)traffic?.(actors,view,eye,cityBase,light,seconds,W,H,
        [region[0],view[3]+region[1]*(1-view[3]),region[2],region[3]*(1-view[3])])
      target.drawImage(canvas,0,canvas.height-H,W,H,0,0,W,H)
    }finally{
      gl.disable(gl.DEPTH_TEST)
      gl.viewport(0,0,canvas.width,canvas.height)
      resolve(view,light,seconds)
      gl.drawArrays(gl.TRIANGLES,0,3)
      overlay(view,light,seconds)
    }
  }
  return {draw,upload,waves,detail,prepareTraffic}
}
