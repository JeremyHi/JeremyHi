// Water pauses during a gesture. Reuse one optically blurred image of the
// fixed scene across all cards until the live CSS backdrop takes over again.
export function frost(main:HTMLElement){
  const scene=document.querySelector<HTMLCanvasElement>('#flight')!
  const layer=document.createElement('canvas')
  const source=document.createElement('canvas')
  const mask=layer.getContext('2d'), blur=source.getContext('2d')
  if(!mask||!blur||!('filter' in blur)||typeof mask.roundRect!=='function')return
  layer.className='work-frost'
  layer.setAttribute('aria-hidden','true')
  layer.hidden=true
  main.prepend(layer)
  let valid=false, pending=0, idle=0
  function stop(){
    layer.hidden=true
    main.classList.remove('frosting')
  }
  function capture(){
    valid=false
    stop()
    cancelAnimationFrame(pending)
    pending=requestAnimationFrame(()=>{
      if(scene.hidden||!scene.clientWidth||!scene.clientHeight)return
      // Apply the same 12 CSS px blur at one sample per
      // three CSS pixels. The WebGL color, shadow and depth buffers stay intact.
      const w=layer.width=source.width=Math.ceil(scene.clientWidth/3)
      const h=layer.height=source.height=Math.ceil(scene.clientHeight/3)
      blur!.filter='blur(4px) saturate(150%)'
      blur!.drawImage(scene,0,0,w,h)
      valid=true
    })
  }
  scene.addEventListener('skylinepaint',capture)
  if(!scene.hidden)capture()
  return {
    move(boxes:DOMRect[],corner:number,cut:number,foldAt:number){
      if(!valid||scene.hidden){stop();return}
      const w=layer.width,h=layer.height
      mask.setTransform(1,0,0,1,0,0)
      mask.clearRect(0,0,w,h)
      mask.save()
      mask.scale(1/3,1/3)
      mask.beginPath()
      for(const box of boxes){
        const top=Math.max(box.top,cut)
        if(box.bottom>cut+foldAt&&top<3*h)mask.roundRect(box.x,top,box.width,box.bottom-top,corner)
      }
      mask.clip()
      mask.drawImage(source,0,0,w*3,h*3)
      mask.restore()
      if(layer.hidden){
        layer.hidden=false
        main.classList.add('frosting')
      }
      clearTimeout(idle)
      idle=window.setTimeout(stop,360)
    },
    stop,
    release(){
      clearTimeout(idle)
      cancelAnimationFrame(pending)
      scene.removeEventListener('skylinepaint',capture)
      stop()
      layer.remove()
    }
  }
}
