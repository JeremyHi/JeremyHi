import {facadeStyle,facadeLight} from './facade'
import {structure} from './waterfront'
export const screen = `#version 300 es
out vec2 uv;
void main(){
  uv=vec2((gl_VertexID<<1)&2, gl_VertexID&2);
  gl_Position=vec4(uv*2.-1.,0.,1.);
}`
// East, up, north in local metres. The fourth component tilts the optical
// axis. City, depth prepass and vehicle tiles all use this same projection.
export const projection=`
uniform vec4 camera,observer;
uniform vec2 near; // near plane in metres, and how far the bank is cropped
vec3 projectPoint(vec3 point){
  vec3 offset=point-observer.xyz;
  vec2 axis=vec2(-cos(camera.x),sin(camera.x));
  float forward=dot(offset.xz,axis);
  float horizontal=dot(offset.xz,vec2(axis.y,-axis.x));
  float c=cos(observer.w),s=sin(observer.w);
  float depth=forward*c+offset.y*s;
  float vertical=offset.y*c-forward*s;
  return vec3(vec2(.5,camera.w)*depth+camera.yz*vec2(horizontal,vertical),depth);
}`
// Packed by mesh.ts: position, local metres, bearing in half turns, kind and
// skylight as bytes, then id, tile and the architectural grid.
const attributes=`#version 300 es
layout(location=0) in vec3 pos;
layout(location=1) in vec2 texcoord;
layout(location=2) in float turn;
layout(location=3) in vec2 finishSky;
layout(location=4) in vec4 indexGrid;
vec4 wallData(){return vec4(turn*3.14159265,finishSky.x,indexGrid.x/512.,indexGrid.y);}
`
export const project=attributes+`invariant gl_Position;
out vec2 bays;
uniform vec4 region;
${projection}
uniform float cityBase;
uniform bool mirror;
flat out vec4 facade;
out vec2 wallUV;
out vec3 world;
out float skylight;
void main(){
  // The city hangs below the waterline in its reflection. Pier 1 crops the
  // bank to the horizon, so there the mirrored quay has to reach up to it.
  vec3 p=projectPoint(mirror?vec3(pos.x,pos.y>0.?-pos.y:near.y,pos.z):pos);
  vec2 uv=vec2(p.x,(p.y-cityBase*p.z)/(1.-cityBase));
  gl_Position=vec4((uv-region.xy*p.z)*2./region.zw-p.z,p.z-2.*near.x,p.z);
  facade=wallData();
  bays=indexGrid.zw/256.;
  wallUV=texcoord;
  world=pos;
  skylight=finishSky.y/255.;
}`
const common=`#version 300 es
precision highp float;
uniform vec4 camera,observer;
uniform vec2 near;
uniform float cityBase;
uniform sampler2D clouds;
uniform vec4 sun; // elevation, bearing from west, daylight, twilight
out vec4 color;
// Kasten–Young optical air mass. Normalize the RGB extinction at zenith.
vec3 sunlight(){
  float h=max(0.,sun.x);
  float mass=1./(sin(radians(h))+.50572*pow(h+6.07995,-1.6364));
  return exp(-vec3(.049,.105,.213)*(mass-1.))*smoothstep(-.266,.266,sun.x);
}
float hash(vec2 p){
  vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));
  a+=dot(a,a.yzx+33.33);
  return fract((a.x+a.y)*a.z);
}
float noise(vec2 p){
  vec2 f=fract(p),i=floor(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
`
// One sky for the backdrop and for every pane that reflects it. x is the
// bearing from west, v a gnomonic height matched to the opening view.
const atmosphere=`
vec3 atmosphere(float x,float a,float v,float radius,out float cloud){
  float d=sun.z,t=sun.w;
  float g=pow(max(0.,cos(x-sun.y)),4.);
  vec3 deep=mix(vec3(.018,.049,.113),vec3(.095,.206,.403),t);
  vec3 air=mix(vec3(.12,.195,.33),vec3(.459,.593,.856),t);
  vec3 edge=mix(vec3(.48,.35,.42),vec3(1.,.571,.349),t);
  deep=mix(deep,vec3(.225,.52,.82),d);
  air=mix(air,vec3(.68,.84,.97),d);
  edge=mix(edge,vec3(1.,.947,.85),d);
  float falloff=exp(-v*mix(4.4,3.65,t));
  vec3 col=mix(deep,air,falloff*1.45);
  col=mix(col,edge,min(.98,exp(-v*mix(6.5,4.2,t))*(.43+.75*g)));
  float gold=exp(-abs(sun.x)*.128);
  col+=gold*g*vec3(.24,.075,.012)*exp(-v*3.);
  // Blue hour keeps a thin warm band on the horizon. The zenith stays cool
  // so hero type remains in open sky.
  float dusk=t*(1.-d);
  col+=dusk*exp(-v*5.6)*vec3(.092,.038,.010)*(.52+.48*g);
  float lowSun=exp(-abs(sun.x-2.)*.124)*sqrt(g);
  col=mix(col,vec3(1.,.596,.312),lowSun*exp(-a*4.2)*.84);
  col+=sqrt(sunlight())*(.012/(.008+radius));
  // The mask stores cloud coverage and lightness. Project on a hemisphere
  // using ray azimuth and elevation so portrait crops see the same cloud
  // deck. Fold the half of the sky behind the camera onto the same map.
  float turn=mod(x-radians(41.)+3.141593,6.283185)-3.141593;
  if(abs(turn)>1.570796)turn=sign(turn)*(3.141593-abs(turn));
  vec2 at=vec2(.5+turn/3.141593,min(.662,(1.-a/1.22718)*.666667));
#ifdef MIRROR
  vec2 cloudPatch=textureLod(clouds,at,textureSize(clouds,0).x<4096?1.2:2.2).rg;
#else
  vec2 cloudPatch=texture(clouds,at).rg;
#endif
  cloud=smoothstep(.115,.93,cloudPatch.x);
  float lift=clamp(cloudPatch.y/max(.02,cloudPatch.x),0.,1.);
  float warmth=gold*pow(g,.5);
  // Twilight illuminates the thin edges and leaves the dense underside cool.
  float rim=smoothstep(.61,1.,lift);
  float thin=1.-cloud;
  float scatter=warmth*(.10+.76*rim+.18*thin)*exp(-v*1.25);
  vec3 duskCloud=mix(vec3(.11,.155,.294),vec3(.4,.446,.617),rim);
  duskCloud=mix(duskCloud,vec3(1.1,.56,.365),scatter);
  duskCloud=mix(duskCloud,col,.38*exp(-v*2.));
  vec3 cloudLight=mix(vec3(.051,.077,.136)+.05*rim,duskCloud,t);
  vec3 daylightCloud=mix(vec3(.384,.499,.65),vec3(1.,.998,.978),lift*1.19);
  daylightCloud+=lowSun*vec3(.24,-.032,-.29);
  cloudLight=mix(cloudLight,daylightCloud,d);
  return mix(col,cloudLight,cloud*(.72+.20*d));
}
float separation(float x,float a){
  float h=radians(sun.x);
  return acos(clamp(sin(a)*sin(h)+cos(a)*cos(h)*cos(x-sun.y),-1.,1.));
}
`
export const sky=common+atmosphere+`
uniform vec4 region;
uniform vec2 skySize;
uniform bool mirror;
in vec2 uv;
void main(){
  vec2 full=region.xy+uv*region.zw;
  vec2 ray=(vec2(full.x,mix(cityBase,1.,full.y))-vec2(.5,camera.w))/camera.yz;
  float c=cos(observer.w),s=sin(observer.w);
  float f=c-ray.y*s,u=(s+ray.y*c)*(mirror?-1.:1.);
  float v=max(0.,u/f)*.7938;
  float x=atan(ray.x,f)+camera.x;
  float a=atan(u,length(vec2(ray.x,f)));
  float d=sun.z,t=sun.w,cloud;
  if(u<0.&&!mirror){
    // The river replaces everything below the horizon. Matching its colour
    // here keeps filtered quays, masts and railings free of a bright fringe.
    float range=observer.y*length(vec2(ray.x,f))/-u;
    vec3 mist=mix(vec3(.095,.121,.175)+t*vec3(.656,.338,.223),vec3(.848,.904,.933),d);
    vec3 water=mix(vec3(.045,.065,.115)+t*vec3(.12,.12,.17),vec3(.27,.44,.55),d);
    color=vec4(mix(water,mist,1.-exp(-.00065*max(0.,range-850.))),1.);
    return;
  }
  float radius=separation(x,a);
  vec3 col=atmosphere(x,a,v,radius,cloud);
  // Angular solar diameter 0.533 degrees. Geometry writes depth over the
  // disk pixel by pixel, even while the disk grazes a roof or antenna.
  float pixel=max(.00002,fwidth(radius)*.5);
  float disk=1.-smoothstep(.00465-pixel,.00465+pixel,radius);
  float g=pow(max(0.,cos(x-sun.y)),4.);
  float lowSun=exp(-abs(sun.x-2.)*.124)*sqrt(g);
  col+=sunlight()*disk*4.*exp(-4.8*cloud);
  col+=lowSun*vec3(.24,.092,.018)*exp(-radius*2.6);
  col+=smoothstep(.99942,1.,hash(floor(full*skySize)))*.46*(1.-max(t,d))*(1.-cloud)*smoothstep(.16,.44,v);
  color=vec4(col+(hash(gl_FragCoord.xy)-.5)/255.,1.);
}`
// Orthographic projections from the sun. The wide map covers the city and
// the river. The near map spends four times the density on the waterfront,
// or on the Manhattan Bridge once the camera reaches it.
export const wideExtent=[1680,1450],nearExtent=[640,470]
export const solarProjection=`
uniform vec3 wideFocus,nearFocus;
vec3 solarBox(vec3 pos,vec3 center,vec2 extent){
  vec3 p=pos-center;
  vec2 axis=vec2(-cos(sun.y),sin(sun.y));
  float horizontal=dot(p.xz,axis);
  float a=radians(sun.x);
  return vec3(dot(p.xz,vec2(axis.y,-axis.x))/extent.x,
    (p.y*cos(a)-horizontal*sin(a))/extent.y,
    -(horizontal*cos(a)+p.y*sin(a))/2400.);
}
vec3 solar(vec3 pos){return solarBox(pos,wideFocus,vec2(${wideExtent}));}
vec3 solarNear(vec3 pos){return solarBox(pos,nearFocus,vec2(${nearExtent}));}
`
export const shadowed=`uniform bool softSun;
float visibility(vec3 p,vec3 n){
  vec3 q=solarNear(p+n*.22)*.5+.5;
  if(all(greaterThan(q.xy,vec2(.004)))&&all(lessThan(q.xy,vec2(.996)))){
    q.z-=.00005;
    vec2 r=vec2(1.05)/vec2(textureSize(sharp,0));
    // The extra ring integrates a wider penumbra once the camera settles.
    if(softSun){
      vec2 a=vec2(1.62,.78)*r,b=vec2(-a.y,a.x);
      vec2 u=vec2(.72,-.24)*r,v=vec2(-u.y,u.x);
      return (texture(sharp,q)
        +texture(sharp,q+vec3(a,0.))+texture(sharp,q-vec3(a,0.))
        +texture(sharp,q+vec3(b,0.))+texture(sharp,q-vec3(b,0.))
        +texture(sharp,q+vec3(u,0.))+texture(sharp,q-vec3(u,0.))
        +texture(sharp,q+vec3(v,0.))+texture(sharp,q-vec3(v,0.)))/9.;
    }
    return .2*(texture(sharp,q)+texture(sharp,q+vec3(r.x,.35*r.y,0.))+texture(sharp,q+vec3(-.35*r.x,r.y,0.))
      +texture(sharp,q-vec3(r.x,.35*r.y,0.))+texture(sharp,q-vec3(-.35*r.x,r.y,0.)));
  }
  q=solar(p+n*1.1)*.5+.5;
  if(any(lessThan(q.xy,vec2(.002)))||any(greaterThan(q.xy,vec2(.998))))return 1.;
  q.z-=.0002;
  vec2 r=vec2(.65)/vec2(textureSize(occluders,0));
  return .25*(texture(occluders,q+vec3(r,0.))+texture(occluders,q-vec3(r,0.))
    +texture(occluders,q+vec3(r.x,-r.y,0.))+texture(occluders,q+vec3(-r.x,r.y,0.)));
}
`
export const shadow=`#version 300 es
layout(location=0) in vec3 pos;
uniform vec4 sun;
uniform bool close;
`+solarProjection+`
void main(){gl_Position=vec4(close?solarNear(pos):solar(pos),1.);}`

