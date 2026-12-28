// Distances in the source are decimetres, relative to Pier 1. The eight
// floats occupy the same 32-byte stride as visibility.ts's triangle sorter.
import {tiles} from './visibility.ts'
export type House=[number,number,number,number[],number[],number[]]
export type Cell={b:House[],p:[number,number[],number[]][],s:number[][],t:number[],m?:number[][],far?:number[][]}
export type Route=[number,number,number,number,number,number]
export function buildCell({b,p,s,t,m=[],far=[]}:Cell){
  const v:number[]=[],routes:Route[]=[]
  function put(x:number,y:number,z:number,u:number,w:number,k:number,id:number,shade:number){
    v.push(x,y,z,u,w,k,id,shade)
  }
  function panel(x:number,z:number,X:number,Z:number,y:number,Y:number,k:number,id:number){
    const len=Math.hypot(X-x,Z-z)
    if(len<.02)return
    const shade=.73+.16*(X-x)/len+.1*(Z-z)/len
    for(const i of [0,1,3,0,3,2])put(i&1?X:x,i>1?Y:y,i&1?Z:z,i&1?len:0,i>1?Y:y,k,id,shade)
  }
  function strip(x:number,z:number,X:number,Z:number,w:number,y:number,k:number){
    const l=Math.hypot(X-x,Z-z)
    if(l<.1)return
    const a=(Z-z)/l*w/2,c=(x-X)/l*w/2
    for(const i of [0,1,3,0,3,2]){
      const d=i>1?1:-1
      put((i&1?X:x)+a*d,y,(i&1?Z:z)+c*d,i&1?l:0,d*w/2,k,w,1)
    }
  }
  function post(x:number,z:number,y:number,h:number,r:number,k:number){
    panel(x-r,z,x+r,z,y,y+h,k,0);panel(x,z-r,x,z+r,y,y+h,k,0)
  }
  for(const [k,pts,index] of p)for(const i of index){
    const x=pts[i*2]/10,z=pts[i*2+1]/10
    put(x,k===16?1.9:[2.36,2.53,2.58][k],z,x,z,k,0,1)
  }
  // Keep all triangles of a coarse building in its source cell. A loaded
  // detailed cell can replace its entire proxy range in a single frame.
  const groups=new Map<string,number>(),owners:string[]=[]
  const proxyRanges:number[]=[]
  for(const [a,c,A,C,h,i,j] of far){
    const key=i+'_'+j
    if(!groups.has(key))groups.set(key,owners.push(key))
    const group=groups.get(key)!
    const start=v.length
    const x=a/10,z=c/10,X=A/10,Z=C/10
    panel(x,z,X,z,1,h,17,1);panel(X,z,X,Z,1,h,17,1)
    panel(X,Z,x,Z,1,h,17,1);panel(x,Z,x,z,1,h,17,1)
    strip(x,(z+Z)/2,X,(z+Z)/2,Z-z,h,17)
    for(let at=start;at<v.length;at+=24)proxyRanges[at/24]=group
  }
  for(const [bin,height,year,pts,index,ends] of b){
    const H=height+2.4,id=bin%97
    const style=height>60&&year>=1960?5:year<1940?3:4
    const empire=bin===1015862,chrysler=bin===1036156
    let cx=0,cz=0
    for(let i=0;i<ends[0];i++){cx+=pts[2*i]/10/ends[0];cz+=pts[2*i+1]/10/ends[0]}
    function tier(base:number,top:number,scale:number){
      const x=(i:number)=>cx+(pts[i*2]/10-cx)*scale,z=(i:number)=>cz+(pts[i*2+1]/10-cz)*scale
      let start=0
      for(const end of ends){
        for(let i=start;i<end;i++){
          const j=i+1===end?start:i+1
          panel(x(i),z(i),x(j),z(j),base,top,style,id)
        }
        start=end
      }
      for(const i of index)put(x(i),top,z(i),x(i),z(i),6,id,1)
    }
    if(empire||chrysler){
      const levels=empire?[[73,1],[110,.77],[310,.51],[340,.39],[373,.18],[383,.1],[445,.022]]:
        [[75,1],[175,.71],[232,.58],[252,.48],[268,.35],[282,.22],[296,.12],[321,.025]]
      let y=2
      for(const [top,scale] of levels){tier(y,top,scale);y=top}
    }else tier(2,H,1)
  }
  for(const [width,reverse,...line] of s){
    for(let i=2;i<line.length;i+=2){
      const x=line[i-2]/10,z=line[i-1]/10,X=line[i]/10,Z=line[i+1]/10
      const L=Math.hypot(X-x,Z-z),dx=(X-x)/L,dz=(Z-z)/L
      if(L<.25)continue
      if(width===2){
        strip(x,z,X,Z,2.7,2.6,7)
        if(L>15){
          const a=x+dx*5+dz*1.94,c=z+dz*5-dx*1.94
          strip(a-dx,c-dz,a+dx,c+dz,.5,3.04,14)
          panel(a-dx+dz*.23,c-dz-dx*.23,a+dx+dz*.23,c+dz-dx*.23,3.04,3.53,14,0)
          for(const sign of [-1,1])post(a+dx*.73*sign,c+dz*.73*sign,2.52,.52,.07,10)
        }
        continue
      }
      if(z>1350){
        strip(x,z,X,Z,width+5,2.61,8)
        strip(x,z,X,Z,width,2.65,9)
      }
      if(L<20)continue
      routes.push([x,z,X,Z,width,reverse])
      const side=width*.5+1.1
      for(let d=7;d<L-4;d+=36){
        const u=x+dx*d+dz*side,w=z+dz*d-dx*side
        if(z<=1350){
          // The fixture, sign and basket share a curb station. Keep them
          // inside the existing tile so the Pier view never submits them.
          post(u,w,2.5,5.23,.054,10)
          post(u,w,2.5,.62,.124,10)
          const a=u-dz*1.46,b=w+dx*1.46
          // Tapered mast arm and curved cobra head, with the light below
          // the housing rather than a luminous box in broad daylight.
          function profile(t:number,y:number,h:number,T:number,Y:number,H:number,k:number){
            for(const i of [0,1,3,0,3,2]){
              const q=i&1?T:t,high=i&1?Y:y
              put(u-dz*q,high-(i>1?0:i&1?H:h),w+dx*q,q,high,k,0,1)
            }
          }
          profile(0,7.62,.086,.55,7.79,.058,10)
          profile(.55,7.79,.058,1.24,7.84,.055,10)
          profile(1.14,7.85,.07,1.37,7.91,.19,10)
          profile(1.37,7.91,.19,1.77,7.82,.10,10)
          strip(a+dz*.23,b-dx*.23,a-dz*.29,b+dx*.29,.26,7.72,11)
          if(d===7){
            panel(u-dx*.19,w-dz*.19,u+dx*.19,w+dz*.19,4.65,5.21,21,0)
            if(width>=7&&L>30){
              // Pedestrian signal, with a recessed lens and a yellow return.
              panel(u-dz*.33,w+dx*.33,u+dz*.33,w-dx*.33,5.29,5.93,22,0)
              panel(u-dx*.15,w-dz*.15,u+dx*.15,w+dz*.15,5.29,5.93,23,0)
              const ex=u+dx*3.45,ez=w+dz*3.45
              for(let j=0;j<6;j++){
                const t=j*Math.PI/3,T=t+Math.PI/3
                panel(ex+.32*Math.cos(t),ez+.32*Math.sin(t),ex+.32*Math.cos(T),ez+.32*Math.sin(T),2.58,3.6,24,0)
              }
            }
          }
        }else{
          post(u,w,2.5,5,.09,10);post(u,w,7.45,.42,.26,11)
        }
        if(d===7){
          post(u+dx*2,w+dz*2,2.5,.87,.18,12)
          if(z<=1350){
            post(u+dx*2,w+dz*2,2.59,.18,.24,10)
            post(u+dx*2,w+dz*2,3.37,.095,.205,10)
            post(u+dx*2,w+dz*2,3.465,.09,.074,10)
          }
          post(u+dx*2,w+dz*2,3.05,.14,.27,12)
        }
      }
      if(z>1350&&width>=8)strip(x+dx*3,z+dz*3,x+dx*6,z+dz*6,width-1,2.69,13)
    }
  }
  for(const [x,z,bike] of m){
    // Use the nearest centerline as the bearing, since the point datasets
    // give locations but do not specify the orientation of rails or docks.
    let best=Infinity,dx=.88,dz=.47
    for(const [, ,...line] of s)for(let j=2;j<line.length;j+=2){
      const a=line[j-2]/10,b=line[j-1]/10,u=line[j]/10-a,w=line[j+1]/10-b,l=Math.hypot(u,w)
      if(!l)continue
      const d=Math.min(1,Math.max(0,((x-a)*u+(z-b)*w)/(l*l)))
      const distance=Math.hypot(x-a-d*u,z-b-d*w)
      if(distance<best){dx=u/l;dz=w/l;best=distance}
    }
    if(bike){
      strip(x-4*dx,z-4*dz,x+4*dx,z+4*dz,.55,2.76,10)
      for(let j=-4;j<=4;j++){
        post(x+dx*j,z+dz*j,2.7,.84,.135,18)
        panel(x+dx*j,z+dz*j,x+dx*j+dz*.61,z+dz*j-dx*.61,3.06,3.34,18,1)
      }
    }else{
      strip(x-2*dx,z-2*dz,x+2*dx,z+2*dz,1.86,2.76,10)
      for(const side of [-1,1]){
        const a=x+side*.96*dz,b=z-side*.96*dx
        panel(a-2*dx,b-2*dz,a+2*dx,b+2*dz,3.61,3.76,19,0)
        for(let j=-2;j<=2;j+=.5)post(a+j*dx,b+j*dz,2.67,1,.046,19)
        post(a-2*dx,b-2*dz,2.67,2.26,.07,19)
        post(a-2*dx,b-2*dz,4.93,.34,.17,20)
      }
    }
  }
  for(let i=0;i<t.length;i+=3){
    const x=t[i],z=t[i+1],h=t[i+2],r=h*.32
    post(x,z,2.45,h*.58,.16,14)
    for(let j=0;j<6;j++){
      const a=j*Math.PI/3,c=a+Math.PI/3
      for(const d of [.37,1.08]){
        for(const angle of [a,c])put(x+r*Math.cos(angle),2.5+h*.71,z+r*Math.sin(angle),x,z,15,i%23,.77+.16*Math.sin(a))
        put(x,2.5+h*d,z,x,z,15,i%23,d)
      }
    }
  }
  const mesh=tiles(new Float32Array(v).buffer,128,far.length?proxyRanges:undefined)
  const proxies=mesh.groups?.map(group=>owners[group-1])
  return {mesh,proxies,routes,buildings:b}
}

// Look up only nearby footprints. Use the same rings for walls and collision.
export function blocks([bin,h,,pts,,ends]:House,x:number,y:number,z:number,r:number){
  if(y>(bin===1015862?445:bin===1036156?321:h+2.4)+1.8)return false
  let start=0,inside=false
  for(const end of ends){
    for(let i=start;i<end;i++){
      const j=i+1===end?start:i+1,a=pts[2*i]/10,b=pts[2*i+1]/10,c=pts[2*j]/10,d=pts[2*j+1]/10
      if((b>z)!==(d>z)&&x<a+(z-b)*(c-a)/(d-b))inside=!inside
      const u=c-a,w=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*w)/(u*u+w*w||1)))
      if((x-a-u*t)**2+(z-b-w*t)**2<r*r)return true
    }
    start=end
  }
  return inside
}
