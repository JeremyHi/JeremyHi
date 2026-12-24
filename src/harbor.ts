export const screen = `#version 300 es
out vec2 uv;
void main(){
  uv=vec2((gl_VertexID<<1)&2, gl_VertexID&2);
  gl_Position=vec4(uv*2.-1.,0.,1.);
}`
export const project = `#version 300 es
layout(location=0) in vec3 pos;
layout(location=1) in vec2 texcoord;
layout(location=2) in vec4 wall;
uniform vec4 camera; // bearing from west, focal lengths, horizon
flat out vec4 facade;
out vec2 wallUV;
out vec3 world;
void main(){
  vec2 axis=vec2(-cos(camera.x),sin(camera.x));
  float depth=dot(pos.xz,axis);
  float horizontal=dot(pos.xz,axis.yx*vec2(1.,-1.));
  gl_Position=vec4(horizontal*camera.y*2.,(pos.y-5.)*camera.z*2./(1.-camera.w)-depth,depth-100.,depth);
  facade=wall;
  wallUV=texcoord;
  world=pos;
}`
const common=`#version 300 es
precision highp float;
uniform vec4 camera;
uniform sampler2D clouds;
uniform vec4 sun; // elevation, bearing from west, daylight, twilight
out vec4 color;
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
export const sky=common+`
in vec2 uv;
void main(){
  float v=uv.y*(1.-camera.w);
  float x=atan((uv.x-.5)/camera.y)+camera.x;
  float a=atan(v/camera.z*cos(x-camera.x));
  float d=sun.z, t=sun.w;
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
  float sunAlt=radians(sun.x);
  float radius=acos(clamp(sin(a)*sin(sunAlt)+cos(a)*cos(sunAlt)*cos(x-sun.y),-1.,1.));
  col+=vec3(1.,.77,.49)*(.014/(.007+radius)+1.-smoothstep(.004,.005,radius))*smoothstep(-2.,1.,sun.x);
  // The mask stores cloud coverage and lightness. Project on a hemisphere
  // using ray azimuth and elevation so portrait crops see the same cloud deck.
  vec2 cloudPatch=texture(clouds,vec2(.5+(x-camera.x)/3.141593,min(.888,(1.-a/1.22718)*.892857))).rg;
  float cloud=smoothstep(.115,.93,cloudPatch.x);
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
  col=mix(col,cloudLight,cloud*(.72+.20*d));
  col+=lowSun*vec3(.24,.092,.018)*exp(-radius*2.6);
  col+=smoothstep(.99942,1.,hash(floor(gl_FragCoord.xy)))*.46*(1.-max(t,d))*(1.-cloud)*smoothstep(.16,.44,v);
  color=vec4(col+(hash(gl_FragCoord.xy)-.5)/255.,1.);
}`
// Orthographic projection from the sun into a city-scale shadow map.
const solarProjection=`
vec3 solar(vec3 pos){
  vec3 p=pos-vec3(-900,100,920);
  vec2 axis=vec2(-cos(sun.y),sin(sun.y));
  float horizontal=dot(p.xz,axis);
  float a=radians(sun.x);
  return vec3(dot(p.xz,vec2(axis.y,-axis.x))/1680.,
    (p.y*cos(a)-horizontal*sin(a))/1450.,
    -(horizontal*cos(a)+p.y*sin(a))/2400.);
}`
export const shadow=`#version 300 es
layout(location=0) in vec3 pos;
uniform vec4 sun;
`+solarProjection+`
void main(){gl_Position=vec4(solar(pos),1.);}`
export const building=common+solarProjection+`
uniform highp sampler2DShadow occluders;
uniform sampler2D stone,office;
flat in vec4 facade;
in vec2 wallUV;
in vec3 world;

