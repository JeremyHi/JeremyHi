// Coordinates are calibrated to the original cameras at 1024 pixels wide.
// Each entry describes a different segmented blade and its petiole.
const blades=[
  [99,87,415,439,269,109], [367,291,735,664,465,312],
  [51,282,354,682,199,362], [583,39,911,347,670,111],
  [389,0,865,290,638,5], [649,180,1023,682,982,278],
  [0,0,268,188,0,24], [745,19,1023,208,1017,102], [622,254,1023,682,1003,393]
]

// Wind travels from right to left with the rain. Sample it at each
// blade's center so neighboring leaves feel the gust together.
export const windOffsets=blades.map(([x0,y0,x1,y1])=>
  (x0+x1)/(2*1024)*2.4-(y0+y1)/(2*683)*.5
)

export function geometry(dark:boolean,small:boolean){
  const vertices:number[]=[],indices:number[]=[]
  // uv, surface number, distance along blade or slope
  function grid(nx:number,ny:number,point:(u:number,v:number)=>number[]){
    const start=vertices.length/4
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
      vertices.push(...point(i/nx,j/ny))
      const a=start+j*(nx+1)+i
      if(i<nx&&j<ny)indices.push(a,a+1,a+nx+1,a+nx+1,a+1,a+nx+2)
    }
  }
  if(dark){
    grid(10,8,(x,y)=>[x,y,0,0])
    blades.forEach(([x0,y0,x1,y1,ax,ay],i)=>{
      const w=x1-x0+10,h=y1-y0+10
      const spacing=small?9:6
      grid(Math.ceil(w/spacing),Math.ceil(h/spacing),(u,v)=>{
        const x=x0-5+u*w,y=y0-5+v*h
        return [x/1024,y/683,i+1,Math.min(1,Math.hypot(x-ax,y-ay)/Math.max(w,h))]
      })
    })
  }else{
    // Sample the joined ridge field more densely around the original view.
    const n=small?310:456
    const coord=(t:number)=>.5+(t-.5)*(.32+.68*(2*t-1)**2)
    grid(n,n,(x,y)=>[coord(x),coord(y),1,0])
    // The original sky is a continuous environment behind the range.
    grid(1,1,(x,y)=>[x*2-1,y*2-1,0,0])
  }
  return {vertices:new Float32Array(vertices),indices:new Uint32Array(indices)}
}
