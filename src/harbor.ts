import {facadeStyle,facadeLight} from './facade'
export const screen = `#version 300 es
out vec2 uv;
void main(){
  uv=vec2((gl_VertexID<<1)&2, gl_VertexID&2);
  gl_Position=vec4(uv*2.-1.,0.,1.);
}`
// Surveyed camera offset in the pier.json coordinate system, in metres.
const eyePosition='vec2(-216.,-94.)'
export const project = `#version 300 es
layout(location=0) in vec3 pos;
layout(location=1) in vec2 texcoord;
layout(location=2) in vec4 wall;
layout(location=3) in float accessToSky;
layout(location=4) in vec2 architecture;
invariant gl_Position;
out vec2 bays;
uniform vec4 region;
uniform vec4 camera; // bearing from west, focal lengths, horizon
flat out vec4 facade;
out vec2 wallUV;
out vec3 world;
out float skylight;
void main(){
  vec2 axis=vec2(-cos(camera.x),sin(camera.x));
  vec2 offset=pos.xz-${eyePosition};
  float depth=dot(offset,axis);
  float horizontal=dot(offset,axis.yx*vec2(1.,-1.));
  gl_Position=vec4(horizontal*camera.y*2.,(pos.y-5.)*camera.z*2./(1.-camera.w)-depth,depth-100.,depth);
  gl_Position.xy=(gl_Position.xy+(1.-region.zw-2.*region.xy)*depth)/region.zw;
  facade=wall;
  bays=architecture;
  wallUV=texcoord;
  world=pos;
  skylight=accessToSky;
}`
const common=`#version 300 es
precision highp float;
uniform vec4 camera;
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
  float lowSun=exp(-abs(sun.x-2.)*.124)*sqrt(g);
  col=mix(col,vec3(1.,.596,.312),lowSun*exp(-a*4.2)*.84);
  col+=sqrt(sunlight())*(.012/(.008+radius));
  // The mask stores cloud coverage and lightness. Project on a hemisphere
  // using ray azimuth and elevation so portrait crops see the same cloud
  // deck. Fold the half of the sky behind the camera onto the same map.
  float turn=mod(x-camera.x+3.141593,6.283185)-3.141593;
  if(abs(turn)>1.570796)turn=sign(turn)*(3.141593-abs(turn));
  vec2 at=vec2(.5+turn/3.141593,min(.662,(1.-a/1.22718)*.666667));
#ifdef MIRROR
  vec2 cloudPatch=textureLod(clouds,at,2.2).rg;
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
in vec2 uv;
void main(){
  vec2 full=region.xy+uv*region.zw;
  float v=full.y*.63;
  float x=atan((full.x-.5)/camera.y)+camera.x;
  float a=atan(full.y*(1.-camera.w)/camera.z*cos(x-camera.x));
  float d=sun.z,t=sun.w,cloud;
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
// the river. The near map spends four times the density on the waterfront.
const solarProjection=`
vec3 solarBox(vec3 pos,vec3 center,vec2 extent){
  vec3 p=pos-center;
  vec2 axis=vec2(-cos(sun.y),sin(sun.y));
  float horizontal=dot(p.xz,axis);
  float a=radians(sun.x);
  return vec3(dot(p.xz,vec2(axis.y,-axis.x))/extent.x,
    (p.y*cos(a)-horizontal*sin(a))/extent.y,
    -(horizontal*cos(a)+p.y*sin(a))/2400.);
}
vec3 solar(vec3 pos){return solarBox(pos,vec3(-900,100,920),vec2(1680.,1450.));}
vec3 solarNear(vec3 pos){return solarBox(pos,vec3(-760,95,430),vec2(640.,470.));}
`
export const shadow=`#version 300 es
layout(location=0) in vec3 pos;
uniform vec4 sun;
uniform bool near;
`+solarProjection+`
void main(){gl_Position=vec4(near?solarNear(pos):solar(pos),1.);}`

// Plan of the city from above: roof heights in depth, wall colour in RGB.
// Reflected rays march across it, so glass shows the actual neighbours.
export const planSize=[1024,1664]
const planBounds='const vec4 planBox=vec4(-1750.,-150.,1600.,2600.);const float planTop=560.;\n'
export const planVertex=`#version 300 es
layout(location=0) in vec3 pos;
layout(location=2) in vec4 wall;
flat out vec4 facade;
${planBounds}
void main(){
  facade=wall;
  gl_Position=vec4((pos.xz-planBox.xy)/planBox.zw*2.-1.,1.-2.*clamp(pos.y/planTop,0.,1.),1.);
}`
export const planFragment=common+facadeStyle+`
flat in vec4 facade;
void main(){
  Style s=style(facade.w,facade.z);
  // Average of wall and glass, the way a defocused neighbour reads.
  color=vec4(sqrt(mix(s.wall,s.glass*.10,s.aperture.x*s.aperture.y*.8)),s.curtain);
}`

export const building=`#version 300 es
#define MIRROR
`+common.replace('#version 300 es\n','')+solarProjection+atmosphere+planBounds+`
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
const vec3 viewer=vec3(-216.,5.,-94.);
vec3 linear(vec3 c){return pow(max(c,vec3(0.)),vec3(2.2));}
vec3 display(vec3 radiance){
  // A soft shoulder retains color in sunlit stone and reflected highlights.
  vec3 positive=max(vec3(0.),radiance);
  vec3 shoulder=max(vec3(0.),positive-.60);
  positive-=shoulder*shoulder/(.40+shoulder);
  return mix(positive*12.92,1.055*pow(positive,vec3(1./2.4))-.055,step(.0031308,positive));
}
float visibility(vec3 p,vec3 n){
  vec3 q=solarNear(p+n*.22)*.5+.5;
  if(all(greaterThan(q.xy,vec2(.004)))&&all(lessThan(q.xy,vec2(.996)))){
    q.z-=.00005;
    vec2 r=vec2(1.05)/vec2(textureSize(sharp,0));
    return .2*(texture(sharp,q)+texture(sharp,q+vec3(r.x,.35*r.y,0.))+texture(sharp,q+vec3(-.35*r.x,r.y,0.))
      +texture(sharp,q-vec3(r.x,.35*r.y,0.))+texture(sharp,q-vec3(-.35*r.x,r.y,0.)));
  }
  q=solar(p+n*1.1)*.5+.5;
  q.z-=.0002;
  vec2 r=vec2(.65)/vec2(textureSize(occluders,0));
  return .25*(texture(occluders,q+vec3(r,0.))+texture(occluders,q-vec3(r,0.))
    +texture(occluders,q+vec3(r.x,-r.y,0.))+texture(occluders,q+vec3(-r.x,r.y,0.)));
}
// Sky, the Brooklyn shore behind the camera and the river below.
vec3 environment(vec3 R){
  float x=atan(R.z,-R.x),level=R.y/max(.001,length(R.xz)),d=sun.z,t=sun.w,cloud;
  float up=abs(level),a=atan(up);
  vec3 sky=linear(atmosphere(x,a,.794*up,separation(x,a),cloud));
  if(level<0.)sky=mix(sky*.42,vec3(.012,.035,.045)*(.1+d),.45);
  float behind=smoothstep(.2,-.3,cos(x-camera.x));
  float towers=noise(vec2(x*41.,3.)),blocks=noise(vec2(x*173.,7.));
  float shore=(.022+.016*blocks+.085*smoothstep(.62,.95,towers)*step(.35,blocks))*behind+.004;
  float roof=smoothstep(shore,shore-.004,level)*step(0.,level);
  vec3 town=mix(vec3(.008,.010,.017)+t*vec3(.022,.025,.05),vec3(.17,.165,.155)*(.75+.5*blocks),d);
  town+=(1.-d)*vec3(.35,.22,.10)*step(.80,hash(floor(vec2(x*420.,level*420.))));
  return mix(sky,mix(town,sky,.28*d),roof);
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
  float t=p.y>60.?4.5:2.5,last=0.;
  float clear=1.;
  bool hit=false;
  for(int i=0;i<marches;i++){
    vec3 q=p+dir*t;
    float gap=q.y-roofline(q.xz);
    if(gap<0.){hit=true;break;}
    clear=min(clear,gap/t);
    last=t;
    t+=max(2.2,t*.13);
    if(q.y>430.)break;
  }
  if(!hit){
    // A near miss still catches the blurred edge of the roofline.
    float brush=smoothstep(.010,0.,clear);
    return environment(R)*(1.-.55*brush);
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
  vec2 solarDir=vec2(-cos(sun.y),sin(sun.y));
  float facing=max(0.,dot(n.xz,solarDir))*cos(radians(sun.x));
  float lit=sun.x>0.&&facing>.02?facing*visibility(q+n*1.5,n):0.;
  float along=dot(q.xz,vec2(-n.z,n.x));
  float floors=abs(fract(q.y/3.85)-.5)*2.,bay=abs(fract(along/2.9)-.5)*2.;
  float window=smoothstep(.18,.36,floors)*smoothstep(.14,.30,bay);
  float far=smoothstep(60.,260.,t);
  window=mix(window,.55,far);
  vec3 col=albedo*(1.32-.62*window)*(mix(vec3(.008,.011,.02)+w*vec3(.05,.06,.10),vec3(.28,.33,.40),d)*(.45+.55*smoothstep(0.,90.,q.y))+sunlight()*2.5*lit);
  vec2 office=floor(vec2(along/2.9,q.y/3.85));
  col+=(1.-d)*mix(window*step(.66,hash(office)),.17,.35+.5*far)*mix(vec3(.8,.46,.2),vec3(.62,.68,.72),hash(office+3.))*.34;
  float haze=1.-exp(-t*.0004);
  return mix(col,environment(normalize(vec3(R.x,abs(R.y)+.04,R.z))),haze);
}
`+facadeStyle+facadeLight+`
// Paint for hulls, cars and street furniture, selected by the tile channel.
vec3 paint(float i){
  return i<.5?vec3(.68,.69,.68):i<1.5?vec3(.025,.045,.10):i<2.5?vec3(.42,.045,.03):i<3.5?vec3(.022,.022,.024):
    i<4.5?vec3(.045,.18,.20):i<5.5?vec3(.55,.17,.03):i<6.5?vec3(.66,.42,.03):i<7.5?vec3(.30,.31,.32):vec3(.26,.20,.13);
}
void main(){
  float y=world.y,id=facade.z,k=facade.y,d=sun.z,t=sun.w,tile=facade.w;
  vec3 V=normalize(world-viewer);
  float dist=length(world.xz-viewer.xz);
  float alt=radians(sun.x);
  Light light;
  light.L=vec3(-cos(sun.y)*cos(alt),sin(alt),sin(sun.y)*cos(alt));
  light.sun=sunlight()*vec3(2.62,2.52,2.38)*smoothstep(0.,.55,sun.x);
  light.access=skylight*(.52+.48*smoothstep(3.,46.,y));
  vec3 gx=dFdx(world),gy=dFdy(world);
  vec3 Ng=cross(gx,gy);
  Ng/=max(length(Ng),1e-9);
  if(dot(Ng,V)>0.)Ng=-Ng;
  bool wallKind=k<3.5||k==14.||k==11.;
  vec3 n=k<3.5&&tile!=58.?vec3(sin(facade.x),0.,-cos(facade.x)):Ng;
  if(k<2.5&&tile==58.&&length(Ng.xz)>.5)n=normalize(vec3(Ng.x,Ng.y*.5,Ng.z));
  light.shadow=sun.x>0.&&dot(n,light.L)>0.?visibility(world,Ng):0.;
  vec3 T=abs(Ng.y)>.95?vec3(1.,0.,0.):normalize(vec3(-n.z,0.,n.x));
  float run=dot(world,T);
  vec3 col=vec3(0.),glow=vec3(0.);
  if(wallKind){
    if(k==11.)tile=42.;
    Style s=style(tile,id);
    vec2 grid=k==14.?wallUV:bays;
    if(k==11.)grid=vec2(run/2.1,(y-5.)/5.5);
    float drop=219.-y;
    bool water=tile==37.||tile==38.||(k<3.5&&(tile==2.));
    if(water)grid=vec2(clamp(wallUV.x,0.,1.)*(tile==37.?49.:70.),(y-219.+10.92)/3.7338+80.);
    if(water&&drop<10.92){
      // Mechanical louvres between the header and the coping.
      float slat=mix(.5,fract(y/.23),1.-smoothstep(.3,1.,fwidth(y/.23)));
      vec3 albedo=drop>3.16&&drop<8.9?vec3(.035,.038,.045)*(.6+.8*slat):vec3(.50,.46,.40);
      col=opaque(albedo,n,V,.7,0.,light,y);
    }else if(dist>5000.)col=s.wall*ambient(n,1.,y);
    else col=elevation(s,grid,n,V,run,id,tile,k,light);
    if(tile==34.&&d<1.)glow=vec3(.10,.16,.28)*(1.-d)*smoothstep(290.,418.,y);
  }else{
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
      if(Ng.y>.7){layer=6.;size=16.;albedo=vec3(.13,.128,.122);}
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
      if(tile==39.)albedo=vec3(.40,.40,.39);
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
    }else if(k==22.){
      albedo=vec3(.255,.25,.235);layer=2.;size=2.7;
    }else if(k==23.){
      // Leaf clusters. Light leaks through thin leaves toward the camera.
      float leaf=hash(floor(wallUV*7.)+id);
      albedo=mix(vec3(.045,.075,.022),vec3(.105,.135,.042),leaf)*(.55+.45*skylight);
      if(tile>.5)albedo*=vec3(1.25,1.02,.8);
      vec3 N=normalize(Ng+vec3(0.,.55,0.));
      col=albedo*(ambient(N,light.access,y)*1.15+light.sun*visibility(world,vec3(0.))*(.30+.55*max(0.,dot(N,light.L))+.25*pow(max(0.,dot(V,light.L)),3.)));
      layer=-1.;
    }else if(k==24.||k==27.){
      albedo=paint(tile);rough=k==27.?.22:.42;strength=.15;
      if(k==27.&&y>11.05&&Ng.y<.7)albedo=vec3(.02,.024,.028);
      size=7.;
    }else if(k==25.){
      // Riveted plate girders of the elevated highway.
      albedo=vec3(.165,.205,.205);
      float rib=span(run/1.5,0.,.05,fwidth(run)/1.5);
      albedo*=1.-.40*rib;layer=5.;size=8.;rough=.6;
    }else if(k==26.){
      albedo=vec3(.165,.128,.092);size=3.;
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
      vec2 far=vec2(run/17.,y/52.)+id*.13;
      float stain=textureGrad(scan,vec3(far,5.),dFdx(far),dFdy(far)).g*2.;
      vec3 across=normalize(cross(up,Ng));
      vec3 N=normalize(Ng+(across*(relief.x*2.-1.)+up*(relief.y*2.-1.))*strength);
      col=opaque(albedo*mix(vec3(1.),tone*tone,min(1.,strength))*mix(1.,stain,.35*strength),N,V,mix(rough,1.,relief.z*.5),metal,light,y);
    }
  }
  vec3 base=display(col+glow);
  float haze=1.-exp(-max(0.,dist-510.)*mix(.00008,.000155,d));
  float warm=exp(-abs(sun.x-3.)*.091);
  vec3 air=mix(vec3(.114,.141,.215)+vec3(.31,.199,.165)*t,vec3(.808,.861,.901),d);
  air+=warm*vec3(.23,.055,0.);
  if(dist>5000.){
    air=mix(vec3(.095,.121,.175)+t*vec3(.656,.338,.223),vec3(.848,.904,.933),d);
    haze=.84;
  }
  color=vec4(mix(base,air,haze),1.);
}`
// Reflect the same resolved skyline the visitor sees. At this low camera
// height the water is almost edge-on. Wave slopes scatter the reflection
// vertically much more than horizontally, breaking lights into long paths.
export const finish=common+solarProjection+`
uniform highp sampler2DShadow occluders;
uniform sampler2D scene;
uniform float waveTime;
in vec2 uv;
// Three crossing gravity waves. The frequency comes from the deep-water
// dispersion relation omega² = g |k|. Differentiate for the reflection slope.
vec2 swellSlope(vec2 position){
  const vec3 kx=vec3(.55,-1.13,1.78), kz=vec3(.91,1.63,2.47);
  vec3 phase=position.x*kx+position.y*kz-waveTime*sqrt(9.81*sqrt(kx*kx+kz*kz));
  vec3 gradient=cos(phase)*vec3(.068,.023,.011);
  return vec2(dot(kx,gradient),dot(kz,gradient));
}
// Trace each river point into the same light-space depth map as the
// buildings. A wave can see the sun even when the camera is in shadow.
float sunPath(float angle,float bearing,vec2 slope){
  if(sun.x<=0.||sun.x>32.)return 0.;
  float delta=bearing-sun.y;
  if(cos(delta)<.93)return 0.;
  float depression=atan(angle*cos(bearing-camera.x));
  vec2 dir=vec2(-cos(bearing),sin(bearing));
  float distanceToEye=5./max(.0045,tan(depression));
  vec2 point=${eyePosition}+dir*distanceToEye;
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
vec3 river(float distanceBelowQuay){
  float depth=distanceBelowQuay/camera.w;
  float angle=distanceBelowQuay/camera.z;
  float d=sun.z,t=sun.w;
  float aspect=camera.z/camera.y;
  float span=clamp(aspect/(camera.w*4.8),.29,1.);
  vec2 p=vec2(uv.x*span,depth);
  float fade=smoothstep(.0,.065,depth)*(1.-.83*smoothstep(.15,.65,depth));
  vec2 position=vec2((p.x-.5*span)*82.,-58.)/(.36+depth);
  vec2 drift=swellSlope(position)*fade;
  vec2 photoUV=vec2(.5+(uv.x-.5)*span,(1616.+depth*767.)/2400.);
  photoUV+=drift*vec2(.008,.0042);
  vec2 film=texture(clouds,photoUV).rg;
  float ripples=film.r-textureLod(clouds,photoUV,4.).r;
  float range=smoothstep(.0,.21,angle);
  p+=drift*vec2(.007,.013);
  float swell=noise(p*vec2(17.,106.))-.5;
  float crest=noise(p*vec2(122.,680.)+.34*swell)-.5;
  vec2 slope=vec2(noise(p*vec2(73.,380.))-.5,.7*swell+.55*crest+2.9*ripples);
  slope+=drift;
  vec2 spread=vec2(.038/span,.135)*(.055+.945*sqrt(range));
  vec2 ray=vec2(uv.x,distanceBelowQuay/(1.-camera.w))+spread*slope;
  ray.y=abs(ray.y);
  float roughness=3.15+range*2.7;
  vec3 reflection=textureLod(scene,ray,roughness).rgb;
  vec3 lights=textureLod(scene,vec2(ray.x,.008+abs(slope.y)*.039),3.4).rgb;
  vec3 glints=textureLod(scene,ray,2.6).rgb;
  float fresnel=.02+.98*pow(1.-sin(atan(angle)),5.);
  vec3 surface=vec3(.025,.154,.251)+film.r*vec3(.73,.855,.946);
  surface=mix(surface,reflection,.09+.29*fresnel);
  surface+=ripples*vec3(.33,.42,.49)+.025*swell;

  float bearing=atan((uv.x-.5)/camera.y)+camera.x;
  vec3 path=sunlight()*sunPath(angle,bearing,drift);
  surface+=path*vec3(1.,.95,.87)*(.35+max(0.,ripples*7.+crest));
  vec3 dusk=vec3(.014,.039,.088)+t*vec3(.047,.084,.165);
  dusk+=film.g*vec3(.29,.22,.192)+reflection*vec3(.31,.32,.38);
  dusk+=max(vec3(0.),lights-.11)*(.24+.61*fresnel)*(.72+.54*crest+.8*swell);
  dusk+=glints*(.21+.43*crest)+ripples*.19;
  dusk+=path*.61*(.58+crest+2.*ripples);
  return mix(dusk,surface,d)*(1.-.23*range+.31*drift.y);
}
void main(){
  if(uv.y<camera.w){
    color=vec4(river(camera.w-uv.y),1.);
    return;
  }
  vec2 pos=vec2(uv.x,(uv.y-camera.w)/(1.-camera.w));
  vec3 col=texture(scene,pos,-.45).rgb;
  vec3 nearLight=textureLod(scene,pos,2.3).rgb;
  vec3 halo=textureLod(scene,pos,4.).rgb;
  float dusk=1.-sun.z;
  col+=dusk*(.28*max(nearLight-.22,vec3(0))+.19*max(halo-.2,vec3(0)));
  color=vec4(col,1.);
}`
