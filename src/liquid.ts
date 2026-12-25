// Scroll distance is the simulation clock. Reversing a gesture retraces
// the same capillary waves, pinch-off and accelerated rise without inertia.
const clamp = (x:number) => Math.max(0,Math.min(1,x))
function smooth(x:number) {
  const t=clamp(x)
  return t*t*(3-2*t)
}

export function mountLiquid(main:HTMLElement) {
  const title=main.querySelector<HTMLElement>('.work-page .page-title')
  if(!title)return
  const cards=[...main.querySelectorAll<HTMLElement>('.work-group')]
  const quiet=matchMedia('(prefers-reduced-motion:reduce), (forced-colors:active)')
  const strip=document.createElement('canvas')
  strip.className='work-meniscus'
  strip.setAttribute('aria-hidden','true')
  const ctx=strip.getContext('2d')
  if(!ctx)return
  title.append(strip)
  let frame=0
  function reset(){
    for(const card of cards)card.style.removeProperty('clip-path')
    ctx?.clearRect(0,0,strip.width,strip.height)
  }
  const draw=()=>{
    frame=0
    if(quiet.matches){reset();return}
    const {width,top,height}=strip.getBoundingClientRect()
    const boxes=cards.map(card=>card.getBoundingClientRect())
    const scale=Math.min(devicePixelRatio,2)
    const w=Math.round(width*scale),h=Math.round(height*scale)
    if(!w||!h)return
    if(strip.width!==w||strip.height!==h){strip.width=w;strip.height=h}
    ctx.setTransform(w/width,0,0,h/height,0,0)
    ctx.clearRect(0,0,width,height)
    const night=document.documentElement.dataset.scene==='dark'
    for(const [i,box] of boxes.entries()){
      const distance=top+40-box.top
      const remaining=box.bottom-top-40
      if(distance<=0||remaining< -18){
        // Clear offscreen clips so a jump back can hit links before the next frame.
        cards[i].style.clipPath=distance>0&&box.bottom>top?'inset(100% 0 0)':''
        continue
      }
      // Pull the last beads clear while the bottom corners close.
      const release=smooth((18-remaining)/36)
      const strength=smooth(distance/22)*smooth(remaining/22)
      const count=Math.max(4,Math.round(width/68))
      const drops:{x:number,t:number,r:number}[]=[]
      for(let j=0;j<count;j++){
        const seed=j+7*i
        const phase=((distance+Math.min(0,remaining-18))/(96+17*Math.sin(seed*4))+.618*seed)%1
        const t=phase+(1-phase)*release
        const x=width*(j+.5+.14*Math.sin(seed*3.7))/count
        const r=(5.4+2.2*Math.cos(seed*5.1))*smooth(distance/22)
        drops.push({x,t,r})
      }
      // Both the DOM clip and the reflective rim share this surface.
      const surface=(x:number)=>{
        let y=2*Math.sin(.038*x+.043*distance)+1.4*Math.sin(.081*x-.057*distance)
        for(const d of drops){
          const u=(x-d.x)/11
          if(Math.abs(u)<4)y-=12*Math.exp(-u*u)*Math.sin(Math.PI*clamp(d.t/.54))
        }
        const side=Math.min(x,width-x)
        const corner=9*Math.exp(-side/5)
        return 40+strength*(y+corner)+(1-smooth(remaining/22))*10*(2*x/width-1)**2
      }
      const edge=new Path2D()
      const points=[]
      for(let x=0;x<width+3;x+=3){
        const px=Math.min(width,x),y=surface(px)
        points.push(px+'px '+(y+distance-40).toFixed(1)+'px')
        edge.lineTo(px,y)
      }
      cards[i].style.clipPath=remaining<=0?'inset(100% 0 0)':'polygon('+points.join(',')+',100% 100%,0 100%)'
      ctx.save()
      ctx.globalAlpha=strength
      const metal=ctx.createLinearGradient(0,0,width,0)
      for(const [n,color] of ['#7491b4','#fff','#98c9ef','#f5fcff','#7397bc','#fff','#9cbbdc'].entries())
        metal.addColorStop(n/6,color)
      ctx.strokeStyle='#09264699'
      ctx.lineWidth=3.8
      ctx.stroke(edge)
      ctx.strokeStyle=metal
      ctx.lineWidth=2.2
      ctx.stroke(edge)
      ctx.globalAlpha=1-release**6
      for(const {x,t,r} of drops){
        // The neck stretches first. The detached bead contracts and
        // accelerates toward the header, leaving a smaller satellite.
        const rise=clamp((t-.22)/.78)
        const y=surface(x)*(1-smooth(t/.44))+(29-37*rise*rise)*smooth(t/.44)
        const cx=x+(width/2-x)*.068*rise*rise
        const size=r*smooth(t/.3)*(1-.38*rise)
        if(size<.15)continue
        if(t<.54){
          const neck=surface(x)+1
          const width=size*1.7*(1-smooth((t-.35)/.19))
          ctx.fillStyle=metal
          ctx.beginPath()
          ctx.moveTo(x-width,neck)
          ctx.quadraticCurveTo(x,neck-1,cx-width*.45,y)
          ctx.lineTo(cx+width*.45,y)
          ctx.quadraticCurveTo(x,neck-1,x+width,neck)
          ctx.fill()
        }
        bead(ctx,cx,y,size,night)
        if(t>.55)bead(ctx,(cx+x)/2,y+8,size*.42*Math.sin(Math.PI*(t-.55)/.45),night)
        if(t>.76){
          const pull=Math.sin(Math.PI*(t-.76)/.24)*size
          ctx.fillStyle=metal
          ctx.beginPath()
          ctx.moveTo(cx-4*pull,0)
          ctx.bezierCurveTo(cx,0,cx,pull*3,cx+4*pull,0)
          ctx.fill()
        }
      }
      ctx.restore()
    }
  }
  const schedule=()=>{
    if(!frame&&!quiet.matches)frame=requestAnimationFrame(draw)
  }
  const preference=()=>quiet.matches?reset():schedule()
  const observer=new ResizeObserver(schedule)
  for(const node of [title,...cards])observer.observe(node)
  window.addEventListener('scroll',schedule,{passive:true})
  window.addEventListener('resize',schedule)
  quiet.addEventListener('change',preference)
  schedule()
  return ()=>{
    cancelAnimationFrame(frame)
    observer.disconnect()
    window.removeEventListener('scroll',schedule)
    window.removeEventListener('resize',schedule)
    quiet.removeEventListener('change',preference)
    reset()
    strip.remove()
  }
}

function bead(ctx:CanvasRenderingContext2D,x:number,y:number,r:number,night:boolean){
  if(r<.1)return
  const shine=ctx.createRadialGradient(x-r*.32,y-r*.45,0,x,y,r)
  shine.addColorStop(0,'white')
  shine.addColorStop(.25,'#daefff')
  shine.addColorStop(.55,night?'#40547b':'#527ba3')
  shine.addColorStop(.76,'#0c2544')
  shine.addColorStop(1,'#c6e5ff')
  ctx.fillStyle=shine
  ctx.beginPath()
  ctx.ellipse(x,y,r,r*1.16,0,0,Math.PI*2)
  ctx.fill()
}
