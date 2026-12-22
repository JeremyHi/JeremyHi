export const vertex=`#version 300 es
precision highp float;
precision highp int;
layout(location=0) in vec4 data;
uniform int pass;
uniform sampler2D field;
uniform vec2 scale, sway[10];
uniform float time, parallax;
out vec2 uv;
out vec3 pos;
out float strength;
flat out int id;
float hash(float i){return fract(sin(i*17.319)*39817.731);}
void main(){
  uv=data.xy;
  id=int(data.z);
  strength=data.w;
  vec2 ndc=(uv-.5)*vec2(2.,-2.);
  vec3 f=textureLod(field,uv,0.).rgb;
  if(pass==0){
    // Calibrated off-axis projection of five ridge surfaces. Distances
    // increase behind a crest and vary with the recovered rock relief.
    float depth=.18+.45*data.z+1.3*f.g+.19*data.w*f.b;
    float z=5.6/depth;
    pos=vec3(ndc*z,z);
    float a=time*.25;
    // Track the middle snow line. Adjust focal length to hold its
    // apparent size while the camera moves through the valley.
    vec3 camera=vec3(.045*sin(a),.014*sin(a*1.35),.055*sin(a*.82));
    // Follow part of the lateral traverse so the ridge drifts across
    // the frame and nearby terrain passes faster than the skyline.
    vec3 eye=pos-camera;
    float focus=2.82;
    float lens=(focus-camera.z)/focus;
    vec2 aim=camera.xy*vec2(.40,.55)/(focus-camera.z);
    gl_Position=vec4((eye.xy+eye.z*aim)*lens*scale,eye.z-2.,eye.z);
    // Reserve the automatic flight's travel before shifting the eye.
    // The closest possible terrain is 5.6 / (0.18 + 4*.45 + 1.3 + .19).
    float nearZ=1.61-camera.z;
    float room=scale.x*lens*((1.-abs(camera.x)/nearZ)+abs(aim.x))-1.002;
    float limit=max(0.,room)/(1./nearZ-.2);
    gl_Position.x+=clamp(parallax,-limit,limit)*(1.-eye.z*.2);
  }else if(pass==1){
    // Local curvature across the fingers and the blade midrib.
    float z=id==0?5.:3.8-1.75*f.g-.16*f.b+.12*data.w*data.w;
    pos=vec3(ndc*z,z);
    // The petiole stays fixed. Flexible tips trail the main bend.
    float flex=data.w*data.w;
    vec2 angle=sway[id]*data.w;
    angle.y+=.003*flex*sin(time*3.1+data.z*1.7-data.w*2.);
    pos.xy+=angle*z;
    pos.z+=angle.y*.97+data.w*.003*sin(time*2.1+data.z*5.+uv.x*29.);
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
}`
export const fragment=`#version 300 es
precision highp float;
precision highp int;
precision highp sampler3D;
uniform int pass;
uniform float time;
uniform sampler2D albedo,field;
uniform sampler3D flow,vapor;
uniform int samples;
uniform bool software;
in vec2 uv;
in vec3 pos;
in float strength;
flat in int id;
out vec4 color;

vec3 alpine(vec3 base,vec3 material){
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

void main(){
  if(pass==2){color=vec4(.78,.92,.97,strength);return;}
  vec3 m=texture(field,uv).rgb;
  vec3 base=texture(albedo,uv).rgb;
  if(pass==0){
    color=vec4(alpine(base,m),1.);
  }else if(software){
    // Keep blade motion and rain, but skip per-pixel mist and refraction.
    if(id!=0 && abs(m.r*255.-float(id)*24.)>2.)discard;
    color=vec4(base*(id==0 && m.r>.02?.88:1.),1.);
  }else if(id==0){
    color=vec4(mist(base*(m.r>.02?.88:1.)),1.);
  }else{
    if(abs(m.r*255.-float(id)*24.)>2.)discard;
    color=vec4(mist(forest(base,m)),1.);
  }
}`
