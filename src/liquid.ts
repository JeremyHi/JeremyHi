import {frost} from './frost'

// Distances in CSS pixels from the pinned title. Leave room behind the
// title for the neck when the compositor scrolls between animation frames.
const seam=52, bleed=24, lead=12, foldAt=48, finish=18, overlap=28
const stripHeight=bleed+seam+foldAt+overlap+4
const clamp = (x:number) => Math.max(0,Math.min(1,x))
function smooth(x:number) {
  const t=clamp(x)
  return t*t*(3-2*t)
}

export function mountLiquid(main:HTMLElement) {
  const page=main.querySelector<HTMLElement>('.work-page')
  const title=page?.querySelector<HTMLElement>('.page-title')
  if(!page||!title)return
  const cards=[...page.querySelectorAll<HTMLElement>('.work-group')]
  const strip=document.createElement('canvas')
  strip.className='work-meniscus'
  strip.style.height=stripHeight+'px'
  strip.setAttribute('aria-hidden','true')
  const ctx=strip.getContext('2d')
  if(!ctx)return
  // The rim and the clipped cards must scroll in the same coordinate space.
  // A canvas inside the sticky title lags the card during native touch scroll.
  page.append(strip)
  const windows=cards.map(card=>{
    const frame=document.createElement('div')
    frame.className='work-window'
    card.before(frame)
    frame.append(card)
    return frame
  })
  const mobile=matchMedia('(max-width:760px)')
  const quiet=matchMedia('(prefers-reduced-motion:reduce), (forced-colors:active)')
  const cache=frost(main)
  let moved=false
  let frame=0
  function reset(){
    cache?.stop()
    for(const frame of windows){
      frame.style.clipPath=''
      frame.style.removeProperty('--work-shadow')
    }
    strip.hidden=true
    ctx?.clearRect(0,0,strip.width,strip.height)
  }
  const draw=()=>{
    frame=0
    if(quiet.matches){reset();return}
    if(strip.hidden)strip.hidden=false
    const {width,top}=page.getBoundingClientRect()
    const cut=strip.offsetTop+seam
    const boxes=cards.map(card=>card.getBoundingClientRect())
    const corner=mobile.matches?24:32
    if(moved)cache?.move(boxes,corner,cut,foldAt)
    moved=false
    const scale=Math.min(devicePixelRatio,2)
    const w=Math.round(width*scale),h=Math.round(stripHeight*scale)
    if(!w||!h)return
    if(strip.width!==w||strip.height!==h){strip.width=w;strip.height=h}
    ctx.setTransform(w/width,0,0,h/stripHeight,0,0)
    ctx.clearRect(0,0,width,stripHeight)
    ctx.translate(width/2,bleed)
    const night=document.documentElement.dataset.scene==='dark'
    for(const [i,box] of boxes.entries()){
      const entered=cut-box.top
      const left=box.bottom-cut
      const frame=windows[i]
      // Fade the outer shadow before clipping so its edges never form a shelf.
      const shadow=smooth(-entered/40)
      if(shadow===1)frame.style.removeProperty('--work-shadow')
      else frame.style.setProperty('--work-shadow',String(.28*shadow))
      // Release fully offscreen clips so a jump back can hit a link even
      // before the next paint. Its shadow stays off behind the heading.
      if(entered<=0||box.bottom<=0)frame.style.clipPath=''
      else if(left<=foldAt)frame.style.clipPath='inset(100% 0 0)'
      else {
        const r=Math.min(corner,left/2)
        frame.style.clipPath='inset('+entered+'px 0 0 round '+r+'px '+r+'px 0 0)'
      }
      if(entered<=-lead||left<=-finish)continue
      strip.style.transform='translate3d(0,'+(-top-bleed)+'px,0)'
      drawMetal(ctx,width/2,corner,entered,left,night)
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

function drawMetal(ctx:CanvasRenderingContext2D,half:number,corner:number,
                   entered:number,left:number,night:boolean){
  const pull=smooth((entered+lead)/68)
  // Cover the real card progressively before narrowing its silhouette.
  const cover=smooth((foldAt+overlap-left)/overlap)
  const fold=smooth((foldAt-left)/foldAt)
  const scale=1-smooth((6-left)/(6+finish))
  const radius=half-(half-22)*fold
  const y=seam+Math.max(0,-entered)-23*fold
  const bottom=seam+Math.max(12,Math.min(foldAt+overlap,left))
  const bend=14*Math.sin(Math.PI*fold)
  const edge=bottom-bend
  const r=Math.min(corner,(edge-y)/2)
  const fillet=r*(1-.45*fold)
  const shoulder=radius-fillet
  const neck=6+5*Math.sin(Math.PI*smooth(entered/(entered+left)))+2*fold
  const contact=smooth((pull-.85)/.15)
  const tip=y*(1-pull)*(1-contact)
  const crest=tip-bleed*contact*contact
  const lip=(neck+17)*contact
  const reach=Math.max(neck,Math.min(shoulder*.7,136))
  const lift=(y-tip)*.35
  const outline=new Path2D()
  outline.moveTo(-radius,y+r)
  outline.arcTo(-radius,y,-shoulder,y,fillet)
  outline.bezierCurveTo(-reach,y,-neck,y-lift*.35,-neck,tip+lift)
  // Round the rising tip, then carry the flare underneath the opaque bar.
  // Only the two sides of the neck should meet the title's hairline.
  const tangent=neck*(.55+.45*contact)
  outline.bezierCurveTo(-neck,tip+lift*.35,-tangent,tip,-lip,tip)
  outline.bezierCurveTo(-lip,crest,lip,crest,lip,tip)
  outline.bezierCurveTo(tangent,tip,neck,tip+lift*.35,neck,tip+lift)
  outline.bezierCurveTo(neck,y-lift*.35,reach,y,shoulder,y)
  outline.arcTo(radius,y,radius,y+r,fillet)
  outline.lineTo(radius,y+r)

  function addBase(path:Path2D){
    const span=radius-r
    path.lineTo(radius,edge-r)
    path.arcTo(radius,edge,span,edge,r)
    path.bezierCurveTo(span*.6,edge,span*.55,bottom,0,bottom)
    path.bezierCurveTo(-span*.55,bottom,-span*.6,edge,-span,edge)
    path.arcTo(-radius,edge,-radius,edge-r,r)
    path.lineTo(-radius,y+r)
  }
  const body=new Path2D(outline)
  addBase(body)

  ctx.save()
  ctx.scale(scale,scale)
  ctx.save()
  ctx.clip(body)
  const silver=ctx.createLinearGradient(-28,0,28,0)
  for(const [i,c] of ['#253d5d','#95bada','#f8fdff','#5381ad','#092343','#c5ebff','#375779'].entries())
    silver.addColorStop(i/6,c)
  ctx.fillStyle=silver
  ctx.fillRect(-radius,-bleed,2*radius,bleed+bottom)
  const glass=ctx.createLinearGradient(0,tip,0,y+12+fold*30)
  glass.addColorStop(0,'#b1dfff00')
  glass.addColorStop(.45,night?'#0b203a88':'#31567888')
  glass.addColorStop(.88,night?'#0c223e':'#23405f')
  glass.addColorStop(1,night?'#0e223a':'#27496b')
  ctx.fillStyle=glass
  ctx.fillRect(-radius,-bleed,2*radius,bleed+bottom)
  const glint=tip+lift*1.4+fold*23
  const highlight=ctx.createRadialGradient(-7,glint,0,-7,glint,18)
  highlight.addColorStop(0,'#ffffffbf')
  highlight.addColorStop(.4,'#d1edff47')
  highlight.addColorStop(1,'#d1edff00')
  ctx.fillStyle=highlight
  ctx.globalAlpha=pull
  ctx.fillRect(-26,glint-18,42,36)

  // The metal continues down over the scrolling type. Its opacity reaches
  // zero inside the glass, so there is no exposed horizontal clip edge.
  const strength=smooth((entered+lead)/lead)
  if(cover<1){
    const fade=ctx.createLinearGradient(0,y+3,0,y+32)
    fade.addColorStop(0,'white')
    fade.addColorStop(1,'rgba(255,255,255,'+cover+')')
    ctx.globalCompositeOperation='destination-in'
    ctx.globalAlpha=strength
    ctx.fillStyle=fade
    ctx.fillRect(-half,-bleed,2*half,bottom+bleed+2)
  }
  ctx.restore()
  const rim=ctx.createLinearGradient(-radius,0,radius,0)
  for(const [i,c] of ['#a3c9ef','#fff','#87acd0','#f4fcff','#8eadd2','#fff','#94bae2'].entries())
    rim.addColorStop(i/6,c)
  ctx.strokeStyle=rim
  ctx.lineWidth=2.4
  ctx.globalAlpha=strength
  ctx.stroke(outline)
  if(cover>0){
    ctx.globalAlpha*=cover
    const underside=new Path2D()
    underside.moveTo(radius,y+r)
    addBase(underside)
    ctx.stroke(underside)
  }
  ctx.restore()
}
