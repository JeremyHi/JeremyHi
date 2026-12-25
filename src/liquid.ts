import {frost} from './frost'
// A single connected surface. Scroll position, including reverse scroll,
// controls the neck, the retreating shoulders and the final contraction.
const seam=52
const clamp = (x:number) => Math.max(0,Math.min(1,x))
function smooth(x:number) {
  const t=clamp(x)
  return t*t*(3-2*t)
}

export function mountLiquid(main:HTMLElement) {
  const title=main.querySelector<HTMLElement>('.work-page .page-title')
  if(!title)return
  const cards=[...main.querySelectorAll<HTMLElement>('.work-group')]
  // Clip a lightweight wrapper, not the filtered panel. Keeping them
  // separate lets the compositor reuse the card's text and icon layers.
  const windows=cards.map(card=>{
    const frame=document.createElement('div')
    frame.className='work-window'
    card.before(frame)
    frame.append(card)
    return frame
  })
  const quiet=matchMedia('(prefers-reduced-motion:reduce), (forced-colors:active)')
  const strip=document.createElement('canvas')
  strip.className='work-meniscus'
  strip.setAttribute('aria-hidden','true')
  const ctx=strip.getContext('2d')
  if(!ctx)return
  title.append(strip)
  const cache=frost(main)
  let moved=false
  let frame=0
  function reset(){
    cache?.stop()
    for(const frame of windows)frame.style.clipPath=''
    strip.hidden=true
    ctx?.clearRect(0,0,strip.width,strip.height)
  }
  const draw=()=>{
    frame=0
    if(quiet.matches){reset();return}
    if(strip.hidden)strip.hidden=false
    const {width,top,height}=strip.getBoundingClientRect()
    const boxes=cards.map(card=>card.getBoundingClientRect())
    if(moved)cache?.move(boxes,innerWidth<=760,top+seam)
    moved=false
    const scale=Math.min(devicePixelRatio,2)
    const w=Math.round(width*scale),h=Math.round(height*scale)
    if(!w||!h)return
    if(strip.width!==w||strip.height!==h){strip.width=w;strip.height=h}
    ctx.setTransform(w/width,0,0,h/height,0,0)
    ctx.clearRect(0,0,width,height)
    const night=document.documentElement.dataset.scene==='dark'
    for(const [i,box] of boxes.entries()){
      const entered=top+seam-box.top
      const left=box.bottom-top-seam
      const frame=windows[i]
      if(entered<=0||box.bottom<=top){
        frame.style.clipPath=''
        continue
      }
      // The final 36px become the rounded underside of the drop.
      frame.style.clipPath=left<36?'inset(100% 0 0)':'inset('+entered.toFixed(2)+'px -55px -65px)'
      if(left<=-18)continue
      const pull=smooth(entered/58)
      const fold=smooth((36-left)/28)
      const half=width/2
      const side=(half-23)*fold
      const absorb=smooth((8-left)/26)
      if(pull>0)drawMetal(ctx,half,half-side,pull,fold,absorb,night,smooth(entered/box.height),left)
    }
  }
  const schedule=()=>{
    if(!frame&&!quiet.matches)frame=requestAnimationFrame(draw)
  }
  const preference=()=>quiet.matches?reset():schedule()
  const observer=new ResizeObserver(schedule)
  for(const node of [title,...cards])observer.observe(node)
  const scroll=()=>{moved=true;schedule()}
  window.addEventListener('scroll',scroll,{passive:true})
  window.addEventListener('resize',schedule)
  quiet.addEventListener('change',preference)
  schedule()
  return ()=>{
    cancelAnimationFrame(frame)
    observer.disconnect()
    window.removeEventListener('scroll',scroll)
    cache?.release()
    window.removeEventListener('resize',schedule)
    quiet.removeEventListener('change',preference)
    reset()
    strip.remove()
    windows.forEach((frame,i)=>frame.replaceWith(cards[i]))
  }
}

function drawMetal(ctx:CanvasRenderingContext2D,center:number,radius:number,
                   pull:number,fold:number,absorb:number,night:boolean,progress:number,left:number){
  ctx.save()
  ctx.translate(center,0)
  const scale=1-absorb
  ctx.scale(scale,scale)
  const y=seam-12*fold**4
  const tip=seam*(1-pull)
  const neck=5+6*Math.sin(progress*Math.PI)+3*fold
  const flare=Math.min(radius*(.72+.28*fold),120-55*progress)
  const outline=new Path2D()
  outline.moveTo(-radius,y)
  outline.bezierCurveTo(-flare,y-4-14*fold,-neck, y-6-13*fold,-neck,tip+14*pull)
  outline.quadraticCurveTo(-neck,tip,-24*pull,tip)
  outline.lineTo(24*pull,tip)
  outline.quadraticCurveTo(neck,tip,neck,tip+14*pull)
  outline.bezierCurveTo(neck,y-6-13*fold,flare,y-4-14*fold,radius,y)

  // Blend the card into the rounded bottom of the drop before lift-off.
  const body=new Path2D(outline)
  const bottom=seam+(left<36?Math.max(8,left):1)
  const corner=Math.min(radius,(bottom-y)*.85)
  body.lineTo(radius,bottom-corner)
  body.quadraticCurveTo(radius,bottom,radius-corner,bottom)
  body.lineTo(-radius+corner,bottom)
  body.quadraticCurveTo(-radius,bottom,-radius,bottom-corner)
  body.closePath()
  const silver=ctx.createLinearGradient(-28,0,28,0)
  for(const [i,c] of ['#253d5d','#95bada','#f8fdff','#5381ad','#092343','#c5ebff','#375779'].entries())
    silver.addColorStop(i/6,c)
  ctx.globalAlpha=smooth(pull*4)
  ctx.fillStyle=silver
  ctx.fill(body)
  const glass=ctx.createLinearGradient(0,0,0,bottom)
  glass.addColorStop(0,'#b1dfff00')
  glass.addColorStop(.5,night?'#0b203a88':'#31567888')
  glass.addColorStop(.85,night?'#0c223e':'#23405f')
  glass.addColorStop(1,'#7295bc')
  ctx.fillStyle=glass
  ctx.fill(body)
  const rim=ctx.createLinearGradient(-radius,0,radius,0)
  for(const [i,c] of ['#a3c9ef','#fff','#87acd0','#f4fcff','#8eadd2','#fff','#94bae2'].entries())
    rim.addColorStop(i/6,c)
  ctx.strokeStyle=rim
  ctx.lineWidth=2.4
  ctx.stroke(left<36?body:outline)
  ctx.clip(body)
  const highlight=ctx.createRadialGradient(-8,31,0,-8,31,19)
  highlight.addColorStop(0,'#ffffffcf')
  highlight.addColorStop(.35,'#d1edff47')
  highlight.addColorStop(1,'#d1edff00')
  ctx.fillStyle=highlight
  ctx.fillRect(-28,10,48,42)
  ctx.restore()
}
