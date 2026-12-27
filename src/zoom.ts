// The visual viewport is in layout CSS pixels. Clip to land first so the
// animated river and its reflection never need an extra zoom pass.
export function skylineCrop(rect:Pick<DOMRect,'left'|'top'|'width'|'height'>,
  viewport:Pick<VisualViewport,'scale'|'width'|'height'|'offsetLeft'|'offsetTop'>,
  shore:number, bufferWidth:number, bufferHeight:number, dpr:number){
  const {scale,width,height,offsetLeft,offsetTop}=viewport
  if(scale<1.15||shore<=0||rect.width<=0)return
  const x=Math.max(0,offsetLeft-rect.left),y=Math.max(0,offsetTop-rect.top)
  const w=Math.min(rect.width,offsetLeft+width-rect.left)-x
  const h=Math.min(shore,offsetTop+height-rect.top)-y
  if(w<1||h<1)return
  // Reuse the drawing buffer. Limit the retained overlay to 12 MiB on
  // phones, 48 MiB on desktop, even at extreme accessibility zoom.
  const budget=rect.width<=760?3_000_000:12_600_000
  const ratio=Math.min(scale*dpr,bufferWidth/w,bufferHeight/h,Math.sqrt(budget/(w*h)))
  if(ratio<=1.05*bufferWidth/rect.width)return
  return {x,y,w,h,W:Math.floor(w*ratio),H:Math.floor(h*ratio),
    // Lower-left origin and span in the full city projection.
    region:[x/rect.width,1-(y+h)/shore,w/rect.width,h/shore]}
}

export type Crop=NonNullable<ReturnType<typeof skylineCrop>>

export function zoomLayer(canvas:HTMLCanvasElement,
  current:()=>{view:number[],paint:(crop:Crop,target:CanvasRenderingContext2D)=>void}|undefined){
  const viewport=window.visualViewport
  let overlay:HTMLCanvasElement|undefined
  let timer=0,key=''
  function reset(){
    clearTimeout(timer)
    key=''
    if(overlay){
      overlay.remove()
      overlay.width=overlay.height=0
      overlay=undefined
    }
  }
  function refine(){
    const state=current()
    if(!viewport||!state||document.hidden)return reset()
    const rect=canvas.getBoundingClientRect()
    const crop=skylineCrop(rect,viewport,rect.height*(1-state.view[3]),canvas.width,canvas.height,devicePixelRatio)
    if(!crop)return reset()
    const next=[...crop.region,crop.W,crop.H].join()
    if(key===next)return
    const {W,H,x,y,w,h}=crop
    if(!W||!H)return reset()
    try{
      const layer=overlay??document.createElement('canvas')
      const ctx=layer.getContext('2d',{alpha:false})
      if(!ctx)return reset()
      if(layer.width!==W)layer.width=W
      if(layer.height!==H)layer.height=H
      state.paint(crop,ctx)
      layer.setAttribute('aria-hidden','true')
      layer.className='skyline-detail'
      // Same containing block and stacking order as the original canvas.
      Object.assign(layer.style,{position:getComputedStyle(canvas).position,
        pointerEvents:'none',zIndex:'-2',left:canvas.offsetLeft+x+'px',
        top:canvas.offsetTop+y+'px',width:w+'px',height:h+'px'})
      if(!overlay)canvas.after(layer)
      overlay=layer
      key=next
    }catch(error){
      reset()
      console.warn('Skyline detail unavailable',error)
    }
  }
  function settle(){
    clearTimeout(timer)
    if(!viewport||viewport.scale<1.15||document.hidden){
      if(overlay)reset()
      return
    }
    timer=window.setTimeout(refine,150)
  }
  viewport?.addEventListener('resize',settle)
  viewport?.addEventListener('scroll',settle)
  window.addEventListener('scroll',settle,{passive:true})
  document.addEventListener('visibilitychange',settle)
  return ()=>{key='';if(!current())reset();else settle()}
}
