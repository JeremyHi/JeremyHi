// Surveyed city from assets/scenes/city.json, baked by city_model.py. Units in
// the file are decimetres on the same east, up, north grid as the camera.
import {stride} from './mesh.ts'
export type Shell=[number,number,number,number,number,number,number,number[],number[][],number[][]]
export type Flat=[number[],number[]]
export type Ground={land:Flat,roads:Flat,green:Flat,deck:Flat,raised:Flat,quay:number[][],berths:number[][],
  parapet:number[][],bents:number[][],trees:number[][],shore:number,ramps?:[number,number[]][],jersey?:{towers:number[][],bank:number[]}}
export type CityModel={shells:Shell[],styles:number[][],ground:Ground}
// Façade tiles from this number on index the table of surveyed styles.
export const surveyed=100

const roofKinds=[4,8,50,20,15]
export function shells(model:CityModel,bank:number){
  const list=model.shells.map((shell,i)=>({shell,i})).filter(({shell})=>shell[6]===bank)
  let count=0
  for(const {shell} of list)for(const group of [shell[8],shell[9]])for(const face of group)count+=face.length
  const out=new Float32Array(count*stride)
  // Neighbours as cylinders, for the share of the sky each wall can see.
  const cell=150,grid=new Map<number,number[][]>()
  const key=(x:number,z:number)=>Math.floor(x/cell)*4096+Math.floor(z/cell)
  for(const shell of model.shells){
    let r=0
    for(let i=0;i<shell[7].length;i+=3)r=Math.max(r,Math.hypot(shell[7][i],shell[7][i+2]))
    const k=key(shell[1]/10,shell[2]/10)
    if(!grid.has(k))grid.set(k,[])
    grid.get(k)!.push([shell[1]/10,shell[2]/10,shell[3]/10,r*.062,shell[0]])
  }
  function access(x:number,z:number,y:number,nx:number,nz:number,self:number){
    let blocked=0
    for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const [X,Z,h,r,bin] of grid.get(key(x+i*cell,z+j*cell))??[]){
      if(h<=y||bin===self)continue
      const dx=X-x,dz=Z-z,front=dx*nx+dz*nz
      if(front<=0)continue
      const range=Math.sqrt(dx*dx+dz*dz),near=Math.max(1,range-r)
      blocked+=front/range*Math.min(1,r/range)*(h-y)/Math.sqrt((h-y)**2+near*near)
    }
    return .36+.64*Math.exp(-.54*blocked)
  }
  let at=0
  function put(x:number,y:number,z:number,angle:number,kind:number,id:number,tile:number,light:number,bay:number,floor:number){
    out[at]=x;out[at+1]=y;out[at+2]=z
    out[at+5]=angle;out[at+6]=kind;out[at+7]=id;out[at+8]=tile;out[at+9]=light;out[at+10]=bay;out[at+11]=floor
    at+=stride
  }
  for(const {shell,i} of list){
    const [bin,ox,oz,roof,base,storey,,p,walls,roofs]=shell
    const style=model.styles[i],tile=surveyed+i,id=(bin*7.31)%100
    const X=(k:number)=>(ox+p[3*k])/10,Y=(k:number)=>p[3*k+1]/10,Z=(k:number)=>(oz+p[3*k+2])/10
    const rise=storey/1000,datum=1-base/10/rise
    // Close a setback on the nearest floor line so no window is cut by it.
    const level=(y:number)=>{
      const v=y/rise+datum,near=Math.round(v)
      return Math.abs(v-near)<(style[6]<.7?.3:0)?near:v
    }
    // Crowns of the old towers stay in stone. Later bulkheads are louvred.
    const crown=style[16]||style[17]?2:4
    // The survey winds its faces for a right-handed grid and this one is
    // left-handed. The sign of the enclosed volume tells which way is out.
    let volume=0
    for(const group of [walls,roofs])for(const face of group)for(let j=0;j<face.length;j+=3){
      const [a,b,c]=[face[j]*3,face[j+1]*3,face[j+2]*3]
      volume+=p[a]*(p[b+1]*p[c+2]-p[b+2]*p[c+1])+p[a+1]*(p[b+2]*p[c]-p[b]*p[c+2])+p[a+2]*(p[b]*p[c+1]-p[b+1]*p[c])
    }
    const outward=volume<0?-1:1
    for(const face of walls){
      const [a,b,c]=face
      let nx=(Y(b)-Y(a))*(Z(c)-Z(a))-(Z(b)-Z(a))*(Y(c)-Y(a)),nz=(X(b)-X(a))*(Y(c)-Y(a))-(Y(b)-Y(a))*(X(c)-X(a))
      const flat=(Math.hypot(nx,nz)||1)*outward
      nx/=flat;nz/=flat
      let lo=Infinity,hi=-Infinity,low=Infinity,high=-Infinity
      for(const k of face){
        const u=-X(k)*nz+Z(k)*nx
        lo=Math.min(lo,u);hi=Math.max(hi,u);low=Math.min(low,Y(k));high=Math.max(high,Y(k))
      }
      const width=hi-lo,above=low>roof/10-.6
      const kind=above?crown:2
      // Whole bays meet at the corners. Returns too narrow for one stay solid.
      const columns=kind===4||width<style[15]*.62||high-low<1.7||(above&&high-low<5)?0:Math.max(1,Math.round(width/style[15]))
      const mx=(X(a)+X(c))/2+nx,mz=(Z(a)+Z(c))/2+nz
      const bright=access(mx,mz,high-1,nx,nz,bin),dim=access(mx,mz,Math.max(3,low),nx,nz,bin)
      const angle=Math.atan2(nx,-nz)
      for(const k of face){
        const u=(-X(k)*nz+Z(k)*nx-lo)/Math.max(width,.01),y=Y(k)
        put(X(k),y,Z(k),angle,kind,id,tile,dim+(bright-dim)*(y-low)/Math.max(.1,high-low),columns?u*columns:0,level(y))
      }
    }
    for(const face of roofs){
      const [a,b,c]=face
      const ux=X(b)-X(a),uy=Y(b)-Y(a),uz=Z(b)-Z(a),vx=X(c)-X(a),vy=Y(c)-Y(a),vz=Z(c)-Z(a)
      const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx
      const pitched=Math.abs(ny)<.985*Math.hypot(nx,ny,nz)
      const kind=pitched&&roofKinds[style[16]]!==4?roofKinds[style[16]]:4
      for(const k of face)put(X(k),Y(k),Z(k),Math.atan2(nx,-nz),kind,id,tile,1,0,0)
    }
  }
  return out
}

// Five texels per building, read by index in the façade shader.
export function styleTable(model:CityModel){
  const table=new Float32Array(model.styles.length*20)
  model.styles.forEach((s,i)=>{
    const dark=(model.shells[i][0]*.618)%1<.5
    const frame=s[12]?(dark?.06:.36):(dark?.05:.30)
    table.set([s[0],s[1],s[2],s[16], s[3],s[4],s[5],s[9], frame,frame*1.02,frame*1.05,s[8],
      s[6],s[7],s[10],s[11], s[12],s[13],s[14],s[17]],i*20)
  })
  return table
}
