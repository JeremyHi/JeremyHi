// A real WebGL context, with only the district layer. Account for every GPU
// allocation across a stop, a move, a race and the return to the portfolio.
import assert from 'node:assert/strict'
import puppeteer from 'puppeteer-core'
import {createServer} from 'vite'
import {launchOptions} from '../browser.mjs'
const server=await createServer({server:{host:'127.0.0.1',port:0,hmr:false,watch:null}})
await server.listen()
const options=launchOptions()
const browser=await puppeteer.launch({...options,args:[...options.args,'--enable-unsafe-swiftshader']})
try{
  const page=await browser.newPage()
  await page.setViewport({width:Number(process.argv[2]||1280),height:768})
  await page.goto(server.resolvedUrls.local[0]+'contact.html')
  const result=await page.evaluate(async()=>{
    const {district}=await import('/src/district.ts'),{pierEye}=await import('/src/river.ts')
    const gl=document.createElement('canvas').getContext('webgl2')
    let allocated=0,uploads=0,bytes=0,requests=0,invalidations=0
    const fetch=window.fetch.bind(window)
    window.fetch=async(...args)=>{
      requests++
      const r=await fetch(...args)
      const body=await r.clone().arrayBuffer()
      bytes+=body.byteLength
      return r
    }
    const sizes=new Map(),upload=gl.texImage2D.bind(gl),release=gl.deleteTexture.bind(gl)
    gl.texImage2D=(...args)=>{
      const canvas=args.at(-1),size=canvas.width*canvas.height*4
      sizes.set(gl.getParameter(gl.TEXTURE_BINDING_2D),size)
      allocated+=size;uploads++
      upload(...args)
    }
    gl.deleteTexture=t=>{allocated-=sizes.get(t);sizes.delete(t);release(t)}
    const manager=district(gl,(v,f)=>{
      const p=gl.createProgram()
      for(const [type,source] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
        const shader=gl.createShader(type)
        gl.shaderSource(shader,source);gl.compileShader(shader);gl.attachShader(p,shader)
      }
      gl.linkProgram(p)
      if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
      return p
    },{},()=>invalidations++)
    const results=[]
    const visit=async(label,eye)=>{
      const before=performance.now(),start=bytes
      await manager.prefetch(eye)
      results.push({label,ms:performance.now()-before,bodyBytes:bytes-start,requests,uploads,
        resident:sizes.size,atlasBaseBytes:allocated,invalidations,error:gl.getError()})
    }
    await visit('Home',pierEye)
    await visit('Stone',[-1089,5,315])
    await visit('Same cell',[-1088,6,316])
    await visit('Front',[-434,6,644])
    await visit('High',[-434,200,644])
    await Promise.all([manager.prefetch([-1089,5,315]),manager.prefetch(pierEye)])
    await visit('Returned',pierEye)
    return results
  })
  console.log(JSON.stringify(result,null,2))
  assert.equal(result[0].requests,0)
  assert.equal(result[1].uploads,result[2].uploads)
  assert.equal(result[1].requests,result[2].requests)
  for(const i of [1,3])assert.ok(result[i].resident>0&&result[i].resident<=9)
  for(const i of [4,5])assert.equal(result[i].atlasBaseBytes,0)
  assert.ok(result.every(r=>r.error===0))
  assert.equal(result[3].invalidations,2)
}finally{await browser.close();await server.close()}
