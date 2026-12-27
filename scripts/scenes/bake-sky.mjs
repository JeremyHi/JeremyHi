// Run after manhattan.mjs: node --experimental-strip-types scripts/scenes/bake-sky.mjs
// All rays are offline. The renderer interpolates one byte already in its VAO.
import {readFile,writeFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {city,downtown,stride} from '../../src/city.ts'

// A median-split triangle hierarchy shared by all the directional samples.
// Include landmark walls as blockers in addition to the surveyed shells.
function tree(tris){
  const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity]
  for(const t of tris)for(let i=0;i<3;i++){
    lo[i]=Math.min(lo[i],t[i],t[i]+t[3+i],t[i]+t[6+i])
    hi[i]=Math.max(hi[i],t[i],t[i]+t[3+i],t[i]+t[6+i])
  }
  if(tris.length<=8)return {lo,hi,tris}
  const span=hi.map((v,i)=>v-lo[i]),axis=span.indexOf(Math.max(...span))
  const center=t=>t[axis]*3+t[axis+3]+t[axis+6]
  tris.sort((a,b)=>center(a)-center(b))
  const mid=tris.length>>1
  return {lo,hi,left:tree(tris.slice(0,mid)),right:tree(tris.slice(mid))}
}

function blocked(node,x,y,z,u,v,w){
  const {lo,hi,tris}=node
  const a=(lo[0]-x)/u,b=(hi[0]-x)/u,c=(lo[2]-z)/w,d=(hi[2]-z)/w
  // All samples point upward. Limit local occlusion to a few city blocks.
  if(Math.max(0,Math.min(a,b),Math.min(c,d),(lo[1]-y)/v)>
    Math.min(320,Math.max(a,b),Math.max(c,d),(hi[1]-y)/v))return false
  if(!tris)return blocked(node.left,x,y,z,u,v,w)||blocked(node.right,x,y,z,u,v,w)
  // Two-sided Möller–Trumbore intersection in the east/up/north grid.
  for(const t of tris){
    const px=v*t[8]-w*t[7],py=w*t[6]-u*t[8],pz=u*t[7]-v*t[6]
    const det=t[3]*px+t[4]*py+t[5]*pz
    if(Math.abs(det)<1e-9)continue
    const dx=x-t[0],dy=y-t[1],dz=z-t[2]
    const r=(dx*px+dy*py+dz*pz)/det
    if(r<0||r>1)continue
    const qx=dy*t[5]-dz*t[4],qy=dz*t[3]-dx*t[5],qz=dx*t[4]-dy*t[3]
    const s=(u*qx+v*qy+w*qz)/det
    if(s<0||r+s>1)continue
    const hit=(t[6]*qx+t[7]*qy+t[8]*qz)/det
    if(hit>.01&&hit<320)return true
  }
  return false
}

// Project a golden-angle disk onto the receiver hemisphere. For vertical
// walls fold the lower half up so ground bounce stays separate from sky.
const rays=Array.from({length:48},(_,i)=>{
  const r=Math.sqrt((i+.5)/48),a=i*2.39996323+.11
  return [r*Math.cos(a),r*Math.sin(a),Math.sqrt(1-r*r)]
})
export function bake(model,landmarks=city(model)){
  const mesh=downtown({...model,sky:undefined}),tris=[]
  for(const buffer of [mesh,landmarks])for(let i=0;i<buffer.length;i+=3*stride){
    if(buffer===landmarks&&buffer[i+6]>4)continue
    const t=[buffer[i],buffer[i+1],buffer[i+2]]
    for(const j of [stride,2*stride])for(let k=0;k<3;k++)t.push(buffer[i+j+k]-t[k])
    tris.push(t)
  }
  const root=tree(tris)
  const bytes=Buffer.alloc(Math.ceil(mesh.length/stride/2))
  let index=0,sample=0
  for(const shell of model.shells){
    const tops=new Set()
    for(const group of [shell[8],shell[9]])for(const face of group){
      const roof=group===shell[9],cache=roof?tops:new Set()
      const nx=roof?0:Math.sin(mesh[index*stride+5]),nz=roof?0:-Math.cos(mesh[index*stride+5])
      // Inset wall samples toward the face centre so a corner touching a
      // party wall cannot leak the open sky from its other elevation.
      let cx=0,cz=0
      for(let j=0;j<face.length;j++){
        cx+=mesh[(index+j)*stride]/face.length
        cz+=mesh[(index+j)*stride+2]/face.length
      }
      for(const k of face){
        if(!cache.has(k)){
          const i=index*stride
          const x=mesh[i]+.14*nx+(roof?0:.18*(cx-mesh[i]))
          const z=mesh[i+2]+.14*nz+(roof?0:.18*(cz-mesh[i+2]))
          const y=mesh[i+1]+(roof?.18:.05)
          let seen=0
          for(const [a,b,c] of rays){
            const hit=roof?blocked(root,x,y,z,a,c,b):
              blocked(root,x,y,z,nx*c-nz*a,Math.abs(b),nz*c+nx*a)
            if(!hit)seen++
          }
          bytes[sample>>1]|=Math.round(15*seen/rays.length)<<((sample&1)*4)
          sample++
          cache.add(k)
        }
        index++
      }
    }
  }
  return bytes.subarray(0,Math.ceil(sample/2)).toString('base64')
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
  const file=new URL('../../assets/scenes/city.json',import.meta.url)
  const model=JSON.parse(await readFile(file,'utf8'))
  model.sky=bake(model)
  await writeFile(file,JSON.stringify(model))
  console.log('Baked',model.sky.length,'characters of sky visibility')
}
