import {createServer} from 'vite'
import puppeteer from 'puppeteer-core'
import {mkdir,writeFile} from 'node:fs/promises'
const [out,frames='60',size='768']=process.argv.slice(2)
const server=await createServer({server:{hmr:false,watch:null,host:'127.0.0.1',port:0}})
await server.listen()
const browser=await puppeteer.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage()
 page.on('pageerror',console.error)
 page.on('requestfailed',r=>console.log('failed',r.url()))
 page.on('console',m=>{if(['error','warn','warning'].includes(m.type())) console.log(m.text())})
 await page.setViewport({width:+size,height:+size*9/16})
 await page.goto(server.resolvedUrls.local[0]+'contact.html',{waitUntil:'domcontentloaded'})
 console.log(await page.evaluate(async()=>{
   const {renderer}=await import('/src/pier.ts'),{cars}=await import('/src/cars.ts')
   const canvas=document.createElement('canvas')
   canvas.width=innerWidth;canvas.height=innerHeight
   const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:true})
   const get=async name=>fetch('/assets/scenes/'+name).then(r=>r.json())
   const m=await get('city.json'),network=await get('streets.json')
   const gpu=renderer(gl,m,cars(network,500).markings())
   for(const [unit,file] of [[4,'clouds'],[2,'materials']]){
     const bitmap=await createImageBitmap(await (await fetch('/assets/scenes/'+file+'.webp')).blob(),{colorSpaceConversion:'none',premultiplyAlpha:'none'})
     await gpu.upload(unit,bitmap);bitmap.close()
   }
   const light=[48,-1,1,0],empty=new Float32Array(0)
   window.snap=async (street,t)=>{
     if(street==='Pizza'){street='Stone';t=.235}
     if(street==='Cafe'){street='Front';t=.693}
     const [x,z,dx,dz]=street==='Stone'?[-1089,315,.704,.710]:[-434,644,.832,.555]
     const d=(street==='Stone'?13:29)*t
     const eye=[x+d*dx,5.9-1.35*t,z+d*dz,.09-.1*t]
     const view=[Math.atan2(dz,-dx)+.38+.48*t,.94*innerHeight/innerWidth,.94,.5]
     const spots={Midtown:[1620,465,4520,988,182,5210],Park:[2180,385,8180,2620,18,9060],SoHo:[-435,217,2310,-332,15,2630],Village:[-338,185,3110,15,6,3270],Harlem:[3720,285,11990,4270,15,12570],Inwood:[5980,310,17970,6350,20,18560]}
     if(spots[street]){
       const [A,h,B,u,H,v]=spots[street],a=A-145*t,b=B+230*t
       eye.splice(0,4,a,h,b,Math.atan2(H-h,Math.hypot(u-a,v-b)))
       view[0]=Math.atan2(v-b,a-u)
     }
     if(street==='Civic'){
       eye.splice(0,4,-775,405,962,-.78)
       view[0]=1.37
     }
     await gpu.prefetch?.(eye)
     const start=performance.now()
     gpu.draw(view,light,t*5,[],eye,1,[],()=>empty,[eye[1]>100?25:.2,0],true)
     gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
     const ms=performance.now()-start
     return {ms,error:gl.getError(),data:canvas.toDataURL('image/jpeg',.96).split(',')[1]}
   }
   return [m.shells.length,gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)]
 }))
 for(const street of process.argv[5]?process.argv[5].split(','):['Stone','Front']){
   const dir=out+'/'+street
   await mkdir(dir,{recursive:true})
   const times=[]
   for(let i=frames==='1'?0:-2;i<+frames;i++){
     const {ms,error,data}=await page.evaluate((s,t)=>window.snap(s,t),street,Math.max(i,0)/Math.max(1,frames-1))
     if(error)throw Error('WebGL '+error)
     if(i<0)continue
     times.push(ms)
     await writeFile(dir+'/'+i+'.jpg',Buffer.from(data,'base64'))
     if(!(i%10))console.log(street,i,ms)
   }
   await writeFile(dir+'/timings.json',JSON.stringify(times))
 }
}finally{await browser.close();await server.close()}
