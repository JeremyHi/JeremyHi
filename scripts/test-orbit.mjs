import puppeteer from 'puppeteer-core'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
const base=process.env.SCENE_URL||'http://127.0.0.1:4186/'
const browser=await puppeteer.launch({executablePath:process.env.CHROME_BIN||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'})
await mkdir('test-results',{recursive:true})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
try{
for(const mobile of [false,true]){
 const p=await browser.newPage()
 const width=mobile?390:1440,height=mobile?844:900
 await p.setViewport({width,height,isMobile:mobile,hasTouch:mobile,deviceScaleFactor:mobile?3:1})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.evaluateOnNewDocument(()=>{
   localStorage.scene='light'
   addEventListener('pointerdown',e=>window.pid=e.pointerId,true)
   const proto=WebGL2RenderingContext.prototype,draw=proto.drawElements
   const lookup=proto.getUniformLocation,sendFloat=proto.uniform1f
   let relief
   proto.getUniformLocation=function(program,name){
     const loc=lookup.call(this,program,name)
     if(name==='reliefWeight')relief=loc
     return loc
   }
   proto.uniform1f=function(loc,x){
     if(loc&&loc===relief)window.reliefWeight=x
     return sendFloat.call(this,loc,x)
   }
   const bind=proto.bindVertexArray
   proto.bindVertexArray=function(vao){
     if(vao){
       window.firstMesh??=vao
       if(vao!==window.firstMesh)window.meshChanged=true
     }
     return bind.call(this,vao)
   }
   const send=proto.uniform4fv
   proto.uniform4fv=function(loc,vec,...rest){
     if(vec.length===4)window.orbitRadius=vec[2]
     return send.call(this,loc,vec,...rest)
   }
   window.frames=[]
   proto.drawElements=function(...args){window.frames.push(performance.now());return draw.apply(this,args)}
 })
 await p.goto(base)
 const shot=name=>p.screenshot({path:'test-results/orbit-'+width+'-'+name+'.jpg',quality:94})
 const tap=s=>mobile?p.tap(s):p.click(s)
 await p.waitForSelector('#explore-mountains',{visible:true,timeout:5000})
 const start=Date.now()
 await tap('#explore-mountains')
 await p.waitForSelector('#alpine[open]',{timeout:6000})
 console.log('time to open',Date.now()-start)
 await wait(650)
 await p.waitForFunction(()=>window.reliefWeight===1,{timeout:5000})
 await shot('valley')
 const x=Math.round(.84*width),y=Math.round(height/2)
 for(let i=0;i<2;i++){
   // Capture the same small departures on both sides of Valley, before
   // timing an uninterrupted orbit. Screenshots stall the compositor.
   if(mobile)await p.touchscreen.touchStart(x,y)
   else {await p.mouse.move(x,y);await p.mouse.down()}
   for(const delta of (i?[90,150,165,175,180]:[5,15,30,90,180])){
     const to=x-width*delta/270
     if(mobile)await p.touchscreen.touchMove(to,y)
     else await p.mouse.move(to,y,{steps:3})
     if(delta===180)break
     const bearing=i*180+delta
     await p.waitForFunction(a=>Math.abs(parseInt(document.querySelector('#alpine output').value)-a)<2,
       {timeout:2000},bearing)
     await shot('turn'+bearing)
   }
   if(mobile)await p.touchscreen.touchEnd()
   else await p.mouse.up()
   await wait(800)
   const angle=await p.$eval('#alpine output',o=>parseInt(o.value))
   console.log('bearing',angle)
   assert((i?Math.min(angle,360-angle):Math.abs(angle-180))<3)
   await shot(i?'return':'reverse')
 }
 for(const zoom of ['normal','maximum']){
   if(zoom==='maximum'){
     for(let i=0;i<3;i++)await tap('[data-view="in"]')
     await p.waitForFunction(()=>window.orbitRadius<2.66,{timeout:3000})
     await shot('closest')
   }
   if(mobile)await p.touchscreen.touchStart(x,y)
   else {await p.mouse.move(x,y);await p.mouse.down()}
   const result=await p.evaluate(async(x,y)=>{
     const gl=document.querySelector('canvas').getContext('webgl2')
     const d=document.querySelector('#alpine'),head=d.querySelector('output')
     const start=performance.now(),angles=new Set()
     window.frames=[]
     const timer=setInterval(()=>{
       const time=(performance.now()-start)*.001
       angles.add(Math.floor(parseInt(head.value)/30))
       d.dispatchEvent(new PointerEvent('pointermove',{pointerId:window.pid,clientX:x-time*.49*innerWidth,clientY:y+Math.sin(time*3)*innerHeight*.18}))
     },16)
     await new Promise(r=>setTimeout(r,5000))
     clearInterval(timer)
     const ms=performance.now()-start
     const dt=frames.slice(1).map((t,i)=>t-frames[i]).sort((a,b)=>a-b)
     return {fps:frames.length*1000/ms,p95:dt[Math.floor(dt.length*.95)],buffer:[gl.drawingBufferWidth,gl.drawingBufferHeight],error:gl.getError(),sectors:angles.size}
   },x,y)
   console.log(width,zoom,result)
   assert.equal(result.error,0)
   assert.equal(result.sectors,12)
   if(mobile)await p.touchscreen.touchEnd()
   else await p.mouse.up()
   // Keep screenshot readback out of the timed orbit.
   if(zoom==='maximum'&&process.argv.includes('--detail')){
     await tap('[data-view="0"]')
     await wait(750)
     for(let i=0;i<3;i++)await tap('[data-view="in"]')
     await p.waitForFunction(()=>window.orbitRadius<2.66,{timeout:3000})
     if(mobile)await p.touchscreen.touchStart(x,y)
     else {await p.mouse.move(x,y);await p.mouse.down()}
     for(const angle of [0,15,45,75,100,130,180,225,240,255,270,285,300,310,315,320,330,345]){
       await p.evaluate((a,x,y)=>{
         document.querySelector('#alpine').dispatchEvent(new PointerEvent('pointermove',{
           pointerId:window.pid,clientX:x-innerWidth*a/270,clientY:y
         }))
       },angle,x,y)
       await p.waitForFunction(a=>{
         const delta=Math.abs(parseInt(document.querySelector('#alpine output').value)-a)
         return Math.min(delta,360-delta)<2
       },{timeout:2500},angle)
       await wait(180)
       await shot('close'+angle)
     }
     if(mobile)await p.touchscreen.touchEnd()
     else await p.mouse.up()
   }
   await tap('[data-view="0"]')
   await p.waitForFunction(()=>window.orbitRadius>4.99&&document.querySelector('#alpine output').value==='000°')
 }
 for(const id of ['1','2','in','out']){
   await tap('[data-view="'+id+'"]')
   await wait(700)
   await shot(id)
 }
 const before=await p.evaluate(()=>orbitRadius)
 if(mobile){
   const first=await p.touchscreen.touchStart(125,y)
   const second=await p.touchscreen.touchStart(265,y)
   await first.move(70,y)
   await second.move(320,y)
   await first.end()
   await second.end()
 }else{
   await p.mouse.move(width/2,y)
   await p.mouse.wheel({deltaY:-140})
 }
 await p.waitForFunction(r=>window.orbitRadius<r*.87,{timeout:2500},before)
 console.log(mobile?'pinch':'wheel','zoom verified')
 await tap('#alpine .leave')
 await p.waitForFunction(()=>window.orbitRadius===5,{timeout:2500})
 assert(await p.evaluate(()=>!!window.firstMesh&&!window.meshChanged))
 assert.deepEqual(errors,[])
 await p.close()
}
}finally{await browser.close()}
