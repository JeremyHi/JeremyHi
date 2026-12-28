import {touchPhone} from './phone.ts'
// A phone rotated to landscape should keep the same maps and memory budget.
export function phoneViewport(w:number,h:number,coarse:boolean){
  return w<=760||(coarse&&h<=760)
}
export function mobileLimits(tight:boolean){
  return tight
    ? {canvas:850000,city:1500000,moving:500000,mesh:32*2**20,shops:12*2**20,loads:1}
    : {canvas:1200000,city:2400000,moving:720000,mesh:32*2**20,shops:24*2**20,loads:2}
}
export function phoneProfile(){
  if(!touchPhone()&&!phoneViewport(innerWidth,innerHeight,matchMedia('(pointer:coarse)').matches))return
  const memory=(navigator as Navigator & {deviceMemory?:number}).deviceMemory
  return mobileLimits((memory??8)<=4)
}

// Hold the slot until the mesh is uploaded, not just until headers arrive.
export function queue(limit:number){
  let available=limit
  const waiters:(()=>void)[]=[]
  return async function run(work:()=>Promise<void>){
    if(available)available--
    else await new Promise<void>(done=>waiters.push(done))
    try{await work()}
    finally{
      const next=waiters.shift()
      if(next)next()
      else available++
    }
  }
}

// A terminated tab cannot run a catch handler. Leave a short-lived marker
// during startup and viewer entry. Normal navigation clears it on pagehide.
export function recovery(storage:Pick<Storage,'getItem'|'setItem'|'removeItem'>,now:()=>number){
  const key='pier-start-v692'
  let failures=0
  try{
    const [at,count]=(storage.getItem(key)??'').split(',').map(Number)
    if(at<=now()&&now()-at<120000&&count>0)failures=count
  }catch{}
  return {
    get blocked(){return failures>=2},
    get retry(){return failures>0},
    arm(){try{storage.setItem(key,now()+','+(failures+1))}catch{}},
    fail(){failures++;try{storage.setItem(key,now()+','+failures)}catch{}},
    clear(){failures=0;try{storage.removeItem(key)}catch{}}
  }
}

// Quantize the short edge once, then derive the long edge from the CSS
// aspect ratio. Independent rounding can distort a landscape viewport.
export function phoneSize(w:number,h:number,dpr:number,pixels:number,software:boolean,atPier:boolean){
  // Keep one CSS pixel per sample for native pinch refinement on low-DPI
  // software displays, without expanding the hardware target.
  // Once the camera leaves Pier 1, keep the software motion budget fixed
  // across gestures, pause and settling. Pinch refinement only runs at home.
  const floor=atPier&&dpr<=1?Math.min(w*h,360000):0
  const budget=software?Math.min(pixels,Math.max(pixels*.2,floor)):pixels
  const ratio=Math.min(dpr,3,Math.sqrt(budget/(w*h)))
  let short=Math.max(1,Math.floor(Math.min(w,h)*ratio))
  const aspect=Math.max(w,h)/Math.min(w,h)
  let long=Math.min(Math.floor(budget/short),Math.round(short*aspect))
  // At the lowest resolutions a one-pixel rounding error can be visible.
  for(let i=0;i<4&&short>1&&Math.abs(long/short-aspect)>=.002;i++){
    short--
    long=Math.round(short*aspect)
  }
  return w>h?[long,short]:[short,long]
}
