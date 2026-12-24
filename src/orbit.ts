export function orbitControls(view:HTMLDialogElement){
  const pointers=new Map<number,{x:number,y:number}>()
  const heading=view.querySelector('output')!
  const presets=[[0,0,5],[1.25,.21,3.65],[3.45,.73,4.5]]
  let [yaw,pitch,radius]=presets[0]
  let a=yaw,b=pitch,r=radius
  const clamp=(v:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,v))
  function change(dx:number,dy:number,zoom=1){
    yaw+=dx
    pitch=clamp(pitch+dy,-.09,1.06)
    radius=clamp(radius*zoom,2.65,6.8)
    view.classList.add('touched')
  }
  function preset(i:number){
    const [angle,height,distance]=presets[i]
    yaw+=Math.atan2(Math.sin(angle-yaw),Math.cos(angle-yaw))
    pitch=height;radius=distance
  }
  let returning=false
  function reset(){
    returning=false
    pointers.clear()
    ;[yaw,pitch,radius]=presets[0]
    a=yaw;b=pitch;r=radius
    view.classList.remove('touched','moving')
  }
  view.onpointerdown=e=>{
    if(e.target!==view||e.button!==0)return
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
    view.setPointerCapture(e.pointerId)
    view.classList.add('moving')
  }
  view.onpointermove=e=>{
    const prev=pointers.get(e.pointerId)
    if(!prev)return
    const x=e.clientX,y=e.clientY
    const other=[...pointers.values()].find(p=>p!==prev)
    if(other){
      const old=Math.hypot(prev.x-other.x,prev.y-other.y)
      change(0,0,Math.max(old,10)/Math.max(10,Math.hypot(x-other.x,y-other.y)))
    }else change((prev.x-x)*Math.PI*1.5/view.clientWidth,(y-prev.y)*1.7/view.clientHeight)
    prev.x=x;prev.y=y
  }
  view.onlostpointercapture=e=>{
    pointers.delete(e.pointerId)
    if(!pointers.size)view.classList.remove('moving')
  }
  view.onwheel=e=>{
    e.preventDefault()
    change(0,0,Math.exp(clamp(e.deltaY*(e.deltaMode?16:1),-170,170)*.0018))
  }
  view.onkeydown=e=>{
    const keys:Record<string,number[]>={ArrowLeft:[-.2,0],ArrowRight:[.2,0],ArrowUp:[0,.1],ArrowDown:[0,-.1],'+':[0,0,.83],'-':[0,0,1.2]}
    const d=keys[e.key]
    if(d){e.preventDefault();change(d[0],d[1],d[2])}
    if(e.key==='Home'){e.preventDefault();preset(0)}
  }
  view.querySelectorAll<HTMLButtonElement>('[data-view]').forEach(button=>{
    button.onclick=()=>{
      const action=button.dataset.view!
      if(action==='in'||action==='out')change(0,0,action==='in' ? .8 : 1.25)
      else {preset(Number(action));view.classList.add('touched')}
    }
  })
  const camera=new Float32Array(4)
  return {reset,get returning(){return returning},home(){returning=true;preset(0);pointers.clear()},step(dt:number,still:boolean,aspect:number){
    if(view.open)returning=false
    if(returning&&Math.abs(yaw-a)+Math.abs(pitch-b)+Math.abs(radius-r)<.002)reset()
    const f=still?1:1-Math.exp(-dt*(pointers.size?36:view.open?8:12))
    a+=(yaw-a)*f;b+=(pitch-b)*f;r+=(radius-r)*f
    const label=String((Math.round(a*180/Math.PI)%360+360)%360).padStart(3,'0')+'°'
    if(view.open&&heading.value!==label)heading.value=label
    camera[0]=a;camera[1]=b;camera[2]=r;camera[3]=aspect
    return camera
  }}
}
