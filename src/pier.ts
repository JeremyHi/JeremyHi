import {trace} from './trace.ts'
import {phoneCityHold} from './phone'
import {queue,type mobileLimits} from './mobile'
import {island,islandShaders} from './island'
import {district,districtShaders} from './district'
import {pierEye,crop} from './river'
import {vesselPass,vesselShaders} from './vessel-pass'
import type {Vehicle} from './traffic'
import type {Crop} from './zoom'
import {city,downtown} from './city'
import {pack,packedStride,stride} from './mesh'
import {frustum,plan,shaft,materialTiles,sliceSelection,visibility} from './visibility'
import type {Selection,Sees} from './visibility'
import {styleTable} from './shells'
import type {CityModel} from './shells'
import {axis,bridge,mid} from './bridge'
import {railPass,railShaders} from './rail-pass'
import {carPass,carShaders} from './car-pass'
import {solid} from './solid'
import type {Train} from './trains'
import {screen,project,shadow,walls,movingWalls,solids,sky,finish,planVertex,planFragment,probeFragment,probeSize,wideExtent,nearExtent} from './harbor'

function shaderPrograms(gl:WebGL2RenderingContext){
  // Asking for a program's status waits for its compiler. Start every
  // program before asking about the first so the driver can overlap them.
  const started=new Map<string,WebGLProgram>()
  function begin(v:string,f:string){
    const p=gl.createProgram()!
    for(const [type,source] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]] as const){
      const shader=gl.createShader(type)!
      gl.shaderSource(shader,source)
      gl.compileShader(shader)
      gl.attachShader(p,shader)
      gl.deleteShader(shader)
    }
    gl.linkProgram(p)
    started.set(v+f,p)
    return p
  }
  const depthOnly=`#version 300 es
    precision highp float;
    void main(){}`
  // Queue the first camera move and its vehicles while the full wall
  // program is linking. Reuse these handles when each pass is first needed.
  const sources=[
    [project,walls],[project,solids],[project,movingWalls],
    [screen,sky],[screen,finish],[shadow,depthOnly],[project,depthOnly],
    [planVertex,planFragment],[screen,probeFragment],
    ...vesselShaders,railShaders,carShaders,districtShaders,islandShaders
  ] as const
  for(const [v,f] of sources)begin(v,f)
  return {started,begin,depthOnly}
}

// Submit while scene data downloads. LINK_STATUS and uniform lookups can
// synchronously wait several seconds for the first cold desktop driver link.
export async function preparePrograms(gl:WebGL2RenderingContext,active:()=>boolean){
  const programs=shaderPrograms(gl)
  const parallel=gl.getExtension('KHR_parallel_shader_compile')
  if(parallel){
    gl.flush()
    const pending=[...programs.started.values()]
    while(pending.length){
      await new Promise<void>(resolve=>setTimeout(resolve,16))
      if(!active()||gl.isContextLost())throw Error('Lost skyline context')
      while(pending.length&&gl.getProgramParameter(pending[0],parallel.COMPLETION_STATUS_KHR))pending.shift()
    }
  }
  return programs
}

// Build CPU data independently of GL completion. Yield between large steps
// so the opening page can still handle input on a cold visit.
export async function prepareCity(model:CityModel,paint:number[],compact=false){
  const yieldTask=()=>new Promise<void>(resolve=>setTimeout(resolve,0))
  // One buffer holds the city and then the Manhattan Bridge, both sorted into
  // tiles. Each pass draws only the tiles that reach its own view.
  const landmarks=city(model),span=bridge()
  await yieldTask()
  const blocks=downtown(model)
  await yieldTask()
  const baseMap=solid([blocks],[landmarks,span]),visible=visibility(plan(blocks,stride,[model.ground.land,model.ground.deck]))
  await yieldTask()
  const town=materialTiles(pack([landmarks,blocks,paint]),compact),crossing=materialTiles(pack([span]),compact)
  const cityCount=town.data.byteLength/packedStride
  const mesh={boxes:new Float32Array([...town.boxes,...crossing.boxes]),
    first:new Int32Array([...town.first,...crossing.first.map(v=>v+cityCount)]),count:new Int32Array([...town.count,...crossing.count])}
  return {model,baseMap,visible,town,crossing,mesh,cityCount}
}

