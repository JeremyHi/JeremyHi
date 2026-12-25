// Sample the illuminated facade band only when the city pass changes.
// Scrolling and ripple frames never read pixels from WebGL.
export function reflections(scene:HTMLCanvasElement){
  const quiet=matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active), (prefers-reduced-transparency: reduce)')
  const strip=document.createElement('canvas')
  strip.width=96
  strip.height=8
  const sampler=strip.getContext('2d',{willReadFrequently:true})
  let facade:Uint8ClampedArray|undefined
  let sun:number[]=[],view:number[]=[]
  let panels:HTMLElement[]=[]
  let frame=0,last=0,time=0,velocity=0,previousY=0
  let work=false
  const size=new ResizeObserver(schedule)
  const visible=new Set<HTMLElement>()
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      const panel=entry.target as HTMLElement
      if(entry.isIntersecting&&panels.includes(panel))visible.add(panel)
      else visible.delete(panel)
    }
    schedule()
  })
  const buffers=new WeakMap<HTMLCanvasElement,ImageData>()
  let pending=0
  function sample(){
    cancelAnimationFrame(pending)
    if(sun[2]===1||!panels.length||!view.length)return
    // Let the first scene reach the compositor before sampling its light.
    pending=requestAnimationFrame(()=>{pending=requestAnimationFrame(readFacade)})
  }
  function readFacade(){
    if(!sampler||!view.length||!panels.length||scene.hidden||quiet.matches)return
    const shore=scene.height*(1-view[3])
    sampler.drawImage(scene,0,shore*.79,scene.width,shore*.2,0,0,96,8)
    facade=sampler.getImageData(0,0,96,8).data
    schedule()
  }
  function schedule(){
    if(!frame&&visible.size&&!document.hidden&&!quiet.matches&&sun.length)
      frame=requestAnimationFrame(paint)
  }
  function mount(){
    observer.disconnect()
    size.disconnect()
    window.removeEventListener('scroll',schedule)
    visible.clear()
    panels=Array.from(document.querySelectorAll<HTMLElement>('.work-group, .featured-project'))
    work=!!panels[0]?.classList.contains('work-group')
    previousY=scrollY
    velocity=last=0
    if(work&&!quiet.matches)window.addEventListener('scroll',schedule,{passive:true})
    for(const panel of panels){
      observer.observe(panel)
      if(work)size.observe(panel)
    }
    sample()
  }
  function paint(now:number){
    frame=0
    if(!visible.size||quiet.matches||document.hidden||scene.hidden)return
    // The homepage follows the animated river. Work has no free-running
    // clock or inertia: the same geometry and lighting give the same pixels.
    if(!work){
      schedule()
      const dy=scrollY-previousY
      if(!dy&&now-last<1000/24)return
      const dt=Math.min(.08,(now-last)/1000)
      last=now
      previousY=scrollY
      velocity=Math.max(-1,Math.min(1,velocity*Math.exp(-5*dt)+dy*.009))
      time+=dt*(1+velocity*2)
    }
    const width=scene.clientWidth,height=scene.clientHeight
    if(!width||!height)return
    const light=projectLight(width,height,view,sun)
    const {sx,sy,day,twilight,warm,shore,fx:depth}=light
    const bounds=Array.from(visible,panel=>({panel,rect:panel.getBoundingClientRect()}))
    for(const {panel,rect} of bounds){
      if(rect.bottom<0||rect.top>height)continue
      let rim=panel.querySelector<HTMLCanvasElement>('.reflections canvas')
      if(!rim){
        rim=document.createElement('canvas')
        const layer=document.createElement('span')
        layer.className='reflections'
        if(work){
          const bevel=document.createElement('span')
          bevel.className='work-bevel'
          bevel.append(rim)
          layer.append(bevel)
        }else layer.append(rim)
        rim.setAttribute('aria-hidden','true')
        panel.append(layer)
      }
      if(!work){
        // Project the centre of each link into the fixed camera. The light
        // falls off across the water and concentrates near the waterfront.
        const x=rect.left+rect.width/2
        const y=rect.top+rect.height/2
        const v=(y-shore)/depth
        const u=(x-width/2)/depth
        const reflected=Math.exp(-3*((u-sx)**2+(v+sy)**2))
        const horizon=Math.exp(-18*v*v)
        const col=Math.min(95,Math.max(0,Math.floor(96*x/width)))
        const sampleY=Math.min(7,Math.max(0,4+v*12))
        const row=Math.min(6,Math.floor(sampleY))
        const offset=4*(row*96+col)
        const city=(1-day)*horizon
        const amber=warm*(day+twilight)*(.35+.65*reflected)
        const rgb=wavelengths.map((_,c)=>{
          const sky=[144,201,255][c]
          const gold=[255,183,108][c]
          const a=facade?.[offset+c]??0
          const b=facade?.[offset+96*4+c]??0
          const windowLight=city*(a+(b-a)*(sampleY-row))
          return Math.min(255,Math.round(sky+(gold-sky)*amber+windowLight*.65+day*reflected*30))
        })
        const strength=.04+.09*horizon+.065*day*reflected
        const light=rgb.join(' ')
        if(panel.style.getPropertyValue('--reflection')!==light)
          panel.style.setProperty('--reflection',light)
        const wash=strength.toFixed(3)
        if(panel.style.getPropertyValue('--wash')!==wash)
          panel.style.setProperty('--wash',wash)
      }
      // CSS masks a smoothly interpolated 5px grid down to the bevel.
      const w=Math.ceil(rect.width/5),h=Math.ceil(rect.height/5)
      if(rim.width!==w)rim.width=w
      if(rim.height!==h)rim.height=h
      const ctx=rim.getContext('2d')
      if(!ctx)continue
      let pixels=buffers.get(rim)
      if(!pixels||pixels.width!==w||pixels.height!==h){
        pixels=ctx.createImageData(w,h)
        buffers.set(rim,pixels)
      }
      if(work){
        shadeGlass(pixels,rect,light,facade,rim.closest<HTMLElement>('.reflections')!)
        ctx.putImageData(pixels,0,0)
        continue
      }
      for(let j=0;j<h;j++){
        const y=rect.top+j*5
        if(y< -10||y>height+10)continue
        const v=(y-shore)/depth
        const city=(1-day)*Math.exp(-3*v*v)
        for(let i=0;i<w;i++){
          if(j>=2&&j<h-2&&i===2)i=Math.max(i,w-2)
          const x=rect.left+i*5
          const u=(x-width/2)/depth
          // Two travelling slopes disturb the silvered edge. The half-vector
          // of the eye and sun locates the moving specular reflection.
          const ripple=Math.sin(x*.023+y*.016-time*.85)+.46*Math.sin(y*.057-x*.043+time*1.3)
          const nx=.36*Math.cos(y*.013+x*.008+time*.51)+.22*ripple
          const ny=.27*Math.sin(x*.014-y*.012-time*.63)+.18*ripple
          const glint=Math.exp(-5*((nx*2+u-sx)**2+(ny*2+v-sy)**2))
          const cosine=1/Math.hypot(1,u+nx,v+ny)
          const path=4*Math.PI*780*Math.sqrt(1.46**2-1+cosine**2)
          const specular=glint*(day+.5*twilight)
          const column=Math.round(Math.max(0,Math.min(95,95*x/width+3*ripple)))
          const offset=4*(column+96*Math.round(3.5+2*ripple))
          const k=4*(j*w+i)
          for(let c=0;c<3;c++){
            const film=.89-.11*Math.cos(path/wavelengths[c])
            const ambient=135+39*c+28*ripple
            const solar=specular*(170-c*68*warm)
            const windows=city*(facade?.[offset+c]??0)*2.4
            pixels.data[k+c]=film*(ambient+solar+windows)
          }
          pixels.data[k+3]=142+50*ripple+90*specular+city*(facade?.[offset]??0)+65*(1-cosine)**5
        }
      }
      ctx.putImageData(pixels,0,0)
    }
  }
  quiet.addEventListener('change',mount)
  document.addEventListener('visibilitychange',schedule)
  return {mount,update(light:number[],camera:number[]){
    sun=light
    view=camera
    sample()
    schedule()
  }}
}