// Plan of the city from above: roof heights in depth, wall colour in RGB.
// Reflected rays march across it, so glass shows the actual neighbours.
const planBounds='const vec4 planBox=vec4(-1750.,-750.,3100.,3200.);const float planTop=560.;\n'
export const planVertex=attributes+`flat out vec4 facade;
${planBounds}
void main(){
  facade=wallData();
  gl_Position=vec4((pos.xz-planBox.xy)/planBox.zw*2.-1.,1.-2.*clamp(pos.y/planTop,0.,1.),1.);
}`
export const planFragment=common+facadeStyle+`
flat in vec4 facade;
void main(){
  Style s=style(facade.w,facade.z);
  // Average of wall and glass, the way a defocused neighbour reads.
  color=vec4(sqrt(mix(s.wall,s.glass*.10,s.aperture.x*s.aperture.y*.8)),s.curtain);
}`

// Beyond the near reflection ray, store the two roof edges that bound the
// skyline from low and high windows. One 48x48 plan per compass direction,
// packed 8x8. Built once, in the same metre grid as the height field.
export const probeSize=384
const horizonGrid=planBounds+`
const float probeCell=${probeSize/8}.;
const float probeRange=1024.;
`
export const probeFragment=common+horizonGrid+`
uniform highp sampler2D plan;
void main(){
  vec2 cell=gl_FragCoord.xy/probeCell;
  float bearing=dot(floor(cell),vec2(1.,8.))*6.2831853/64.;
  vec2 origin=fract(cell),ray=vec2(cos(bearing),sin(bearing))/planBox.zw;
  vec2 high=vec2(-10.);
  color=vec4(0.);
  for(int i=0;i<32;i++){
    float range=130.+28.*float(i);
    vec2 q=origin+ray*range;
    if(any(lessThan(q,vec2(0.)))||any(greaterThan(q,vec2(1.))))break;
    float top=1.-textureLod(plan,q,0.).r;
    if(top*planTop<16.)continue;
    vec2 slopes=(top*planTop-vec2(12.,210.))/range;
    vec2 edge=vec2(top,range/probeRange);
    if(slopes.x>high.x)color.rg=edge;
    if(slopes.y>high.y)color.ba=edge;
    high=max(high,slopes);
  }
}`
const horizonLight=`
uniform highp sampler2D horizons;
vec4 skylineEdge(vec2 origin,float i){
  vec2 tile=mod(vec2(i,floor(i/8.)),8.);
  return textureLod(horizons,(tile+origin)/8.,0.);
}
vec3 distantReflection(vec3 p,vec3 dir,vec3 sky){
  if(p.y+130.*dir.y<=0.||p.y+130.*dir.y>planTop&&dir.y>=0.)return sky;
  vec2 origin=(p.xz-planBox.xy)/planBox.zw;
  if(any(lessThan(origin,vec2(0.)))||any(greaterThan(origin,vec2(1.))))return sky;
  // Keep bilinear filtering inside each tile. Blend adjacent headings so
  // the horizon slides continuously during a turn, including across north.
  origin=clamp(origin,.5/probeCell,1.-.5/probeCell);
  float heading=atan(dir.z,dir.x)*(64./6.2831853);
  vec4 e=mix(skylineEdge(origin,floor(heading)),skylineEdge(origin,floor(heading)+1.),fract(heading));
  vec2 range=e.ga*probeRange;
  vec2 y=p.y+dir.y*range;
  vec2 gap=e.rb*planTop-y;
  vec2 blur=vec2(6.)+.045*range;
  vec2 cover=smoothstep(-blur,blur,gap)*smoothstep(vec2(-8.),vec2(12.),y)*smoothstep(vec2(0.),vec2(110.),range);
  float silhouette=max(cover.x,cover.y);
  vec3 haze=mix(vec3(.019,.016,.014)+sun.w*vec3(.023,.031,.044),vec3(.085,.115,.14),sun.z);
  return mix(sky,haze,.56*silhouette);
}
`

