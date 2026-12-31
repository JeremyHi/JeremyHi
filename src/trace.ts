// Only an explicitly traced page may write a report. No network transport.
// Write before expensive work, since a killed process gets no final callback.
function start(){
  const key='pier-trace-v1'
  const bundle=new URL(import.meta.url).searchParams.get('v')
  const run=Date.now()
  const events:object[]=[]
  let previous:object[]=[]
  try{
    const saved=JSON.parse(localStorage.getItem(key)||'[]')
    if(Array.isArray(saved))previous=saved.filter(r=>r?.run>run-86400000).slice(-3)
  }catch{}
  let active=true
  function mark(step:string,fields:Record<string,unknown>={}){
    if(!active)return
    try{
      events.push({ms:Math.round(performance.now()),step,...fields})
      if(events.length>100)events.splice(12,1)
      localStorage.setItem(key,JSON.stringify([...previous,{run,utc:new Date(run).toISOString(),bundle,events}]))
    }catch{active=false}
  }
  addEventListener('storage',e=>{if(e.key===key||e.key===null)active=false})
  addEventListener('pagehide',e=>mark('pagehide',{cached:e.persisted}))
  addEventListener('pageshow',e=>{if(e.persisted)mark('restored page')})
  document.addEventListener('visibilitychange',()=>mark(document.visibilityState))
  addEventListener('error',e=>mark('JS error',{line:e.lineno,column:e.colno}))
  addEventListener('unhandledrejection',()=>mark('unhandled rejection'))
  mark('start',{width:innerWidth,height:innerHeight,dpr:devicePixelRatio,offsetMinutes:new Date().getTimezoneOffset()})
  // Save the start before the compositor takes over. Avoid touch positions,
  // page content and a storage write on every frame of the gesture.
  const viewport=window.visualViewport
  function snapshot(step:string){
    const canvas=document.querySelector<HTMLCanvasElement>('#flight')
    mark(step,{scale:viewport?.scale,width:viewport?.width,height:viewport?.height,
      bufferWidth:canvas?.width,bufferHeight:canvas?.height,hidden:canvas?.hidden})
  }
  addEventListener('touchstart',e=>{
    if(e.touches.length===2)snapshot('two fingers down')
  },{passive:true,capture:true})
  if(viewport){
    let zoomed=viewport.scale>1.01,lastSample=-Infinity,timer=0
    viewport.addEventListener('resize',()=>{
      const next=viewport.scale>1.01
      if(!zoomed&&!next)return
      const now=performance.now()
      if(next!==zoomed||now-lastSample>=250){
        snapshot(!next?'zoom reset':zoomed?'zoom sample':'zoom started')
        lastSample=now
      }
      zoomed=next
      clearTimeout(timer)
      if(next)timer=window.setTimeout(()=>snapshot('zoom settled'),200)
    })
  }
  let last=0
  function frame(gl:WebGL2RenderingContext,moving:boolean){
    const now=performance.now()
    if(last&&now-last<3000)return
    // Sample only in diagnostic mode, never force a readback of the scene.
    mark('frame submitted',{moving,glError:gl.getError(),contextLost:gl.isContextLost()})
    last=now
  }
  return {mark,frame}
}
export const trace=typeof location!=="undefined"&&new URLSearchParams(location.search).get('skyline-trace')==='1'?start():undefined
