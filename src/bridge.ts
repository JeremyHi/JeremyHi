import banks from './bridge-banks.json' with {type:'json'}

// East River rail centreline, fitted to the long straight portions of the
// supplemented GTFS B and Q shapes. Positive stationing heads to Brooklyn.
// The suspension towers are 448 m apart. Both decks follow the same grade.
export const axis=[.389,-Math.sqrt(1-.389**2)],mid=[574,648]
const [c,s]=axis
const angle=Math.atan2(s,c)
export const railHeight=(t:number)=>44-.000019*t*t
type Point=[number,number,number]
const at=(t:number,u:number,y:number):Point=>[mid[0]+t*c-u*s,y,mid[1]+t*s+u*c]

export function bridge(){
  const out:number[]=[]
  // Same layout and photographic atlas as city.ts. Local UVs on metal and
  // masonry are metres, so bolts, welds and seams stay put during a move.
  function face(a:Point,b:Point,d:Point,e:Point,k:number,id=0,tile=0){
    const normal=Math.atan2(b[2]-a[2],b[0]-a[0])
    const w=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])
    const h=Math.hypot(e[0]-a[0],e[1]-a[1],e[2]-a[2])
    const wall=k<4
    for(const p of [a,b,d,a,d,e]){
      const u=+(p===b||p===d),v=+(p===e||p===d)
      out.push(...p,wall?u:w*u,wall?1-v:h*v,normal,k,id,tile,.87,
        u*Math.round(w/1.8),p[1]/3.45)
    }
  }
  function box(x:number,z:number,y:number,w:number,d:number,h:number,r:number,k:number,id=0,tile=0){
    const cos=Math.cos(r),sin=Math.sin(r)
    const ring=(v:number)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b]):Point=>
      [x+(a*w*cos-b*d*sin)/2,v,z+(a*w*sin+b*d*cos)/2])
    const low=ring(y),top=ring(h)
    for(let i=0;i<4;i++)face(low[i],low[(i+1)%4],top[(i+1)%4],top[i],k,id,tile)
    face(top[0],top[1],top[2],top[3],k<4?4:k,id,tile)
  }
  function block(t:number,u:number,y:number,w:number,d:number,h:number,k:number){
    const [x,,z]=at(t,u,y)
    box(x,z,y,w,d,h,angle,k)
  }
  // Continue the observed shoreline on both banks past the old frustum.
  function shore(points:number[][],dx:number,dz:number){
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[X,Z]=points[i]
      face([x,-4,z],[X,-4,Z],[X,3,Z],[x,3,z],32)
      face([x,3,z],[X,3,Z],[X+dx,3,Z+dz],[x+dx,3,z+dz],22)
      const length=Math.hypot(X-x,Z-z)
      for(let j=0;j<length;j+=26){
        const u=x+(X-x)*j/length,v=z+(Z-z)*j/length
        box(u,v,3,.18,.18,8,0,17)
        box(u,v,8,1.3,.6,8.4,0,5)
      }
    }
  }
  shore([[-330,705],[-102,875],[75,955],[305,990],[545,1012],[902,977],[1680,926],[2400,900]],0,2400)
  shore([[-2400,-1660],[-476,-1100],[-147,-572],[92,-90],[226,130],[400,280],[600,319],[810,350],[1200,385],[1900,523]],0,-2600)
  for(const [x,z,w,d,h,r,year] of banks){
    const id=Math.abs(x*17+z*23)%97,tile=year<1950?[5,6,8,11,25][id%5]:[3,4,7,9,15,17,19][id%7]
    box(x,z,2,w,d,h,r/1000,0,id,tile)
    if(w>18&&d>13&&h>32)box(x,z,h,w*.38,d*.48,h+3+(id%5),r/1000,4,id)
  }
  // Finish the Brooklyn approach visible behind the rail deck. The original
  // city ends at station 510. Join the deck, cable and hangers continuously.
  const brooklyn=(t:number,u:number,y:number):Point=>[-383+.77*t+.638*u,y,754-.638*t+.77*u]
  const deckY=(t:number)=>35-.043*(t-510)
  const suspension=(t:number)=>28+51*((850-t)/364)**2
  for(let t=510;t<976;t+=10){
    const low=deckY(t),end=deckY(t+10)
    face(brooklyn(t,-13,low),brooklyn(t+10,-13,end),brooklyn(t+10,13,end),brooklyn(t,13,low),4)
    for(const u of [-12,12]){
      const P=(x:number,y:number)=>brooklyn(x,u,y)
      face(P(t,low-3),P(t+10,end-3),P(t+10,end),P(t,low),4)
      face(P(t,low+1),P(t+10,end+1),P(t+10,end+1.5),P(t,low+1.5),17)
      if(t<850){
        const a=suspension(t),b=suspension(t+10)
        face(P(t,a),P(t+10,b),P(t+10,b+.8),P(t,a+.8),4)
        face(P(t,low),P(t+.24,low),P(t+.24,a),P(t,a),4)
        if(t%20===0){
          const [x,,z]=P(t,a)
          box(x,z,a+.4,1,1,a+1.5,-.692,5)
        }
      }
    }
    if(t>=820&&t%60===0){
      const [x,,z]=brooklyn(t,0,0)
      box(x,z,0,14,27,low,-.692,10)
    }
  }
  // Longitudinal steelwork, including the web and the return flange.
  function girder(a:number,b:number,u:number,y:number,Y:number,w:number,k=36){
    const l=Math.hypot(b-a,Y-y),p=(Y-y)*w/l*.5,q=(b-a)*w/l*.5
    face(at(a+p,u,y-q),at(b+p,u,Y-q),at(b-p,u,Y+q),at(a-p,u,y+q),k)
    if(w>.28)face(at(a-p,u-w*.32,y+q),at(b-p,u-w*.32,Y+q),
      at(b-p,u+w*.32,Y+q),at(a-p,u+w*.32,y+q),37)
  }
  function cross(t:number,u:number,U:number,y:number,Y:number,w:number,k=36){
    const l=Math.hypot(U-u,Y-y),p=(Y-y)*w/l*.5,q=(U-u)*w/l*.5
    face(at(t,u+p,y-q),at(t,U+p,Y-q),at(t,U-p,Y+q),at(t,u-p,y+q),k)
  }
  function deck(a:number,b:number,u:number,v:number,h:number,k:number){
    face(at(a,u,railHeight(a)+h),at(b,u,railHeight(b)+h),
      at(b,v,railHeight(b)+h),at(a,v,railHeight(a)+h),k)
  }
  const cable=(t:number)=>Math.abs(t)<=224?54+46*(t/224)**2:47+53*((448-Math.abs(t))/224)**2
  for(let i=-55;i<55;i++){
    const a=i*16,b=a+16,y=railHeight(a),Y=railHeight(b)
    deck(a,b,-18.2,18.2,-.34,38)
    deck(a,b,-18.2,18.2,-2.1,39)
    for(const side of [-1,1]){
      // Two rail tracks on each side, roadways on the upper level.
      deck(a,b,side*5.8,side*14.6,6,23)
      deck(a,b,side*14.6,side*18.2,-.05,37)
      for(const u of [7.25,8.75,11.25,12.75])girder(a,b,side*u,y,Y,.21,37)
      for(const j of [5.8,14.6]){
        const u=side*j
        girder(a,b,u,y-1,Y-1,1.62)
        girder(a,b,u,y+5.6,Y+5.6,1.09)
        girder(a,a,u,y-1,y+5.9,.52)
        girder(a,a+8,u,y-.8,(y+Y)/2+5.6,.43)
        girder(a+8,b,u,(y+Y)/2+5.6,Y-.8,.43)
        girder(a,b,u,y+6.6,Y+6.6,.56,37)
        if(a>=-448&&b<=448){
          girder(a,b,u,cable(a),cable(b),.92,40)
          for(const t of [a,a+8]){
            girder(t,t,u,railHeight(t)+6,cable(t),.28,40)
            if(j>10&&t===a)block(t,u,cable(t)+.25,.64,.68,cable(t)+.92,5)
          }
        }
      }
      girder(a,b,side*18,y-.4,Y-.4,.78)
      girder(a,b,side*18,y+1.4,Y+1.4,.13,37)
      for(let n=0;n<4;n++)girder(a+n*4,a+n*4,side*18,y,y+1.4,.11)
      if(i%2===0){
        girder(a,a,side*14.6,y+6,y+11,.24)
        block(a,side*14.6,y+10.9,1,.57,y+11.52,5)
      }
    }
    if(i%3===0&&Math.abs(a)>445)block(a,0,-3,5,29,y-1,41)
  }
  for(const end of [-1,1]){
    const t=end*224
    block(end*458,0,-5,45,42,47,41)
    block(end*458,0,46,47,44,48,37)
    block(t,0,-5,26,48,9,41)
    block(t,0,8,23,45,12,41)
    block(t,0,11.5,24,46,13,37)
    // The four steel legs rise through the lower deck. Fluted corner
    // posts, latticework, stepped cornices, caps and globes catch the sun.
    for(const side of [-1,1]){
      const u=side*16.6
      block(t,u,13,16,8,16,41)
      // Recess the web behind the edges. Paired ribs and splayed feet
      // give the posts depth at the oblique Brooklyn end of the span.
      block(t,u,16,10.6,4.6,97,42)
      for(const sign of [-1,1]){
        const v=u+sign*2.55
        for(const x of [-5.75,5.75])block(t+x,v,16,1.42,.96,97,37)
        for(const x of [-4.35,4.35])block(t+x,v,16,.39,.76,97,36)
        for(const x of [-5.8,5.8]){
          block(t+x,v,16,2.1,1.34,23,36)
          block(t+x,v,22.8,2.26,1.55,23.3,37)
        }
        for(let j=16;j<96;j+=8){
          girder(t-5,t+5,v+sign*.21,j,j+8,.62,37)
          girder(t-5,t+5,v+sign*.21,j+8,j,.62,37)
          block(t,v,j,12,.72,j+.82,36)
          for(const x of [-4.5,4.5])block(t+x,v+sign*.37,j,.81,.21,j+.82,37)
        }
      }
      for(const [y,w,d,h] of [[95,13,7,97],[97,15,8,98.3],[98.3,12,6,101],[101,13,7,101.8]])
        block(t,u,y,w,d,h,37)
      for(const x of [-4.7,4.7]){
        block(t+x,u,101.8,2.34,3,104,36)
        block(t+x,u,104,2.92,3.4,104.55,37)
        for(let i=0;i<8;i++){
          const width=2.1*Math.sqrt(1-((i-3.5)/4)**2)
          block(t+x,u,104.55+i*.27,width,width,104.82+i*.27,37)
        }
        block(t+x,u,106.7,.68,.68,107.3,5)
      }
    }
    for(const f of [-6,6]){
      const x=t+f
      for(const y of [20,31,52,84,95,97])cross(x,-16,16,y,y,1.14)
      for(const y of [20,31,84]){
        for(const u of [-15,0]){
          cross(x,u,u+15,y,y+11,.75,37)
          cross(x,u,u+15,y+11,y,.75,37)
        }
      }
      // Segmental portal over the upper carriageway.
      const arch=(j:number)=>83-17*(1-Math.sqrt(Math.max(0,1-(j/16)**2)))
      for(let i=-16;i<16;i++){
        cross(x,i,i+1,arch(i),arch(i+1),1.75,37)
        cross(x,i,i,arch(i),85,.38)
      }
    }
    for(const y of [19,30,83.5,95])block(t,0,y,12,32,y+1.03,36)
  }
  return new Float32Array(out)
}
