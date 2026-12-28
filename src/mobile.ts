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