// Match the edge gutters baked by scripts/scenes/pier-textures.mjs.
vec2 mapUV(float tile,vec2 normal){
  float start=tile<3.?tile*4.:tile<5.?12.+(tile-3.)*2.:tile+11.;
  float span=tile<3.?4.:tile<5.?2.:1.;
  vec2 coord=clamp(wallUV,0.,1.);
  // Use a different crop on the adjoining side. Preserve floor alignment.
  if(abs(normal.x)<.71)coord.x=coord.x*.78+.18;
  return vec2((start+.072+(span-.144)*coord.x)/32.,mix(.014,.986,coord.y));
}
void main(){
  float y=world.y, id=facade.z, k=facade.y, d=sun.z, t=sun.w;
  vec2 normal=vec2(sin(facade.x),-cos(facade.x));
  vec2 solarDir=vec2(-cos(sun.y),sin(sun.y));
  vec2 eye=normalize(-world.xz);
  float exposure=max(0.,dot(normal,solarDir));
  float direct=0.;
  if(sun.x>0. && exposure>0.){
    vec3 lookup=solar(world)*.5+.5;
    direct=exposure*texture(occluders,lookup-vec3(0.,0.,.00065))*smoothstep(0.,6.,sun.x);
  }
  float variation=hash(vec2(id,4.));
  float face=clamp(dot(normal,eye),0.,1.);
  float up=smoothstep(0.,200.,y);
  float horizon=smoothstep(4.,40.,sun.x);
  vec3 beam=mix(vec3(1.,.55,.24),vec3(1.,.925,.806),horizon);
  vec3 ambient=mix(vec3(.041,.075,.122),vec3(.35,.414,.494),d);
  ambient+=vec3(.032,.062,.133)*t;
  vec3 base=ambient*(.43+.44*face+.17*up)+beam*(.38*direct);
  float tile=facade.w;
  bool quay=k==9.||k==11.;
  if(k<3.5||quay){
    vec2 dayUV=mapUV(tile,normal);
    vec2 nightUV=dayUV;
    dayUV.y*=1536./1664.;
    nightUV.y*=1024./1152.;
    if(quay){
      float s=clamp((world.z+world.x+1700.)/3450.,.004,.996);
      float v=clamp(wallUV.y,0.,1.);
      if(k==11.){s=.006+wallUV.x*.072;v=1.-(y-5.)/11.;}
      dayUV=vec2(s,mix(.934,.989,v));
      nightUV=vec2(s,mix(.905,.983,v));
    }
    vec3 day=vec3(0.),night=vec3(0.);
    // Uniform branches let full daylight and full darkness use just one map.
    if(d>0.){
      vec3 tex=texture(stone,dayUV).rgb;
      float gray=dot(tex,vec3(.25,.66,.09));
      vec3 stoneColor=mix(vec3(gray),tex,.44);
      float glass=float(tile==4.||tile==10.||tile==12.||tile==7.||tile==15.||tile==16.||tile==17.||tile==18.||k==3.);
      vec2 mirror=reflect(-eye,normal);
      float pitch=atan(y-5.,length(world.xz));
      float alt=radians(sun.x);
      float alignment=cos(pitch)*cos(alt)*dot(mirror,solarDir)+sin(pitch)*sin(alt);
      float highlight=pow(max(alignment,0.),125.)*direct;
      vec3 skyLight=mix(vec3(.15,.245,.36),vec3(.49,.67,.81),up);
      vec3 response=vec3(.586,.714,.84)+beam*(1.08*direct);
      day=stoneColor*response*mix(.94,1.18,variation);
      day+=vec3(.032,.051,.073)*(.4+up);
      // Glass has a much stronger sky component, particularly at grazing angles.
      vec3 glassColor=skyLight*(.19+.47*gray+.36*(1.-face));
      glassColor+=vec3(.23,.31,.37)*gray+beam*(direct*.18+highlight*.33);
      day=mix(day,glassColor,glass*.65);
      // A low-frequency reflected horizon and small pane-to-pane deviations
      // add variation to the curtain walls without drawing another window grid.
      float distortion=noise(vec2(wallUV.x*16.,y*.28)+id);
      float reflectedSky=smoothstep(.1,.78,up+.21*distortion-.27*variation);
      float bearing=atan(mirror.y,-mirror.x);
      vec2 cloudUV=vec2(.5+sin(bearing-camera.x)*.45,.882-pitch*1.21);
      vec3 reflected=mix(vec3(.043,.084,.114),vec3(.18,.31,.46),reflectedSky);
      reflected+=textureLod(clouds,cloudUV,3.).g*.19*reflectedSky;
      day=mix(day,day*.79+reflected*.42,glass);
      day+=glass*beam*(.38*highlight+.035*(distortion-.5));
      // Maintain the contrast of the frames beneath the glazing.
      day*=mix(1.,.79+.38*gray,glass);
      day*=.67+.24*up+.24*face;
      day=mix(day,day/(1.+max(day-.8,vec3(0.))),.9);
      if(k==3.){
        float facet=.5+.5*cos(facade.x*4.);
        day=day*(.97+.15*facet)+vec3(.034,.065,.091)*face;
      }
      day+=glass*vec3(.21,.085,.026)*max(0.,dot(mirror,solarDir))*exp(-abs(sun.x-4.)*.11)*up;
      if(quay)day=tex*vec3(.815,.858,.898)+.045;
    }
    if(d<1.){
      vec3 tex=texture(office,nightUV).rgb;
      vec3 lit=max(tex-vec3(.05,.039,.035),vec3(0));
      vec3 lights=lit*mix(vec3(1.05,.92,.79),vec3(.83,1.,1.19),variation);
      float occupancy=noise(vec2(wallUV.x*10.,y*.21)+id+normal*6.);
      night=vec3(.013,.03,.061)+lights*(.43+.58*face)*(.49+.97*occupancy);
      night+=t*vec3(.038,.047,.065)*up*face;
      if(tile==4.||tile==12.)night*=.7;
      if(k==3.)night+=vec3(.08,.14,.20)*face*up;
      night+=vec3(.042,.08,.174)*t*(.41+up)*(1.32-.61*face);
      if(k==3.)night*=vec3(.84,.93,1.)*(.36+.33*smoothstep(300.,410.,y));
      if(quay)night=tex*vec3(.61,.59,.68);
    }
    base=mix(night,day,d);
    if(!quay)base*=.77+.23*smoothstep(3.,58.,y);
  }else if(k==10.){
    // Horizontal granite courses with offset vertical joints.
    vec2 cell=vec2(dot(world.xz,vec2(cos(facade.x),sin(facade.x)))/2.+.5*mod(floor(y),2.),y);
    float tint=.79+.29*hash(floor(cell));
    base=base*vec3(1.07,.94,.77)*tint;
    base+=vec3(.205,.118,.04)*(1.-d)*smoothstep(33.,82.,y);
  }else if(k<4.5){
    base*=.56;
  }else{
    vec3 lamp=k>7.5?vec3(.11,.48,.39):k>6.5?vec3(1.,.19,.085):k>5.5?vec3(.63,.775,1.):vec3(1.,.82,.55);
    if(k>7.5)base=vec3(.066,.25,.224)*(.55+d+direct);
    else base=mix(base,lamp,1.-.93*d);
  }
  float dist=length(world.xz);
  float haze=1.-exp(-max(0.,dist-480.)*mix(.000115,.000182,d));
  vec3 air=mix(vec3(.114,.141,.215)+vec3(.31,.199,.165)*t,vec3(.808,.861,.901),d);
  if(dist>5000.){
    air=mix(vec3(.095,.121,.175)+t*vec3(.656,.338,.223),vec3(.848,.904,.933),d);
    haze=.84;
  }
  color=vec4(mix(base,air,haze),1.);
}`
// Resolve the supersampled skyline once per change. Diffuse only bright
// highlights into the nearby air, keeping daytime window edges crisp.
export const finish=common+`
uniform sampler2D scene;
in vec2 uv;
void main(){
  // A still strip from the two photographs below the modeled waterfront.
  // Reuse the sky sampler. There is no simulation or reflection pass.
  if(uv.y<camera.w){
    float v=1.-uv.y/camera.w;
    float span=clamp(.039/camera.w,.34,1.);
    vec2 photo=texture(clouds,vec2(.5+(uv.x-.5)*span,.899+.095*v)).rg;
    vec3 day=vec3(.02,.128,.223)+vec3(.807,.885,.954)*photo.r;
    vec3 night=vec3(.014,.044,.098)+vec3(.644,.497,.37)*photo.g;
    night+=sun.w*vec3(.075,.099,.174);
    color=vec4(mix(night,day,sun.z)*(1.-.18*v),1.);
    return;
  }
  vec2 pos=vec2(uv.x,(uv.y-camera.w)/(1.-camera.w));
  vec3 col=texture(scene,pos,-.35).rgb;
  vec3 nearLight=textureLod(scene,pos,2.3).rgb;
  vec3 halo=textureLod(scene,pos,4.).rgb;
  float dusk=1.-sun.z;
  col+=dusk*(.26*max(nearLight-.22,vec3(0))+.16*max(halo-.2,vec3(0)));
  color=vec4(col,1.);
}`
