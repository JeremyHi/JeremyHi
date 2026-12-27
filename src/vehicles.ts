// Original metric models. Local axes are starboard, up, bow/nose. Positions,
// smooth normals and a material index share one immutable vertex buffer.
export const vehicleStride=7
export function vehicles(){
  const out:number[]=[]
  const paint=0,hull=1,glass=2,steel=3,red=4,green=5,white=6,body=7,rotor=8,foam=9,blue=10
  type Point=number[]
  function triangle(a:Point,b:Point,c:Point,m:number){
    const [x,y,z]=b.map((v,i)=>v-a[i]),[u,v,w]=c.map((n,i)=>n-a[i])
    const normal=[y*w-z*v,z*u-x*w,x*v-y*u]
    const len=Math.hypot(...normal)
    if(len<1e-8)return
    for(const p of [a,b,c])out.push(...p,...normal.map(n=>n/len),m)
  }
  function quad(a:Point,b:Point,c:Point,d:Point,m:number){
    triangle(a,b,c,m)
    triangle(a,c,d,m)
  }
  // Sweep a rounded deck through a series of tapered horizontal sections.
  function deck(x:number,m:number,...levels:number[][]){
    const rings=levels.map(([y,w,a,b,r])=>Array.from({length:36},(_,i)=>{
      const side=Math.floor(i/9),angle=(side+i%9/8)*Math.PI/2
      return [x+([1,2].includes(side)?-1:1)*(w-r)+r*Math.cos(angle),
        y,(side<2?b-r:a+r)+r*Math.sin(angle)]
    }))
    for(let j=1;j<rings.length;j++){
      const low=rings[j-1],high=rings[j]
      high.forEach((p,i)=>{
        const k=(i+1)%high.length
        quad(low[i],low[k],high[k],p,m)
        if(j===rings.length-1)triangle(high[0],p,high[k],m)
        if(j===1)triangle(low[0],low[k],low[i],m)
      })
    }
  }
  // Ellipsoids use analytic normals so highlights track a curved canopy.
  function oval(x:number,y:number,z:number,w:number,h:number,d:number,m:number,n=12){
    const point=(i:number,j:number)=>{
      const u=i*Math.PI/n,v=(j/n-.5)*Math.PI
      const a=Math.cos(u)*Math.cos(v),b=Math.sin(v),c=Math.sin(u)*Math.cos(v)
      out.push(x+w*a,y+h*b,z+d*c,a/w,b/h,c/d,m)
    }
    for(let i=0;i<n*2;i++)for(let j=0;j<n;j++){
      point(i,j);point(i+1,j);point(i+1,j+1)
      point(i,j);point(i+1,j+1);point(i,j+1)
    }
  }
  function tube(a:Point,b:Point,r:number,m=steel,R=r){
    const [x,y,z]=b.map((n,i)=>n-a[i]),s=Math.hypot(x,y,z),l=Math.hypot(x,z)
    const u=l?[z/l,0,-x/l]:[1,0,0]
    const v=[y*u[2]/s,(z*u[0]-x*u[2])/s,-y*u[0]/s]
    function p(center:Point,i:number,r:number){
      const t=i*Math.PI/5
      return center.map((n,j)=>n+r*(u[j]*Math.sin(t)+v[j]*Math.cos(t)))
    }
    for(let i=0;i<10;i++)quad(p(a,i,r),p(a,i+1,r),p(b,i+1,R),p(b,i,R),m)
  }
  // Twin wave-piercing bows, rubbing strakes, saloon, wheelhouse and rails.
  for(const side of [-1,1]){
    const x=side*3.05
    deck(x,hull,[-.3,.77,-12,11,.68],[1.18,1.08,-12.7,13.2,1.07])
    deck(x,blue,[1.15,1.1,-12.7,13.2,1.08],[1.68,1.11,-12.75,13.3,1.09])
    tube([side*3.95,2,-11],[side*3.95,2,10],.12,hull)
    for(const y of [2,5.12]){
      const end=y===2?11:4.5
      tube([x*1.2,y+1,-11.5],[x*1.2,y+1,end],.055,paint)
      for(let z=-11.5;z<end;z+=1.6)tube([x*1.2,y,z],[x*1.2,y+1,z],.046,paint)
    }
    for(let i=-9;i<9;i+=1.52)tube([x*1.16,2.64,i],[x*1.16,4.59,i-.36],.09,paint)
    oval(side*3.25,5.54,7,.23,.18,.2,side<0?red:green,6)
  }
  deck(0,paint,[1.58,4.05,-12.6,12.5,2.6],[2.75,3.95,-12.4,12.1,2.5])
  deck(0,glass,[2.71,3.55,-9.8,10.4,1.1],[4.62,3.55,-10,9.3,1.2])
  deck(0,paint,[4.57,3.91,-11.8,10.5,1.3],[5.13,3.86,-11.8,10,1.3])
  deck(0,blue,[5.13,3.78,-11.6,9.9,1.25],[5.37,3.78,-11.6,9.9,1.25])
  deck(0,paint,[5.26,2.82,1,8,.8],[6.07,2.77,1,8,.8])
  deck(0,glass,[6.06,2.77,1,8,.8],[7.29,2.79,1,8.57,.8])
  deck(0,paint,[7.28,2.92,.8,8.85,1],[7.61,2.92,.8,8.8,1])
  tube([0,7.6,3],[0,10.43,3],.1)
  tube([-1.5,9.2,3],[1.5,9.2,3],.13,paint)
  oval(0,10.48,3,.2,.18,.2,white,6)
  // Vent housings, life rings, back benches and the exposed upper deck.
  for(const side of [-1,1]){
    const x=side*2.4
    deck(x,steel,[5.37,.49,-3.5,-1.4,.22],[5.86,.46,-3.45,-1.45,.22])
    for(let i=0;i<4;i++){
      const z=-5.5-i*1.19
      tube([x-.78,5.92,z],[x+.78,5.92,z],.115,paint)
      tube([x-.78,5.72,z+.22],[x+.78,5.72,z+.22],.16,blue)
    }
    for(const z of [-8.5,.3]){
      const ring=(i:number)=>[side*3.98,5.72+.31*Math.cos(i*Math.PI/6),z+.31*Math.sin(i*Math.PI/6)]
      for(let i=0;i<12;i++)tube(ring(i),ring(i+1),.079,i%3?11:paint)
    }
  }
  tube([-.93,8.27,5],[.93,8.27,5],.18,paint)
  tube([0,7.6,5],[0,8.28,5],.12,steel)
  const hullCount=out.length/vehicleStride
  // A water-plane patch for the bow waves, hull shadow and propeller wash.
  quad([-27,0,-70],[27,0,-70],[27,0,16],[-27,0,16],foam)
  const split=out.length/vehicleStride

  oval(0,0,.82,1.13,1.16,2.78,body,24)
  oval(0,1.03,-.21,.76,.53,1.64,steel,14)
  tube([0,.31,-1],[0,.85,-7.05],.46,paint,.11)
  tube([0,.83,-6.78],[0,2.08,-7.21],.26,hull,.12)
  tube([0,1.18,0],[0,1.91,0],.094)
  for(const side of [-1,1]){
    const x=.97*side
    tube([x,-1.48,-1.4],[x,-1.48,2.56],.056)
    tube([x,-1.48,2.56],[x,-1.3,2.89],.056)
    for(const z of [-.6,1.85])tube([x*.57,-.65,z],[x,-1.48,z],.057)
    tube([0,.68,-5.22],[side*1.33,.68,-5.22],.12,steel)
    oval(side*1.33,.68,-5.22,.1,.11,.14,side<0?red:green,6)
  }
  oval(0,2.15,-7.21,.21,.19,.21,red,6)
  oval(0,-.54,3.2,.24,.2,.24,white,6)
  quad([-5.6,1.91,-5.6],[5.6,1.91,-5.6],[5.6,1.91,5.6],[-5.6,1.91,5.6],rotor)
  quad([.24,-.03,-8],[.24,1.93,-8],[.24,1.93,-6.04],[.24,-.03,-6.04],rotor)
  // Airplane of unit length, scaled to each aircraft's size class. A swept
  // low-wing twin covers the regional and narrow-body jets seen here.
  const plane=out.length/vehicleStride
  const skin=12,wing=13,cowl=14
  const hullAt=(z:number,r:number,y:number,n=20)=>Array.from({length:n},(_,i)=>
    [r*Math.cos(i*2*Math.PI/n),y+r*Math.sin(i*2*Math.PI/n),z])
  const sections=[[.5,.002,-.012],[.487,.016,-.009],[.462,.030,-.004],[.425,.042,0],[.37,.049,0],
    [-.17,.049,0],[-.28,.042,.006],[-.38,.027,.018],[-.46,.012,.030],[-.5,.004,.034]]
  for(let j=1;j<sections.length;j++){
    const [a,b]=[sections[j-1],sections[j]].map(([z,r,y])=>hullAt(z,r,y))
    a.forEach((p,i)=>{const k=(i+1)%a.length;quad(p,a[k],b[k],b[i],skin)})
  }
  // Closed tapered panel: root and tip as [span, height, leading, trailing].
  function panel(root:number[],tip:number[],thick:number,m:number,upright=false){
    const at=([u,h,l,t]:number[],f:number,s:number)=>{
      const z=l+(t-l)*f,o=s*thick*(1-Math.abs(f-.35)*1.35)
      return upright?[o,u,z]:[u,h+o,z]
    }
    for(const s of [-1,1])for(const [f,F] of [[0,.35],[.35,1]])
      quad(at(root,f,s),at(tip,f,s),at(tip,F,s),at(root,F,s),m)
  }
  for(const side of [-1,1]){
    panel([side*.03,-.026,.135,-.075],[side*.19,-.008,.03,-.075],.011,wing)
    panel([side*.19,-.008,.03,-.075],[side*.455,.020,-.115,-.155],.006,wing)
    panel([side*.455,.020,-.115,-.155],[side*.470,.072,-.155,-.180],.003,wing)
    panel([side*.012,.030,-.39,-.47],[side*.175,.042,-.465,-.505],.004,wing)
    tube([side*.165,-.047,.02],[side*.165,-.047,.115],.024,cowl,.029)
    tube([side*.165,-.047,-.02],[side*.165,-.047,.02],.014,steel,.024)
    oval(side*.468,.030,-.135,.004,.004,.006,side<0?red:green,5)
    oval(side*.055,-.018,.13,.005,.005,.005,white,5)
  }
  panel([.030,0,-.335,-.475],[.185,0,-.462,-.512],.0055,wing,true)
  oval(0,.054,.02,.004,.004,.007,red,5)
  oval(0,.036,-.503,.004,.004,.004,white,5)
  return {data:new Float32Array(out),split,hullCount,plane}
}
