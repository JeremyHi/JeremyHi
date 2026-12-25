// Only the opening load reports progress. Solar changes keep the last frame.
export function openingProgress(panel:HTMLElement|null){
  const stage=panel?.querySelector('label')
  const bar=panel?.querySelector('progress')
  const label=panel?.querySelector('output')
  const files=new Map<number,{received:number,total:number,uploaded:boolean}>()
  let started=false,closed=false
  function show(value:number){
    if(!bar||!label||bar.value===value)return
    if(stage)stage.textContent=value===100?'Skyline ready':value>=90?'Rendering skyline':'Loading skyline'
    bar.value=value
    label.textContent=value+'%'
  }
  function begin(units:number[]){
    if(!panel||started)return
    started=true
    for(const unit of units)files.set(unit,{received:0,total:0,uploaded:false})
    panel.hidden=false
  }
  function update(){
    if(closed||!files.size)return
    let received=0,total=0,complete=0
    for(const file of files.values()){
      if(!file.total)return
      received+=file.received
      total+=file.total
      if(file.uploaded)complete++
    }
    // Leave the last tenth for decoding, GPU uploads and the initial draw.
    show(Math.min(99,Math.floor(90*received/total+9*complete/files.size)))
  }
  async function read(unit:number,response:Response){
    const file=files.get(unit)
    if(!file||closed||!response.body||typeof TransformStream==='undefined')return response.blob()
    file.total=Number(response.headers.get('Content-Length'))
    if(!file.total&&bar&&label){
      // A proxy can omit the length. Never invent a transfer percentage.
      bar.removeAttribute('value')
      label.textContent='…'
    }
    const stream=response.body.pipeThrough(new TransformStream<Uint8Array,Uint8Array>({
      transform(chunk,controller){
        file.received+=chunk.byteLength
        update()
        controller.enqueue(chunk)
      }
    }))
    const blob=await new Response(stream,{headers:{'Content-Type':response.headers.get('Content-Type')||''}}).blob()
    file.total=file.received=blob.size
    update()
    return blob
  }
  function uploaded(unit:number){
    const file=files.get(unit)
    if(file){file.uploaded=true;update()}
  }
  function finish(success:boolean){
    if(!panel||!started||closed)return
    closed=true
    files.clear()
    if(!success){panel.hidden=true;return}
    show(100)
    panel.classList.add('complete')
    window.setTimeout(()=>{panel.hidden=true},480)
  }
  return {begin,read,uploaded,finish}
}
