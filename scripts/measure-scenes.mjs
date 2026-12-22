import puppet from 'puppeteer-core'
const browser=await puppet.launch({executablePath:process.env.CHROME_BIN||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'})
for(const [width,height,mobile] of [[1440,900,false],[390,844,true]]){
const p=await browser.newPage()
await p.setViewport({width,height,deviceScaleFactor:mobile?3:1,isMobile:mobile,hasTouch:mobile})
p.on('pageerror',console.error)
await p.evaluateOnNewDocument(()=>{
window.framesAt=[]
const proto=WebGL2RenderingContext.prototype,clear=proto.clear
proto.clear=function(...args){if(args[0]&this.COLOR_BUFFER_BIT)window.framesAt.push(performance.now());return clear.apply(this,args)}
})
await p.goto('http://127.0.0.1:4000/')
for (const theme of ['light','dark','light']){
const start=Date.now()
await p.click('[data-mode='+theme+']')
await p.waitForSelector('html[data-scene='+theme+'] #flight:not([hidden])')
const ms=Date.now()-start
await new Promise(r=>setTimeout(r,800))
console.log(width,theme,ms,await p.evaluate(async()=>{
 const c=document.querySelector('canvas'),gl=c.getContext('webgl2')
 framesAt=[]
 await new Promise(r=>setTimeout(r,3000))
 const times=framesAt.slice(1).map((t,i)=>t-framesAt[i]).sort((a,b)=>a-b)
 return {fps:framesAt.length/3,p95:times[Math.floor(times.length*.95)],size:[c.width,c.height],error:gl.getError(),renderer:gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)}
}))
}
await p.close()
}
await browser.close()
