import {stride} from './mesh.ts'
// A plan of what the free camera must not enter: for every three metres, the
// lowest and highest surface of whatever stands there. Decks and viaducts
// keep their clearance, so the camera can pass beneath them.
const cell=3,x0=-1800,z0=-1100,columns=1050,rows=1200
const skipped=new Set([5,17,22,23,25,28,33,35,40,44,45,49])
export type Solid=ReturnType<typeof solid>
export function solid(shells:ArrayLike<number>[],structures:ArrayLike<number>[]){
  const low=new Int16Array(columns*rows).fill(32767),high=new Int16Array(columns*rows).fill(-32768)
  function mark(i:number,j:number,y:number,base:number){
    if(i<0||j<0||i>=columns||j>=rows)return
    const k=j*columns+i
    low[k]=Math.min(low[k],base*10);high[k]=Math.max(high[k],y*10)
  }
  for(const [group,grounded] of [[shells,true],[structures,false]] as const)for(const m of group)for(let v=0;v<m.length;v+=3*stride){
    if(!grounded&&skipped.has(m[v+6]))continue
    const ax=(m[v]-x0)/cell,az=(m[v+2]-z0)/cell,bx=(m[v+stride]-x0)/cell,bz=(m[v+stride+2]-z0)/cell
    const cx=(m[v+2*stride]-x0)/cell,cz=(m[v+2*stride+2]-z0)/cell
    const top=Math.max(m[v+1],m[v+stride+1],m[v+2*stride+1])
    const base=grounded?0:Math.min(m[v+1],m[v+stride+1],m[v+2*stride+1])
    if(top<3.4)continue
    // Edges catch walls, which cover no area in plan.
    for(const [px,pz,qx,qz] of [[ax,az,bx,bz],[bx,bz,cx,cz],[cx,cz,ax,az]]){
      const n=Math.ceil(Math.max(Math.abs(qx-px),Math.abs(qz-pz))*1.5)||1
      for(let i=0;i<=n;i++)mark(Math.floor(px+(qx-px)*i/n),Math.floor(pz+(qz-pz)*i/n),top,base)
    }
    const area=(bx-ax)*(cz-az)-(cx-ax)*(bz-az)
    if(Math.abs(area)<2)continue
    for(let j=Math.floor(Math.min(az,bz,cz));j<=Math.max(az,bz,cz);j++)for(let i=Math.floor(Math.min(ax,bx,cx));i<=Math.max(ax,bx,cx);i++){
      const x=i+.5,z=j+.5
      const s=((bx-ax)*(z-az)-(x-ax)*(bz-az))/area,t=((x-ax)*(cz-az)-(cx-ax)*(z-az))/area
      if(s>=0&&t>=0&&s+t<=1)mark(i,j,top,base)
    }
  }
  // Hand-built landmarks are hollow. Flood the open ground from the river;
  // whatever it cannot reach at street level is inside a building.
  const open=new Uint8Array(columns*rows),queue=new Int32Array(columns*rows)
  let head=0,tail=0
  const visit=(k:number)=>{if(!open[k]&&!(low[k]<80&&high[k]>42)){open[k]=1;queue[tail++]=k}}
  visit(Math.floor((300-z0)/cell)*columns+Math.floor((0-x0)/cell))
  while(head<tail){
    const k=queue[head++],i=k%columns
    if(i)visit(k-1)
    if(i<columns-1)visit(k+1)
    if(k>=columns)visit(k-columns)
    if(k<columns*(rows-1))visit(k+columns)
  }
  for(let k=0;k<open.length;k++)if(!open[k]&&!(low[k]<80&&high[k]>42)){low[k]=0;high[k]=Math.max(high[k],90)}
  function hit(x:number,y:number,z:number,radius=2.6){
    const a=Math.floor((x-radius-x0)/cell),b=Math.floor((x+radius-x0)/cell)
    const c=Math.floor((z-radius-z0)/cell),d=Math.floor((z+radius-z0)/cell)
    for(let j=Math.max(0,c);j<=Math.min(rows-1,d);j++)for(let i=Math.max(0,a);i<=Math.min(columns-1,b);i++){
      const k=j*columns+i
      if(y>low[k]/10-1.4&&y<high[k]/10+1.8)return true
    }
    return false
  }
  return {hit,
    // Free distance around the lens, for the near plane.
    clearance(x:number,y:number,z:number){
      for(const r of [4,8,16,32,64])if(hit(x,y,z,r)||hit(x,y-r,z,2)||hit(x,y+r,z,2))return r/2
      return 64
    }
  }
}
