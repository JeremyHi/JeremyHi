import {buildCell,type Cell} from './island-mesh'
self.onmessage=({data}:{data:{key:string,cell:Cell}})=>{
  const result=buildCell(data.cell)
  self.postMessage({...result,key:data.key},{transfer:[result.mesh.data.buffer]})
}