function building(defines:string){
  return `#version 300 es
#define MIRROR
${defines}
`+common.replace('#version 300 es\n','')+solarProjection+atmosphere+horizonGrid+horizonLight+`
uniform highp vec4 region;
uniform highp sampler2DShadow occluders,sharp;
uniform highp sampler2D plan;
uniform sampler2D planColor;
uniform mediump sampler2DArray scan,bump;
uniform int marches;
flat in vec4 facade;
in vec2 wallUV;
in vec2 bays;
in vec3 world;
in float skylight;
uniform bool mirror;
vec3 linear(vec3 c){return pow(max(c,vec3(0.)),vec3(2.2));}
vec3 display(vec3 radiance){
  // A soft shoulder retains color in sunlit stone and reflected highlights.
  vec3 positive=max(vec3(0.),radiance);
  vec3 shoulder=max(vec3(0.),positive-.60);
  positive-=shoulder*shoulder/(.40+shoulder);
  return mix(positive*12.92,1.055*pow(positive,vec3(1./2.4))-.055,step(.0031308,positive));
}
`+shadowed+`// The sky, and the river below it.
vec3 environment(vec3 R){
#ifdef FLIGHT
  // Match the horizon and zenith without tracing clouds per reflected ray.
  vec3 horizon=mix(vec3(.012,.016,.032),vec3(.62,.74,.86),sun.z);
  vec3 zenith=mix(vec3(.003,.006,.014),vec3(.14,.34,.62),sun.z);
  return mix(horizon,zenith,sqrt(abs(R.y)))*(R.y<0.?.25:1.);
#else
  float x=atan(R.z,-R.x),level=R.y/max(.001,length(R.xz)),d=sun.z,t=sun.w,cloud;
  float up=abs(level),a=atan(up);
  vec3 sky=linear(atmosphere(x,a,.794*up,separation(x,a),cloud));
  if(level<0.)sky=mix(sky*.42,vec3(.012,.035,.045)*(.1+d),.45);
  return sky;
#endif
}
float roofline(vec2 p){
  vec2 q=(p-planBox.xy)/planBox.zw;
  if(any(lessThan(q,vec2(0.)))||any(greaterThan(q,vec2(1.))))return 0.;
  return (1.-textureLod(plan,q,0.).r)*planTop;
}
vec3 reflection(vec3 p,vec3 R){
  float flatness=length(R.xz);
  if(flatness<.02)return environment(R);
  vec3 dir=R/flatness;
#ifdef FLIGHT
  // Reuse the baked skyline visibility for the moving camera.
  return distantReflection(p,dir,environment(R));
#else
  float t=p.y>60.?4.5:2.5,last=0.;
  float clear=1.;
  bool hit=false;
  for(int i=0;i<marches;i++){
    vec3 q=p+dir*t;
    // A descending ray can leave the waterfront. Do not shade an
    // empty height texel as a building beneath sea level.
    float height=roofline(q.xz);
    if(q.y<=0.&&height<=0.)return environment(R);
    float gap=q.y-height;
    if(gap<0.){hit=true;break;}
    clear=min(clear,gap/t);
    last=t;
    t+=max(2.2,t*.13);
    if(q.y>430.)break;
  }
  if(!hit){
    // A near miss still catches the blurred edge of the roofline.
    float brush=1.-smoothstep(0.,mix(.045,.010,sun.z),clear);
    return distantReflection(p,dir,environment(R))*(1.-.55*brush);
  }
  for(int i=0;i<4;i++){
    float m=.5*(last+t);
    vec3 q=p+dir*m;
    if(roofline(q.xz)>q.y)t=m;else last=m;
  }
  vec3 q=p+dir*t;
  vec4 tint=textureLod(planColor,(q.xz-planBox.xy)/planBox.zw,0.);
  vec3 albedo=tint.rgb*tint.rgb;
  float d=sun.z,w=sun.w;
  // Recover the struck wall from the height field, falling back to the ray.
  vec2 e=vec2(3.2,0.);
  vec2 slope=vec2(roofline(q.xz+e.xy)-roofline(q.xz-e.xy),roofline(q.xz+e.yx)-roofline(q.xz-e.yx));
  vec3 n=vec3(-dir.x,0.,-dir.z);
  if(dot(slope,slope)>9.)n=normalize(mix(n,vec3(-normalize(slope).x,0.,-normalize(slope).y),.8));
  // A ray entering through a flat roof should show the sky-lit cap,
  // without a second set of windows projected onto it.
  bool cap=dir.y<0.&&abs(roofline(q.xz)-q.y)<.18;
  if(cap){n=vec3(0.,1.,0.);albedo=vec3(.13,.128,.122);}
  vec2 solarDir=vec2(-cos(sun.y),sin(sun.y));
  float facing=cap?sin(radians(sun.x)):max(0.,dot(n.xz,solarDir))*cos(radians(sun.x));
  float lit=sun.x>0.&&facing>.02?facing*visibility(q+n*1.5,n):0.;
  float along=dot(q.xz,vec2(-n.z,n.x));
  float floors=abs(fract(q.y/3.85)-.5)*2.,bay=abs(fract(along/2.9)-.5)*2.;
  float window=smoothstep(.18,.36,floors)*smoothstep(.14,.30,bay);
  float far=smoothstep(60.,260.,t);
  window=cap?0.:mix(window,.55,far);
  vec3 col=albedo*(1.32-.62*window)*(mix(vec3(.008,.011,.02)+w*vec3(.05,.06,.10),vec3(.28,.33,.40),d)*(.45+.55*smoothstep(0.,90.,q.y))+sunlight()*2.5*lit);
  vec2 office=floor(vec2(along/2.9,q.y/3.85));
  // A bent pane smears its neighbour's windows into one soft glow. Only
  // the closest facade keeps a trace of separate offices.
  float glowing=mix(window*smoothstep(.45,.95,hash(office)),.17,.68+.32*far);
  if(!cap)col+=(1.-d)*glowing*mix(vec3(.8,.46,.2),vec3(.70,.62,.50),.35+.3*hash(office+3.))*.30*exp(-t*.0016);
  float haze=1.-exp(-t*mix(.0011,.0004,d));
  return mix(col,environment(normalize(vec3(R.x,abs(R.y)+.04,R.z))),haze);
#endif
}
`+facadeStyle+facadeLight+structure+`
// Paint for hulls, cars and street furniture, selected by the tile channel.
vec3 paint(float i){
  return i<.5?vec3(.68,.69,.68):i<1.5?vec3(.025,.045,.10):i<2.5?vec3(.42,.045,.03):i<3.5?vec3(.022,.022,.024):
    i<4.5?vec3(.045,.18,.20):i<5.5?vec3(.55,.17,.03):i<6.5?vec3(.66,.42,.03):i<7.5?vec3(.30,.31,.32):vec3(.26,.20,.13);
}
void main(){
  float y=world.y,id=facade.z,k=facade.y,d=sun.z,t=sun.w,tile=facade.w;
  vec3 V=normalize(world-observer.xyz*vec3(1.,mirror?-1.:1.,1.));
  float dist=length(world.xz-observer.xz);
  float alt=radians(sun.x);
  Light light;
  light.L=vec3(-cos(sun.y)*cos(alt),sin(alt),sin(sun.y)*cos(alt));
  light.sun=sunlight()*vec3(2.62,2.52,2.38)*smoothstep(0.,.55,sun.x);
  light.access=skylight*(.52+.48*smoothstep(3.,46.,y));
  vec3 gx=dFdx(world),gy=dFdy(world);
  vec3 Ng=cross(gx,gy);
  Ng/=max(length(Ng),1e-9);
  if(dot(Ng,V)>0.)Ng=-Ng;
  vec3 n=k<3.5&&tile!=58.?vec3(sin(facade.x),0.,-cos(facade.x)):Ng;
  if(k<2.5&&tile==58.&&length(Ng.xz)>.5)n=normalize(vec3(Ng.x,Ng.y*.5,Ng.z));
  light.shadow=sun.x>0.&&dot(n,light.L)>0.?visibility(world,Ng):0.;
  vec3 T=abs(Ng.y)>.95?vec3(1.,0.,0.):normalize(vec3(-n.z,0.,n.x));
  float run=dot(world,T);
  vec3 col=vec3(0.),glow=vec3(0.);
#ifdef WALLS
  {
    if(k==11.)tile=42.;
    // Surveyed 111 Wall uses continuous aluminium strips between
    // floors. The plant band and crown have no occupiable rooms.
    bool eleven=k==3.&&tile>=100.;
    Style s=style(eleven?39.:tile,id);
    vec2 grid=k==14.?wallUV:bays;
    if(k==11.)grid=vec2(run/2.1,(y-5.)/5.5);
    float drop=219.-y;
    bool water=tile==37.||tile==38.||(k<3.5&&(tile==2.));
    if(water)grid=vec2(clamp(wallUV.x,0.,1.)*(tile==37.?49.:70.),(y-219.+10.92)/3.7338+80.);
    if(eleven&&(y>96.1||(y>41.8&&y<50.16))){
      vec2 panel=vec2(grid.x*2.,y/.28);
      vec2 footprint=max(fwidth(panel),vec2(.001));
      float seam=span(panel.x,0.,.065,footprint.x);
      float vent=span(panel.y,0.,.36,footprint.y);
      vec3 screen=vec3(.35,.32,.27)*(1.-.22*seam-.36*vent);
      col=opaque(y>96.1?screen*.53:screen,n,V,.52,.3,light,y);
    }else if(water&&drop<10.92){
      // Mechanical louvres between the header and the coping.
      float slat=mix(.5,fract(y/.23),1.-smoothstep(.3,1.,fwidth(y/.23)));
      vec3 albedo=drop>3.16&&drop<8.9?vec3(.035,.038,.045)*(.6+.8*slat):vec3(.50,.46,.40);
      col=opaque(albedo,n,V,.7,0.,light,y);
    }else col=elevation(s,grid,n,V,run,id,tile,k,light);
    // Floodlit crowns of 70 Pine and the Woolworth Building.
    if(s.flood>.5)glow=s.wall*vec3(1.,.66,.33)*(1.-d)*(.02+.20*smoothstep(-.6,.8,dot(n.xz,vec2(.7,-.7))))*smoothstep(188.,236.,y);
    if(tile==34.&&d<1.)glow=vec3(.10,.16,.28)*(1.-d)*smoothstep(290.,418.,y);
  }
#else
  {
    vec3 up=normalize(cross(T,Ng));
    if(up.y<0.)up=-up;
    vec2 uv=abs(Ng.y)>.7?world.xz:vec2(run,dot(world,up));
    vec2 dx=vec2(0.),dy=vec2(0.);
    vec3 albedo=vec3(.2);
    float layer=0.,size=5.,rough=.8,metal=0.,strength=.8;
    vec2 fuv=max(fwidth(uv),vec2(1e-4));
    if(k==4.||k==13.){
      // Louvred plant screens, posts and roofing.
      albedo=k==13.?vec3(.105,.118,.128):vec3(.125,.128,.132)*(.8+.5*hash(vec2(id,2.)));
      if(id==3.)albedo=vec3(.175,.16,.14);
      if(id==2.)albedo=vec3(.07,.075,.08);
      if(Ng.y>.7){
        // Bitumen membrane in metre-wide rolls, lapped along the slope.
        layer=6.;size=4.;rough=.88;
        vec2 sheet=uv+id;
        float lap=span(sheet.x,0.,.052,fuv.x);
        float joint=span(sheet.y*.125,0.,.006,fuv.y*.125);
        float wear=noise(sheet*vec2(.31,.09));
        albedo=vec3(.13,.128,.122)*(.84+.32*wear)*(1.-.22*max(lap,joint));
      }
      else if(id!=3.&&id!=2.){
        layer=4.;size=2.4;rough=.55;metal=.35;
        float slat=fract(uv.y/.26),post=span(uv.x/1.45,0.,.09,fuv.x/1.45);
        slat=mix(.55,smoothstep(.0,.75,slat),1.-smoothstep(.35,1.,fuv.y/.26));
        albedo*=.42+.85*slat;
        albedo=mix(albedo,vec3(.20,.205,.21),post);
      }
    }else if(k==10.){
      // Bridge towers: grey-brown granite over limestone, two-foot courses.
      albedo=vec3(.335,.275,.205);
      vec2 block=vec2(uv.x/2.+.5*mod(floor(uv.y),2.),uv.y),bw=fuv*vec2(.5,1.);
      albedo*=(.72+.5*hash(floor(block)))*(1.-.42*max(span(block.x,0.,.022,bw.x),span(block.y,0.,.05,bw.y)));
      layer=5.;size=9.;strength=1.;
      glow=albedo*vec3(1.,.62,.30)*(1.-d)*.62*smoothstep(28.,60.,y);
    }else if(k==12.||k==15.||k==16.){
      albedo=k==12.?vec3(.47,.435,.37):tile==51.?vec3(.45,.375,.28):tile==50.?vec3(.45,.45,.445):vec3(.52,.465,.375);
      if(tile==48.||tile==47.)albedo=vec3(.42,.36,.335);
      if(tile==39.){
        // Satin aluminium on the narrow vertical blades at 111 Wall.
        albedo=vec3(.46,.408,.336);layer=4.;metal=.24;strength=.12;rough=.48;
      }
      if(tile==60.||tile==59.)albedo=vec3(.42,.39,.34);
      if(tile==51.&&k!=12.){layer=1.;size=2.6;}else size=6.;
      if(tile==30.||tile==50.){
        vec2 block=vec2(uv.x/1.22+.5*mod(floor(uv.y/.61),2.),uv.y/.61),bw=fuv/vec2(1.22,.61);
        albedo*=(1.-.42*max(span(block.x,0.,.012,bw.x),span(block.y,0.,.024,bw.y)))*mix(1.,.90+.2*hash(floor(block)),1.-smoothstep(.3,1.,bw.y));
      }
      if(tile==30.||tile==51.)glow=albedo*vec3(1.,.66,.33)*(1.-d)*(.012+.26*smoothstep(tile==51.?190.:88.,tile==51.?275.:138.,y));
    }else if(k==17.){
      albedo=vec3(.20,.195,.185);
      if(id==2.)albedo=vec3(.10,.105,.11);
    }else if(k==18.){
      albedo=vec3(.10,.12,.13);rough=.2;
      glow=vec3(1.3,.86,.40)*(1.-d);
    }else if(k==20.){
      albedo=vec3(.105,.135,.135);layer=7.;size=3.;rough=.42;metal=.5;
      float seam=span(run/.62,0.,.10,fwidth(run)/.62);
      albedo*=1.+.75*seam;
    }else if(k==21.){
      float course=(219.-y-10.92)/3.7338,fw=max(1e-4,fwidth(course));
      albedo=vec3(.53,.49,.42)*(1.-.45*span(course,-.006,.012,fw));
      size=5.;
    }else if(k==8.){
      // Oxidised copper on standing seams with darker weathered streaks.
      albedo=mix(vec3(.155,.315,.255),vec3(.255,.40,.325),noise(vec2(run*.9,y*.12)));
      float seam=span(run/.75,0.,.12,fwidth(run)/.75);
      albedo*=(1.-.35*seam)*(.80+.3*noise(vec2(run*3.,y*.5)));
      layer=7.;size=3.;rough=.7;metal=.15;
    }else if(k==22.||k==33.){
      // Sidewalk flags and promenade pavers.
      vec2 flag=uv/(k==33.?vec2(.61,.31):vec2(1.52));
      float joint=max(seam(flag.x,.012),seam(flag.y,.012));
      albedo=(k==33.?vec3(.27,.26,.245):vec3(.235,.23,.22))*(1.-.35*joint);
      albedo*=.85+.26*hash(floor(flag));
      layer=2.;size=2.7;strength=.5;
    }else if(k==23.){
      // Worn asphalt: broad patches, then aggregate once it is close.
      albedo=vec3(.068,.068,.070)*(.80+.4*noise(uv*.21))*mix(1.,.82+.36*noise(uv*11.),1.-smoothstep(.02,.12,max(fuv.x,fuv.y)));layer=5.;size=6.;strength=.4;
      // Tar seams and overlapping rectangular utility cuts in the street bed.
      vec2 cut=uv/vec2(6.4,8.7);
      vec2 gap=abs(fract(cut)-.5);
      float repair=step(.66,hash(floor(cut)))*(1.-smoothstep(.14,.15,max(gap.x,gap.y*.65)));
      albedo*=1.-.29*repair;
      rough-=.19*repair;
    }else if(k==24.||k==34.||k==43.){
      albedo=vec3(.29,.283,.265)*(1.-.4*seam(uv.x/3.05,.006));layer=2.;size=2.7;
    }else if(k==25.){
      // Ipe boards on the public piers.
      albedo=mix(vec3(.185,.150,.112),vec3(.27,.235,.19),hash(vec2(floor(uv.x/.14),floor(uv.y/3.6))));
      albedo*=1.-.6*seam(uv.x/.14,.05);size=3.;strength=.35;
    }else if(k==30.){
      albedo=vec3(.105,.105,.10)*(.8+.4*noise(uv*vec2(.6,1.4)));layer=2.;size=3.4;
    }else if(k==32.){
      // Granite bulkhead with a wet, weedy band at the tide line.
      vec2 block=vec2(wallUV.x/1.8+.5*mod(floor(y/.62),2.),y/.62);
      albedo=vec3(.245,.23,.20)*(.75+.45*hash(floor(block)))*(1.-.45*max(seam(block.x,.012),seam(block.y,.025)));
      float wet=1.-smoothstep(.35,1.25,y+.5*noise(uv*vec2(.8,2.)));
      albedo=mix(albedo,vec3(.030,.042,.022),wet);rough=mix(.85,.35,wet);
      layer=5.;size=6.;
    }else if(k==35.||k==49.){
      albedo=mix(vec3(.045,.078,.020),vec3(.095,.125,.040),noise(uv*.35))*(.8+.4*noise(uv*3.1));
      size=2.3;strength=.4;
    }else if(k==44.){
      // Leaf clusters. Light leaks through thin leaves toward the camera.
      // Cards wear a lobed outline of darker leaves so no edge reads flat.
      float leaf=hash(floor(wallUV*7.)+id),shape=noise(wallUV*9.+id);
      vec3 low=tile>1.5?vec3(.020,.045,.022):vec3(.040,.070,.018),high=tile>1.5?vec3(.050,.085,.040):vec3(.105,.140,.040);
      albedo=mix(low,high,leaf*.6+shape*.4)*(.45+.55*skylight)*(.72+.42*shape);
      if(tile>.5&&tile<1.5)albedo*=vec3(1.35,1.12,.75);
      vec3 N=normalize(Ng*.55+vec3(.35*(leaf-.5),.62,.35*(shape-.5)));
      col=albedo*(ambient(N,light.access,y)*1.15+light.sun*visibility(world,vec3(0.))*(.30+.55*max(0.,dot(N,light.L))+.35*pow(max(0.,dot(V,light.L)),3.)));
      layer=-1.;
    }else if(k==45.||k==48.){
      albedo=paint(tile);rough=k==48.?.22:.42;strength=.15;
      // Marking paint shares the aggregate beneath it. Keep the mesh intact.
      if(k==45.&&id==2.)albedo*=.54+.39*noise(uv*3.);
      if(k==48.&&y>11.05&&Ng.y<.7)albedo=vec3(.02,.024,.028);
      size=7.;
    }else if(k==46.){
      // Riveted plate girders of the elevated highway.
      albedo=vec3(.165,.205,.205)*(1.-.40*seam(uv.x/1.5,.025));
      layer=5.;size=8.;rough=.6;
    }else if(k==47.){
      albedo=vec3(.165,.128,.092);
      if(tile==8.)albedo*=.92-.65*seam(y/.76,.045);
      size=3.;
    }else if(k==50.){
      // Gilded pyramid of the Thurgood Marshall Courthouse.
      albedo=vec3(.83,.56,.18)*(.85+.2*noise(uv*.7));rough=.38;metal=.85;layer=7.;size=3.;strength=.3;
    }else if(k>=26.&&k<=42.){
      vec4 part=structure(k,wallUV);
      albedo=part.rgb;rough=part.a;layer=k==41.?5.:4.;size=k==41.?7.:3.;strength=k==41.?.9:.35;
      metal=k==27.||k==40.?.4:0.;
      if(k==26.)glow=vec3(.80,.62,.40)*(1.-d)*(.22+.38*hash(floor(wallUV/vec2(1.5,2.6))))*(1.-.8*max(seam(wallUV.x/1.5,.03),seam(wallUV.y/2.6,.02)));
      if(k==28.)glow=albedo*(1.-d)*.34;
    }else{
      // Beacons, street lamps and lit masts.
      vec3 lamp=k>6.5?vec3(1.5,.09,.035):k>5.5?vec3(.62,.82,1.15):vec3(1.6,.98,.46);
      albedo=k>6.5?vec3(.30,.05,.03):vec3(.42,.43,.44);
      glow=lamp*(1.-d)*(k>5.5?1.:1.35);
    }
    if(layer>=0.){
      vec2 at=uv/size;dx=dFdx(at);dy=dFdy(at);
      vec3 tone=textureGrad(scan,vec3(at,layer),dx,dy).rgb*2.;
      vec3 relief=textureGrad(bump,vec3(at,layer),dx,dy).rgb;
      // Rain streaks run down walls. On the flat they become broad patches.
      vec2 far=(abs(Ng.y)>.7?world.xz/vec2(61.,43.)+.19*noise(world.xz*.05):vec2(run/17.,y/52.))+id*.13;
      float stain=textureGrad(scan,vec3(far,5.),dFdx(far),dFdy(far)).g*2.;
      vec3 across=normalize(cross(up,Ng));
      vec3 N=normalize(Ng+(across*(relief.x*2.-1.)+up*(relief.y*2.-1.))*strength);
      col=opaque(albedo*mix(vec3(1.),tone*tone,min(1.,strength))*mix(1.,stain,.35*strength),N,V,mix(rough,1.,relief.z*.5),metal,light,y);
    }
  }
#endif
  vec3 base=display(col+glow);
  // Aerial perspective: keep the near quay crisp, then grade distant
  // towers into the live horizon sky. Height thins the humid layer.
  float path=length(world-observer.xyz);
  float density=exp(-max(0.,(y+observer.y)*.5)/780.);
  float forward=pow(max(0.,dot(V,light.L)),6.);
  // A shallow maritime layer near the quay, with clearer air above it.
  float marine=1.-smoothstep(5.,155.,y);
  float depth=max(0.,path-250.)*mix(.000134,.000178,d)*density*(.90+.46*marine+.42*t);
  float haze=1.-exp(-depth*(1.+forward*(.32+.58*t)));
  haze*=smoothstep(260.,680.,path);
  float warm=exp(-abs(sun.x-3.)*.091);
  vec3 air=mix(vec3(.114,.141,.215)+vec3(.31,.199,.165)*t,vec3(.808,.861,.901),d);
  air+=marine*(1.-d)*vec3(.042,.019,.006);
  air+=warm*mix(.28,1.,forward)*vec3(.23,.055,0.);
  float hx=atan(V.z,-V.x),cloud;
  vec3 live=atmosphere(hx,0.,0.,separation(hx,0.),cloud);
  air=mix(air,live,.44+.18*t+.16*(1.-d));
  color=vec4(mix(base,air,min(haze,.62)),1.);
}`
}
export const walls=building('#define WALLS'),movingWalls=building('#define WALLS\n#define FLIGHT'),solids=building('')