export function renderer(gl:WebGL2RenderingContext,programs:ReturnType<typeof shaderPrograms>,
  geometry:Awaited<ReturnType<typeof prepareCity>>,invalidate=()=>{},phone?:ReturnType<typeof mobileLimits>){
  const {model,baseMap,visible,town,crossing,mesh,cityCount}=geometry
  const full=[0,0,1,1],reflection=[0,0,1,1]
  let eye=pierEye,cityBase=0
  // Solar map centres: the whole city, then the blocks nearest the lens.
  const downtownFocus=[[-900,100,920],[-760,95,430]],bridgeFocus=[[-300,100,700],[560,60,620]]
  let focus=downtownFocus,marches=30,near=[50,0]
  let cw=0,ch=0,roomTime=0,localHour=12
  const {started,begin,depthOnly}=programs
  function link(v:string,f:string){
    const p=started.get(v+f)??begin(v,f)
    started.delete(v+f)
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p)+' '+gl.getAttachedShaders(p)?.map(s=>gl.getShaderInfoLog(s)))
    return p
  }
  function program(v:string,f:string){
    const p=link(v,f)
    const camera=gl.getUniformLocation(p,'camera'),sun=gl.getUniformLocation(p,'sun')
    const observer=gl.getUniformLocation(p,'observer'),base=gl.getUniformLocation(p,'cityBase')
    const steps=gl.getUniformLocation(p,'marches')
    const wide=gl.getUniformLocation(p,'wideFocus'),tight=gl.getUniformLocation(p,'nearFocus')
    const planes=gl.getUniformLocation(p,'near')
    const mirror=gl.getUniformLocation(p,'mirror'),water=gl.getUniformLocation(p,'riverScale')
    const clock=gl.getUniformLocation(p,'waveTime'),rooms=gl.getUniformLocation(p,'roomTime')
    const crop=gl.getUniformLocation(p,'region'),size=gl.getUniformLocation(p,'skySize')
    gl.useProgram(p)
    const units:Record<string,number>={occluders:1,scan:2,bump:3,clouds:4,sharp:5,cityDepth:6,
      plan:8,planColor:9,mirroredCity:10,styles:11,horizons:12}
    for(const name in units)gl.uniform1i(gl.getUniformLocation(p,name),units[name])
    return Object.assign((view:number[],light:number[],seconds=0,region:number[]=full)=>{
      gl.useProgram(p)
      const reflected=region===reflection
      if(steps)gl.uniform1i(steps,reflected?7:marches)
      if(wide)gl.uniform3fv(wide,focus[0])
      if(tight)gl.uniform3fv(tight,focus[1])
      if(planes)gl.uniform2fv(planes,near)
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
    },{program:p})
  }
  const air=program(screen,sky), resolve=program(screen,finish)
  const cast=program(shadow,depthOnly),surface=program(project,depthOnly)
  const survey=link(planVertex,planFragment),probe=link(screen,probeFragment)
  // All three variants are already linked when the first flight starts.
  const towers=program(project,walls),movingTowers=program(project,movingWalls)
  const structures=program(project,solids)
  const softSun=gl.getUniformLocation(towers.program,'softSun')
  const softStructures=gl.getUniformLocation(structures.program,'softSun')
  function shade(seen:Selection,view:number[],light:number[],seconds:number,region:number[],soft:boolean,moving=false){
    structures(view,light,seconds,region)
    gl.uniform1i(softStructures,+soft)
    submitRange(seen,0,town.split)
    submitRange(seen,cityCount,cityCount+crossing.split)
    if(moving)movingTowers(view,light,seconds,region)
    else{
      towers(view,light,seconds,region)
      gl.uniform1i(softSun,+soft)
    }
    submitRange(seen,town.split,cityCount)
    submitRange(seen,cityCount+crossing.split,Infinity)
  }
  let inMotion=false
  let strips=0,strip=0
  const closeMap=gl.getUniformLocation(cast.program,'close')
  const run=queue(phone?.loads??Infinity)
  const shops=district(gl,link,visible,invalidate,run,phone?.shops)
  const north=island(gl,link,visible,invalidate,run,phone?.mesh)
  const hit=(x:number,y:number,z:number,r=2.6)=>baseMap.hit(x,y,z,r)||north.hit(x,y,z,r)
  const obstacles={hit,clearance(x:number,y:number,z:number){
    for(const r of [4,8,16,32,64])if(hit(x,y,z,r)||hit(x,y-r,z,2)||hit(x,y+r,z,2))return r/2
    return 64
  }}
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER,town.data.byteLength+crossing.data.byteLength,gl.STATIC_DRAW)
  gl.bufferSubData(gl.ARRAY_BUFFER,0,town.data)
  gl.bufferSubData(gl.ARRAY_BUFFER,town.data.byteLength,crossing.data)
  const batch=gl.getExtension('WEBGL_multi_draw')
  function submitRange(seen:Selection,lo:number,hi:number){
    const range=sliceSelection(seen,lo,hi)
    if(!range)return
    const {starts,counts}=seen,{i,n}=range
    if(batch)batch.multiDrawArraysWEBGL(gl.TRIANGLES,starts,i,counts,i,n)
    else for(let k=i;k<i+n;k++)gl.drawArrays(gl.TRIANGLES,starts[k],counts[k])
    range.restore()
  }
  function submit({starts,counts}:Selection){
    if(!starts.length)return
    if(batch)batch.multiDrawArraysWEBGL(gl.TRIANGLES,starts,0,counts,0,starts.length)
    else starts.forEach((start,i)=>gl.drawArrays(gl.TRIANGLES,start,counts[i]))
  }
  for(const [location,size,type,normalized,offset] of [[0,3,gl.FLOAT,0,0],[1,2,gl.FLOAT,0,12],
    [2,1,gl.SHORT,1,20],[3,2,gl.UNSIGNED_BYTE,0,22],[4,4,gl.UNSIGNED_SHORT,0,24]]){
    gl.enableVertexAttribArray(location)
    gl.vertexAttribPointer(location,size,type,!!normalized,packedStride,offset)
  }
  const maxSize=Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE),gl.getParameter(gl.MAX_RENDERBUFFER_SIZE))
  const ext=gl.getExtension('EXT_texture_filter_anisotropic')
  const anisotropy=ext?gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT):1
  // Very oblique masonry can otherwise cost 16 texture taps per layer.
  // A separate sampler preserves the full still/zoom filtering on arrival.
  const motionSampler=ext&&anisotropy>4?gl.createSampler():null
  if(ext&&motionSampler){
    gl.samplerParameteri(motionSampler,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
    gl.samplerParameterf(motionSampler,ext.TEXTURE_MAX_ANISOTROPY_EXT,4)
  }
  const tex=gl.TEXTURE_2D
  function texture(unit:number){
    gl.activeTexture(gl.TEXTURE0+unit)
    const map=gl.createTexture()!
    gl.bindTexture(tex,map)
    for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(tex,axis,gl.CLAMP_TO_EDGE)
    return map
  }
  // The sky and river store independent scalar masks. The façade scans hold
  // eight 512px layers: relative colour on the left, relief on the right.
  const stack=gl.TEXTURE_2D_ARRAY,cell=512
  const materials=new Map<number,WebGLTexture>()
  async function upload(unit:number,image:ImageBitmap){
    if(unit===4){
      const old=materials.get(unit)
      if(old)gl.deleteTexture(old)
      materials.set(unit,texture(unit))
      gl.texStorage2D(tex,Math.floor(Math.log2(image.width))+1,gl.RGBA8,image.width,image.height)
      gl.texSubImage2D(tex,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,image)
      gl.texParameteri(tex,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
      if(ext)gl.texParameterf(tex,ext.TEXTURE_MAX_ANISOTROPY_EXT,anisotropy)
      gl.generateMipmap(tex)
      gl.activeTexture(gl.TEXTURE0)
      return
    }
    const layers=image.height/cell
    const halves=await Promise.all([0,1].map(i=>createImageBitmap(image,i*cell,0,cell,image.height)))
    for(const [i,half] of halves.entries()){
      gl.activeTexture(gl.TEXTURE2+i)
      gl.bindTexture(stack,gl.createTexture())
      gl.texStorage3D(stack,10,gl.RGBA8,cell,cell,layers)
      gl.texSubImage3D(stack,0,0,0,0,cell,cell,layers,gl.RGBA,gl.UNSIGNED_BYTE,half)
      gl.texParameteri(stack,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
      if(ext)gl.texParameterf(stack,ext.TEXTURE_MAX_ANISOTROPY_EXT,anisotropy)
      gl.generateMipmap(stack)
      half.close()
    }
    gl.activeTexture(gl.TEXTURE0)
  }
  // One row of finishes per surveyed building.
  texture(11)
  gl.texStorage2D(tex,1,gl.RGBA32F,5,model.styles.length)
  gl.texSubImage2D(tex,0,0,0,5,model.styles.length,gl.RGBA,gl.FLOAT,styleTable(model))
  for(const f of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(tex,f,gl.NEAREST)
  function framebuffer(){
    const frame=gl.createFramebuffer()!
    gl.bindFramebuffer(gl.FRAMEBUFFER,frame)
    return frame
  }
  function validate(){
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Incomplete skyline framebuffer')
  }
  // Chrome falls back to drawing on the CPU when it has no usable GPU. Keep
  // the live scene there, with smaller maps, shorter rays and no extra
  // samples, rather than seconds per frame.
  const info=gl.getExtension('WEBGL_debug_renderer_info')
  const software=/swiftshader|llvmpipe|softpipe|software|basic render/i.test(String(gl.getParameter(info?info.UNMASKED_RENDERER_WEBGL:gl.RENDERER)))
  const desktop=!phone&&!software
  // Unit 1 covers the city and river, unit 5 the waterfront blocks.
  const shadows=([[1,desktop?2048:1024],[5,desktop?4096:2048]] as const).map(([unit,size])=>{
    const frame=framebuffer(),map=texture(unit)
    gl.texStorage2D(tex,1,gl.DEPTH_COMPONENT24,size,size)
    gl.texParameteri(tex,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
    gl.texParameteri(tex,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE)
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,tex,map,0)
    gl.drawBuffers([gl.NONE])
    gl.readBuffer(gl.NONE)
    validate()
    return {frame,size}
  })
  // Roof heights and wall tints seen from above. Drawn once and marched by
  // every reflective pane, so the glass shows its real neighbours.
  {
    const frame=framebuffer(),w=desktop?1792:1152,h=w
    const heights=texture(8)
    gl.texStorage2D(tex,1,gl.DEPTH_COMPONENT24,w,h)
    gl.texParameteri(tex,gl.TEXTURE_MIN_FILTER,gl.NEAREST)
    gl.texParameteri(tex,gl.TEXTURE_MAG_FILTER,gl.NEAREST)
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,tex,heights,0)
    const tints=texture(9)
    gl.texStorage2D(tex,1,gl.RGBA8,w,h)
    gl.texParameteri(tex,gl.TEXTURE_MIN_FILTER,gl.NEAREST)
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,tex,tints,0)
    validate()
    gl.viewport(0,0,w,h)
    gl.enable(gl.DEPTH_TEST)
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
    gl.useProgram(survey)
    gl.drawArrays(gl.TRIANGLES,0,cityCount)
    gl.disable(gl.DEPTH_TEST)
    // Detach the height map before sampling it in the skyline probe pass.
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,tex,null,0)
    const horizons=texture(12)
    gl.texStorage2D(tex,1,gl.RGBA8,probeSize,probeSize)
    gl.texParameteri(tex,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,tex,horizons,0)
    validate()
    gl.viewport(0,0,probeSize,probeSize)
    gl.useProgram(probe)
    gl.uniform1i(gl.getUniformLocation(probe,'plan'),8)
    gl.drawArrays(gl.TRIANGLES,0,3)
    gl.deleteProgram(probe)
    gl.bindFramebuffer(gl.FRAMEBUFFER,null)
    gl.deleteFramebuffer(frame)
    gl.activeTexture(gl.TEXTURE0)
  }

  // Cache the lower resolution view of undersides and lights seen from
  // the water. The vehicle pass mirrors moving hulls separately.
  const mirrorFrame=framebuffer(),mirrorColor=texture(10),mirrorDepth=gl.createRenderbuffer()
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
    gl.activeTexture(gl.TEXTURE10)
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
    skyline(view,light,seconds,reflection,visible.select(mesh,frustum(view,eye,near[0],0,reflection),false,near[1]))
    gl.invalidateFramebuffer(gl.FRAMEBUFFER,[gl.DEPTH_ATTACHMENT])
    gl.bindFramebuffer(gl.FRAMEBUFFER,null)
    gl.generateMipmap(tex)
    gl.activeTexture(gl.TEXTURE0)
  }

  // Keep the same Z buffer for the moving pass. Towers and bridge cables
  // can obscure aircraft without redrawing the city each frame.
  const cityFrame=framebuffer(),depth=texture(6)
  gl.texParameteri(tex,gl.TEXTURE_MIN_FILTER,gl.NEAREST)
  gl.texParameteri(tex,gl.TEXTURE_MAG_FILTER,gl.NEAREST)
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,tex,depth,0)
  const image=texture(0)
  gl.texParameteri(tex,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,tex,image,0)
  gl.bindFramebuffer(gl.FRAMEBUFFER,null)
  let sunlit:number[]|undefined,wideMap='',nearMap=''
  let traffic:ReturnType<typeof vesselPass>|undefined
  let railway:ReturnType<typeof railPass>|undefined
  let trains:Train[]=[]
  let previous:[number,number,number,number][]=[]
  let actors:Vehicle[]=[]
  let street:ReturnType<typeof carPass>|undefined
  let cars:Float32Array=new Float32Array(0),drawn=0
  function prepareTraffic(rail=false){
    traffic??=vesselPass(gl,link)
    if(rail)railway??=railPass(gl,link)
    street??=carPass(gl,program)
  }
  // Ten cars of 18.55 m either side of the reported position.
  function trainBox({along,track}:Train):Parameters<Sees>{
    const ends=[-95,95].map(t=>[mid[0]+(along+t)*axis[0]-track*axis[1],mid[1]+(along+t)*axis[1]+track*axis[0]])
    const [x,X]=ends.map(p=>p[0]).sort((a,b)=>a-b),[z,Z]=ends.map(p=>p[1]).sort((a,b)=>a-b)
    return [x-3,20,z-3,X+3,50,Z+3]
  }
  let busy=false
  function overlay(view:number[],light:number[],seconds:number){
    const {width,height}=gl.canvas,bottom=Math.round(height*cityBase)
    busy=eye!==pierEye&&north.life(eye,view,near,seconds,light[2],localHour)
    const crossings=trains.filter(train=>visible.sees(...trainBox(train)))
    drawn=Number(busy)+cars.length+actors.length+crossings.length
    if(crossings.length)railway?.(crossings,eye,view,light,near)
    else if(cars.length)gl.clear(gl.DEPTH_BUFFER_BIT)
    // Cars on the elevated highway stand above the horizon seen from Pier 1.
    const raised=cars.length?street?.(cars,view,eye,light,[0,bottom,width,height-bottom],full,view[3]-view[2]*Math.tan(eye[3])):undefined
    gl.viewport(0,0,width,height)
    if(actors.length)prepareTraffic()
    previous=traffic?.(actors,view,eye,cityBase,light,seconds,width,height,full,near)??[]
    if(busy)previous.push([0,0,width,height])
    if(raised){
      const [l,b,r,t]=raised.map((v,i)=>Math.max(0,Math.min(1,v))*(i%2?height:width))
      previous.push([Math.floor(l)-1,Math.floor(b)-1,Math.ceil(r-l)+3,Math.ceil(t-b)+3])
    }
  }
  // Early depth rejection keeps the expensive window shader off hidden
  // elevations. The prepass uses the exact same projection, including zoom.
  function skyline(view:number[],light:number[],seconds:number,region=full,seen=visible.select(mesh)){
    gl.enable(gl.DEPTH_TEST)
    gl.clear(gl.DEPTH_BUFFER_BIT)
    gl.colorMask(false,false,false,false)
    surface(view,light,seconds,region)
    submit(seen)
    gl.colorMask(true,true,true,true)
    // Write the cheaper opaque layers against the downtown prepass first.
    // Their depth rejects expensive room shading behind signs and trees.
    if(region===full&&eye!==pierEye){
      shops.draw(view,eye,near,light[2])
      north.draw(view,eye,near,light)
    }
    gl.depthFunc(gl.EQUAL)
    shade(seen,view,light,seconds,region,desktop&&region!==reflection&&(eye===pierEye||region!==full),inMotion&&region===full)
    if(region===full){
      // Only the clear depth still needs atmosphere. Restore the default
      // range before the next shadow, reflection or vehicle pass.
      gl.depthRange(1,1)
      air(view,light)
      gl.drawArrays(gl.TRIANGLES,0,3)
      gl.depthRange(0,1)
    }
    gl.depthFunc(gl.LESS)
    gl.disable(gl.DEPTH_TEST)
  }
  // The fleet is asked for once the view is known, so only streets in sight
  // are ever simulated.
  function draw(view:number[],light:number[],seconds:number,next:Vehicle[],position=pierEye,quality=0,rail:Train[]=[],fleet:(sees:Sees)=>Float32Array,planes=[50,crop(position[1])],roaming=false,hour=12){
    localHour=hour
    actors=next
    trains=rail
    eye=position
    inMotion=quality>0&&eye!==pierEye
    void shops.prefetch(position)
    void north.prefetch(position)
    near=planes
    cityBase=eye===pierEye?view[3]:0
    visible.aim(view,eye,near[0],cityBase)
    cars=fleet(visible.sees)
    // Keep the fine shadow map around the blocks ahead of a free camera. It
    // moves in steps, so most frames reuse it.
    let aim=roaming||eye[0]>pierEye[0]?bridgeFocus:downtownFocus
    if(roaming){
      const reach=260,step=160
      aim=[bridgeFocus[0],[Math.round((eye[0]-Math.cos(view[0])*reach)/step)*step,60,Math.round((eye[2]+Math.sin(view[0])*reach)/step)*step]]
    }
    focus=aim
    // Shorter reflection rays keep the camera moves at the frame rate.
    marches=software?5:desktop?quality&&quality<1.5?16:30:quality&&quality<1.5?12:18
    const {width,height}=gl.canvas
    const bottom=Math.round(height*cityBase)
    if(light[0]>0){
      // Each map is redrawn only when the sun or its own centre moves, from
      // the buildings that can cast into it.
      if(sunlit!==light)wideMap=nearMap=''
      sunlit=light
      const keys=[focus[0].join(),focus[1].join()]
      gl.enable(gl.DEPTH_TEST)
      for(const [i,{frame,size}] of shadows.entries()){
        if(keys[i]===(i?nearMap:wideMap))continue
        cast(view,light)
        gl.bindFramebuffer(gl.FRAMEBUFFER,frame)
        gl.viewport(0,0,size,size)
        gl.clear(gl.DEPTH_BUFFER_BIT)
        gl.uniform1i(closeMap,i)
        submit(visible.select(mesh,shaft(light,focus[i],i?nearExtent:wideExtent),false))
      }
      ;[wideMap,nearMap]=keys
      gl.disable(gl.DEPTH_TEST)
    }
    roomTime=Math.floor(Date.now()/15000)*15%86400
    // The direct view uses its own mip chain for window glow at night.
    const pixels=software?900000:desktop?15500000:phone!.city
    // On phones reuse the viewer's targets even when the motion budget
    // changes. Hardware keeps native size. Software keeps a cheaper hold
    // so CI is not pinned to a full-quality phone framebuffer.
    const fixed=eye!==pierEye&&!!phone
    const hold=phoneCityHold(software)
    const scale=Math.min(fixed?hold:quality||2,Math.sqrt(pixels/(width*(height-bottom))),maxSize/Math.max(width,height-bottom))
    const W=Math.floor(width*scale),H=Math.floor((height-bottom)*scale)
    gl.bindFramebuffer(gl.FRAMEBUFFER,cityFrame)
    if(cw!==W||ch!==H){
      trace?.mark('allocate city targets',{W,H})
      cw=W;ch=H
      gl.texImage2D(tex,0,gl.RGBA,cw,ch,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
      gl.activeTexture(gl.TEXTURE6)
      gl.texImage2D(tex,0,gl.DEPTH_COMPONENT24,cw,ch,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null)
      gl.activeTexture(gl.TEXTURE0)
      validate()
    }
    // Never carry a partial refinement across a move, resize or sun change.
    strips=desktop&&!quality&&eye!==pierEye&&light[0]>0?Math.ceil(cw*ch/650000):0
    strip=0
    gl.viewport(0,0,cw,ch)
    if(quality&&motionSampler){
      gl.bindSampler(2,motionSampler)
      gl.bindSampler(3,motionSampler)
    }
    skyline(view,light,seconds)
    if(quality&&motionSampler){
      gl.bindSampler(2,null)
      gl.bindSampler(3,null)
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER,null)
    gl.generateMipmap(tex)
    // Nothing samples the mirrored city unless there is water in the picture.
    if(visible.river)reflect(view,light,seconds,fixed?hold:quality)
    gl.viewport(0,0,width,height)
    resolve(view,light,seconds)
    gl.drawArrays(gl.TRIANGLES,0,3)
    overlay(view,light,seconds)
    trace?.frame(gl,inMotion)
  }
  // Reuse the settled depth buffer, processing at most one band each frame.
  // Keep the original projection for exact depth equality. The tighter
  // frustum is only for tile rejection. No history buffer or depth writes.
  function refine(view:number[],light:number[],seconds:number){
    const y=Math.floor(strip*ch/strips),end=Math.floor(++strip*ch/strips)
    const part=[0,y/ch,1,(end-y)/ch]
    const seen=visible.select(mesh,frustum(view,eye,near[0],cityBase,part))
    gl.bindFramebuffer(gl.FRAMEBUFFER,cityFrame)
    gl.viewport(0,0,cw,ch)
    gl.enable(gl.SCISSOR_TEST)
    gl.scissor(0,y,cw,end-y)
    gl.enable(gl.DEPTH_TEST)
    gl.depthMask(false)
    gl.depthFunc(gl.EQUAL)
    shade(seen,view,light,seconds,full,true)
    gl.depthMask(true)
    gl.depthFunc(gl.LESS)
    gl.disable(gl.DEPTH_TEST)
    gl.disable(gl.SCISSOR_TEST)
    gl.bindFramebuffer(gl.FRAMEBUFFER,null)
    gl.viewport(0,0,gl.canvas.width,gl.canvas.height)
    if(strip===strips){
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(tex,image)
      gl.generateMipmap(tex)
      resolve(view,light,seconds)
      gl.drawArrays(gl.TRIANGLES,0,3)
      return true
    }
    return false
  }
  // Restore only the previous vehicle rectangles above the animated river.
  function waves(view:number[],light:number[],seconds:number,next:Vehicle[],rail:Train[]=[],fleet=cars){
    // With no water in view and no traffic now or a moment ago, the last
    // frame still stands.
    const updated=strip<strips&&refine(view,light,seconds)
    if(!updated&&!visible.river&&!drawn&&!next.length&&!rail.length&&!fleet.length)return
    actors=next
    cars=fleet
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
    trace?.frame(gl,inMotion)
  }
  // Borrow the default framebuffer for one synchronous crop. The full city
  // texture and shadows remain untouched. Restore before the next composite.
  // Resolve four coverage samples at thin zoomed edges without multiplying
  // the whole viewport allocation. Temporary color + depth stay <= 24 MiB
  // (12 MiB on phones) and are released after the synchronous crop.
  function zoomCity(view:number[],light:number[],seconds:number,{W,H,region}:Crop){
    const paint=(x=0,y=0,w=W,h=H)=>{
      const part=[region[0]+region[2]*x/W,region[1]+region[3]*y/H,region[2]*w/W,region[3]*h/H]
      air(view,light,seconds,region)
      gl.drawArrays(gl.TRIANGLES,0,3)
      skyline(view,light,seconds,region,visible.select(mesh,frustum(view,eye,near[0],cityBase,part)))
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
            paint(x,y,w,h)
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
      gl.clear(gl.DEPTH_BUFFER_BIT)
      if(cars.length)street?.(cars,view,eye,light,[0,0,W,H],region,1)
      if(actors.length)traffic?.(actors,view,eye,cityBase,light,seconds,W,H,
        [region[0],view[3]+region[1]*(1-view[3]),region[2],region[3]*(1-view[3])],near)
      target.drawImage(canvas,0,canvas.height-H,W,H,0,0,W,H)
    }finally{
      gl.disable(gl.DEPTH_TEST)
      gl.viewport(0,0,canvas.width,canvas.height)
      resolve(view,light,seconds)
      gl.drawArrays(gl.TRIANGLES,0,3)
      overlay(view,light,seconds)
      trace?.frame(gl,inMotion)
    }
  }
  return {dispose(){north.dispose();shops.dispose()},prefetch:(p:number[])=>Promise.all([shops.prefetch(p),north.prefetch(p)]),draw,upload,waves,detail,prepareTraffic,obstacles,software}
}
