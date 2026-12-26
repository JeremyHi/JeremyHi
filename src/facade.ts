// One cell in bays is one window by one floor. Integrate the repeating
// opening over the pixel footprint so thin steel stops survive minification.
export const facadeFinish=`
uniform float roomTime;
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
// Behind the glass, clip small seated and standing figures to lit rooms.
// Anti-alias in pane coordinates and omit the silhouette when unresolved.
float figure(vec2 pane,vec2 fw,float seed,float busy){
  float visibility=1.-smoothstep(.18,.5,max(fw.x,fw.y));
  if(visibility<=0.||seed<.75||busy<.48)return 0.;
  vec2 p=pane-vec2(.26+.46*fract(seed*14.7),.09);
  float seated=step(.87,seed);
  p.y+=.18*seated;
  float head=length((p-vec2(.019,.52))*vec2(.59,1.))-.059;
  float shoulders=length(vec2(p.x*.62,p.y-.36))-.124;
  float torso=max(abs(p.x)*.63-.088,abs(p.y-.22)-.17);
  float legs=max(abs(abs(p.x)-.067)*.63-.029,abs(p.y-.07)-.135);
  float sdf=min(min(head,shoulders),min(torso,legs));
  float aa=max(.006,.5*max(fw.y,.63*fw.x));
  return (1.-smoothstep(-aa,aa,sdf))*visibility*smoothstep(.48,.63,busy);
}
vec2 openingIntegral(vec2 x,vec2 size){
  return floor(x)*size+min(fract(x),size);
}
vec2 opening(vec2 pos,vec2 size,vec2 fw){
  vec2 origin=pos-(1.-size)*.5;
  return clamp((openingIntegral(origin+fw*.5,size)-openingIntegral(origin-fw*.5,size))/fw,0.,1.);
}
vec3 finishBays(vec3 photo,float tile,float id,float face,float up,float daylight,
                float direct,vec3 beam,vec2 normal,vec2 eye,float dist){
  vec2 fw=max(fwidth(bays),vec2(.0001));
  vec2 cell=fract(bays),index=floor(bays);
  float resolvable=1.-smoothstep(.35,1.2,max(fw.x,fw.y));
  float family=hash(vec2(id,61.));
  // Distinguish adjacent elevations, even on buildings sharing an atlas patch.
  vec2 seed=vec2(id,1.7*id)+floor(normal*13.);
  // Offset the random sequence at setbacks and separate parallel walls.
  seed+=floor(dot(world.xz,normal)*.25+0.13);
  float pane=hash(index+seed);
  float floorTone=hash(vec2(index.y,id));
  float span=2.+floor(family*5.);
  vec2 suite=vec2(floor(index.x/span),index.y);
  float tenant=hash(suite+seed+51.);
  bool plaza=tile==0.||tile==43.;
  bool fins=tile==44.||tile==45.||tile==22.;
  bool granite=tile==47.||tile==24.||tile==33.||tile==46.;
  bool masonry=tile==5.||tile==6.||tile==8.||tile==11.||tile==20.||tile==25.||
    tile==26.||tile==30.||tile==36.||tile==40.||tile==49.||tile==51.||tile==56.||tile==62.;
  bool steel=tile==58.||tile==27.;
  bool terrace=tile==61.||tile==28.||tile==55.;
  bool commercial=tile==39.||tile==59.||tile==60.;
  vec2 aperture=vec2(.93,.74+.18*family);
  if(masonry)aperture=vec2(.44+.23*family,.61+.10*family);
  if(plaza)aperture=vec2(.74,.76);
  if(fins)aperture=vec2(.47,.97);
  if(granite)aperture=vec2(.935,.53);
  if(terrace)aperture=vec2(.83,.76);
  if(steel)aperture=vec2(.79,.72);
  if(commercial)aperture=vec2(.91,.69);
  vec2 frame=opening(bays,aperture,fw);
  vec2 inner=opening(bays,aperture-vec2(.064,.041),fw);
  float windowArea=frame.x*frame.y;
  float glassArea=inner.x*inner.y;
  vec2 local=(cell-.5)/aperture+.5;
  float shade=clamp((tenant-.47)*1.8+(pane-.5)*.33,0.,.97);
  float blind=smoothstep(1.-shade-fw.y*.52,1.-shade+fw.y*.52,local.y)*smoothstep(.08,.29,shade);
  float reveal=min(local.x,1.-local.x);
  float shadeEdge=smoothstep(.0,.16,min(reveal,1.-local.y));
  float sash=opening(bays+vec2(.0,.075),vec2(.049,.039),fw).y;

  // Broad photographic colour and simulated reflected light, with the
  // actual mullions, blinds, recessed sills and reveals in the same grid.
  float along=dot(world.xz,vec2(-normal.y,normal.x));
  float field=noise(vec2(along*.047,world.y*.035)+id);
  float run=noise(vec2(along*1.7,world.y*.065)+id);
  vec2 reflected=reflect(-eye,normal);
  float heading=atan(reflected.y,-reflected.x);
  vec2 skyUV=vec2(.5+.46*sin(heading-camera.x),.65-.72*atan(world.y-5.,dist));
  skyUV+=vec2(.017,.036)*(pane-.5)+.014*(cell-.5)*resolvable;
  float cloud=textureLod(clouds,clamp(skyUV,vec2(.01),vec2(.99,.651)),2.4).g;
  vec3 tint=mix(vec3(.84,.97,1.04),vec3(1.13,.98,.82),family);
  if(tile==48.)tint=vec3(.79,.88,.96);
  if(tile==16.||tile==57.)tint=vec3(.96,1.02,.92);
  if(tile==3.||tile==19.)tint=vec3(.83,.84,.8);
  float heat=hash(suite+seed+17.);
  float curtain=hash(vec2(index.x,id));
  float transom=opening(bays-vec2(0.,aperture.y*.29),vec2(.97,.032),fw).y;
  // A bent pane shifts the reflected horizon. Fade fine interior detail
  // when the projected window becomes smaller than a few pixels.
  float skyline=.21+.32*noise(vec2(floor(along*.035),id));
  float skyView=smoothstep(skyline-.14,skyline+.12,up+.06*(pane-.5)+.02*(cell.y-.5));
  float corner=pow(1.-face,3.);
  float viewLight=.72+.25*skyView+.28*corner+.09*curtain;
  float light=.56+.25*face+.23*up+.36*direct;
  vec3 glass=mix(vec3(.083,.12,.166),vec3(.32,.45,.57),.17+.51*up+.29*cloud);
  glass=mix(vec3(dot(glass,vec3(.299,.587,.114))),glass,.48);
  glass*=tint*(.58+.41*field+.24*floorTone+.28*pane)*viewLight;
  glass+=vec3(.023,.04,.057)*skyView*(.24+cloud);
  glass+=vec3(.12,.115,.104)*smoothstep(.74,.95,heat)*resolvable*(.25+pane);
  glass*=1.-.29*transom;
  glass+=vec3(.13,.126,.103)*blind*(.32+.68*floorTone)*resolvable;
  glass+=vec3(.22,.15,.09)*exp(-abs(sun.x-3.)*.13)*max(0.,dot(reflected,vec2(-cos(sun.y),sin(sun.y))));
  glass*=.78+.22*skylight;
  if(masonry||plaza||fins)glass*=(.57+.33*shadeEdge)*(1.-.34*sash);
  if(tile==48.)glass*=vec3(.85,.96,.99);
  if(tile==47.)glass*=vec3(.81,.91,.93);
  if(fins)glass*=.73+.32*curtain;
  if(plaza){
    // Shadowed soffit and illuminated return of a precast coffer.
    float recess=min(reveal,1.-local.y);
    glass*=.64+.54*smoothstep(-.03,.19,recess);
    glass+=vec3(.11,.14,.17)*smoothstep(.1,.95,local.x)*resolvable;
  }
  if(tile==39.)glass*=vec3(.77,.82,.79);
  if(tile==60.||tile==59.){
    float interior=step(.73,heat)*smoothstep(.21,.84,cell.y);
    glass=glass*.53+interior*vec3(.093,.083,.063)+vec3(.03,.05,.057)*field;
    glass+=vec3(.18,.17,.14)*opening(bays-vec2(0.,.235),vec2(.95,.02),fw).y;
  }
  if(steel)glass*=1.23;

  vec3 stone=mix(vec3(.57,.55,.52),vec3(.33,.28,.26),family);
  if(tile==11.||tile==25.)stone=vec3(.46,.32,.265);
  if(tile==49.||tile==51.||tile==30.)stone=vec3(.76,.74,.68);
  if(plaza||fins)stone=vec3(.8,.81,.82);
  if(granite)stone=vec3(.57,.55,.53);
  if(steel)stone=vec3(.67,.72,.76);
  if(tile==39.)stone=vec3(.42,.445,.465);
  if(tile==59.||tile==60.)stone=vec3(.28,.275,.255);
  if(!(masonry||plaza||fins||granite||steel||commercial||terrace))
    stone=mix(glass*.63,vec3(.45,.47,.48),family*.54);
  stone*=vec3(.78,.865,1.)*(.52+.16*face+.23*up)*(.64+.36*skylight)+.52*direct*beam;
  stone*=.82+.15*run+.11*field+.08*pane;
  if(masonry){
    vec2 course=vec2(bays.x*2.+.5*mod(floor(bays.y*5.),2.),bays.y*5.);
    vec2 mortar=opening(course,vec2(.976,.955),fw*vec2(2.,5.));
    float relief=hash(floor(course)+seed);
    stone*=.81+.12*mortar.x*mortar.y+.13*relief;
    stone*=.8+.2*smoothstep(.0,.34,abs(local.y-1.));
    glass+=vec3(.054,.053,.044)*step(.69,curtain)*blind;
  }
  if(tile==43.||tile==45.)stone*=vec3(1.08,1.08,1.09);
  if(fins)stone*=.86+.12*run+.12*curtain;
  // A sill catches light on the lower edge. Recessed concrete coffers
  // and vertical fins have deeper returns than flush curtain walls.
  float lip=opening(bays+vec2(0.,aperture.y*.5+.017),vec2(.98,.034),fw).y;
  float edgeLight=opening(bays+vec2(aperture.x*.5+.019,0.),vec2(.038,.97),fw).x;
  if(plaza||fins){
    float bevel=clamp((cell.x-.5)*3.,-1.,1.);
    stone*=1.+.29*bevel*resolvable;
    if(plaza)stone*=.72+.28*smoothstep(.0,.18,abs(cell.y-.88));
  }
  if(terrace){
    float rail=opening(bays+vec2(0.,.235),vec2(.98,.046),fw).y;
    float bars=opening(bays*vec2(7.,1.),vec2(.12,.31),fw*vec2(7.,1.)).x;
    glass=glass*(.75+.25*smoothstep(.0,.31,local.y))+.18*rail;
    glass+=.09*bars*(1.-smoothstep(.23,.26,cell.y));
    stone*=.74+.26*smoothstep(.0,.09,cell.y);
  }
  vec3 wall=stone*(1.-windowArea)+glass*glassArea+vec3(.092,.109,.135)*(windowArea-glassArea);
  wall+=light*(lip*.13+edgeLight*.09)*vec3(.91,.93,.98);
  if(steel){
    // The undulating metal cladding changes brightness as its normal turns.
    wall*=.81+.34*face+.085*run;
  }
  float grit=hash(floor(vec2(along,world.y)*9.));
  wall+=.032*(grit-.5)*resolvable;
  float closeUp=1.-smoothstep(.14,.66,max(fw.x,fw.y));
  float weight=mix(.23,.82,closeUp);
  if(plaza||fins||steel||granite)weight=mix(.38,.91,closeUp);
  // The source photo still carries building-specific colour. Reduce its
  // contribution as pixel density exposes stretched photographic windows.
  vec3 result=mix(photo,wall,weight);
  if(!masonry&&!fins&&!plaza){
    float response=.93+.15*field+.18*(floorTone-.5);
    result*=response;
  }
  if(daylight<1.){
    float busy=activity(suite+seed);
    float occupiedFloor=smoothstep(.08,.65,floorTone);
    float occupancy=smoothstep(.47,.73,tenant)*smoothstep(.02,.36,pane)*(.28+.72*occupiedFloor);
    float on=1.-smoothstep(-6.+5.*tenant,-1.+5.*tenant,sun.x);
    vec3 lamp=mix(vec3(1.,.66,.34),vec3(.68,.813,1.),heat);
    float ceiling=opening(bays-vec2(0.,aperture.y*.26),vec2(.8,.09),fw).y;
    vec3 room=lamp*occupancy*on*(.31+.43*pane+.29*ceiling)*(1.-blind*.69);
    float person=figure(local,fw/aperture,pane,busy);
    room*=(.57+.43*smoothstep(.04,.29,busy))*(1.-.87*person);
    vec3 dark=vec3(.022,.041,.077)+sun.w*vec3(.063,.095,.17)*(.46+up);
    // Match the photographic offices' transfer curve. Multiplying linear
    // lamp power directly into the display colour underexposes whole suites.
    dark+=stone*.095*(1.-windowArea)+display(room*glassArea*(.83+.44*face));
    result=mix(mix(photo,dark,.35+.31*closeUp),result,smoothstep(0.,.65,daylight));
  }
  return result;
}
`
