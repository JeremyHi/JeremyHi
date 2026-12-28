// Physically based façades. Everything here works in linear light and in
// metres. One cell of the architectural grid is one window by one floor.
// The scans in materials.webp tile, so sharpness never depends on the zoom.
export const facadeStyle=`
uniform highp sampler2D styles;
struct Style{
  vec3 wall,glass,frame;
  vec2 aperture;
  float layer,size;   // scan and the metres it covers
  float recess,coat;  // metres behind the wall, reflectance at normal incidence
  float fin;          // projecting mullion in metres
  float home;         // 1 residential, 0 offices
  float curtain;      // 1 when the spandrels are glass too
  float flood;        // 1 for crowns lit from below after dark
};
Style style(float tile,float id){
  Style s;
  s.flood=0.;
  // Surveyed buildings carry their own finish, baked by city_model.py.
  if(tile>=100.){
    int row=int(tile)-100;
    vec4 a=texelFetch(styles,ivec2(0,row),0),b=texelFetch(styles,ivec2(1,row),0),c=texelFetch(styles,ivec2(2,row),0),
      e=texelFetch(styles,ivec2(3,row),0),f=texelFetch(styles,ivec2(4,row),0);
    s.wall=a.rgb;s.glass=b.rgb;s.coat=b.a;s.frame=c.rgb;s.recess=c.a;
    s.aperture=e.xy;s.fin=e.z;s.home=e.w;s.curtain=f.x;s.layer=f.y;s.size=f.z;s.flood=f.w;
    return s;
  }
  float h=hash(vec2(id,61.)),g=hash(vec2(id,17.)),j=hash(vec2(id,5.3));
  // Curtain wall is the default. Low-emissivity coatings differ by decade.
  s.curtain=1.;
  s.glass=h<.32?vec3(.60,.76,.92):h<.55?vec3(.62,.82,.76):h<.82?vec3(.80,.85,.88):vec3(.72,.60,.47);
  s.coat=.13+.17*g;
  s.wall=mix(vec3(.045,.056,.068),vec3(.15,.16,.17),j)*mix(vec3(1.),s.glass,.5);
  s.frame=j<.5?vec3(.055,.058,.062):vec3(.42,.44,.46);
  s.aperture=vec2(.955,.70+.13*g);
  s.recess=.07; s.fin=.05+.13*j;
  s.layer=0.; s.size=5.; s.home=0.;
  bool masonry=tile==5.||tile==6.||tile==8.||tile==11.||tile==20.||tile==25.||
    tile==26.||tile==30.||tile==49.||tile==51.||tile==56.||tile==62.||tile==1.||tile==63.;
  if(masonry){
    s.curtain=0.; s.fin=0.; s.recess=.24+.14*g; s.coat=.055;
    s.glass=vec3(.86,.9,.9);
    s.aperture=vec2(.42+.18*h,.53+.1*j);
    s.frame=j<.45?vec3(.045,.05,.048):j<.75?vec3(.42,.40,.36):vec3(.13,.09,.065);
    s.home=step(.62,g);
    // Pre-war Lower Manhattan: brick below limestone, buff and glazed white.
    s.layer=1.; s.size=2.6;
    s.wall=h<.24?vec3(.27,.125,.085):h<.40?vec3(.185,.125,.092):h<.62?vec3(.41,.315,.22):
      h<.86?vec3(.47,.425,.35):vec3(.53,.515,.475);
    if(h>=.62){s.layer=0.;s.size=6.;}
    if(tile==11.||tile==25.){s.wall=vec3(.31,.145,.095);s.layer=1.;s.size=2.6;}
    if(tile==49.||tile==1.){s.wall=vec3(.50,.46,.385);s.layer=0.;s.size=6.;}
    if(tile==63.||tile==51.){s.wall=vec3(.45,.365,.265);s.layer=1.;s.size=2.6;}
    if(tile==30.){s.wall=vec3(.52,.465,.375);s.layer=0.;s.size=6.;}
    if(tile==56.||tile==26.){s.wall=vec3(.30,.265,.245);s.layer=3.;s.size=1.8;}
  }
  if(tile==0.||tile==43.){ // One New York Plaza, deep aluminium coffers
    s.curtain=0.;s.fin=0.;s.recess=.85;s.aperture=vec2(.74,.72);
    s.wall=vec3(.46,.47,.48);s.glass=vec3(.55,.60,.64);s.coat=.10;s.frame=vec3(.06);
  }
  if(tile==44.||tile==45.||tile==22.){ // continuous limestone piers
    s.curtain=0.;s.fin=0.;s.recess=.62;s.aperture=vec2(.49,.975);
    s.wall=vec3(.52,.50,.465);s.glass=vec3(.56,.54,.52);s.coat=.09;s.frame=vec3(.05);
  }
  if(tile==47.||tile==24.||tile==33.||tile==46.||tile==7.){ // ribbon windows
    s.curtain=0.;s.fin=0.;s.recess=.13;s.aperture=vec2(.985,.50);s.layer=3.;s.size=1.8;
    s.wall=tile==47.?vec3(.42,.355,.33):tile==7.?vec3(.45,.46,.47):mix(vec3(.38,.34,.32),vec3(.30,.20,.17),h);
    if(tile==7.){s.layer=0.;s.size=6.;}
    s.glass=vec3(.58,.70,.78);s.coat=.15;
  }
  if(tile==9.||tile==36.||tile==40.||tile==19.||tile==2.||tile==41.){ // post-war grids
    s.curtain=0.;s.fin=0.;s.recess=.34+.2*g;s.aperture=vec2(.66+.12*h,.60);s.layer=2.;s.size=2.7;
    s.wall=tile==40.?vec3(.255,.185,.155):tile==41.?vec3(.24,.21,.19):mix(vec3(.42,.39,.345),vec3(.30,.285,.27),h);
    s.glass=vec3(.62,.62,.60);s.coat=.10;
    if(tile==40.||tile==41.){s.layer=3.;s.size=1.8;}
  }
  if(tile==29.||tile==3.||tile==42.||tile==57.){ // bronze and black Miesian towers
    s.wall=vec3(.035,.031,.027);s.glass=vec3(.62,.54,.45);s.coat=.10;s.frame=vec3(.05,.042,.034);
    s.fin=.2;s.aperture=vec2(.95,.72);
    if(tile==57.){s.glass=vec3(.55,.62,.68);s.coat=.17;}
  }
  if(tile==37.||tile==38.){ // 55 Water between its precast ribs
    s.wall=vec3(.040,.043,.050);s.glass=vec3(.56,.62,.70);s.coat=.12;s.frame=vec3(.055,.056,.06);
    s.fin=.09;s.aperture=vec2(.95,.70);
  }
  if(tile==39.){s.wall=vec3(.40,.36,.295);s.curtain=0.;s.aperture=vec2(.96,.70);s.recess=.12;
    s.glass=vec3(.56,.62,.60);s.coat=.11;s.fin=.06;s.frame=vec3(.10);}
  if(tile==48.){s.glass=vec3(.44,.64,.86);s.coat=.20;s.wall=vec3(.03,.05,.08);s.fin=.05;s.aperture=vec2(.96,.72);}
  if(tile==52.||tile==53.||tile==54.||tile==31.||tile==32.){ // 180 Maiden Lane
    s.glass=vec3(.40,.70,.66);s.coat=tile==53.?.27:.20;s.wall=vec3(.028,.062,.060);
    s.frame=vec3(.05,.07,.07);s.fin=.035;s.aperture=vec2(.97,.74);
  }
  if(tile==50.){ // 60 Wall Street, pale granite and blue ribbons
    s.curtain=0.;s.wall=vec3(.47,.475,.475);s.layer=3.;s.size=1.8;s.aperture=vec2(.95,.70);
    s.recess=.16;s.glass=vec3(.50,.66,.88);s.coat=.20;s.frame=vec3(.38,.39,.4);s.fin=0.;
  }
  if(tile==58.){ // 8 Spruce Street stainless steel
    s.curtain=0.;s.wall=vec3(.60,.615,.63);s.layer=0.;s.size=7.;s.aperture=vec2(.66,.60);s.recess=.12;
    s.glass=vec3(.72,.78,.82);s.coat=.12;s.home=1.;s.fin=0.;s.frame=vec3(.11,.115,.12);
  }
  if(tile==61.||tile==28.||tile==55.||tile==16.){ // apartments with slab edges
    s.curtain=0.;s.wall=vec3(.46,.45,.43);s.layer=2.;s.size=2.7;s.aperture=vec2(.90,.79);
    s.recess=tile==55.||tile==28.?.95:.2;s.glass=vec3(.74,.80,.82);s.coat=.12;s.home=1.;s.fin=0.;
  }
  if(tile==59.||tile==60.){ // Pier 17
    s.wall=vec3(.05,.05,.052);s.glass=vec3(.78,.84,.84);s.coat=.10;s.aperture=vec2(.95,.86);
    s.recess=.12;s.frame=vec3(.09,.09,.09);s.fin=.05;
  }
  if(tile==34.){ // One World Trade Center
    s.glass=vec3(.72,.84,.95);s.coat=.36;s.wall=vec3(.10,.125,.15);s.aperture=vec2(.985,.90);
    s.fin=0.;s.frame=vec3(.16,.18,.2);s.recess=.03;
  }
  return s;
}`
export const facadeLight=`
uniform float roomTime;
// Average occupancy of a periodic opening over the footprint of the pixel.
float span(float x,float lo,float size,float fw){
  float a=x-lo+.5*fw,b=a-fw;
  return clamp((floor(a)*size+min(fract(a),size)-floor(b)*size-min(fract(b),size))/fw,0.,1.);
}
float inside(float x,float lo,float hi,float fw){
  return smoothstep(lo-.5*fw,lo+.5*fw,x)*(1.-smoothstep(hi-.5*fw,hi+.5*fw,x));
}
// Stagger changes by suite. A 90-second fade works with the existing
// 15-second solar pass and keeps every window fixed in architectural space.
float activity(vec2 suite){
  float seed=hash(suite+19.);
  float period=roomTime/600.+seed;
  float slot=floor(period);
  float a=hash(suite+mod(slot,144.)*3.71);
  float b=hash(suite+mod(slot+1.,144.)*3.71);
  return mix(a,b,smoothstep(.85,1.,fract(period)));
}
// A small standing or seated silhouette near the glass, in metres.
float figure(vec2 p,float fw,float seed){
  float visible=1.-smoothstep(.10,.32,fw);
  if(visible<=0.)return 0.;
  p.y+=.42*step(.6,fract(seed*31.7));
  float head=length((p-vec2(.03,1.60))*vec2(1.15,1.))-.115;
  float torso=max(abs(p.x)-.21+.05*smoothstep(1.1,1.45,p.y),abs(p.y-1.13)-.34);
  float legs=max(abs(abs(p.x)-.09)-.075,abs(p.y-.4)-.42);
  float d=min(head,min(torso,legs)),aa=max(.012,fw*.6);
  return (1.-smoothstep(-aa,aa,d))*visible;
}
vec3 lampColor(float home,float heat){
  return home>.5?mix(vec3(1.,.52,.22),vec3(1.,.72,.44),heat):
    heat<.55?mix(vec3(1.,.70,.41),vec3(1.,.83,.62),heat/.55):mix(vec3(.90,.96,1.),vec3(.72,.88,1.),(heat-.55)/.45);
}
// Trace the view ray into a box behind the glass: ceiling and luminaires,
// partitions, floor and back wall. p enters at the pane, r points inward.
vec3 room(vec2 p,vec3 r,vec3 size,vec2 suite,float home,float lamp,vec3 tint,vec3 skyIn,float fine,float metres){
  // Once an entire window is only a few pixels wide, preserve the suite's
  // mean daylight and lamp power. A single fitting would shimmer in motion.
  float resolved=1.-smoothstep(.42,1.05,metres);
  vec3 average=skyIn*.092+tint*lamp*mix(.34,.31,home);
  if(resolved<=0.)return average;
  vec3 inv=1./max(abs(r),vec3(1e-4));
  vec3 far=vec3(r.x>0.?size.x-p.x:p.x,r.y>0.?size.y-p.y:p.y,size.z)*inv;
  float t=min(far.x,min(far.y,far.z));
  vec3 q=vec3(p,0.)+r*t;
  float decor=hash(suite+3.1);
  vec3 paint=mix(vec3(.62,.60,.56),decor<.5?vec3(.50,.53,.55):vec3(.58,.47,.35),.55*home+.25*decor);
  vec3 daylight=skyIn*(.05+.50*exp(-q.z*.55));
  vec3 color;
  if(t==far.y&&r.y>0.){
    // Rows of recessed fittings in offices, one soft pool in apartments.
    vec2 g=fract(q.xz/vec2(2.4,1.9)+.5*decor);
    float fitting=inside(g.x,.22,.78,.04)*inside(g.y,.38,.62,.06);
    fitting=mix(.134,fitting,fine)*(1.-home);
    float pool=home*exp(-1.1*dot(q.xz-size.xz*.5,q.xz-size.xz*.5));
    color=vec3(.66)*(daylight+tint*lamp*.42)+tint*lamp*(2.6*fitting+1.5*pool);
  }else if(t==far.y){
    color=vec3(.13,.115,.10)*(daylight*1.4+tint*lamp*.8);
  }else{
    float back=float(t==far.z);
    float fall=mix(.55,1.,smoothstep(0.,size.y,q.y));
    color=paint*mix(.82,1.,back)*(daylight+tint*lamp*fall*.78);
    // Doors, shelving and screens break up the far wall.
    float along=mix(q.z,q.x,back);
    vec2 cell=floor(vec2(along/1.25,q.y/.95));
    float item=hash(cell+suite*1.7);
    float solid=step(.52,item)*step(q.y,2.25)*fine;
    color*=1.-.62*solid*(.5+.5*hash(cell+8.));
    color+=tint*lamp*vec3(.10,.14,.2)*step(.93,item)*fine*back*(1.-home);
    // Desks and sofas against the light.
    float desk=step(q.y,.78+.3*hash(vec2(floor(along/.9),suite.y)));
    color*=1.-.58*desk*fine;
  }
  // A second plane between the glass and the back wall gives a nearby desk
  // or sofa its own parallax. Clip it at the first room boundary.
  if(fine>0.&&decor>.24){
    float depth=min(size.z*.55,1.4+decor);
    float travel=depth/r.z;
    vec2 front=p+r.xy*travel;
    float aa=max(.035,metres);
    float cover=fine*smoothstep(-aa,aa,t-travel);
    float x=abs(front.x-size.x*(.34+.32*decor));
    float width=min(size.x*.42,.88+.25*home);
    float desk=inside(x,-2.,width,aa)*inside(front.y,.12,.74+.18*home,aa);
    float screen=inside(x,-2.,.31,aa)*inside(front.y,.78,1.19,aa)*(1.-home);
    vec3 wood=vec3(.12,.085,.058)*(skyIn*.48+tint*lamp*.55);
    color=mix(color,wood,cover*desk);
    color=mix(color,vec3(.012,.025,.045)*(.4+lamp),cover*screen);
  }
  return mix(average,color,resolved);
}
struct Light{vec3 L,sun;float shadow,access;};
// Sky dome, horizon and bounced street light around a surface normal.
vec3 ambient(vec3 N,float access,float y){
  float d=sun.z,t=sun.w;
  vec3 zenith=mix(vec3(.0035,.0055,.0125)+t*vec3(.030,.048,.115),vec3(.24,.37,.60),d);
  vec3 rim=mix(vec3(.0065,.0080,.0150)+t*vec3(.085,.070,.105),vec3(.44,.53,.62),d);
  vec3 ground=mix(vec3(.0045,.0042,.0045)+t*vec3(.016,.016,.022),vec3(.115,.115,.11),d);
  ground+=sunlight()*d*.085*max(0.,sin(radians(max(sun.x,0.))));
  float up=.5+.5*N.y;
  vec3 dome=mix(ground,mix(rim,zenith,smoothstep(.5,1.,up)),smoothstep(0.,.78,up));
  // Street lamps and storefront light climb the first few storeys after dark.
  vec3 street=vec3(.40,.335,.25)*exp(-max(0.,y-4.)/9.)*.40+vec3(.075,.048,.030)*exp(-y/75.)*.36;
  return dome*access+street*(1.-d)*(1.-.5*t);
}
// Height-correlated Smith visibility. Clamp the peak of the solar
// highlight to keep subpixel glints stable on distant metal trim.
vec3 opaque(vec3 albedo,vec3 N,vec3 V,float rough,float metal,Light s,float y){
  float nl=max(dot(N,s.L),0.),nv=clamp(-dot(N,V),.001,1.);
  vec3 f0=mix(vec3(.04),albedo,metal);
  float grazing=pow(1.-nv,5.);
  vec3 diffuse=albedo*(1.-metal);
  vec3 col=diffuse*(1.-f0)*ambient(N,s.access,y);
  if(nl*s.shadow>0.){
    vec3 H=normalize(s.L-V);
    float a=max(.16,rough);a*=a;
    float a2=a*a,nh=clamp(dot(N,H),0.,1.);
    float k=nh*nh*(a2-1.)+1.;
    float smith=nl*sqrt(nv*nv*(1.-a2)+a2)+nv*sqrt(nl*nl*(1.-a2)+a2);
    float spec=min(.5*a2/(3.141593*k*k*max(.001,smith)),24.);
    vec3 F=f0+(1.-f0)*pow(1.-clamp(dot(H,s.L),0.,1.),5.);
    col+=((1.-F)*diffuse+F*spec)*s.sun*(nl*s.shadow);
  }
  vec3 R=reflect(V,N);
  vec3 mirror=mix(ambient(normalize(N+R),s.access,y),environment(R),(1.-rough)*metal);
  return col+(f0+(1.-f0)*grazing*(1.-rough)*.4)*mirror*mix(.35,1.,metal);
}
vec3 elevation(Style s,vec2 grid,vec3 n,vec3 V,float along,float id,float tile,float k,Light light){
  float y=world.y,d=sun.z;
  vec3 T=vec3(-n.z,0.,n.x),up=vec3(0.,1.,0.);
  // Shops and lobbies: tall glazing between piers on a darker base course.
  bool shop=tile>=100.&&y<6.5;
  if(shop){
    grid=vec2(grid.x*.5,(y-2.4)/4.1);
    s.aperture=vec2(.84,.80);s.recess=.32;s.home=0.;s.curtain=0.;s.fin=0.;s.coat=.08;
    s.wall=mix(s.wall,vec3(.115,.108,.10),.5);s.frame=vec3(.04);s.glass=vec3(.74,.77,.76);
  }
  // Metres per cell. Both coordinates are affine on the wall, so the ratio
  // of their screen gradients is exact and independent of the camera.
  vec2 fw=max(fwidth(grid),vec2(1e-4));
  vec2 pitch=vec2(length(vec2(dFdx(along),dFdy(along)))/max(1e-6,length(vec2(dFdx(grid.x),dFdy(grid.x)))),
    length(vec2(dFdx(y),dFdy(y)))/max(1e-6,length(vec2(dFdx(grid.y),dFdy(grid.y)))));
  pitch=clamp(pitch,vec2(.6,2.2),vec2(8.,7.));
  float metres=max(fw.x*pitch.x,fw.y*pitch.y);
  float fine=1.-smoothstep(.12,.55,metres);
  vec3 r=vec3(dot(V,T),V.y,max(.10,-dot(V,n)));
  // The glass sits behind the wall. Slide it along the view ray to expose
  // the jamb and soffit, exactly as an extruded opening would.
  bool physical=k==14.;
  vec2 lo=vec2(.5-.5*s.aperture.x,(1.-s.aperture.y)*.40),hi=lo+s.aperture;
  if(physical){lo=tile==30.?vec2(.239,.24):vec2(.18,.24);hi=vec2(1.-lo.x,.82);s.recess=0.;}
  // The river resolves broad stripes of openings, but no interior or
  // second bounce off adjacent glass. Integrate the same aperture over
  // the reflected pixel. Keep the actual lit rooms at night.
  float diffusePass=mirror?smoothstep(.55,1.,d):0.;
  vec3 daylight=vec3(0.);
  if(diffusePass>0.){
    vec2 opening=vec2(span(grid.x,lo.x,hi.x-lo.x,fw.x),span(grid.y,lo.y,hi.y-lo.y,fw.y));
    float area=physical?.84:opening.x*opening.y;
    float facing=clamp(-dot(V,n),0.,1.);
    float F=s.coat+(1.-s.coat)*pow(1.-facing,5.);
    vec3 incident=ambient(n,light.access,y)+light.sun*light.shadow*max(0.,dot(n,light.L));
    vec3 reflected=environment(reflect(V,n))*F*mix(vec3(1.),s.glass,.45);
    vec3 glass=reflected+incident*s.glass*.085;
    daylight=mix(s.wall*incident+reflected*(s.curtain*.9),glass,area);
    if(diffusePass>=1.)return daylight;
  }
  vec2 shift=clamp(r.xy/r.z*s.recess/pitch,-s.aperture,s.aperture);
  vec2 inset=vec2(.055)/pitch;
  vec2 a=max(lo,lo-shift),b=min(hi,hi-shift);
  vec2 ai=max(lo,lo+inset-shift),bi=min(hi,hi-inset-shift);
  float open=span(grid.x,lo.x,hi.x-lo.x,fw.x)*span(grid.y,lo.y,hi.y-lo.y,fw.y);
  float pane=span(grid.x,a.x,max(0.,b.x-a.x),fw.x)*span(grid.y,a.y,max(0.,b.y-a.y),fw.y);
  float glass=span(grid.x,ai.x,max(0.,bi.x-ai.x),fw.x)*span(grid.y,ai.y,max(0.,bi.y-ai.y),fw.y);
  if(physical){open=1.;pane=1.;}
  vec2 g=grid+shift,cell=fract(g),index=floor(g);
  // Meeting rail of a sash window, or the transom of an office light.
  float rail=s.curtain<.5&&s.recess>.2&&s.aperture.x<.7||physical?.5:.80;
  float thick=.06/pitch.y;
  float bar=span(g.y,mix(lo.y,hi.y,rail)-.5*thick,thick,fw.y);
  if(tile==0.||tile==43.||tile==34.)bar=0.;
  if(s.aperture.x>.85&&s.home>.5)bar=max(bar,span(g.x,.5,.06/pitch.x,fw.x));
  glass*=1.-bar;
  vec2 seed=vec2(id,1.7*id)+floor(n.xz*13.)+floor(dot(world.xz,n.xz)*.25+.13);
  float unique=hash(index+seed),floorTone=hash(vec2(index.y,id));
  float family=hash(vec2(id,61.));
  float bays=s.home>.5?1.+floor(family*2.):2.+floor(family*5.);
  vec2 suite=vec2(floor(index.x/bays),index.y);
  float tenant=hash(suite+seed+51.),heat=hash(suite+seed+17.);

  // Wall: a tiling scan tinted for this building, relief, and long stains.
  // Offset the scan by elevation without shifting the architectural grid.
  vec2 offset=vec2(hash(seed+4.),hash(seed+9.));
  vec2 uv=vec2(along,y)/s.size,dx=dFdx(uv),dy=dFdy(uv);
  uv+=offset;
  // Transition to the normalised scan mean below a pixel per tile.
  // The two gradients are evaluated above the divergent branch.
  float texels=1.-smoothstep(.35,1.,max(length(dx),length(dy)));
  vec3 tone=vec3(1.),relief=vec3(.5);
  if(texels>0.){
    tone=mix(tone,textureGrad(scan,vec3(uv,s.layer),dx,dy).rgb*2.,texels);
    relief=mix(relief,textureGrad(bump,vec3(uv,s.layer),dx,dy).rgb,texels);
  }
  vec2 far=vec2(along/17.+id*.37,y/52.+id*.11);
  float stain=textureGrad(scan,vec3(far,5.),dFdx(far),dFdy(far)).g*2.;
  vec3 N=normalize(n+(T*(relief.x*2.-1.)+up*(relief.y*2.-1.))*.75);
  vec3 albedo=s.wall*tone*tone*mix(1.,stain,s.curtain>.5?.10:.42);
  float patch_=noise(vec2(along*.05,y*.03)+id);
  // Use existing façade samples for limestone repairs and dirty plinths.
  float street=1.-smoothstep(3.,14.,y);
  albedo*=(.84+.32*patch_)*(1.-street*(.10+.16*stain));
  albedo*=mix(vec3(1.),vec3(1.04,.98,.89),street*(1.-s.curtain));
  // Different glass batches on refitted floors and occasional replacement panes.
  float retrofit=(floorTone-.5)*.16+(unique-.5)*.10;
  s.glass*=vec3(.99+retrofit,.99+.30*retrofit,1.-.52*retrofit);
  s.coat*=.91+.18*tenant;
  if(s.layer==0.&&s.curtain<.5&&s.fin==0.&&tile!=58.&&tile!=0.&&tile!=43.){
    // Ashlar courses, 1.22 by 0.61 metres.
    vec2 block=vec2(along/1.22+.5*mod(floor(y/.61),2.),y/.61),bw=max(fwidth(vec2(along/1.22,y/.61)),vec2(1e-4));
    float joint=max(span(block.x,0.,.011,bw.x),span(block.y,0.,.022,bw.y));
    albedo*=(1.-.45*joint)*mix(1.,.90+.20*hash(floor(block)),1.-smoothstep(.25,.9,max(bw.x,bw.y)));
  }
  if(s.curtain<.5){
    // Rain drags soot from the sills down the wall below.
    float below=fract(grid.y-lo.y);
    float streak=noise(vec2(along*5.,y*.35))*span(grid.x,lo.x,hi.x-lo.x,fw.x);
    // Water collects at the two sill ends, leaving narrow vertical trails.
    float edge=abs(abs(fract(grid.x)-.5)-.5*s.aperture.x);
    streak+=.62*(1.-smoothstep(.01,.07,edge))*floorTone;
    albedo*=1.-.26*streak*smoothstep(.45,1.,below)*fine;
  }
  float metal=tile==58.?.92:tile==0.||tile==43.?.25:0.;
  // Resolve stone and metal differently even where the normal map
  // has filtered down to its mean. Polished granite retains a broad sheen.
  float baseRough=tile==58.?.28:s.layer==3.?.39:s.layer==4.?.43:s.layer==1.?.74:.61;
  float rough=mix(baseRough,min(1.,baseRough+.36),relief.z);
  rough=mix(rough,max(.55,rough),smoothstep(.4,2.,metres));
  vec3 wall=opaque(albedo,N,V,rough,metal,light,y);

  // An opaque pier without fins or curtain glazing has no reflected
  // or transmitted contribution. All texture gradients are evaluated above.
  if(open==0.&&s.curtain<.5&&s.fin==0.)return mix(wall,daylight,diffusePass);

#ifdef FLIGHT
  // Keep the same openings, materials, suite IDs and lights through arrival.
  // Integrate each room to a mean radiance while the lens is travelling.
  vec3 R=reflect(V,n);
  float F=s.coat+(1.-s.coat)*pow(1.-clamp(-dot(V,n),0.,1.),5.);
  vec3 reflected=reflection(world+n*.4,R)*mix(vec3(1.),s.glass,.45);
  vec3 incident=ambient(n,light.access,y)+light.sun*light.shadow*max(0.,dot(n,light.L));
  float busy=activity(suite+seed);
  float wanted=s.home>.5?.56:.30+.45*smoothstep(.25,.8,floorTone);
  float on=smoothstep(1.-wanted-.05,1.-wanted+.05,tenant)*smoothstep(.10,.32,busy+.25*unique);
  on*=1.-smoothstep(-6.+8.*tenant,1.+8.*tenant,sun.x);
  float power=on*(.62+1.15*hash(suite+seed+29.))*mix(1.,1.3,1.-d)*mix(1.,.55+.9*unique,s.home);
  if(shop)power=max(power,step(.22,tenant)*(.35+.65*(1.-d))*(.55+.5*heat));
  vec3 insideLight=incident*.07*s.glass+lampColor(s.home,heat)*power*.25;
  // At street level the top of a counter and mullions on a second
  // plane give wide lobby panes parallax without tracing a room.
  if(shop){
    vec2 behind=cell*pitch+r.xy*(1.6/r.z);
    vec2 blur=clamp(fw*pitch*2.,vec2(.03),vec2(.65));
    float counter=1.-smoothstep(1.-blur.y,1.+blur.y,behind.y);
    float divider=span(behind.x/1.7,0.,.055,blur.x/1.7);
    float cornice=span(behind.y/4.,.70,.045,blur.y/4.);
    insideLight*=mix(vec3(.86,.89,.91),vec3(.38,.32,.28),counter);
    insideLight*=1.-.52*max(divider,cornice);
    float pendant=exp(-4.*abs(behind.y-2.42)-2.5*abs(behind.x-.5*pitch.x));
    insideLight+=vec3(1.,.73,.43)*pendant*(.13+power);
    reflected*=.58+.32*smoothstep(2.5,6.,y);
  }
  vec3 paneColor=reflected*F+insideLight*(1.-F);
  if(s.curtain>.5)wall=albedo*incident+reflected*F*.92;
  vec3 frame=s.frame*incident+reflected*.04;
  return wall*(1.-open)+albedo*incident*.53*max(0.,open-pane)+frame*max(0.,pane-glass)+glass*paneColor;
#else
  // Reflection. Roller waves bend each pane; installation tilts it slightly.
  vec2 bow=(cell-.5)*vec2(.010,.008)*(hash(index+seed+7.)-.35);
  // After dark small tilts only break up points of light, so relax them.
  vec2 tilt=((vec2(unique,hash(index+seed+2.))-.5)*vec2(.011,.008)+bow)*(.4+.6*d);
  tilt+=.0022*(vec2(noise(vec2(along*.55,y*.31)),noise(vec2(along*.37+9.,y*.62)))-.5);
  vec3 Ng=normalize(n+T*tilt.x+up*tilt.y);
  vec3 R=reflect(V,Ng);
  float cosine=clamp(-dot(V,Ng),0.,1.);
  float F=s.coat+(1.-s.coat)*pow(1.-cosine,5.);
  vec3 mirror=reflection(world+n*.4,R);
  mirror*=mix(vec3(1.),s.glass,.45);
  // Sun lands on the glazing plane only through the opening.
  vec3 l=vec3(dot(light.L,T),light.L.y,dot(light.L,n));
  float lit=0.;
  if(l.z>0.){
    vec2 q=cell+l.xy/l.z*s.recess/pitch;
    lit=light.shadow*inside(q.x,lo.x,hi.x,fw.x+.02)*inside(q.y,lo.y,hi.y,fw.y+.02);
  }
  vec3 glint=light.sun*lit*F*(pow(max(dot(R,light.L),0.),900.)*46.+pow(max(dot(R,light.L),0.),90.)*.9);

  // Interior. Offices share a ceiling across the suite.
  vec2 entry=vec2((mod(index.x,bays)+cell.x)*pitch.x,cell.y*pitch.y);
  vec3 size=vec3(bays*pitch.x,pitch.y*.93,s.home>.5?4.2:6.5+4.*family);
  entry.y=min(entry.y,size.y-.02);
  float busy=activity(suite+seed);
  float wanted=s.home>.5?.56:.30+.45*smoothstep(.25,.8,floorTone);
  float on=smoothstep(1.-wanted-.05,1.-wanted+.05,tenant)*smoothstep(.10,.32,busy+.25*unique);
  on*=1.-smoothstep(-6.+8.*tenant,1.+8.*tenant,sun.x);
  on=max(on,.16*step(.80,tenant)*d);
  vec3 lamp=lampColor(s.home,heat);
  float power=on*(.62+1.15*hash(suite+seed+29.))*mix(1.,1.3,1.-d)*mix(1.,.55+.9*unique,s.home);
  if(shop)power=max(power,step(.22,tenant)*(.35+.65*(1.-d))*(.55+.5*heat));
  vec3 skyIn=ambient(n,light.access,y)*1.1+light.sun*lit*l.z*.35;
  vec3 inner=room(entry,r,size,suite+seed,s.home,power,lamp,skyIn,fine,metres);
  // Corridors and exit lights keep dark floors from going completely black.
  inner+=lamp*(1.-d)*.011*(1.-on)*(.3+floorTone);
  // Shades drop to a stable height. Lit rooms glow through the fabric.
  float drawn=s.home>.5?smoothstep(.45,1.,unique)*.95:clamp((hash(suite+seed+71.)-.42)*1.5+(unique-.5)*.3,0.,.96);
  if(shop)drawn=0.;
  float local=(cell.y-lo.y)/(hi.y-lo.y),lw=fw.y/(hi.y-lo.y);
  float shade=smoothstep(1.-drawn-.5*lw,1.-drawn+.5*lw,local)*step(.06,drawn);
  float weave=.89+.11*sin(cell.y*pitch.y*52.)*(1.-smoothstep(.02,.06,metres));
  vec3 fabric=mix(vec3(.50,.48,.43),vec3(.33,.33,.32),step(.7,heat))*weave;
  fabric*=mix(vec3(.78,.84,.95),vec3(1.12,1.06,.94),tenant);
  inner=mix(inner,fabric*(skyIn*.62+lamp*power*.30),shade*.94);
  // Someone near the window, only where the lights are on.
  float who=hash(index+seed+37.);
  if(who>.80&&on>.3&&shade<.5){
    vec2 p=vec2((cell.x-.5)*pitch.x+.5*(who-.9)*pitch.x,cell.y*pitch.y-.25);
    inner*=1.-.90*figure(p+r.xy/r.z*.7*vec2(1.,1.),metres,who)*(1.-shade);
  }
  // Lamplight crosses the coating once and keeps most of its own colour.
  // Daylight crosses it twice and takes on the full tint.
  vec3 through=mix(vec3(dot(s.glass,vec3(.3,.5,.2))),s.glass,mix(.22,1.,d));
  vec3 window=mirror*F+glint+inner*through*(1.-F)*.86;

  vec3 frameLight=ambient(n,light.access,y)+light.sun*lit*l.z;
  vec3 frame=s.frame*frameLight+.04*mirror;
  // Jambs, soffit and sill, each with its own light.
  vec3 side=vec3(0.);
  if(open>pane&&s.recess>.02){
    vec2 hidden=vec2(max(0.,open-span(grid.x,a.x,max(0.,b.x-a.x),fw.x)*span(grid.y,lo.y,hi.y-lo.y,fw.y)),0.);
    hidden.y=max(0.,open-pane-hidden.x);
    float amount=hidden.x+hidden.y+1e-4;
    vec3 J=-T*sign(r.x),S=vec3(0.,-sign(r.y),0.);
    float depth=1.-.45*smoothstep(.0,.9,s.recess);
    vec3 a1=ambient(normalize(J+n*.4),light.access,y)*.62*depth+light.sun*light.shadow*max(0.,dot(J,light.L))*.8;
    vec3 a2=ambient(normalize(S+n*.5),light.access,y)*.50*depth+light.sun*light.shadow*max(0.,S.y*light.L.y)*.8;
    side=albedo*(a1*hidden.x+a2*hidden.y)/amount;
    side+=albedo*lamp*power*.10*(1.-d);
  }
  if(s.curtain>.5){
    // Back-painted glass at the slab edge has the same skin as the windows.
    wall=albedo*(ambient(n,light.access,y)+light.sun*light.shadow*max(0.,l.z))+mirror*F*.92+glint*.8;
    float joint=span(grid.x,-.5*.02/pitch.x,.02/pitch.x,fw.x);
    wall*=1.-.5*joint;
  }
  vec3 col=wall*(1.-open)+side*max(0.,open-pane)+frame*max(0.,pane-glass)+window*glass;
  if(tile==55.||tile==28.||tile==61.){
    // Glass balcony rail with a steel cap at the slab edge.
    float cap=span(grid.y,lo.y+1.05/pitch.y,.055/pitch.y,fw.y)*open;
    float posts=span(grid.x*3.,0.,.05,fw.x*3.)*span(grid.y,lo.y,1.05/pitch.y,fw.y)*open;
    col=mix(col,vec3(.34,.35,.36)*(ambient(n,light.access,y)+light.sun*light.shadow*max(0.,l.z)),max(cap,posts*.8));
    float rail_=span(grid.y,lo.y,1.05/pitch.y,fw.y)*open;
    col=mix(col,mirror*.55,rail_*(.05+.6*pow(1.-cosine,4.)));
  }
  if(s.fin>0.&&!physical){
    // Projecting mullions hide more glass the more oblique the view.
    float w=.055/pitch.x,e=s.fin*abs(r.x)/r.z/pitch.x;
    float left=r.x>0.?-.5*w:-.5*w-e;
    float cover=span(grid.x,left,min(.9,w+e),fw.x),tip=span(grid.x,r.x>0.?.5*w+e-w:-.5*w-e,w,fw.x);
    vec3 J=-T*sign(r.x);
    vec3 faceLight=ambient(n,light.access,y)+light.sun*light.shadow*max(0.,l.z);
    vec3 sideLight=ambient(normalize(J+n*.3),light.access,y)*.8+light.sun*light.shadow*max(0.,dot(J,light.L));
    vec3 metalwork=s.frame*mix(sideLight,faceLight,clamp(tip/max(cover,1e-3),0.,1.))+mirror*.05;
    col=mix(col,metalwork,cover);
  }
  return mix(col,daylight,diffusePass);
#endif
}
`
