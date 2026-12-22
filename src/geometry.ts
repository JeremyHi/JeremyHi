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

// Silhouettes in increasing order of proximity. Separate the saddle, the
// middle ridge and the near snow line so the camera can see over the crest.
const crests=[
  [[0,0],[1024,0]],
  [[0,251],[106,298],[180,281],[220,253],[267,219],[302,207],[354,282],[410,314],[520,342],[645,303],[754,332],[884,348],[1024,357]],
  [[0,344],[91,306],[195,344],[262,322],[368,330],[415,313],[498,354],[543,370],[646,302],[704,317],[791,326],[831,366],[918,346],[1024,355]],
  [[0,397],[88,424],[140,444],[207,412],[265,428],[371,404],[412,416],[464,457],[527,504],[594,521],[635,519],[679,552],[758,558],[854,608],[1024,590]],
  [[0,600],[125,560],[190,489],[268,434],[310,426],[364,531],[419,553],[492,601],[560,681],[620,716],[1024,720]]
]
function crest(path:number[][],x:number){
  let i=1
  while(i<path.length-1&&path[i][0]<x)i++
  const [a,b]=path[i-1], [c,d]=path[i]
  return b+(d-b)*(x-a)/(c-a)
}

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
    crests.forEach((path,k)=>{
      grid(small?160:288,small?40:68,(x,v)=>{
        const top=crest(path,x*1024)
        const bottom=k===crests.length-1?730:crest(crests[k+1],x*1024)+30
        return [x,(top+v*Math.max(5,bottom-top))/698,k,v]
      })
    })
  }
  return {vertices:new Float32Array(vertices),indices:new Uint32Array(indices)}
}
