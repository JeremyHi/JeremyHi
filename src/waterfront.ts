// Pier materials use the metre grid of the mesh. Keep the small details
// analytic so the roof seams and fender bands do not cost extra draw calls.
export const waterfront=`
float joint(float p,float width){
  float fw=max(.0001,fwidth(p));
  return (1.-smoothstep(width,width+.5*fw,abs(fract(p+.5)-.5)))*min(1.,width*3./fw);
}
// Five columns per letter, bottom row in the least significant bit.
float terminalSign(vec2 p){
  const int letters[35]=int[35](127,72,72,72,48, 0,65,127,65,0,
    127,73,73,73,65, 127,72,76,74,49, 0,0,0,0,0,
    0,33,127,1,0, 0,33,127,1,0);
  vec2 g=vec2((p.x+3.)*2.6,(p.y-6.65)*3.);
  if(g.x<0.||g.x>=41.||g.y<0.||g.y>=7.)return 0.;
  int col=int(g.x),x=col%6;
  if(x==5)return 0.;
  return float((letters[(col/6)*5+x]>>int(g.y))&1);
}
vec3 waterfront(float k,vec3 ambient,vec3 beam,float direct,float alt,float face){
  float day=sun.z,night=1.-day,y=world.y;
  vec2 p=wallUV;
  float weather=.76+.17*noise(world.xz*.37)+.10*noise(world.xz*3.7);
  float lit=visibility(world,1.)*max(0.,sin(alt));
  vec3 sky=ambient+vec3(.13,.16,.19)*day;
  vec3 top=sky+beam*lit*.68,side=sky*(.54+.28*face)+beam*direct*.57;
  vec3 warm=vec3(1.,.73,.41)*night;
  if(k>=36.){
    // Exposed rolled sections: seams, two rows of fasteners and a brighter
    // flange along each web. Integrate features under a pixel at distance.
    vec2 fw=max(fwidth(p),vec2(.0001));
    float grain=noise(p*vec2(2.,13.));
    if(k==41.){
      float row=floor(y/.58);
      vec2 masonry=vec2(p.x/1.36+.5*mod(row,2.),y/.58);
      float mortar=max(joint(masonry.x,.014),joint(masonry.y,.02));
      vec3 stone=mix(vec3(.53,.48,.43),vec3(.77,.72,.62),hash(floor(masonry)));
      return stone*side*(weather-.26*mortar)*(.46+.54*smoothstep(0.,5.,y))+warm*.05;
    }
    if(k==38.)return top*vec3(.25,.23,.22)*(.91-.36*joint(p.x/.52,.24));
    vec3 paint=mix(vec3(.109,.248,.337),vec3(.36,.535,.653),step(.5,mod(k,2.)));
    if(k==42.){
      float rib=joint(p.x/.74,.056);
      float lamp=exp(-.13*abs(y-16.))+exp(-.12*abs(95.-y));
      paint*=.82+.44*rib-.17*joint((p.x+.13)/.74,.08);
      paint+=vec3(.15,.23,.29)*lamp;
    }
    float edge=joint(p.y/.8,.055),plate=joint(p.x/3.,.008);
    float bolt=length((fract(p/vec2(.26,.8))-.5)*vec2(.26,.8));
    float rivet=(1.-smoothstep(.021,.032+.3*fw.x,bolt))*min(1.,.047/max(fw.x,fw.y));
    if(k==40.)paint=vec3(.545,.624,.665)*(.78+.23*joint(p.x/.34,.2));
    float wallLight=abs(dot(vec2(sin(facade.x),-cos(facade.x)),vec2(-cos(sun.y),sin(sun.y))));
    vec3 steel=paint*(ambient*(.92+.21*face)+beam*(.23*lit+wallLight*.57));
    float spot=exp(-abs(y-47.)*.29)+.72*exp(-abs(y-99.)*.28)+.47*exp(-abs(y-15.)*.18);
    return steel*(.73+.34*weather+.12*grain+.19*edge-.18*plate+.29*rivet)
      +warm*spot*(.18+.075*grain)+vec3(.044,.079,.119)*night;
  }
  if(k==22.)return vec3(.24,.25,.28)*weather*top;
  if(k==23.){
    float lane=joint((p.y+1.)/3.,.016)*smoothstep(.2,.24,fract(p.x/9.));
    return vec3(.225,.244,.262)*top*(weather+.58*lane);
  }
  if(k==24.)return vec3(.57,.55,.49)*weather*side;
  if(k==25.){
    float pools=pow(.5+.5*cos(p.x*.56),4.);
    return vec3(.42,.42,.39)*top*weather*(.92-.25*joint(p.x/.32,.04))+
      warm*(.05+.25*pools);
  }
  if(k==26.){
    float run=dot(world.xz,vec2(cos(facade.x),sin(facade.x)));
    float pane=hash(vec2(floor(run/1.45),17.));
    float bar=max(joint(run/1.45,.036),joint((y-2.5)/2.88,.022));
    vec3 glass=mix(vec3(.075,.14,.17),vec3(.32,.51,.61),smoothstep(2.,8.,y))*day;
    glass+=warm*(.56+.44*pane)*(.55+.45*smoothstep(2.6,5.,y));
    return mix(glass*(.68+.47*pane),.79*side,bar);
  }
  if(k==27.){
    float rib=joint(p.x/.71,.03),seam=joint(p.y/3.6,.016);
    return vec3(.71,.77,.8)*top*weather*(1.-.24*rib-.19*seam)+warm*.055;
  }
  if(k==28.){
    vec3 enamel=vec3(.99,.72,.19)*(.45+.46*day+.12*direct)*(.8+.2*weather);
    return mix(enamel,vec3(.035,.06,.09),terminalSign(vec2(p.x,y)));
  }
  if(k==29.)return .89*side+warm*.21;
  if(k==30.)return vec3(.185,.175,.165)*side*weather*(.45+.55*smoothstep(.4,1.2,y));
  if(k==31.)return vec3(.96,.61,.12)*sky+warm*.39;
  if(k==35.){
    vec3 leaf=vec3(world.xz,y);
    float clump=noise(leaf.xy*1.6+y);
    float fleck=hash(floor(leaf.xy*5.7)+floor(y*6.));
    vec3 green=mix(vec3(.105,.181,.092),vec3(.35,.446,.17),.58*clump+.42*fleck);
    return green*(sky+beam*lit)*(.33+.71*smoothstep(3.,9.,y))+warm*.047*clump;
  }
  float lamp=pow(.5+.5*cos(p.x*.2618),4.);
  if(k==32.){
    float wet=smoothstep(.45,1.66,y+.23*noise(vec2(p.x*2.,y)));
    float jointing=joint(p.x/3.6,.018);
    return mix(vec3(.08,.12,.1),vec3(.54,.5,.43),wet)*side*weather*(1.-.45*jointing)+warm*.12*lamp;
  }
  if(k==33.){
    float tile=max(joint(p.x/2.4,.015),joint(p.y/1.4,.027));
    float shade=smoothstep(-1.5,1.,p.y);
    return top*vec3(.54,.51,.46)*weather*(1.-.19*tile)*(.48+.52*shade)
      +warm*lamp*.43*exp(-.075*(p.y-6.)*(p.y-6.));
  }
  float rib=joint(p.x/2.6,.04);
  float edge=smoothstep(10.7,10.96,y);
  return side*mix(vec3(.18,.23,.24),vec3(.64,.62,.57),edge)*weather*(1.+rib*.24)
    +warm*(.04+.19*lamp);
}
`
