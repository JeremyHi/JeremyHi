import {wallStreetPanes,type CityModel} from './shells.ts'

type Block=(x:number,z:number,y:number,w:number,d:number,h:number,a:number,kind:number,id:number,tile:number,close:boolean)=>void

// Follow surveyed edges, including slight changes in bearing between bays.
// Depths are estimates. Only the architecture that casts a long shadow or
// breaks the silhouette needs geometry. The shader keeps the finer reveals.
export function trim(model:CityModel,block:Block){
  for(const [i,[bin,x,z,,base,storey,,p,walls]] of model.shells.entries()){
    const shop=bin===1000865||bin===1000875
    if(!shop&&bin!==1000868&&bin!==1000006&&bin!==1000871)continue
    const pitch=model.styles[i][15],id=bin*7.31%100
    for(const face of walls){
      const indices=[...new Set(face)]
      const levels=indices.map(k=>p[3*k+1])
      const high=Math.max(...levels),low=Math.min(...levels)
      const edge=indices.filter(k=>p[3*k+1]===high)
      if(edge.length!==2||high-low<30)continue
      const [a,b]=edge.map(k=>3*k)
      const dx=p[b]-p[a],dz=p[b+2]-p[a+2]
      const width=Math.hypot(dx,dz)/10,angle=Math.atan2(dz,dx)
      if(width<3)continue
      const X=(x+(p[a]+p[b])/2)/10,Z=(z+(p[a+2]+p[b+2])/2)/10
      const top=high/10
      if(bin===1000871){
        // 120 Wall: limestone coping follows the stepped terrace edges.
        // Set it into the roof to prevent light leaks along the returns.
        if(top>=40)block(X,Z,top-.26,width-.06,.54,top+.11,angle,15,id,30,true)
        continue
      }
      // At street level follow the double-width shop bays of elevation().
      // The narrow projecting base, piers and lintel frame the recessed glass.
      const bays=bin===1000868?wallStreetPanes(width):Math.round(width/pitch)
      if(shop){
        if(low!==0||width<6||top<7)continue
        const stone=bin===1000865
        const tile=stone?51:39
        block(X,Z,6.36,width-.04,.94,6.67,angle,15,id,tile,true)
        block(X,Z,2.25,width-.04,.72,2.58,angle,15,id,tile,true)
        // Use an even bay count so a return can never put the posts on
        // the opposite half of a pane when its winding reverses.
        if(bays%2===0)for(let j=2;j<bays;j+=2){
          const u=width*(j/bays-.5)
          block(X+u*Math.cos(angle),Z+u*Math.sin(angle),2.58,stone?.48:.24,.57,6.36,angle,15,id,tile,true)
        }
        continue
      }
      // These two towers have vertical, rectangular street-to-roof panels.
      // Leave penthouses and the short corners to the surveyed mesh.
      if(low!==0||width<8||indices.length!==4)continue
      const glass=bin===1000868
      const start=Math.max(6.5,base/10+storey/1000)
      // Match the integer pane count in shells.ts. Recess the back of the
      // profile into the glass by 5 cm. No need to assume a winding order.
      const projection=.48
      const normal=Math.sign((X-x/10)*dz-(Z-z/10)*dx)
      const offset=normal*(projection-.05)/2
      const c=Math.cos(angle),s=Math.sin(angle)
      const at=(u:number,y:number,w:number,d:number,h:number)=>
        block(X+c*u+s*offset,Z+s*u-c*offset,y,w,d,h,angle,15,id,glass?39:50,true)
      // 111 Wall has a primary aluminium blade every four panes. At
      // 4 New York Plaza the solid pier between every bay projects.
      for(let j=glass?4:1;j<bays;j+=glass?4:1)
        at(width*(j/bays-.5),start,glass?.94:width/bays*.36,projection+.05,top-.48)
      at(0,top-.48,width-.04,projection+.17,top+.07)
      at(0,start-.34,width-.04,projection+.27,start)
    }
  }
}
