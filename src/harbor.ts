import {waterfront} from './waterfront'
import {facadeFinish} from './facade'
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
export const project = `#version 300 es
layout(location=0) in vec3 pos;
layout(location=1) in vec2 texcoord;
layout(location=2) in vec4 wall;
layout(location=3) in float accessToSky;
layout(location=4) in vec2 architecture;
invariant gl_Position;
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
  vec3 p=projectPoint(mirror?vec3(pos.x,-max(0.,pos.y),pos.z):pos);
  vec2 uv=vec2(p.x,(p.y-cityBase*p.z)/(1.-cityBase));
  gl_Position=vec4((uv-region.xy*p.z)*2./region.zw-p.z,p.z-100.,p.z);
  facade=wall;
  bays=architecture;
  wallUV=texcoord;
  world=pos;
  skylight=accessToSky;
}`
const common=`#version 300 es
precision highp float;
uniform vec4 camera,observer;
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
export const sky=common+`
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
  // Angular solar diameter 0.533 degrees. Geometry writes depth over the
  // disk pixel by pixel, even while the disk grazes a roof or antenna.
  float pixel=max(.00002,fwidth(radius)*.5);
  float disk=1.-smoothstep(.00465-pixel,.00465+pixel,radius);
  vec3 beam=sunlight();
  col+=sqrt(beam)*(.012/(.008+radius));
  // The mask stores cloud coverage and lightness. Project on a hemisphere
  // using ray azimuth and elevation so portrait crops see the same cloud deck.
  float azimuth=abs(.5+(x-radians(41.))/3.141593);
  vec2 cloudPatch=texture(clouds,vec2(azimuth,min(.662,(1.-a/1.22718)*.666667))).rg;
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
  col+=beam*disk*4.*exp(-4.8*cloud);
  col+=lowSun*vec3(.24,.092,.018)*exp(-radius*2.6);
  col+=smoothstep(.99942,1.,hash(floor(full*skySize)))*.46*(1.-max(t,d))*(1.-cloud)*smoothstep(.16,.44,v);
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
uniform highp vec4 region;
uniform highp sampler2DShadow occluders;
uniform sampler2D stone,office,detailMap;
uniform bool useDetail;
flat in vec4 facade;
in vec2 wallUV;
in vec2 bays;
in vec3 world;
in float skylight;

// Pair additional daylight elevations with similarly proportioned office bays.
const int offices[42]=int[42](0,1,13,4,11,9,16,17,3,8,15,15,7,10,18,19,
  13,2,3,9,9,8,0,1,14,2,4,4,5,7,6,15,15,15,17,7,19,16,3,3,11,9);