// Resolve the direct and reflected projections at the water plane.
export const finish=common+solarProjection+`
uniform highp sampler2DShadow occluders;
uniform sampler2D scene,mirroredCity;
uniform vec2 riverScale; // reflected crop height and output pixels
uniform highp sampler2D cityDepth;
uniform float waveTime;
in vec2 uv;
// Three crossing gravity waves. The frequency comes from the deep-water
// dispersion relation omega² = g |k|. Differentiate for the reflection slope.
vec2 swellSlope(vec2 position,float footprint){
  const vec3 kx=vec3(.55,-1.13,1.78), kz=vec3(.91,1.63,2.47);
  vec3 phase=position.x*kx+position.y*kz-waveTime*sqrt(9.81*sqrt(kx*kx+kz*kz));
  vec3 visible=1.-smoothstep(vec3(.75,.48,.28),vec3(3.2,1.65,.96),vec3(footprint));
  vec3 gradient=cos(phase)*vec3(.055,.023,.012)*visible*mix(1.,.38,smoothstep(12.,70.,observer.y));
  return vec2(dot(kx,gradient),dot(kz,gradient));
}
// Trace each river point into the same light-space depth map as the
// buildings. A wave can see the sun even when the camera is in shadow.
float sunPath(float angle,float bearing,vec2 slope,vec2 point){
  if(sun.x<=0.||sun.x>32.)return 0.;
  float delta=bearing-sun.y;
  if(cos(delta)<.93)return 0.;
  float depression=atan(angle*cos(bearing-camera.x));
  vec3 q=solar(vec3(point.x,0.,point.y))*.5+.5;
  if(any(lessThan(q,vec3(0.)))||any(greaterThan(q,vec3(1.))))return 0.;
  // Rough specular lobe around the wave normal. The horizontal spread
  // narrows at grazing incidence, while short waves widen it vertically.
  float alt=radians(sun.x);
  float across=sin(delta)+slope.x*(sin(alt)+sin(depression));
  float vertical=alt-depression+2.*slope.y;
  float lobe=exp(-pow(abs(across)/(.016+.09*depression),2.)-22.*vertical*vertical);
  if(lobe<.002)return 0.;
  vec2 r=vec2(.00095,.0011);
  float visible=.4*textureLod(occluders,q,0.)
    +.3*textureLod(occluders,q+vec3(r,0.),0.)
    +.3*textureLod(occluders,q-vec3(r,0.),0.);
  return visible*lobe;
}
// The wave field is fixed to East River metres. One pixel covers more
// water at grazing angles. Filter short crests before they can shimmer.
vec3 river(vec2 direction,float down,float forward,float coastHeight){
  float scale=observer.y/max(.0001,down);
  float distanceToEye=scale*length(direction);
  float footprint=distanceToEye*scale/(observer.y*camera.z*riverScale.y);
  vec2 point=observer.xz+direction*min(scale,9000.);
  // Cross currents refract the regular wave sets in the channel. Deform
  // their phase in river metres so crossing crests never form a rigid grid.
  vec2 currents=vec2(noise(point*.057),noise(point.yx*.079+17.))-.5;
  // From above, long swells would otherwise read as a printed pattern.
  currents+=1.6*(vec2(noise(point*.013+5.),noise(point.yx*.017+31.))-.5);
  vec2 drift=swellSlope(point+currents*6.2,footprint);
  vec2 along=vec2(.707107,.707107),across=vec2(.707107,-.707107);
  vec2 p=vec2(dot(point,along),dot(point,across));
  float time=waveTime;
  // Two moving exposures of the water atlas. Mirrored repeat stays inside
  // its river strip, with a second scale to break up repeating wave sets.
  vec2 flow=p+vec2(-.42,.11)*time;
  vec2 texturePos=flow/vec2(185.,54.)+drift*.018;
  vec2 folded=abs(fract(texturePos*.5)*2.-1.);
  vec2 photoUV=vec2(.016,.712)+folded*vec2(.968,.258);
  float bias=textureSize(clouds,0).x<4096?1.:0.;
  float lod=clamp(log2(max(.05,footprint)*7.),.0,5.6)-bias;
  vec2 film=textureLod(clouds,photoUV,lod).rg;
  float fine=film.r-textureLod(clouds,photoUV,min(lod+2.4,6.-bias)).r;
  float chop=noise(.62*flow+vec2(0.,.93)*time)-.5;
  float swell=noise(flow*vec2(.112,.196))-.5;
  float detail=1.-smoothstep(.28,2.8,footprint);
  float broad=1.-smoothstep(2.,14.,footprint);
  float calm=mix(1.,.45,smoothstep(9.,40.,observer.y));
  vec2 slope=drift+vec2(swell*.066,chop*.115*detail*calm+fine*.88)*broad;
  vec2 axis=vec2(-cos(camera.x),sin(camera.x));
  float angle=down/forward,bearing=camera.x+atan(dot(direction,vec2(axis.y,-axis.x)),forward);
  float scatter=.14+.86*smoothstep(.0,.14,angle);
  vec2 offset=vec2(dot(slope,vec2(axis.y,-axis.x)),dot(slope,axis));
  vec2 ray=uv+vec2(.13,.44)*camera.yz*offset*scatter;
  ray.y/=riverScale.x;
  vec3 crisp=textureLod(mirroredCity,ray,mix(.35,2.1,smoothstep(12.,44.,observer.y))).rgb;
  vec3 soft=textureLod(mirroredCity,ray,2.4+scatter).rgb;
  float diffuse=clamp(.46+abs(chop)*.79+abs(fine),.38,.86);
  // Looking down, wave facets are small. Blur them before they fold bright
  // windows into rings.
  diffuse=mix(diffuse,.88,.75*smoothstep(9.,40.,observer.y));
  crisp=mix(crisp,soft,.55*smoothstep(9.,40.,observer.y));
  vec3 reflection=mix(crisp,soft,diffuse);
  // Blue hour and night: wave slope stretches window lights into vertical
  // shimmer. Unresolved chop widens the smear so columns do not stay blocky.
  float lamps=1.-sun.z;
  if(lamps>.02){
    float unresolved=smoothstep(.16,2.6,footprint);
    float stretch=(.0084+.018*scatter+.013*unresolved)*lamps*(.70+.62*abs(slope.y)+.30*abs(chop));
    vec2 rise=vec2(offset.x*.12,stretch);
    float smearLod=1.35+scatter+1.1*unresolved;
    vec3 up=textureLod(mirroredCity,ray+rise,smearLod).rgb;
    vec3 down=textureLod(mirroredCity,ray-rise*vec2(.32,1.42),smearLod).rgb;
    vec3 smear=mix((up+down+crisp)/3.,max(crisp,max(up,down)),.66);
    reflection=mix(reflection,smear,.56*lamps);
    crisp=mix(crisp,max(crisp,smear),.42*lamps);
  }
  float incidence=observer.y/length(vec2(observer.y,distanceToEye));
  float fresnel=.022+.978*pow(1.-incidence,5.);
  float sparkle=fine+.038*(swell*broad+chop*detail);
  // Reuse the advected current and swell for olive and slate channels.
  vec3 deep=vec3(.028,.126,.148)+vec3(.53,.73,.79)*film.r;
  deep+=vec3(.022,.026,-.037)*(swell+currents.x);
  vec3 surface=mix(deep,reflection,.31+.36*fresnel)+sparkle*.54;
  vec3 dusk=vec3(.012,.031,.073)+sun.w*vec3(.063,.07,.139);
  dusk+=film.g*vec3(.24,.21,.19)+reflection*(.44+.28*fresnel);
  vec3 streak=max(vec3(0.),crisp-.22)*(.61+.32*swell);
  dusk+=streak*(.58+.42*fresnel)+sparkle*.21;
  vec3 path=sunlight()*sunPath(angle,bearing,drift,point);
  vec3 water=mix(dusk,surface,sun.z)+path*(.32+max(0.,sparkle*6.));
  if(cityBase==0.){
    vec3 mist=mix(vec3(.095,.121,.175)+sun.w*vec3(.656,.338,.223),vec3(.848,.904,.933),sun.z);
    float range=distanceToEye*coastHeight/observer.y;
    water=mix(water,mist,1.-exp(-.00021*max(0.,range-850.)));
    // Meet the sky's own colour at the horizon, so no seam shows from above.
    float line=camera.w-camera.z*tan(observer.w);
    vec3 rim=textureLod(scene,vec2(uv.x,line+.006),3.).rgb;
    rim+=(1.-sun.z)*(.28*max(rim-.22,vec3(0.))+.19*max(rim-.2,vec3(0.)));
    water=mix(water,rim,exp(-down/length(direction)*mix(60.,24.,smoothstep(60.,320.,observer.y))));
  }
  return water;
}
void main(){
  vec2 pos=vec2(uv.x,(uv.y-cityBase)/(1.-cityBase));
  // Taken before the river returns: implicit gradients are undefined in a
  // quad whose neighbour has left, which drew dark lines along every quay.
  vec2 across=dFdx(pos)*.73,upward=dFdy(pos)*.73;
  vec2 ray=(uv-vec2(.5,camera.w))/camera.yz;
  float c=cos(observer.w),s=sin(observer.w);
  float down=-s-ray.y*c,forward=c-ray.y*s;
  // Pier 1 crops the far bank to the optical horizon. Reveal its lowest
  // five metres gradually, avoiding a hard seam and a jump in the wave
  // coordinates on the first moving frame. Vessels remain at true altitude.
  float coastHeight=observer.y-near.y;
  float waterDepth=1.-near.x*down/max(.0001,coastHeight);
  if(down>0. && (cityBase>0. || textureLod(cityDepth,pos,0.).r>waterDepth)){
    vec2 axis=vec2(-cos(camera.x),sin(camera.x));
    vec2 direction=axis*forward+vec2(axis.y,-axis.x)*ray.x;
    color=vec4(river(direction,down,forward,coastHeight),1.);
    return;
  }
  vec3 col=textureGrad(scene,pos,across,upward).rgb;
  if(sun.z==1.){color=vec4(col,1.);return;}
  vec3 nearLight=textureLod(scene,pos,2.3).rgb;
  vec3 halo=textureLod(scene,pos,4.).rgb;
  float dusk=1.-sun.z;
  col+=dusk*(.28*max(nearLight-.22,vec3(0))+.19*max(halo-.2,vec3(0)));
  color=vec4(col,1.);
}`