const wavelengths=[650,530,460]

function projectLight(width:number,height:number,view:number[],sun:number[]){
  const [alt,bearing,day,twilight]=sun
  const elevation=alt*Math.PI/180,angle=bearing-view[0]
  const sx=Math.sin(angle)*Math.cos(elevation),sy=-Math.sin(elevation)
  const sz=Math.cos(angle)*Math.cos(elevation)
  const shore=height*(1-view[3]),fx=width*view[1],fy=height*view[2]
  const warm=Math.exp(-Math.abs(alt-3)*.09)
  return {width,sx,sy,sz,day,twilight,warm,shore,fx,fy}
}

// Keep the slight curvature of the bevel attached to the glass. Only the
// viewing ray changes as a material point crosses the fixed Pier 1 camera.
function shadeGlass(pixels:ImageData,rect:DOMRect,light:ReturnType<typeof projectLight>,
                    facade:Uint8ClampedArray|undefined,layer:HTMLElement){
  const {width:w,height:h,data}=pixels
  const {width,sx,sy,sz,day,twilight,shore,fx,fy}=light
  const warm=light.warm*(day+twilight)
  // A broad, low-intensity reflection inside the rim. Keep it tied to the
  // illuminated sky, with the waterfront taking over after dark.
  const centerX=width/2-rect.left+fx*sx*(.64*day+.32*twilight)
  const centerY=shore-rect.top+fy*sy*(.8*day+.4*twilight)
  const tint=[151+104*warm,207-27*warm,255-144*warm].map(Math.round).join(' ')
  const alpha=.022+.032*day+.02*warm
  layer.style.background=`radial-gradient(${Math.round(fy*.78)}px at ${centerX.toFixed(1)}px ${centerY.toFixed(1)}px,rgb(${tint} / ${alpha.toFixed(3)}),transparent)`

  // Only the outer samples and rounded corners reach the 3px CSS mask.
  for(let j=0;j<h;j++){
    const localY=(j+.5)*rect.height/h
    const v=(rect.top+localY-shore)/fy
    const city=(1-day)*Math.exp(-6*v*v)
    const row=Math.max(0,Math.min(7,3.5+v*6))
    const r=Math.min(6,Math.floor(row))
    const edge=j<8||j>=h-8?8:2
    for(let i=0;i<w;i++){
      if(j>=2&&j<h-2&&i===edge)i=Math.max(i,w-edge)
      const localX=(i+.5)*rect.width/w
      const x=rect.left+localX,u=(x-width/2)/fx
      const nx=.18*Math.cos(localX*.018+localY*.011)
      const ny=.16*Math.sin(localY*.021-localX*.009)
      const inv=1/Math.hypot(1,u,v)
      const normal=1+nx*nx+ny*ny
      const dot=(1-u*nx-v*ny)*inv
      const cosine=dot/Math.sqrt(normal)
      // Reflect the eye ray about this normal and measure its alignment
      // with the sun in camera space. A wide lobe softens the glint.
      const alignment=2*dot/normal*(sx*nx+sy*ny+sz)+inv*(u*sx+v*sy-sz)
      const glint=Math.max(0,alignment)**8*(day+.45*twilight)
      const path=4*Math.PI*780*Math.sqrt(1.46**2-1+cosine**2)
      // Wide sky fill also reaches the glass when the sun is out of frame.
      const fill=day*(.5+.5*alignment)
      const col=Math.max(0,Math.min(95,95*x/width+nx*5))
      const l=Math.min(94,Math.floor(col))
      const k=4*(j*w+i)
      for(let c=0;c<3;c++){
        // Interpolate the cached facade in both axes so a fractional
        // scroll never switches an entire edge between banks of windows.
        let windowLight=0
        if(facade&&city>0){
          const a=4*(r*96+l)+c,b=a+96*4
          const top=facade[a]+(facade[a+4]-facade[a])*(col-l)
          const bottom=facade[b]+(facade[b+4]-facade[b])*(col-l)
          windowLight=city*(top+(bottom-top)*(row-r))
        }
        const film=.925-.09*Math.cos(path/wavelengths[c])
        const sky=132+36*c+35*(1-cosine)+fill*34
        data[k+c]=film*(sky+glint*(104-c*58*warm)+windowLight*.82)
      }
      data[k+3]=118+46*(1-cosine)+32*fill+35*glint+20*city
    }
  }
}