vec2 mapUV(float tile,vec2 coord){
  float start=tile<3.?tile*4.:tile<5.?12.+(tile-3.)*2.:tile+11.;
  float span=tile<3.?4.:tile<5.?2.:1.;
  return vec2((start+.072+(span-.144)*coord.x)/32.,mix(.017,.983,coord.y));
}
// The close-ups cover different numbers of floors. Mirror at floor
// boundaries so the photographed bays keep their scale up the tower.
float courses(float tile,float v){
  float repeat=1.;
  if(tile==24.||tile==27.||tile==31.||tile==32.||tile==36.)repeat=1.63;
  if(tile==25.||tile==33.)repeat=3.7;
  if(tile==30.)repeat=2.65;
  if(tile==34.||tile==35.)repeat=3.1;
  if(tile==28.)return .37+.52*abs(mod(v*3.5,2.)-1.);
  if(tile==38.)repeat=1.35;
  if(tile==47.)repeat=1.8;
  if(tile==48.||tile==49.||tile==61.)repeat=2.7;
  if(tile==50.)repeat=7.;
  if(tile==51.)repeat=2.3;
  if(tile==40.)return .06+v*.61;
  return 1.-abs(mod(v*repeat,2.)-1.);
}
vec3 display(vec3 radiance){
  // A soft shoulder retains color in sunlit stone and reflected highlights.
  vec3 positive=max(vec3(0.),radiance);
  vec3 shoulder=max(vec3(0.),positive-.65);
  positive-=shoulder*shoulder/(.35+shoulder);
  return mix(positive*12.92,1.055*pow(positive,vec3(1./2.4))-.055,step(.0031308,positive));
}
float visibility(vec3 p,float cosine){
  vec3 q=solar(p)*.5+.5;
  q.z-=.00017+.00035*(1.-cosine);
  vec2 r=vec2(.65)/vec2(textureSize(occluders,0));
  return .25*(texture(occluders,q+vec3(r,0.))+texture(occluders,q-vec3(r,0.))
    +texture(occluders,q+vec3(r.x,-r.y,0.))+texture(occluders,q+vec3(-r.x,r.y,0.)));
}
${facadeFinish}
${waterfront}
void main(){
  float y=world.y, id=facade.z, k=facade.y, d=sun.z, t=sun.w;
  vec2 normal=vec2(sin(facade.x),-cos(facade.x));
  vec2 solarDir=vec2(-cos(sun.y),sin(sun.y));
  vec2 eye=normalize(observer.xz-world.xz);
  float dist=length(world.xz-observer.xz);
  float alt=radians(sun.x);
  float exposure=max(0.,dot(normal,solarDir)*cos(alt));
  float direct=0.;
  if(sun.x>0. && exposure>0.){
    direct=exposure*visibility(world,exposure)*smoothstep(0.,.55,sun.x);
  }
  float variation=hash(vec2(id,4.));
  float face=clamp(dot(normal,eye),0.,1.);
  float up=smoothstep(0.,205.,y);
  float warm=exp(-abs(sun.x-3.)*.091);
  vec3 beam=sunlight()*vec3(1.,.98,.96);
  vec3 ambient=mix(vec3(.041,.065,.106),vec3(.35,.39,.45),d);
  ambient+=vec3(.032,.062,.133)*t;
  vec3 base=ambient*(.43+.44*face+.17*up)+beam*(.38*direct);
  float tile=facade.w;
  bool quay=k==9.||k==11.;
  if(k<3.5||quay){
    vec2 coord=clamp(wallUV,0.,1.);
    float officeTile=tile;
    if(tile>=21.)officeTile=float(offices[int(tile)-21]);
    vec2 nightUV=mapUV(officeTile,coord);
    nightUV.y*=1024./1152.;
    vec2 dayUV=mapUV(tile,coord);
    dayUV.y*=1536./3456.;
    if(tile>=37.){
      float u=tile<43.?(tile-37.+mix(.035,.965,coord.x))/16.:(tile-31.+mix(.072,.928,coord.x))/32.;
      dayUV=vec2(u,mix(2450.,3438.,courses(tile,coord.y))/3456.);
    }else if(tile>=21.)dayUV=vec2((tile-21.+mix(.035,.965,coord.x))/16.,mix(1682.,2414.,courses(tile,coord.y))/3456.);
    if(quay){
      float s=clamp((world.z+world.x+1700.)/3450.,.004,.996);
      float v=clamp(wallUV.y,0.,1.);
      if(k==11.){s=.006+wallUV.x*.072;v=1.-(y-5.)/11.;}
      else dayUV=vec2(clamp((world.x+world.z+1220.)/1940.,.003,.996),mix(1554.,1646.,v)/3456.);
      nightUV=vec2(s,mix(.905,.983,v));
    }
    vec3 day=vec3(0.),night=vec3(0.);
    // Both lighting passes index the same architectural bays and floors.
    bool detailed=tile==37.||tile==38.||(tile>=52.&&tile<=54.);
    bool concrete=tile<39.;
    bool front=tile==37.;
    float width=front?61.:tile==38.?86.:tile==53.?13.20:32.98;
    float nbay=front?7.:10.;
    float faceX=coord.x*width;
    float major=fract(coord.x*nbay);
    float drop=(concrete?219.:184.)-y;
    float pitch=concrete?3.7338:4.31;
    float u=concrete?(major-.5)*(width/nbay)/1.2192+3.5+floor(coord.x*nbay)*7.:coord.x*(tile==53.?8.:20.);
    float v=concrete?(drop-10.92)/pitch:(drop-.43)/pitch;
    vec2 grid=vec2(u,v);
    if(d>0.){
      vec3 tex=texture(stone,dayUV,-.48).rgb;
      vec3 local=texture(stone,dayUV,1.5).rgb;
      if(useDetail&&(tile==39.||tile==47.||tile==48.||tile==30.||tile==37.)){
        // Same UVs and gutters as the desktop atlas, packed by detail-atlas.cjs.
        vec2 origin=tile==39.?vec2(1024.,2432.):tile==30.?vec2(3584.,1664.):
                    tile==37.?vec2(-1536.,2432.):vec2(3584.,2432.);
        vec2 patchUV=(dayUV*vec2(8192.,3456.)-origin)/vec2(2048.,1024.);
        tex=texture(detailMap,patchUV,-.48).rgb;
        local=texture(detailMap,patchUV,1.5).rgb;
      }
      tex=max(vec3(.001),tex+.31*(tex-local));
      float gray=dot(tex,vec3(.2126,.7152,.0722));
      bool curtain=tile==4.||tile==10.||tile==12.||tile==15.||tile==16.||tile==17.||tile==18.||
          tile==28.||tile==31.||tile==32.||tile==34.||tile==35.||tile==48.||
          (tile>=52.&&tile<=54.)||tile==57.||tile==58.||k==3.;
      // Neutralize the baked-in sunset on the original limestone samples.
      // Retain the hue of the emerald and bronze low-emissivity glazing.
      vec3 albedo=mix(vec3(gray),tex,tile<21.?.30:.77);
      if(tile==0.||tile==1.)albedo=vec3(gray)*1.22;
      if(tile==2.)albedo*=1.52;
      if(tile==23.)albedo*=.59;
      if(tile==24.)albedo*=vec3(.47,.54,.63);
      if(tile==27.||tile==28.||tile==30.)albedo*=.65;
      if(tile>=37.)albedo=max(vec3(.003),albedo*1.34-.031);
      if(tile==41.||tile==46.)albedo*=1.26;
      if(tile==40.)albedo*=vec3(1.01,.93,.83);
      if(tile==49.||tile==51.||tile==58.)albedo*=.72;
      if(tile==48.||tile==57.)albedo*=.57;
      if(tile==47.)albedo*=.78;
      if(tile==55.)albedo*=.7;
      vec3 skyFill=vec3(.47,.61,.8)*(.47+.35*up+.23*face)*skylight;
      vec3 diffuse=albedo*(skyFill+beam*direct*1.27)*mix(.88,1.14,variation);
      // Sample the actual cloud field along the reflected view direction.
      // Small variations in pane tilt perturb the reflection, not the frames.
      float along=dot(world.xz,vec2(-normal.y,normal.x));
      vec2 pane=floor(detailed?grid:vec2(along/1.62,y/3.84));
      float tilt=hash(pane+id)-.5;
      vec2 mirror=reflect(-eye,normal);
      float pitch=atan(y-observer.y,dist)+.014*tilt;
      float bearing=atan(mirror.y,-mirror.x)+.012*tilt;
      vec2 cloudUV=vec2(.5+sin(bearing-radians(41.))*.45,clamp(.658-pitch*.78,.05,.659));
      float cloud=textureLod(clouds,cloudUV,2.).g;
      float alignment=cos(pitch)*cos(alt)*dot(mirror,solarDir)+sin(pitch)*sin(alt);
      float glint=pow(clamp(alignment,0.,1.),420.)*direct;
      float fresnel=.045+.955*pow(1.-face,5.);
      float skyView=smoothstep(.02,.71,up+.16*noise(vec2(along*.05,id))-.3*variation+.035*tilt);
      vec3 env=mix(vec3(.012,.023,.036),vec3(.16,.31,.52)+.32*cloud,skyView);
      env+=warm*max(0.,dot(mirror,solarDir))*vec3(.59,.159,.017)*(.25+up);
      float reflectance=curtain?.17:.012;
      // The dark panes of masonry buildings also catch some sky.
      float paneMask=1.-smoothstep(.08,.35,gray);
      vec3 reflected=env*(reflectance+fresnel*.51)*mix(.36,1.,paneMask)*skylight;
      reflected+=beam*glint*(curtain?2.3:.34);
      day=diffuse+reflected*(.7+.4*tilt);
      if(curtain){
        day*=.69+.55*face+.12*tilt;
        if(tile==31.||tile==32.||(tile>=52.&&tile<=54.))day*=vec3(.52,.71,.62);
        if(tile==53.)day*=vec3(.92,.78,.78);
        if(k==3.)day*=.71+.33*cos(facade.x*4.);
      }
      // The distant glass studies lose small mullions and the dark slab
      // behind each spandrel. Filter those features over the pixel footprint.
      if(tile==37.||tile==38.||tile==48.||(tile>=52.&&tile<=54.)||tile==57.){
        vec2 cell=vec2(along/1.61,y/3.93);
        vec2 fw=max(fwidth(cell),vec2(.001));
        vec2 edge=abs(fract(cell-.5)-.5);
        vec2 joint=(1.-smoothstep(vec2(0.),fw*.65,edge))*min(vec2(1.),vec2(.17,.31)/fw);
        float bay=hash(pane+vec2(variation,13.));
        float shade=hash(vec2(floor(cell.y),id));
        day*=.99+.105*(shade-.5)-.27*joint.y-.17*joint.x;
        day+=vec3(.048,.061,.072)*smoothstep(.88,1.,bay)*(.12+shade)*(.25+up)*skylight;
      }
      if(tile==58.)day*=.76+.26*face;
      if(quay)day=tex*vec3(.83,.88,.92)*(.76+.56*direct);
      if(detailed){
        vec2 cell=fract(grid);
        vec2 idx=floor(grid);
        vec2 sw=max(fwidth(grid),vec2(.0001));
        vec2 coordEdge=min(cell,1.-cell);
        float glazejoint=1.-smoothstep(.012-sw.x*.44,.055+sw.x*.48,coordEdge.x);
        float frame=1.-smoothstep(.005-sw.y*.55,.025+sw.y*.60,coordEdge.y);
        float spandrel=smoothstep(.716-sw.y*.38,.716+sw.y*.38,cell.y);
        float transom=1.-smoothstep(.012-sw.y*.42,.025+sw.y*.44,abs(cell.y-.738));
        float floorID=hash(vec2(idx.y,id));
        float shadeID=hash(vec2(floor(idx.x/4.),idx.y+id));
        float panel=hash(idx+vec2(id,42.3));
        float panel2=hash(idx.yx+vec2(9.31,id));
        float edgeLight=smoothstep(.63,.85,shadeID)*smoothstep(.38,.60,panel2);
        float blinds=(1.-smoothstep(shadeID*.64-.01,shadeID*.64+.02,cell.y))*edgeLight;
        float gradCloud=textureLod(clouds,cloudUV+vec2(.03*(panel-.5),.06*(panel2-.5)),3.).g;
        vec3 glass=concrete?(front?vec3(.042,.064,.110):vec3(.015,.031,.056)):
                    (tile==53.?vec3(.077,.158,.188):tile==54.?vec3(.033,.071,.098):vec3(.008,.031,.047));
        float textureLight=1.+.21*(panel-.5)+.14*(shadeID-.5)+.14*(floorID-.5)+.22*gradCloud;
        glass*=textureLight*(1.-(.16+.20*panel2)*spandrel);
        float relief=noise(vec2(faceX*.17,y*.12)+float(tile));
        float streak=noise(vec2(faceX*.44,y*.025)+float(tile));
        glass*=(.91+.11*relief+.07*streak);
        glass+=vec3(.022,.034,.043)*smoothstep(.2,.75,relief)*(.17+.65*streak)*(.3+.7*panel);
        glass+=vec3(.018,.027,.029)*(.1+gradCloud)*smoothstep(.18,.85,noise(vec2(faceX*.04,y*.08)+id));
        glass+=vec3(.045,.045,.041)*blinds*(.3+panel2);
        glass+=.024*step(.975,panel2)*(1.-spandrel)*vec3(1.,.92,.84);
        glass+=vec3(.016,.025,.028)*max(0.,cell.y-.09)*(1.-spandrel);
        glass*=1.-glazejoint*.58;
        glass=mix(glass,vec3(.016,.023,.030),max(frame,transom)*.77);
        glass+=vec3(.073,.068,.062)*(1.-smoothstep(.008,.026+sw.y*.26,abs(cell.y-.69)))*.29;
        glass+=vec3(.026,.023,.018)*glazejoint*step(.50,cell.x);
        if(concrete){
          float beamDist=min(major,1.-major)*(width/nbay);
          glass*=.55+.45*smoothstep(.42,1.64,beamDist);
          glass*=1.-.34*(1.-smoothstep(.52,.60,major*(width/nbay)));
          vec3 preCast=(front?vec3(.47,.405,.335):vec3(.117,.129,.16))*(.95+.06*panel2);
          if(drop<10.92){
            float grateY=fract(drop/.23);
            vec3 vent=(front?vec3(.035,.041,.051):vec3(.014,.018,.025))*(.84+.44*smoothstep(.36,.80,grateY));
            vent*=.63+.37*smoothstep(.02,.09,coordEdge.x);
            glass=drop>3.16&&drop<8.9?vent:preCast;
            glass*=.72+.28*smoothstep(.015,.048,abs(drop-2.24));
            glass*=.49+.51*smoothstep(.46,.96,beamDist);
          }
          if(drop>10.92&&drop<11.68)glass*=.62+.38*smoothstep(10.92,11.68,drop);
        }else{
          if(drop<.45)glass=vec3(.055,.075,.085);
          glass*=.64+.36*smoothstep(.04,.28,min(faceX,width-faceX));
        }
        if(concrete&&drop>10.92){
          // Slight bowing across a pane and reflections shared across adjacent
          // storeys. Blinds stop at the spandrel and never tint the frame.
          vec2 bow=cell*(1.-cell)-.16;
          vec2 ray=cloudUV+bow*.035+tilt*.012;
          float skyBand=textureLod(clouds,ray,2.5).g;
          float clear=(1.-spandrel)*(1.-frame)*(1.-glazejoint);
          float shutter=step(.68,shadeID)*(1.-smoothstep(.2,.74,cell.y+.36*(panel-.5)));
          float bank=hash(vec2(floor(idx.x/7.),idx.y));
          glass*=.84+.22*floorID+.14*bank;
          glass+=clear*(vec3(.043,.075,.11)*skyBand*(.24+up)+
            vec3(.086,.076,.059)*shutter*(.4+.6*bank));
          glass+=vec3(.025,.032,.039)*transom*min(1.,.11/sw.y);
        }
        // Retain the renderer's moving sun, cloud reflections and occlusion.
        vec3 finish=glass*(.64+.36*skylight)*(.87+.45*beam*direct)+.18*reflected;
        float coverage=1.-smoothstep(.65,1.65,max(sw.x,sw.y));
        day=mix(day,finish,.55+.45*coverage);
        // Resolve the narrow highlight on each glass stop only when a bay
        // covers enough pixels. Keep the mechanical screen above it intact.
        if(region.z<1.&&(!concrete||drop>10.92)){
          float reveal=1.-smoothstep(.08,.24,sw.x);
          float lip=1.-smoothstep(.008,.025+sw.x*.5,abs(cell.x-.065));
          day+=reveal*lip*(.018+.052*direct)*vec3(.84,.91,1.);
        }
      }
      day=display(day);
    }
    if(d<1.){
      vec3 tex=texture(office,nightUV,-.45).rgb;
      // Light whole banks of offices at different elevations of the sun.
      vec2 bank=floor(detailed?grid/vec2(4.,1.):vec2(coord.x*5.,y/3.9));
      float tenant=hash(bank+id+floor(normal*8.));
      float on=1.-smoothstep(-6.+tenant*6.,-2.+tenant*6.,sun.x);
      vec3 lamp=mix(vec3(1.34,1.03,.8),vec3(.87,1.13,1.68),variation);
      float occupancy=(.28+.96*tenant)*mix(.045,1.,on);
      vec3 lit=max(tex-vec3(.004,.002,.001),vec3(0.))*lamp*occupancy;
      if(tile==31.||tile==32.||(tile>=52.&&tile<=54.))lit*=.66;
      if(tile==0.||tile==9.||tile==28.||tile==21.)lit*=.55;
      if(k==3.)lit*=vec3(.68,.82,1.)*(.12+.42*smoothstep(290.,418.,y));
      if(detailed){
        vec2 edge=abs(fract(grid-.5)-.5);
        vec2 fw=max(fwidth(grid),vec2(.001));
        vec2 seam=(1.-smoothstep(vec2(0.),fw,edge))*min(vec2(1.),vec2(.065,.108)/fw);
        lit*=1.-max(seam.x,seam.y);
        if(concrete){
          // Occupancy follows the same seven-pane offices as the daylight
          // blinds. Keep the vents dark and lights behind the slab edges.
          float suite=hash(vec2(floor(grid.x/7.),floor(grid.y)+id));
          float room=hash(floor(grid)+id);
          float fwY=max(.001,fwidth(grid.y));
          float opening=1.-smoothstep(.70-.5*fwY,.70+.5*fwY,fract(grid.y));
          float activeSuite=smoothstep(.58,.87,suite)*smoothstep(.1,.48,room);
          vec3 interior=mix(vec3(1.,.63,.31),vec3(.66,.82,.97),hash(bank+9.))*activeSuite;
          float slat=.45+.55*smoothstep(.08,.23,fract(grid.y));
          lit=lit*.73+interior*(.06+.29*room)*on*slat*(1.-max(seam.x,seam.y))*opening;
          if(drop<10.92)lit*=.015;
        }
      }
      if(detailed&&(!concrete||drop>11.68)){
        vec2 pane=vec2(fract(grid.x),1.-fract(grid.y)/.70);
        vec2 footprint=max(fwidth(grid),vec2(.001))/vec2(1.,.70);
        float busy=activity(bank+id);
        float person=figure(pane,footprint,hash(floor(grid)+id+37.),busy);
        lit*=(.52+.48*smoothstep(.07,.28,busy))*(1.-.89*person);
      }
      night=display(lit*(.65+.62*face));
      night+=vec3(.013,.026,.047)+vec3(.064,.102,.18)*t*(.44+up)*(1.24-.51*face);
      if(quay)night=display(tex*(.46+.39*noise(world.xz*.19)));
    }
    base=mix(night,day,smoothstep(0.,.65,d));
    if(k==9.)base*=vec3(.42,.46,.47);
    if(k==11.){
      float run=dot(world.xz,vec2(cos(facade.x),sin(facade.x)));
      vec2 grid=vec2(run/2.1,(y-5.)/5.5);
      vec2 glass=opening(grid,vec2(.94,.85),max(fwidth(grid),vec2(.001)));
      float shade=hash(floor(grid));
      vec3 window=mix(vec3(.046,.068,.094),vec3(.13,.196,.234),d)*(.65+.58*shade);
      window+=(1.-d)*smoothstep(.6,.86,shade)*vec3(.68,.45,.25);
      base=mix(base,mix(vec3(.33,.34,.33)*(.31+.69*d),window,glass.x*glass.y),.72);
    }
    if(!quay&&!detailed&&dist<5000.){
      base=finishBays(base,tile,id,face,up,d,direct,beam,normal,eye,dist);
    }
    if(!quay)base*=.76+.24*smoothstep(3.,58.,y);
  }else if(k>=22.){
    base=waterfront(k,ambient,beam,direct,alt,face);
  }else if(k==21.){
    // 55 Water precast panels. Work in metres so joints stay fixed on zoom.
    float run=dot(world.xz,vec2(cos(facade.x),sin(facade.x)));
    float course=(219.-y-10.92)/3.7338;
    float fw=max(.0001,fwidth(course));
    float joint=(1.-smoothstep(.002,.012+fw*.55,abs(fract(course+.5)-.5)))*min(1.,.035/fw);
    float stain=noise(vec2(run*6.,y*.064)+id);
    float grain=noise(vec2(run,y)*14.)*(1.-smoothstep(.02,.17,fwidth(run)));
    vec3 precast=vec3(.76,.705,.64)*(.87+.12*stain+.06*grain-.39*joint);
    base=mix(vec3(.059,.075,.11),precast*(vec3(.61,.65,.72)*(.51+.52*face)+beam*direct*.79),d);
  }else if(k==20.){
    float seam=wallUV.x*27.;
    float line=(1.-smoothstep(.015,.04+fwidth(seam),abs(fract(seam)-.5)))*min(1.,.12/max(.001,fwidth(seam)));
    base=vec3(.19,.23,.26)*(.18+.68*d+.59*direct+.27*line);
  }else if(k==19.){
    vec2 grid=vec2(wallUV.x*mix(28.,40.,step(.8,abs(cos(facade.x)))),y/4.);
    vec2 edge=abs(fract(grid)-.5);
    vec2 fw=max(vec2(.001),fwidth(grid));
    vec2 frame=smoothstep(vec2(.46,.38)-fw*.5,vec2(.46,.38)+fw*.5,edge);
    float officeShade=hash(floor(grid)+id);
    vec3 glass=vec3(.33,.44,.56)*(.56+.38*face+.24*officeShade);
    vec3 daylight=mix(glass,vec3(.66,.67,.68),max(frame.x,frame.y))*(.68+.4*direct+.25*up);
    base=mix(vec3(.04,.06,.095)+vec3(.54,.42,.26)*step(.84,officeShade)*(1.-max(frame.x,frame.y)),daylight,d);
  }else if(k==14.){
    // Glazing behind physical reveals. Each office has a stable shade,
    // split sash and occupancy. Average the sash when it is subpixel.
    vec2 cell=fract(wallUV);
    float room=hash(floor(wallUV)+id);
    float fw=max(fwidth(wallUV.y),.001);
    float bar=1.-smoothstep(.016,.016+fw,abs(cell.y-.52));
    float shade=1.-smoothstep(.02,.02+fw,abs(cell.y-.82+room*.37));
    vec3 glass=mix(vec3(.112,.16,.185),vec3(.32,.414,.48),up)*(.72+room*.44);
    glass+=vec3(.08,.073,.064)*shade;
    glass*=1.-.44*bar*min(1.,.07/fw);
    float lit=smoothstep(.72,.79,room);
    base=mix(vec3(.018,.03,.052)+lit*vec3(.69,.49,.27)*(.7+.3*cell.y),glass,d);
    if(tile==30.){
      // 120 Wall. The jambs cover the outer part of each physical pane.
      vec2 aperture=(cell-vec2(.239,.24))/vec2(.522,.58);
      vec2 footprint=max(fwidth(wallUV)/vec2(.522,.58),vec2(.001));
      vec2 reveal=min(aperture,1.-aperture);
      vec2 trim=smoothstep(vec2(.055)-footprint*.5,vec2(.055)+footprint*.5,reveal);
      float sash=(1.-smoothstep(.01,.045+.5*footprint.y,abs(aperture.y-.51)))*min(1.,.075/footprint.y);
      float shadeHeight=hash(floor(wallUV)+vec2(74.,id));
      float blind=smoothstep(.41,.76,shadeHeight)*smoothstep(.46,.83,aperture.y+room*.23);
      float recess=.58+.42*smoothstep(.0,.29,min(reveal.x,1.-aperture.y));
      float reflection=textureLod(clouds,vec2(.31+.15*face+.014*room,.64-y*.00092),3.).g;
      glass=glass*(.68+.43*reflection)+blind*vec3(.19,.16,.12);
      float tenant=hash(vec2(floor(wallUV.x/3.),floor(wallUV.y)+id));
      vec3 lamp=mix(vec3(1.,.69,.35),vec3(.71,.84,.97),room);
      vec3 office=lamp*smoothstep(.48,.72,tenant)*(.35+.65*room)*(1.-blind*.68);
      float busy=activity(vec2(floor(wallUV.x/3.),floor(wallUV.y)+id));
      office*=(.53+.47*smoothstep(.07,.29,busy))*(1.-.91*figure(aperture,footprint,room,busy));
      base=mix(vec3(.025,.041,.073)+office*1.55,glass,d)*(.46+.54*recess);
      base*=1.-(1.-trim.x*trim.y*(1.-sash))*.48*min(1.,.28/footprint.x);
    }
  }else if(k==15.||k==16.){
    float joint=hash(floor(world.xz*.44)+floor(y*1.3));
    vec3 stone=tile==51.?vec3(.86,.83,.78):vec3(1.07,.99,.85);
    base=stone*(vec3(.43,.46,.49)*(.85+.15*face)+beam*direct*.54)*(.96+.08*joint);
    base=mix(vec3(.052,.061,.083)+vec3(.11,.077,.039)*up,base,d);
    if(tile==30.){
      float run=dot(world.xz,vec2(cos(facade.x),sin(facade.x)));
      vec2 block=vec2(run/1.24+.5*mod(floor(y/.64),2.),y/.64);
      vec2 fw=max(vec2(.001),fwidth(vec2(run/1.24,y/.64)));
      vec2 edge=abs(fract(block+.5)-.5);
      vec2 mortar=(1.-smoothstep(vec2(.002),fw*.5+.014,edge))*min(vec2(1.),.031/fw);
      float weather=noise(vec2(run*.64,y*.083));
      float patina=noise(vec2(run*4.3,y*.32));
      base*=.84+.14*weather+.067*patina+.083*hash(floor(block))-.24*max(mortar.x,mortar.y);
      base*=.78+.22*smoothstep(3.,52.,y);
      base+=vec3(.12,.078,.034)*(1.-d)*smoothstep(55.,128.,y);
    }
    if(k==16.)base*=.56;
  }else if(k==17.){
    base*=vec3(.56,.59,.61);
  }else if(k==18.){
    base=mix(vec3(1.,.79,.42),vec3(.32,.43,.51),d);
  }else if(k==13.){
    float rib=fract(y/.34);
    float screen=mix(.5,smoothstep(.2,.5,rib),1.-smoothstep(.4,1.,fwidth(y/.34)));
    base=vec3(.14,.2,.25)*(.91+.18*screen)*(.22+.63*d+direct*.58);
  }else if(k==10.){
    // Horizontal granite courses with offset vertical joints.
    vec2 cell=vec2(dot(world.xz,vec2(cos(facade.x),sin(facade.x)))/2.+.5*mod(floor(y),2.),y);
    vec2 mortar=smoothstep(vec2(.0),vec2(.07),fract(cell));
    float tint=(.67+.45*hash(floor(cell)))*(.84+.16*mortar.x*mortar.y);
    base=base*vec3(1.17,.99,.76)*tint;
    base+=vec3(.43,.26,.12)*tint*(1.-d)*smoothstep(33.,82.,y);
  }else if(k==12.){
    base*=vec3(1.28,1.15,.99);
    base+=vec3(.24,.149,.063)*(1.-d)*up;
  }else if(k<4.5){
    base*=.56;
    // Separate equipment louvres, upright supports and the weathered metal
    // cap. A roof triangle has constant UVs, unlike the enclosure sides.
    if(fwidth(wallUV.x)>0.&&id!=3.){
      float run=dot(world.xz,vec2(cos(facade.x),sin(facade.x)));
      vec2 panels=vec2(run/1.45,y/.26);
      vec2 strips=opening(panels,vec2(.90,.55),max(fwidth(panels),vec2(.001)));
      float wash=noise(vec2(run*1.35,y*.43));
      float cap=opening(vec2(0.,wallUV.y),vec2(.95,.038),max(fwidth(wallUV),vec2(.001))).y;
      base*=.73+.18*wash+.17*strips.y+.25*(1.-strips.x);
      base+=vec3(.094,.105,.112)*d*(1.-strips.x+.62*cap);
      if(tile==0.||tile==43.)base+=vec3(.073,.08,.092)*strips.x*strips.y*d;
    }
  }else{
    vec3 lamp=k>7.5?vec3(.11,.48,.39):k>6.5?vec3(1.,.19,.085):k>5.5?vec3(.63,.775,1.):vec3(1.,.82,.55);
    if(k>7.5)base=vec3(.066,.25,.224)*(.55+d+direct);
    else base=mix(base,lamp,1.-.93*d);
  }
  float haze=1.-exp(-max(0.,dist-510.)*mix(.00008,.000155,d));
  vec3 air=mix(vec3(.114,.141,.215)+vec3(.31,.199,.165)*t,vec3(.808,.861,.901),d);
  air+=warm*vec3(.23,.055,0.);
  if(dist>5000.){
    air=mix(vec3(.095,.121,.175)+t*vec3(.656,.338,.223),vec3(.848,.904,.933),d);
    haze=.84;
  }
  color=vec4(mix(base,air,haze),1.);
}`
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
  vec3 gradient=cos(phase)*vec3(.055,.023,.012)*visible;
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
  float lod=clamp(log2(max(.05,footprint)*7.),.0,5.6);
  vec2 film=textureLod(clouds,photoUV,lod).rg;
  float fine=film.r-textureLod(clouds,photoUV,min(lod+2.4,6.)).r;
  float chop=noise(.62*flow+vec2(0.,.93)*time)-.5;
  float swell=noise(flow*vec2(.112,.196))-.5;
  float detail=1.-smoothstep(.28,2.8,footprint);
  float broad=1.-smoothstep(2.,14.,footprint);
  vec2 slope=drift+vec2(swell*.066,chop*.115*detail+fine*.88)*broad;
  vec2 axis=vec2(-cos(camera.x),sin(camera.x));
  float angle=down/forward,bearing=camera.x+atan(dot(direction,vec2(axis.y,-axis.x)),forward);
  float scatter=.14+.86*smoothstep(.0,.14,angle);
  vec2 offset=vec2(dot(slope,vec2(axis.y,-axis.x)),dot(slope,axis));
  vec2 ray=uv+vec2(.13,.44)*camera.yz*offset*scatter;
  ray.y/=riverScale.x;
  vec3 crisp=textureLod(mirroredCity,ray,.35).rgb;
  vec3 soft=textureLod(mirroredCity,ray,2.4+scatter).rgb;
  float diffuse=clamp(.46+abs(chop)*.79+abs(fine),.38,.86);
  vec3 reflection=mix(crisp,soft,diffuse);
  float incidence=observer.y/length(vec2(observer.y,distanceToEye));
  float fresnel=.022+.978*pow(1.-incidence,5.);
  float sparkle=fine+.038*(swell*broad+chop*detail);
  vec3 deep=vec3(.025,.134,.184)+vec3(.61,.79,.91)*film.r;
  vec3 surface=mix(deep,reflection,.27+.34*fresnel)+sparkle*.54;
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
  }
  return water;
}
void main(){
  vec2 pos=vec2(uv.x,(uv.y-cityBase)/(1.-cityBase));
  vec2 ray=(uv-vec2(.5,camera.w))/camera.yz;
  float c=cos(observer.w),s=sin(observer.w);
  float down=-s-ray.y*c,forward=c-ray.y*s;
  // Pier 1 crops the far bank to the optical horizon. Reveal its lowest
  // five metres gradually, avoiding a hard seam and a jump in the wave
  // coordinates on the first moving frame. Vessels remain at true altitude.
  float coastHeight=observer.y-5.*(1.-smoothstep(5.,16.,observer.y));
  float waterDepth=1.-50.*down/max(.0001,coastHeight);
  if(down>0. && (cityBase>0. || textureLod(cityDepth,pos,0.).r>waterDepth)){
    vec2 axis=vec2(-cos(camera.x),sin(camera.x));
    vec2 direction=axis*forward+vec2(axis.y,-axis.x)*ray.x;
    color=vec4(river(direction,down,forward,coastHeight),1.);
    return;
  }
  vec3 col=texture(scene,pos,-.45).rgb;
  vec3 nearLight=textureLod(scene,pos,2.3).rgb;
  vec3 halo=textureLod(scene,pos,4.).rgb;
  float dusk=1.-sun.z;
  col+=dusk*(.28*max(nearLight-.22,vec3(0))+.19*max(halo-.2,vec3(0)));
  color=vec4(col,1.);
}`
