// Surveyed city from assets/scenes/city.json, baked by city_model.py. Units in
// the file are decimetres on the same east, up, north grid as the camera.
import {stride} from './mesh.ts'
export type Shell=[number,number,number,number,number,number,number,number[],number[][],number[][]]
export type Flat=[number[],number[]]
export type Ground={land:Flat,roads:Flat,green:Flat,deck:Flat,raised:Flat,quay:number[][],berths:number[][],
  parapet:number[][],bents:number[][],trees:number[][],shore:number,ramps?:[number,number[]][],
  greenRoofs?:[number,number,number][]}
export type CityModel={shells:Shell[],styles:number[][],ground:Ground,sky?:string}
// Façade tiles from this number on index the table of surveyed styles.
export const surveyed=100

// The east-river elevation of 111 Wall shows nine four-pane bays over
// 66 metres. Round split returns to whole bays before adding the trim.
export const wallStreetPanes=(width:number)=>4*Math.max(1,Math.round(width/7.35))

const roofKinds=[4,8,50,20,15]
export function shells(model:CityModel){
  let count=0
  for(const shell of model.shells)for(const group of [shell[8],shell[9]])for(const face of group)count+=face.length
  // Keep the survey and its baked samples intact. A small, fixed budget
  // of illustrative plant, tanks and penthouses uses the same shadow and depth passes.
  const sites:{x:number,y:number,z:number,bin:number,tank:boolean,house:boolean}[]=[]
  const planted=new Map((model.ground?.greenRoofs??[]).map(([bin,,roof])=>[bin,roof/10]))
  const beds:{x:number,y:number,z:number,bin:number,area:number,gap:number}[]=[]
  const tankCap=40,houseCap=28,unitCap=132,bedCap=56
  const out=new Float32Array((count+3*(tankCap*38+houseCap*12+unitCap*10+bedCap*32))*stride)
  // bake-sky.mjs casts cosine-weighted sky rays against the actual city.
  // Two samples per byte, low nibble first. Reserve a diffuse bounce floor
  // for enclosed courtyards. Unbaked survey previews get unoccluded sky.
  const sky=model.sky?atob(model.sky):''
  // Approximate multiple diffuse bounces in narrow streets. This belongs
  // only to skylight, never the time-varying direct sun or office lamps.
  const diffuse=Array.from({length:16},(_,i)=>.49+.51*(i/15)**.75)
  let at=0,sample=0
  function put(x:number,y:number,z:number,angle:number,kind:number,id:number,tile:number,light:number,bay:number,floor:number){
    out[at]=x;out[at+1]=y;out[at+2]=z
    out[at+5]=angle;out[at+6]=kind;out[at+7]=id;out[at+8]=tile;out[at+9]=light;out[at+10]=bay;out[at+11]=floor
    at+=stride
  }
  for(const [i,shell] of model.shells.entries()){
    const [bin,ox,oz,roof,base,storey,,p,walls,roofs]=shell
    const style=model.styles[i],tile=surveyed+i,id=(bin*7.31)%100
    const X=(k:number)=>(ox+p[3*k])/10,Y=(k:number)=>p[3*k+1]/10,Z=(k:number)=>(oz+p[3*k+2])/10
    // One sample per unique corner on a wall. Adjacent walls use different
    // normals. Roof triangles share a single upward lobe at each point.
    const cached=new Float32Array(p.length/3)
    const receiver=new Int32Array(p.length/3)
    let surface=0
    function access(k:number){
      if(receiver[k]!==surface){
        const seen=sky?(sky.charCodeAt(sample>>1)>>((sample&1)*4))&15:15
        cached[k]=diffuse[seen]
        receiver[k]=surface
        sample++
      }
      return cached[k]
    }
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
      surface++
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
      const kind=above?crown:bin===1000868&&width>8&&low===0?3:2
      // Whole bays meet at the corners. Returns too narrow for one stay solid.
      const columns=kind===4||width<style[15]*.62||high-low<1.7||(above&&high-low<5)?0:kind===3?wallStreetPanes(width):Math.max(1,Math.round(width/style[15]))
      const angle=Math.atan2(nx,-nz)
      for(const k of face){
        const u=(-X(k)*nz+Z(k)*nx-lo)/Math.max(width,.01),y=Y(k)
        put(X(k),y,Z(k),angle,kind,id,tile,access(k),columns?u*columns:0,kind===3?y/4.18:level(y))
      }
    }
    surface++
    let pad=2.2,px=0,pz=0,top=0
    for(const face of roofs){
      const [a,b,c]=face
      const ux=X(b)-X(a),uy=Y(b)-Y(a),uz=Z(b)-Z(a),vx=X(c)-X(a),vy=Y(c)-Y(a),vz=Z(c)-Z(a)
      const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx
      // An incircle is entirely within the roof triangle, even on a
      // concave block or a setback. Avoid crowns and sloped cap faces.
      // Prefer flat mid-rise roofs in the Pier 1 opening view.
      const opening=Math.hypot(ox,oz)<12800&&oz>1600
      if(roof>210&&roof<1480&&Math.abs(Y(a)-roof/10)<.25&&uy===0&&vy===0&&(opening?bin%5!==4:bin%5<2)){
        const A=Math.hypot(ux-vx,uz-vz),B=Math.hypot(vx,vz),C=Math.hypot(ux,uz)
        const perimeter=A+B+C,r=Math.abs(ny)/perimeter
        if(r>pad){
          pad=r;top=Y(a)
          px=X(a)+(B*ux+C*vx)/perimeter
          pz=Z(a)+(B*uz+C*vz)/perimeter
        }
      }
      const pitched=Math.abs(ny)<.985*Math.hypot(nx,ny,nz)
      const kind=pitched&&roofKinds[style[16]]!==4?roofKinds[style[16]]:4
      for(const k of face)put(X(k),Y(k),Z(k),Math.atan2(nx,-nz),kind,id,tile,access(k),0,0)
      const want=planted.get(bin)
      if(want)for(let j=0;j<face.length;j+=3){
        const [ia,ib,ic]=[face[j],face[j+1],face[j+2]]
        const ux=X(ib)-X(ia),uy=Y(ib)-Y(ia),uz=Z(ib)-Z(ia),vx=X(ic)-X(ia),vy=Y(ic)-Y(ia),vz=Z(ic)-Z(ia)
        const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx
        if(Math.abs(ny)<.9*Math.hypot(nx,ny,nz))continue
        const A=Math.hypot(ux-vx,uz-vz),B=Math.hypot(vx,vz),C=Math.hypot(ux,uz)
        const r=Math.abs(ny)/(A+B+C),gap=Math.abs(Y(ia)-want)
        const prev=beds.find(b=>b.bin===bin)
        const better=!prev||gap<prev.gap-.4||(Math.abs(gap-prev.gap)<.4&&r>prev.area)
        if(r>.28&&gap<16&&better){
          const bed={x:X(ia)+(B*ux+C*vx)/(A+B+C),y:Y(ia),z:Z(ia)+(B*uz+C*vz)/(A+B+C),bin,area:r,gap}
          if(prev)Object.assign(prev,bed)
          else beds.push(bed)
        }
      }
    }
    if(top){
      const tank=!style[12]&&top<118&&(bin%4===0||(Math.hypot(ox,oz)<12800&&oz>1600&&bin%3===0))
      const house=!tank&&top>28&&top<130&&(bin%5===0||bin%7===0)
      sites.push({x:px,y:top,z:pz,bin,tank,house})
    }
  }
  let tanks=0,houses=0,units=0
  for(const {x,y,z,bin,tank,house} of sites){
    const theta=(bin%91)*.01745
    // Octagonal timber cistern, tapered cap and a narrow support plinth.
    // Other roofs get a mechanical penthouse or a louvred air handler.
    const cistern=tank&&tanks<tankCap
    const penthouse=!cistern&&house&&houses<houseCap
    if(cistern)tanks++
    else if(penthouse)houses++
    else if(units>=unitCap)continue
    else units++
    const radius=cistern?2.35+(bin%5)*.08:penthouse?3.15+(bin%4)*.22:1.95
    const vertex=(i:number,h:number,r:number,kind:number)=>{
      const angle=theta+i*Math.PI/(cistern?4:2)
      const dx=Math.cos(angle)*r,dz=Math.sin(angle)*r
      put(x+dx,y+h,z+dz,angle,kind,bin%83+5,8,1,0,0)
    }
    const sides=cistern?8:4
    const low=cistern?1.85:0,high=cistern?6.35+(bin%4)*.16:penthouse?4.05+(bin%3)*.35:1.55+(bin%3)*.14
    for(let j=0;j<sides;j++){
      for(const k of [0,1,3,0,3,2])vertex(j+k%2,k<2?low:high,radius,cistern?47:13)
      if(cistern){
        vertex(j,high,radius,13);vertex(j+1,high,radius,13);vertex(0,high+1.15,0,13)
      }
    }
    if(!cistern)for(const k of [0,1,2,0,2,3])vertex(k,high,radius,penthouse?4:13)
    if(penthouse)for(const k of [0,1,2,0,2,3])vertex(k,high+.22,radius*1.06,13)
    if(cistern){
      for(let j=0;j<4;j++)for(const k of [0,1,3,0,3,2])vertex((j+k%2)*2,k<2?0:low,1.55,17)
      for(let j=1;j<7;j++)for(const k of [0,j,j+1])vertex(k,low,radius,17)
    }
  }
  // Low sedum beds on OTI green-roof buildings, inset from the parapet and
  // shifted off any cistern or penthouse that already occupies the pad.
  let plantedBeds=0
  for(const bed of beds){
    if(plantedBeds>=bedCap)break
    const occupied=sites.find(s=>s.bin===bed.bin)
    const x=bed.x+(occupied?2.4:0),z=bed.z+(occupied?-1.8:0),y=bed.y
    const radius=Math.min(3.4,Math.max(1.5,bed.area*.72)),high=.32+(bed.bin%3)*.05
    const theta=(bed.bin%91)*.01745
    const vertex=(i:number,h:number,r:number,kind:number)=>{
      const angle=theta+i*Math.PI/4
      put(x+Math.cos(angle)*r,y+h,z+Math.sin(angle)*r,angle,kind,bed.bin%83+5,8,1,0,0)
    }
    for(let j=0;j<8;j++){
      for(const k of [0,1,3,0,3,2])vertex(j+k%2,k<2?0:high,radius,49)
      for(const k of [0,1,2,0,2,3])vertex(k,high,radius,49)
    }
    plantedBeds++
  }
  if(sky&&sky.length!==Math.ceil(sample/2))throw Error('Rebuild sky visibility after changing shells')
  return out.subarray(0,at)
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
