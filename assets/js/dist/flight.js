var e=[[99,87,415,439,269,109],[367,291,735,664,465,312],[51,282,354,682,199,362],[583,39,911,347,670,111],[389,0,865,290,638,5],[649,180,1023,682,982,278],[0,0,268,188,0,24],[745,19,1023,208,1017,102],[622,254,1023,682,1003,393]],t=e.map(([e,t,n,r])=>(e+n)/(2*1024)*2.4-(t+r)/(2*683)*.5);function n(t,n){let r=[],i=[];function a(e,t,n){let a=r.length/4;for(let o=0;o<=t;o++)for(let s=0;s<=e;s++){r.push(...n(s/e,o/t));let c=a+o*(e+1)+s;s<e&&o<t&&i.push(c,c+1,c+e+1,c+e+1,c+1,c+e+2)}}if(t)a(10,8,(e,t)=>[e,t,0,0]),e.forEach(([e,t,r,i,o,s],c)=>{let l=r-e+16,u=i-t+16,d=n?9:6;a(Math.ceil(l/d),Math.ceil(u/d),(n,r)=>{let i=e-8+n*l,a=t-8+r*u;return[i/1024,a/683,c+1,Math.min(1,Math.hypot(i-o,a-s)/Math.max(l,u))]})});else{let e=n?310:456,t=e=>.5+(e-.5)*(.32+.68*(2*e-1)**2);a(e,e,(e,n)=>[t(e),t(n),1,0]),a(1,1,(e,t)=>[e*2-1,t*2-1,0,0])}return{vertices:new Float32Array(r),indices:new Uint32Array(i)}}var r=`#version 300 es
precision highp float;
precision highp int;
layout(location=0) in vec4 data;
uniform int pass;
uniform sampler2D field;
uniform vec2 scale, sway[10];
uniform float time, parallax;
uniform sampler2D slopes,exposure,understory;
uniform float reliefWeight;

uniform vec4 cameraOrbit;
out vec2 uv;
out vec3 pos,slopeNormal;
flat out vec3 origin;
out float strength;
flat out int id;
float altitude(vec2 at){
  return dot(textureLod(slopes,at,0.).rg,vec2(16.,.0625))*255./768.-3.;
}
float hash(float i){return fract(sin(i*17.319)*39817.731);}
void main(){
  uv=data.xy;
  id=int(data.z);
  strength=data.w;
  if(pass==0){
    // A pinhole camera at the origin reproduces the source projection.
    // Rotate about the photographed ridge, gaining clearance over its flanks.
    float a=cameraOrbit.x, radius=cameraOrbit.z;
    // At close range bring the photographed summit into the centre, even
    // in portrait. Blend the two motions so zooming cannot overshoot it.
    float turn=smoothstep(0.,1.,abs(sin(a*.5))*2.);
    float approach=smoothstep(0.,2.35,5.-radius);
    float away=mix(turn,1.,approach);
    float pitch=cameraOrbit.y+.245*away;
    vec3 forward=vec3(sin(a)*cos(pitch),-sin(pitch),cos(a)*cos(pitch));
    vec3 right=vec3(cos(a),0.,-sin(a));
    vec3 up=cross(forward,right);
    vec2 focal=vec2(1.55,1.55*3556./2423.)*scale;
    vec3 pivot=vec3(-1.18*away,.39*away,5.);
    float wind=time*.25;
    vec3 flight=vec3(.034*sin(wind)-parallax*1.55,.012*sin(wind*1.35),.048*sin(wind*.82));
    vec3 eye=pivot-forward*radius+flight;
    origin=eye;
    if(id==0){
      pos=forward+(right*data.x/focal.x+up*data.y/focal.y);
      gl_Position=vec4(data.xy,.99999,1.);
      return;
    }
    float height=altitude(uv);
    vec2 local=(uv-.5)*1.8+vec2(.118,0.);
    float inside=1.-smoothstep(.38,.475,max(abs(local.x),abs(local.y)));
    float displacement=(textureLod(exposure,local+.5,0.).g*255.-128.)/920.;
    height+=displacement*inside*reliefWeight*.49;
    // Smooth triplanar weights at vertices keep detail off grazing planes.
    vec2 d=vec2(.002,0.);
    vec3 n=vec3(altitude(uv+d)-altitude(uv-d),.072,altitude(uv+d.yx)-altitude(uv-d.yx));
    slopeNormal=normalize(n*vec3(-1.,1.,-1.));
    pos=vec3(uv.x*18.-9.,height,uv.y*18.-4.);
    vec3 delta=pos-eye;
    float z=dot(delta,forward);
    gl_Position=vec4(vec2(dot(delta,right),dot(delta,up))*focal,z-.08,z);
    strength=length(delta);
    return;
  }
  vec2 ndc=(uv-.5)*vec2(2.,-2.);
  vec3 f=textureLod(field,uv,0.).rgb;
  if(pass==1){
    // Local curvature across the fingers and the blade midrib.
    float z=id==0?5.:3.8-1.75*f.g-.16*f.b+.12*data.w*data.w;
    pos=vec3(ndc*z,z);
    // The petiole stays fixed. Flexible tips trail the main bend.
    float flex=data.w*data.w;
    vec2 angle=sway[id]*data.w;
    angle.y+=.003*flex*sin(time*3.1+data.z*1.7-data.w*2.);
    // Both meshes stay registered where adjacent leaves share a seam.
    ivec2 size=textureSize(understory,0);
    ivec2 at=clamp(ivec2(uv*vec2(size)),ivec2(0),size-1);
    int encoded=int(round(texelFetch(understory,at,0).r*255.));
    float freedom=float(encoded%24)/23.;
    pos.xy+=angle*z*freedom;
    pos.z+=freedom*(angle.y*.97+data.w*.003*sin(time*2.1+data.z*5.+uv.x*29.));
    gl_Position=vec4(pos.xy*scale,pos.z-2.,pos.z);
  }else{
    // Gravity with velocity-proportional drag. Rain passes in front of
    // or behind each blade according to its distance from the camera.
    float i=float(gl_VertexID/2), tip=float(gl_VertexID%2);
    float z=1.45+hash(i+71.)*3.3;
    float cycle=time+hash(i)*4.;
    float age=mod(cycle,4.)-.019*tip;
    float terminal=2.8+hash(i+31.)*1.5;
    float tau=terminal/9.81;
    float y=1.25-terminal*(age-tau*(1.-exp(-age/tau)))/z;
    float x=hash(i+floor(cycle/4.)*73.)*2.5-1.25-.035*age+.014*sin(time+i);
    gl_Position=vec4(x*z,y*z,z-2.,z);
    strength=(1.-tip)*(.10+.21*hash(6.+i));
  }
  // Both rain endpoints and the leaves use the same view translation.
  // Perspective division yields parallax * (1/depth - 1/5), fixing the canopy.
  if(pass!=0)gl_Position.x+=parallax*(1.-gl_Position.w*.2);
}`,i=`#version 300 es
precision highp float;
precision highp int;
precision highp sampler3D;
uniform int pass;
uniform float time;
uniform sampler2D albedo,field,slopes,relief,exposure,strata,southWall,understory;
uniform vec4 cameraOrbit;
uniform sampler3D flow,vapor,wisps;
uniform int samples;
uniform bool software;
uniform float reliefWeight;
in vec2 uv;
in vec3 pos,slopeNormal;
flat in vec3 origin;
in float strength;
flat in int id;
out vec4 color;

vec3 alpine(vec2 uv,vec3 base,vec3 material){
  float mask=material.r;
  if(mask<.008)return base;
  vec3 wind=texture(flow,vec3(uv*vec2(2.3,1.56),time/24.)).rgb;
  // Two staggered advection intervals. Each resets only when its
  // contribution is zero, so the clouds keep moving with the wind.
  vec2 speed=(vec2(.026,-.002)+(wind.gb-.5)*.022)*(.62+material.g);
  float phase=fract(time/9.+.25);
  vec2 curl=(wind.gb-.5)*.004;
  vec3 first=texture(albedo,uv-curl-speed*(phase-.5)).rgb;
  vec3 second=texture(albedo,uv-curl-speed*(fract(phase+.5)-.5)).rgb;
  vec3 bank=mix(second,first,smoothstep(.0,.5,min(phase,1.-phase)));
  vec3 cloud=mix(base,bank,smoothstep(.02,.61,mask));
  // Integrate extinction and in-scattered light along the camera ray.
  // Each voxel stores moisture and its precomputed visibility to the sun.
  float trans=1.,scatter=0.;
  vec2 q=uv*vec2(3.,2.)-vec2(.008,.001)*time+wind.gb*.055;
  for(int i=0;i<8;i++){
    if(i>=samples)break;
    float t=(float(i)+.5)/float(samples);
    vec2 volume=texture(vapor,vec3(q+(uv-.5)*.18*t,t+.009*time)).rg;
    float opacity=1.-exp(-volume.x*3.6/float(samples));
    scatter+=trans*opacity*volume.y;
    trans*=1.-opacity;
  }
  float fog=clamp(.28*(1.-trans)+.16*(wind.r-.5),0.,.32);
  vec3 illumination=mix(vec3(.65,.77,.93),vec3(1.,.975,.93),clamp(scatter*2.6,0.,1.));
  return mix(cloud,illumination,mask*fog);
}

vec3 forest(vec3 base,vec3 material){
  vec3 n=normalize(cross(dFdx(pos),dFdy(pos)));
  if(n.z<0.)n=-n;
  // View-dependent cuticle reflection, modulated by the moving blade.
  float shine=pow(max(0.,dot(n,normalize(vec3(.25,-.38,1.)))),22.);
  vec2 p=uv*vec2(109.,73.);
  vec2 seed=fract(sin(mat2(27.3,14.2,51.8,97.7)*floor(p))*4573.32);
  float age=fract(time*.093+seed.x);
  // Beads gather on the leaf, then drain along its slope.
  vec2 centre=.18+seed*.58+vec2(.03,-.02)*n.xy;
  centre.y+=.25*smoothstep(.77,1.,age);
  vec2 d=(fract(p)-centre)*vec2(1.,.78);
  float radius=(.025+.084*seed.y)*smoothstep(.0,.18,age)*(1.-smoothstep(.86,1.,age));
  float wet=1.-smoothstep(radius,radius+.018,length(d));
  float spec=1.-smoothstep(.008,.036,length(d+radius*vec2(.33,.32)));
  vec3 refracted=texture(albedo,uv-d*.012).rgb;
  vec3 surface=mix(base,refracted*.78+spec*.33,wet*smoothstep(.22,.46,seed.x));
  return surface+vec3(.014,.023,.019)*shine*material.b;
}

vec3 mist(vec3 leaf){
  // Attenuate the deeper layers most. The same density volume drifts
  // through the gaps, independent of the wind-driven blade displacement.
  vec2 coord=uv*vec2(1.65,1.1)-time*vec2(.008,.002);
  vec2 mistRG=texture(vapor,vec3(coord,pos.z*.114+time*.018)).rg;
  float fog=(1.-exp(-.052*mistRG.r*max(0.,pos.z-1.8)))*(.28+.52*mistRG.g);
  return mix(leaf,vec3(.49,.64,.57),fog);
}

// Project the original wisps into finite volumes. Clip each ray to the
// visible segment before sampling, including when the eye is inside.
vec3 wisp(vec3 base,vec3 ray,float end,vec3 center,vec3 radius,float slice){
  float wind=.024*sin(time*.24+slice);
  center.x+=wind;
  vec3 o=(origin-center)/radius, d=ray/radius;
  float a=dot(d,d), mid=-dot(o,d)/a;
  vec3 nearest=o+mid*d;
  float span=sqrt(max(0.,1.-dot(nearest,nearest))/a);
  float enter=max(0.,mid-span), leave=min(end,mid+span);
  if(leave<=enter)return base;
  // Integrate only along the part of the ray in front of the terrain.
  // At grazing angles the density varies through the depth of the bank.
  int count=min(24,8+2*samples);
  float stride=(leave-enter)/float(count);
  vec2 integral=vec2(0.);
  for(int i=0;i<24;i++){
    if(i>=count)break;
    float t=enter+(float(i)+.5)*stride;
    vec3 p=.5+.5*(o+t*d);
    p.y+=.018*sin(p.x*11.+time*.39+p.z*3.);
    vec3 texel=vec3(.5,.5,.5+slice)+clamp(p,0.,1.)*vec3(255.,31.,31.);
    vec2 fog=textureLod(wisps,texel/vec3(256.,32.,64.),0.).rg;
    integral+=fog.r*smoothstep(.8,1.81,t)*vec2(1.,fog.g);
  }
  float light=integral.y/max(integral.x,.0001);
  vec3 cloud=mix(vec3(.31,.49,.72),vec3(1.,.95,.91),smoothstep(.4,1.,light));
  // Preserve the photographic cloud edges near the source lens. The
  // volume still determines coverage and occlusion from every viewpoint.
  vec3 hit=origin+ray*(enter+leave)*.5;
  vec2 st=.5+vec2(.775,-1.1375)*(hit.xy-vec2(wind,0.))/max(.1,hit.z);
  float cover=textureLod(field,st,0.).r;
  float original=smoothstep(.51,.98,ray.z);
  cloud=mix(cloud,textureLod(albedo,st,.25).rgb,original*cover);
  float opacity=1.-exp(-8.*stride*integral.x);
  opacity*=mix(1.,smoothstep(.04,.57,cover),.63*original);
  return mix(base,cloud,opacity);
}

vec3 weather(vec3 base,vec3 ray,float end){
  vec3 bank=vec3(-.90,.088,3.28);
  vec3 low=vec3(-.46,-.14,2.26);
  vec3 sizeA=vec3(.82,.135,.32),sizeB=vec3(.54,.13,.24);
  if(ray.z>0.){
    base=wisp(base,ray,end,bank,sizeA,0.);
    return wisp(base,ray,end,low,sizeB,32.);
  }
  base=wisp(base,ray,end,low,sizeB,32.);
  return wisp(base,ray,end,bank,sizeA,0.);
}

// The cloud horizon lives on a fixed sky dome; zoom and heading never
// switch to another sky. Only the sky triangles see this material.
vec3 skyDome(vec3 dir){
  vec3 eye=origin-vec3(0.,0.,5.);
  float b=dot(eye,dir);
  vec3 point=origin+dir*(sqrt(b*b+100.-dot(eye,eye))-b);
  float bearing=atan(point.x,point.z-5.);
  float y=.5-1.1375*point.y/15.;
  float phase=fract(bearing*(5./6.2831853)+.28-time*.0015);
  float level=.171+(y-.22)*.435+.012*sin(4.*bearing+time*.035)+.006*cos(7.*bearing);
  float fade=smoothstep(.0,.23,min(phase,1.-phase));
  vec2 band=vec2(.395+.49*phase,level);
  vec2 second=vec2(.395+.49*fract(phase+.5),level+.009);
  vec3 sky=mix(texture(albedo,second).rgb,texture(albedo,band).rgb,fade);
  sky=mix(sky,vec3(.53,.745,.895),smoothstep(.322,.38,level));
  vec2 blue=vec2(.5+.28*sin(bearing),.82*y);
  sky=mix(texture(albedo,blue).rgb,sky,smoothstep(.075,.26,y));
  vec2 photo=.5+vec2(.775,-1.1375)*point.xy/max(.01,point.z);
  float summit=1.-smoothstep(.035,.145,abs(photo.x-.26));
  float home=(1.-smoothstep(.36,.49,abs(photo.x-.5)))*smoothstep(7.,11.,point.z);
  home*=1.-smoothstep(.34-.10*summit,.445-.16*summit,photo.y);
  vec2 upper=vec2(.51+.53*(photo.x-.26),.214+.433*(y-.21));
  sky=mix(sky,texture(albedo,upper).rgb,summit*smoothstep(.19,.34,y)*(1.-smoothstep(.41,.54,y))*smoothstep(8.,12.,point.z));
  if(home>0.)sky=mix(sky,alpine(photo,texture(albedo,photo).rgb,texture(field,photo).rgb),home);
  // Atmosphere gathers towards the horizon rather than ending at
  // the edge of the sky image.
  sky=mix(sky,vec3(.53,.745,.895),smoothstep(.50,.68,y));
  return sky;
}

void main(){
  if(pass==0){
    if(id==0){
      vec3 dir=normalize(pos);
      color=vec4(weather(skyDome(dir),dir,100.),1.);
    }else{
      vec2 source=.5+vec2(.775,-1.1375)*pos.xy/max(.01,pos.z);
      float border=max(abs(source.x-.5),abs(source.y-.5));
      vec2 local=(pos.xz-vec2(-1.18,5.))*.1;
      vec3 base=texture(albedo,source).rgb;
      // Move off the original projection sooner on newly exposed faces.
      // Visible rock retains the original snow and shading around the turn.
      vec3 surface=texture(exposure,local+.5).rgb;
      // Interpolate the signed normal before choosing projection axes.
      // A grazing camera ray cannot resolve the original Valley texture.
      vec3 normal=normalize(slopeNormal);
      float incidence=dot(normal,-normalize(pos));
      float known=surface.r*reliefWeight*smoothstep(.18,.56,incidence);
      // Exclude the cloud mask from the rock even at the Valley lens.
      // The moving wisps are composited exactly once after terrain shading.
      float cloud=texture(field,source).r;
      float valid=1.-smoothstep(.012,.21,cloud);
      float front=1.-smoothstep(.07,2.7,length(origin*vec3(1.,1.,1.42)));
      front*=1.-smoothstep(5.1,6.7,pos.z);
      // A close orbit magnifies the Valley pixels beyond their useful
      // resolution. Retain the source composition on the approach.
      float closeUp=1.-smoothstep(1.8,3.9,strength);
      float photoWeight=mix(.92*known*(1.-closeUp),1.,front)*valid;
      // The original peak lies in the shadow of a cloud bank.
      float occluded=smoothstep(.015,.52,cloud)*smoothstep(.41,.78,pos.y)
                     *(1.-smoothstep(4.92,5.48,pos.z));
      photoWeight*=1.-smoothstep(.465,.50,border);
      vec3 rock=base;
      if(photoWeight<1.){
        float sun=texture(slopes,uv).b;
        vec3 light=mix(vec3(.026,.15,.30),vec3(.93,.94,.98),sun*sun);
        // Keep the offline relief anchored to the same height field throughout
        // the orbit. Feather its perimeter into the lower detail outer range.
        if(reliefWeight>0.){
          // The overhead bake loses resolution on vertical walls. Keep
          // its broad illumination and source fine detail from the sides.
          float steep=1.-smoothstep(.24,.69,normal.y);
          vec3 baked=texture(relief,local+.5,steep*1.7).rgb;
          vec3 weights=normal*normal;
          weights*=weights;
          weights/=dot(weights,vec3(1.));
          float coverage=1.-smoothstep(.38,.475,max(abs(local.x),abs(local.y)));
          // Sample a continuous photographic material along each face's
          // dominant axes. Keep the scale fixed in world space at all zooms.
          vec3 p=pos*.235;
          vec3 grain=texture(strata,p.zy*vec2(1.,-1.)+vec2(.28,.12)).rgb*weights.x
                    +texture(strata,p.xz+vec2(.65,.47)).rgb*weights.y
                    +texture(strata,p.xy*vec2(1.,-1.)).rgb*weights.z-.502;
          grain*=inversesqrt(max(.33,dot(weights,weights)));
          // Preserve the separation between deep shade and sunlit ice.
          // Broader photographic bands break up the edge of the snow;
          // the finest band modulates only the surface brightness.
          float direct=smoothstep(.34,.76,baked.g);
          float strataEdge=dot(grain.rb,vec2(.48,.92));
          float stone=grain.r*.66+grain.b*.88+grain.g*(.67+.49*direct);
          float shelf=mix(surface.b,direct,.42*steep);
          float ice=smoothstep(.32,.66,shelf+strataEdge*.68);
          vec3 snowTint=mix(vec3(.07,.17,.20),vec3(.51,.42,.30),direct);
          baked+=(baked-vec3(.13,.45,.65))*vec3(.14,.19,.14);
          baked+=snowTint*(ice-shelf)*.52;
          baked+=smoothstep(.48,.86,baked.g)*vec3(.305,.16,.037);

          // Register the south-wall material in world space. Feather it
          // into the triplanar rock where the projection becomes oblique.
          vec2 wallUV=vec2(.46+(pos.z-5.)*.213,.155+(.77-pos.y)*.49);
          vec3 wall=texture(southWall,wallUV).rgb-.502;
          float borderDist=max(abs(wallUV.x-.5),abs(wallUV.y-.5));
          float wallWeight=(1.-smoothstep(.36,.5,borderDist))
                          *smoothstep(-1.68,-1.09,pos.x)*smoothstep(.23,.71,normal.x);
          // Southwest ledges use a diagonal projection. Weight both
          // projections by incidence so neither smears along a cliff.
          float across=dot(pos.xz-vec2(-1.18,5.),vec2(.7071));
          vec2 westUV=vec2(.53+across*.265,.14+(.77-pos.y)*.475);
          vec3 west=texture(southWall,westUV).rgb-.502;
          float westEdge=max(abs(westUV.x-.5),abs(westUV.y-.5));
          float southwest=dot(normal.xz,vec2(.7071,-.7071));
          float westWeight=(1.-smoothstep(.34,.5,westEdge))
                           *smoothstep(.34,.79,southwest)*smoothstep(.1,.53,-normal.z);
          wallWeight*=1.-westWeight;
          wall=(wall*wallWeight+west*westWeight)/max(.001,wallWeight+westWeight);
          wallWeight+=westWeight;
          float contrast=dot(wall,vec3(.33,.96,.33));
          baked=mix(baked,vec3(.064,.26,.46)+vec3(.53,.44,.32)*direct,.61*wallWeight);
          baked+=wallWeight*vec3(1.,.94,.82)*contrast*(.66+.35*direct);
          baked+=vec3(.72,.93,1.)*(.44+.14*direct+.105*steep)*stone*(1.-.35*ice)*(1.-.58*wallWeight);
          // Retain the blue skylight in the deepest crevices.
          baked=max(baked,vec3(.006,.078,.18));
          // The western foothills sit in the shadow of the cloud bank.
          float foothills=(1.-smoothstep(3.25,4.55,pos.z))*(1.-smoothstep(-.45,.10,pos.y));
          baked=mix(baked,baked*vec3(.25,.38,.43)+vec3(.01,.11,.17),foothills);
          light=mix(light,baked,coverage*reliefWeight);
        }
        float fog=smoothstep(4.4,11.,strength)*.73;
        // Distant ridges share the blue haze at the base of the cloud bank.
        float humid=texture(vapor,vec3(pos.xz*.145-time*.002,.45+pos.y*.23)).r;
        fog+=smoothstep(5.,8.,strength)*min(.42,humid*.72)*(1.-fog);
        float edge=smoothstep(6.,8.95,max(abs(pos.x),abs(pos.z-5.)));
        light=mix(light,vec3(.53,.745,.895),max(fog,edge));
        light=mix(light,light*vec3(.30,.53,.74)+vec3(.025,.12,.15),occluded);
        light=mix(light,vec3(.46,.665,.82),smoothstep(4.3,5.7,strength)*occluded*.75);
        rock=mix(light,base,photoWeight);
      }
      vec3 delta=pos-origin;
      color=vec4(weather(rock,normalize(delta),length(delta)),1.);
    }
    return;
  }
  if(pass==2){color=vec4(.78,.92,.97,strength);return;}
  vec3 layer=texture(understory,uv).rgb;
  float edge=(layer.g*255.-128.)/23.;
  vec3 base=texture(albedo,uv).rgb;
  if(id==0){
    // The canopy contains only stationary foliage. Where a blade moves
    // away, reveal shaded light sampled outside all nine silhouettes.
    vec3 shade=vec3(.68,1.,.81)*layer.b;
    vec3 background=mix(base,shade,smoothstep(-1.75,-.18,edge));
    color=vec4(software?background:mist(background),1.);
    return;
  }
  ivec2 size=textureSize(understory,0);
  ivec2 at=clamp(ivec2(uv*vec2(size)),ivec2(0),size-1);
  int owner=1+(int(round(texelFetch(understory,at,0).r*255.))/24);
  float feather=clamp(fwidth(edge)*.56,.28,1.35);
  float coverage=smoothstep(-feather,feather,edge);
  if(owner!=id||coverage<=0.)discard;
  vec3 material=texture(field,uv).rgb;
  color=vec4(software?base:mist(forest(base,material)),coverage);
}`;function a(e){let t=new Map,n=e.querySelector(`output`),r=[[0,0,5],[1.25,.21,3.65],[3.45,.73,4.5]],[i,a,o]=r[0],s=i,c=a,l=o,u=(e,t,n)=>Math.max(t,Math.min(n,e));function d(t,n,r=1){i+=t,a=u(a+n,-.09,1.06),o=u(o*r,2.65,6.8),e.classList.add(`touched`)}function f(e){let[t,n,s]=r[e];i+=Math.atan2(Math.sin(t-i),Math.cos(t-i)),a=n,o=s}let p=!1;function m(){p=!1,t.clear(),[i,a,o]=r[0],s=i,c=a,l=o,e.classList.remove(`touched`,`moving`)}e.onpointerdown=n=>{n.target!==e||n.button!==0||(t.set(n.pointerId,{x:n.clientX,y:n.clientY}),e.setPointerCapture(n.pointerId),e.classList.add(`moving`))},e.onpointermove=n=>{let r=t.get(n.pointerId);if(!r)return;let i=n.clientX,a=n.clientY,o=[...t.values()].find(e=>e!==r);if(o){let e=Math.hypot(r.x-o.x,r.y-o.y);d(0,0,Math.max(e,10)/Math.max(10,Math.hypot(i-o.x,a-o.y)))}else d((r.x-i)*Math.PI*1.5/e.clientWidth,(a-r.y)*1.7/e.clientHeight);r.x=i,r.y=a},e.onlostpointercapture=n=>{t.delete(n.pointerId),t.size||e.classList.remove(`moving`)},e.onwheel=e=>{e.preventDefault(),d(0,0,Math.exp(u(e.deltaY*(e.deltaMode?16:1),-170,170)*.0018))},e.onkeydown=e=>{let t={ArrowLeft:[-.2,0],ArrowRight:[.2,0],ArrowUp:[0,.1],ArrowDown:[0,-.1],"+":[0,0,.83],"-":[0,0,1.2]}[e.key];t&&(e.preventDefault(),d(t[0],t[1],t[2])),e.key===`Home`&&(e.preventDefault(),f(0))},e.querySelectorAll(`[data-view]`).forEach(t=>{t.onclick=()=>{let n=t.dataset.view;n===`in`||n===`out`?d(0,0,n===`in`?.8:1.25):(f(Number(n)),e.classList.add(`touched`))}});let h=new Float32Array(4);return{reset:m,get returning(){return p},home(){p=!0,f(0),t.clear()},step(r,u,d){e.open&&(p=!1),p&&Math.abs(i-s)+Math.abs(a-c)+Math.abs(o-l)<.002&&m();let f=u?1:1-Math.exp(-r*(t.size?36:e.open?8:12));s+=(i-s)*f,c+=(a-c)*f,l+=(o-l)*f;let g=String((Math.round(s*180/Math.PI)%360+360)%360).padStart(3,`0`)+`°`;return e.open&&n.value!==g&&(n.value=g),h[0]=s,h[1]=c,h[2]=l,h[3]=d,h}}}function o(e){let t=e.querySelector(`button`),n=new AbortController,{signal:r}=n,i=null,a=0,o=0,s=0,c=0,l=!1,u=!1,d=0,f=1,p=null;function m(e){if(p){p.start===null&&(e=Math.max(e,performance.now()),p.start=e-1e3/30);let{start:t,from:n,target:r}=p,i=Math.max(0,e-t),a=e=>Math.max(0,1-e/360)**3;d=r?i<570?r+(n-r)*Math.max(0,1-i/220)**3:r*a(i-570):n*a(i),i>=(r?930:360)&&(p=null)}return d}function h(){let t=i;i=null,l=!1,e.classList.remove(`dragging`),t!==null&&e.hasPointerCapture(t)&&e.releasePointerCapture(t),window.removeEventListener(`pointermove`,_),window.removeEventListener(`pointerup`,v),window.removeEventListener(`pointercancel`,y)}function g(){i!==null&&(u=!0),h(),p=null,d=0}function _(t){if(t.pointerId!==i)return;let n=t.clientX-a,r=t.clientY-o,f=n;if(!l){if(Math.max(Math.abs(n),Math.abs(r))<s)return;if(Math.abs(n)<1.5*Math.abs(r)){u=!0,h();return}l=!0,u=!0,p=null,e.setPointerCapture(t.pointerId),e.classList.add(`dragging`),f-=Math.sign(n)*s}a=t.clientX,d=Math.max(-1,Math.min(1,d+f/c))}function v(e){e.pointerId===i&&(l&&(p={start:performance.now(),from:d,target:0}),h())}function y(e){e.pointerId===i&&g()}window.addEventListener(`pointerdown`,e=>{i!==null&&e.pointerId!==i&&g()},{capture:!0,signal:r}),e.addEventListener(`pointerdown`,t=>{e.hidden||!t.isPrimary||t.button!==0||i!==null||(i=t.pointerId,u=!1,a=t.clientX,o=t.clientY,c=Math.min(180,Math.max(80,innerWidth/4)),s=t.pointerType===`mouse`?6:10,window.addEventListener(`pointermove`,_,{passive:!0}),window.addEventListener(`pointerup`,v),window.addEventListener(`pointercancel`,y))},{signal:r}),e.addEventListener(`lostpointercapture`,t=>{t.target===e&&y(t)},{signal:r});function b(t){i!==null||e.hidden||(p={start:null,from:d,target:t},f=-t)}t.addEventListener(`click`,e=>{(!u||e.detail===0)&&b(f),u=!1},{signal:r}),t.addEventListener(`keydown`,e=>{e.key!==`ArrowLeft`&&e.key!==`ArrowRight`||(e.preventDefault(),e.repeat||b(e.key===`ArrowLeft`?-1:1))},{signal:r}),window.addEventListener(`keydown`,e=>{e.key===`Escape`&&(i!==null||p)&&g()},{signal:r});for(let e of[`blur`,`resize`,`hashchange`])window.addEventListener(e,g,{signal:r});function x(){g(),n.abort()}return window.addEventListener(`pagehide`,e=>{e.persisted?g():x()},{signal:r}),{sample:m,setEnabled(n){n!==!e.hidden&&(n||(g(),document.activeElement===t&&document.querySelector(`.quiet-link`)?.focus({preventScroll:!0})),e.hidden=!n)},reset:g,destroy:x}}var s=document.querySelector(`.scene-drag`),c=s?o(s):void 0,l=document.querySelector(`#flight`),u=document.documentElement,d=document.querySelectorAll(`[data-mode]`),f=document.querySelector(`#motion`),p=matchMedia(`(prefers-reduced-motion: reduce)`),m=!1;try{m=localStorage.getItem(`paused`)===`true`}catch{}function h(e,t){try{localStorage.setItem(e,t)}catch{}}var g=document.querySelector(`#alpine`),_=g?a(g):void 0,v=document.querySelector(`#explore-mountains`),y=!1;async function b(e){let a=e.createProgram();for(let[t,n]of[[e.VERTEX_SHADER,r],[e.FRAGMENT_SHADER,i]]){let r=e.createShader(t);e.shaderSource(r,n),e.compileShader(r),e.attachShader(a,r),e.deleteShader(r)}let o=e.getExtension(`KHR_parallel_shader_compile`);for(e.linkProgram(a);o&&!e.isContextLost()&&!e.getProgramParameter(a,o.COMPLETION_STATUS_KHR);)await new Promise(requestAnimationFrame);if(!e.getProgramParameter(a,e.LINK_STATUS))throw Error(e.getProgramInfoLog(a)+` `+e.getAttachedShaders(a)?.map(t=>e.getShaderInfoLog(t)).join(` `));e.useProgram(a);let s=t=>e.getUniformLocation(a,t),c=s(`parallax`),u=s(`time`),d=s(`scale`),f=s(`pass`),h=s(`sway`),g=e.getExtension(`WEBGL_debug_renderer_info`),v=!!g&&/swiftshader|llvmpipe|software rasterizer/i.test(e.getParameter(g.UNMASKED_RENDERER_WEBGL)),y=v||innerWidth<800||matchMedia(`(pointer: coarse)`).matches,b=s(`samples`),x=e.getExtension(`EXT_texture_filter_anisotropic`),C=x?Math.min(4,e.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT)):1,w=new Map,T=[`albedo`,`field`,`flow`,`vapor`,`slopes`,`relief`,`exposure`,`strata`,`wisps`,`southWall`,`understory`],E=e=>e===2||e===3||e===8;T.forEach((t,n)=>e.uniform1i(s(t),n)),e.uniform1i(s(`software`),Number(v)),e.uniform1i(s(`samples`),v?2:y?4:8),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.NONE);function D(t,n){let r=w.get(t);if(r)return r;let i=new Image;i.decoding=`async`,i.src=`/assets/scenes/`+t;let a=i.decode().then(()=>{if(e.isContextLost())throw Error(`Lost WebGL context`);let t=e.createTexture(),r=E(n)?e.TEXTURE_3D:e.TEXTURE_2D;if(e.activeTexture(e.TEXTURE0+n),e.bindTexture(r,t),E(n)){let t=n===8?32:64;e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,t),e.texImage3D(r,0,e.RGBA8,i.width,t,i.height/t,0,e.RGBA,e.UNSIGNED_BYTE,i),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.texParameteri(r,e.TEXTURE_MIN_FILTER,e.LINEAR)}else{let t=n===0||n===5||n===7||n===9,a=t?1+Math.floor(Math.log2(Math.max(i.width,i.height))):1;e.texStorage2D(r,a,e.RGBA8,i.width,i.height),e.texSubImage2D(r,0,0,0,e.RGBA,e.UNSIGNED_BYTE,i);for(let t of[e.TEXTURE_WRAP_S,e.TEXTURE_WRAP_T])e.texParameteri(r,t,n===7?e.REPEAT:e.CLAMP_TO_EDGE);t?(x&&!y&&e.texParameterf(r,x.TEXTURE_MAX_ANISOTROPY_EXT,C),e.generateMipmap(r),e.texParameteri(r,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR)):(e.texParameteri(r,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(r,e.TEXTURE_MAG_FILTER,e.LINEAR))}return t}).catch(e=>{throw w.delete(t),e});return w.set(t,a),a}function O({vertices:t,indices:n}){let r=e.createVertexArray();return e.bindVertexArray(r),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,t,e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,4,e.FLOAT,!1,16,0),e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ELEMENT_ARRAY_BUFFER,n,e.STATIC_DRAW),e.bindVertexArray(null),{vao:r,count:n.length}}let A=new Map,j=new Float32Array(20),M=new Float32Array(20),N=0;function P(t){let n=Math.max(0,Math.min(5,N+t));n!==N&&(N=n,e.uniform1i(b,v?2:Math.max(2,(y?4:8)-N*2)))}function F(t,n){let r=l.clientWidth,i=l.clientHeight;if(!r||!i)return;let a=Math.min(devicePixelRatio,v?1:n?2.25:t?2.5:y?1.35:1.5,Math.sqrt((v?25e4:n?y?165e4:36e5:t?y?17e5:4e6:y?75e4:22e5)/(r*i)))*.86**Math.max(0,N-1);return(l.width!==Math.round(r*a)||l.height!==Math.round(i*a))&&(l.width=Math.round(r*a),l.height=Math.round(i*a),e.viewport(0,0,l.width,l.height)),{w:r,h:i}}let I=s(`reliefWeight`),L=s(`cameraOrbit`),R=new Float32Array([0,0,5,1]);e.enable(e.DEPTH_TEST),e.blendFunc(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA);async function z(r){let i=matchMedia(`(max-width:799px),(pointer:coarse)`).matches,a=r?i||e.getParameter(e.MAX_TEXTURE_SIZE)<3840?`foliage-compact.webp`:`foliage-large.webp`:i?`light-small.webp`:`light-still.webp`,o=r?[a,`canopy.png`,null,`vapor.png`]:[a,`range.png`,`air.png`,`vapor.png`,`slopes.png`,null,null,null,`wisps.png`];r&&(o[T.indexOf(`understory`)]=`understory.png`);let s=await Promise.all(o.map((e,t)=>e?D(e,t):null)),l=0;!r&&e.getParameter(e.MAX_TEXTURE_SIZE)>=3200&&Promise.all([D(`relief.webp`,5),D(`exposure.png`,6),D(`strata.webp`,7),D(`aconcagua.webp`,9)]).then(([e,t,n,r])=>{s[5]=e,s[6]=t,s[7]=n,s[9]=r,(m||p.matches)&&S&&S(k,0)}).catch(e=>console.warn(`Using base terrain shading`,e)),A.has(r)||A.set(r,O(n(r,y)));let g=A.get(r);return(n,i,a=0)=>{let o=F(!!S||!!_?.returning,r);if(!o)return;let{w:v,h:y}=o;s.forEach((t,n)=>{t&&(e.activeTexture(e.TEXTURE0+n),e.bindTexture(E(n)?e.TEXTURE_3D:e.TEXTURE_2D,t))});let b=m||p.matches;r||(s[5]&&(l=b?1:Math.min(1,l+i*3)),e.uniform1f(I,l),e.uniform4fv(L,_?.step(i,b,v/y)??R));let x=(r?3887/2591:3556/2423)*y/v,C=r?1.012:1.045;e.uniform2f(d,C*Math.max(1,x),C*Math.max(1,1/x));let w=r?Math.min(29,v*.049):Math.min(39,v*.06);if(e.uniform1f(c,2*w*a/v),e.uniform1f(u,n),e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT),r){for(let e=1;e<=t.length;e++){let r=n*1.35+t[e-1],a=.06*Math.sin(r)+.024*Math.sin(n*2.3+e*.63),o=.025*Math.cos(r)+.014*Math.sin(n*2.8+e*1.7);for(let t=0;t<3;t++)for(let t=0;t<2;t++){let n=2*e+t;M[n]+=((t===0?a:o)-(4+e%4)*j[n]-2.4*M[n])*i/3,j[n]+=M[n]*i/3}}e.uniform2fv(h,j),e.enable(e.BLEND)}e.uniform1i(f,Number(r)),e.bindVertexArray(g.vao),e.drawElements(e.TRIANGLES,g.count,e.UNSIGNED_INT,0),e.bindVertexArray(null),r&&(e.depthMask(!1),e.uniform1i(f,2),e.drawArrays(e.LINES,0,2*Math.min(N?700:1800,Math.round(v*y/670))),e.depthMask(!0),e.disable(e.BLEND))}}return{prepare:z,adjust:P}}var x,S,C=0,w=0,T,E=0,D=0,O=0,k=0,A=0,j=u.dataset.scene||`light`;function M(){f.hidden=!T||p.matches,f.classList.toggle(`paused`,m),f.textContent=(m?`Play`:`Pause`)+` · `+(u.dataset.scene===`dark`?`Rainforest`:`Mountain flight`)}function N(e){if(p.matches){z(j);return}if(!T&&!S||m||document.hidden)return;let t=e-O,n=S||_?.returning||u.dataset.scene===`dark`,r=1e3/(n?60:30);if(e>=w-1){w=Math.max(w+r,e+1);let i=Math.min(.066,t/1e3);k+=i,(S??T)?.(k,i,c?.sample(e)),O=e;let a=!(n&&Math.abs(t-1e3/30)<1.2)&&t>(n?25:54);A=a?A+1:Math.max(0,A-1),C=a?0:C+1,A>9&&(x?.adjust(1),A=0),C>=240&&(x?.adjust(-1),C=0)}D=requestAnimationFrame(N)}var P=!1,F=0;function I(){let e=!!T&&!P&&!m&&!p.matches&&!document.hidden;c?.setEnabled(e&&j===`light`),v&&(v.hidden=P||j!==`light`||!x||!T&&!p.matches)}function L(){I(),cancelAnimationFrame(D),O=performance.now(),w=O+1e3/(S||_?.returning||u.dataset.scene===`dark`?60:30),(!F||S)&&!m&&(T||S)&&!p.matches&&!document.hidden&&(D=requestAnimationFrame(N))}var R;async function z(e,t=!1){g?.open&&g.close(),S=void 0,_?.reset();let n=++E;P=!0,I(),j=e,t||d.forEach(t=>t.setAttribute(`aria-pressed`,String(t.dataset.mode===e)));let r=e===`dark`,i;try{p.matches||(i=await x?.prepare(r))}catch(e){console.warn(`Static background`,e)}if(n!==E)return;function a(){n===E&&(T=p.matches?void 0:i,u.dataset.scene=e,d.forEach(t=>t.setAttribute(`aria-pressed`,String(t.dataset.mode===e))),document.querySelector(`meta[name="theme-color"]`)?.setAttribute(`content`,r?`#09271e`:`#d6efff`),l.hidden=!T,T?.(k,0),M(),L())}if(t&&c&&!m&&T?.(k,0),R?.skipTransition(),!t||p.matches)a();else if(document.startViewTransition)R=document.startViewTransition(a),await R.finished;else{if(await document.body.animate([{opacity:1},{opacity:.15}],{duration:180,fill:`forwards`}).finished.then(e=>e.cancel()),n!==E)return;a(),await document.body.animate([{opacity:.15},{opacity:1}],{duration:240}).finished}n===E&&(P=!1,I())}var B=0;async function V(){let e=++B;try{let t=l.getContext(`webgl2`,{antialias:!1,powerPreference:`low-power`}),n=t?await b(t):void 0;if(e!==B)return;x=n}catch(e){console.warn(e),x=void 0}z(j)}l.addEventListener(`webglcontextlost`,e=>{e.preventDefault(),B++,x=void 0,z(j)}),l.addEventListener(`webglcontextrestored`,V),d.forEach(e=>e.onclick=()=>{let t=e.dataset.mode;t!==j&&(h(`scene`,t),z(t,!0))}),document.querySelector(`.modes`).hidden=!1,f.onclick=()=>{m=!m,h(`paused`,String(m)),M(),L(),m&&c&&T?.(k,0)},p.addEventListener(`change`,()=>z(j)),document.addEventListener(`visibilitychange`,L);var H=matchMedia(`(pointer: coarse)`);if(window.addEventListener(`scroll`,()=>{!H.matches||!T||m||S||(cancelAnimationFrame(D),clearTimeout(F),F=window.setTimeout(()=>{F=0,L()},150))},{passive:!0}),new ResizeObserver(()=>{m&&!S&&T?.(k,0)}).observe(l),v&&g&&_){let e=v.querySelector(`span`);async function t(){if(!x||!v||v.hidden||y||!g||g.open||j!==`light`)return;let t=E;y=!0;try{let n=T??await x.prepare(!1);if(t!==E||v.hidden)return;S=n,A=C=0,g.showModal(),l.hidden=!1,S(k,0,c?.sample(performance.now())),L(),e.textContent=`Explore mountains`}catch(t){console.warn(`Could not open mountains`,t),e.textContent=`Retry mountains`}finally{y=!1}}function n(){!S||!m&&!p.matches||r||(r=!0,requestAnimationFrame(()=>{r=!1,S?.(k,0)}))}let r=!1;for(let e of[`click`,`pointermove`,`pointerup`,`pointercancel`,`wheel`,`keydown`])g.addEventListener(e,n);window.addEventListener(`resize`,n),v.onclick=t,document.addEventListener(`click`,e=>{if(v.hidden||!(e.target instanceof Element)||window.getSelection()?.toString())return;let n=e.target.matches(`.landing,.main-content,.home-page,.scene-slot,.hero`),r=(e.clientX<innerWidth*.29||e.clientX>innerWidth*.71)&&e.target.matches(`.hero h1,.hero p,.hero span`);(n||r)&&t()}),g.querySelector(`.leave`).onclick=()=>g.close(),g.onclose=()=>{g.open||(S=void 0,_.home(),(m||p.matches)&&_.reset(),A=C=0,l.hidden=!T,T?.(k,0),L())}}V();var U=document.querySelector(`.scene-note`);U?.addEventListener(`toggle`,()=>{U.open&&U.scrollIntoView({block:`nearest`,behavior:p.matches?`instant`:`smooth`})});