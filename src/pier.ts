import type {Crop} from './zoom'
import {city,stride} from './city'
import {screen,project,shadow,building,sky,finish} from './harbor'

export function renderer(gl:WebGL2RenderingContext,rows:number[][]){
  const full=[0,0,1,1]
  let cw=0,ch=0
  function program(v:string,f:string){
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
    const camera=gl.getUniformLocation(p,'camera'),sun=gl.getUniformLocation(p,'sun')
    const atlas=gl.getUniformLocation(p,'useDetail')
    const clock=gl.getUniformLocation(p,'waveTime')
    const crop=gl.getUniformLocation(p,'region'),size=gl.getUniformLocation(p,'skySize')
    gl.useProgram(p)
    gl.uniform1i(gl.getUniformLocation(p,'occluders'),1)
    gl.uniform1i(gl.getUniformLocation(p,'stone'),2)
    gl.uniform1i(gl.getUniformLocation(p,'office'),3)
    gl.uniform1i(gl.getUniformLocation(p,'clouds'),4)
    gl.uniform1i(gl.getUniformLocation(p,'detailMap'),5)
    return (view:number[],light:number[],seconds=0,region=full)=>{
      gl.useProgram(p)
      if(atlas)gl.uniform1i(atlas,+(region!==full&&hasDetail))
      if(crop)gl.uniform4fv(crop,region)
      if(size)gl.uniform2f(size,cw,ch)
      gl.uniform4fv(camera,view)
      gl.uniform4fv(sun,light)
      if(clock)gl.uniform1f(clock,seconds)
    }
  }
  const air=program(screen,sky), towers=program(project,building), resolve=program(screen,finish)
  const cast=program(shadow,`#version 300 es
    precision highp float;
    void main(){}`)
  const mesh=city(rows)
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER,mesh,gl.STATIC_DRAW)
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

  const cityFrame=framebuffer(),image=texture(0),depth=gl.createRenderbuffer()
  gl.texParameteri(tex,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,tex,image,0)
  gl.bindRenderbuffer(gl.RENDERBUFFER,depth)
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth)
  gl.bindFramebuffer(gl.FRAMEBUFFER,null)
  let previousLight:number[]|undefined
  function draw(view:number[],light:number[],seconds:number){
    const {width,height}=gl.canvas
    const bottom=Math.round(height*view[3])
    if(light[0]>0&&previousLight!==light){
      gl.bindFramebuffer(gl.FRAMEBUFFER,shadows)
      gl.viewport(0,0,shadowSize,shadowSize)
      gl.enable(gl.DEPTH_TEST)
      gl.clear(gl.DEPTH_BUFFER_BIT)
      cast(view,light)
      gl.drawArrays(gl.TRIANGLES,0,mesh.length/stride)
      gl.disable(gl.DEPTH_TEST)
    }
    previousLight=light
    // Resolve the detailed skyline independently of the water. Keep the
    // resulting mip chain available for rough reflections in the final pass.
    const pixels=shadowSize===4096?15500000:7200000
    const scale=Math.min(2,Math.sqrt(pixels/(width*(height-bottom))),maxSize/Math.max(width,height-bottom))
    const W=Math.floor(width*scale),H=Math.floor((height-bottom)*scale)
    gl.bindFramebuffer(gl.FRAMEBUFFER,cityFrame)
    if(cw!==W||ch!==H){
      cw=W;ch=H
      gl.texImage2D(tex,0,gl.RGBA,cw,ch,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
      gl.bindRenderbuffer(gl.RENDERBUFFER,depth)
      gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,cw,ch)
      validate()
    }
    gl.viewport(0,0,cw,ch)
    air(view,light)
    gl.drawArrays(gl.TRIANGLES,0,3)
    gl.enable(gl.DEPTH_TEST)
    gl.clear(gl.DEPTH_BUFFER_BIT)
    towers(view,light)
    gl.drawArrays(gl.TRIANGLES,0,mesh.length/stride)
    gl.disable(gl.DEPTH_TEST)
    gl.invalidateFramebuffer(gl.FRAMEBUFFER,[gl.DEPTH_ATTACHMENT])
    gl.bindFramebuffer(gl.FRAMEBUFFER,null)
    gl.generateMipmap(tex)
    gl.viewport(0,0,width,height)
    resolve(view,light,seconds)
    gl.drawArrays(gl.TRIANGLES,0,3)
  }
  // Only the river changes between solar updates. The preserved front image
  // and mipmapped skyline remain in place while we shade the water below it.
  function waves(view:number[],light:number[],seconds:number){
    const {width,height}=gl.canvas
    gl.enable(gl.SCISSOR_TEST)
    gl.scissor(0,0,width,Math.round(height*view[3]))
    resolve(view,light,seconds)
    gl.drawArrays(gl.TRIANGLES,0,3)
    gl.disable(gl.SCISSOR_TEST)
  }
  // Borrow the default framebuffer for one synchronous crop. The full city
  // texture and shadows remain untouched. Restore before the next composite.
  function detail(view:number[],light:number[],seconds:number,crop:Crop,target:CanvasRenderingContext2D){
    const {W,H,region}=crop
    const canvas=gl.canvas as HTMLCanvasElement
    if(gl.isContextLost()||!gl.getContextAttributes()?.depth)throw Error('No depth buffer')
    try{
      gl.viewport(0,0,W,H)
      air(view,light,seconds,region)
      gl.drawArrays(gl.TRIANGLES,0,3)
      gl.enable(gl.DEPTH_TEST)
      gl.clear(gl.DEPTH_BUFFER_BIT)
      towers(view,light,seconds,region)
      gl.drawArrays(gl.TRIANGLES,0,mesh.length/stride)
      target.drawImage(canvas,0,canvas.height-H,W,H,0,0,W,H)
    }finally{
      gl.disable(gl.DEPTH_TEST)
      gl.viewport(0,0,canvas.width,canvas.height)
      resolve(view,light,seconds)
      gl.drawArrays(gl.TRIANGLES,0,3)
    }
  }
  return {draw,upload,waves,detail}
}
