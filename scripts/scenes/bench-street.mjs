// Compare with the same script in each checkout. Count submitted vertices and
// isolate street animation CPU work without a GPU, readback or page compositor.
import {createServer} from 'vite'
import puppeteer from 'puppeteer-core'
import {launchOptions} from '../browser.mjs'
const server=await createServer({logLevel:'error',server:{host:'127.0.0.1',port:0,hmr:false,watch:null}})
await server.listen()
const browser=await puppeteer.launch(launchOptions())
try{
  const page=await browser.newPage()
  const phone=process.argv[2]==='phone'
  await page.setViewport(phone?{width:390,height:844}:{width:768,height:432})
  await page.goto(server.resolvedUrls.local[0]+'contact.html')
  console.log(JSON.stringify(await page.evaluate(async()=>{
    const {activity}=await import('/src/street-life.ts')
    const {visibility,plan}=await import('/src/visibility.ts')
    const {downtown}=await import('/src/city.ts')
    const {stride}=await import('/src/mesh.ts')
    const {buildCell}=await import('/src/island-mesh.ts')
    const get=async k=>fetch('/assets/scenes/'+k+'.json').then(r=>r.json())
    const city=await get('city')
    const vis=visibility(plan(downtown(city),stride,[city.ground.land,city.ground.deck]))
    const keys=await get('island/index')
    const out=[]
    for(const [name,x,z,dx,dz,len] of [['Stone',-1089,315,.704,.710,13],['Front',-434,644,.832,.555,29]]){
      const cells=[]
      for(const key of keys){
        const [a,b]=key.split('_').map(Number)
        if(Math.abs(Math.floor(x/640)-a)>2||Math.abs(Math.floor(z/640)-b)>2)continue
        const {s}=await get('island/'+key)
        cells.push({routes:buildCell({s,b:[],t:[],p:[]}).routes})
      }
      let submitted=0
      const noop=()=>{}
      const gl=new Proxy({canvas:{width:innerWidth,height:innerHeight},drawArrays:(_,start,n)=>{submitted+=n}},
        {get:(o,k)=>o[k]??noop})
      const render=activity(gl,noop,vis.sees),times=[]
      let total=0
      for(let i=-36;i<360;i++){
        const t=Math.max(i,0)/359
        const eye=[x+len*dx*t,5.9-1.35*t,z+len*dz*t,.09-.1*t]
        const view=[Math.atan2(dz,-dx)+.38+.48*t,.94*innerHeight/innerWidth,.94,.5]
        vis.aim(view,eye,.2,0)
        submitted=0
        const start=performance.now()
        render(eye,view,[.2,0],t*5,1,cells.values())
        if(i>=0){times.push(performance.now()-start);total+=submitted}
      }
      times.sort((a,b)=>a-b)
      out.push({name,width:innerWidth,height:innerHeight,frames:times.length,vertices:total,medianMs:times[179],p95Ms:times[341]})
    }
    return out
  }),null,2))
}finally{await browser.close();await server.close()}
