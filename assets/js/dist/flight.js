var e=[[99,87,415,439,269,109],[367,291,735,664,465,312],[51,282,354,682,199,362],[583,39,911,347,670,111],[389,0,865,290,638,5],[649,180,1023,682,982,278],[0,0,268,188,0,24],[745,19,1023,208,1017,102],[622,254,1023,682,1003,393]],t=e.map(([e,t,n,r])=>(e+n)/(2*1024)*2.4-(t+r)/(2*683)*.5),n=[[[0,0],[1024,0]],[[0,251],[106,298],[180,281],[220,253],[267,219],[302,207],[354,282],[410,314],[520,342],[645,303],[754,332],[884,348],[1024,357]],[[0,344],[91,306],[195,344],[262,322],[368,330],[415,313],[498,354],[543,370],[646,302],[704,317],[791,326],[831,366],[918,346],[1024,355]],[[0,397],[88,424],[140,444],[207,412],[265,428],[371,404],[412,416],[464,457],[527,504],[594,521],[635,519],[679,552],[758,558],[854,608],[1024,590]],[[0,600],[125,560],[190,489],[268,434],[310,426],[364,531],[419,553],[492,601],[560,681],[620,716],[1024,720]]];function r(e,t){let n=1;for(;n<e.length-1&&e[n][0]<t;)n++;let[r,i]=e[n-1],[a,o]=e[n];return i+(o-i)*(t-r)/(a-r)}function i(t,i){let a=[],o=[];function s(e,t,n){let r=a.length/4;for(let i=0;i<=t;i++)for(let s=0;s<=e;s++){a.push(...n(s/e,i/t));let c=r+i*(e+1)+s;s<e&&i<t&&o.push(c,c+1,c+e+1,c+e+1,c+1,c+e+2)}}return t?(s(10,8,(e,t)=>[e,t,0,0]),e.forEach(([e,t,n,r,a,o],c)=>{let l=n-e+10,u=r-t+10,d=i?9:6;s(Math.ceil(l/d),Math.ceil(u/d),(n,r)=>{let i=e-5+n*l,s=t-5+r*u;return[i/1024,s/683,c+1,Math.min(1,Math.hypot(i-a,s-o)/Math.max(l,u))]})})):n.forEach((e,t)=>{s(i?160:288,i?40:68,(i,a)=>{let o=r(e,i*1024),s=t===n.length-1?730:r(n[t+1],i*1024)+30;return[i,(o+a*Math.max(5,s-o))/698,t,a]})}),{vertices:new Float32Array(a),indices:new Uint32Array(o)}}var a=`#version 300 es
precision highp float;
precision highp int;
layout(location=0) in vec4 data;
uniform int pass;
uniform sampler2D field;
uniform vec2 scale, sway[10];
uniform float time;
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
}`,o=`#version 300 es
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
}`,s=document.querySelector(`#flight`),c=document.documentElement,l=document.querySelectorAll(`[data-mode]`),u=document.querySelector(`#motion`),d=matchMedia(`(prefers-reduced-motion: reduce)`),f=!1;try{f=localStorage.getItem(`paused`)===`true`}catch{}function p(e,t){try{localStorage.setItem(e,t)}catch{}}function m(e){let n=e.createProgram();for(let[t,r]of[[e.VERTEX_SHADER,a],[e.FRAGMENT_SHADER,o]]){let i=e.createShader(t);e.shaderSource(i,r),e.compileShader(i),e.attachShader(n,i),e.deleteShader(i)}if(e.linkProgram(n),!e.getProgramParameter(n,e.LINK_STATUS))throw Error(e.getProgramInfoLog(n)+` `+e.getAttachedShaders(n)?.map(t=>e.getShaderInfoLog(t)).join(` `));e.useProgram(n);let r=t=>e.getUniformLocation(n,t),c=r(`time`),l=r(`scale`),u=r(`pass`),d=r(`sway`),f=e.getExtension(`WEBGL_debug_renderer_info`),p=!!f&&/swiftshader|llvmpipe|software rasterizer/i.test(e.getParameter(f.UNMASKED_RENDERER_WEBGL)),m=p||innerWidth<800||matchMedia(`(pointer: coarse)`).matches,h=new Map;[`albedo`,`field`,`flow`,`vapor`].forEach((t,n)=>e.uniform1i(r(t),n)),e.uniform1i(r(`software`),Number(p)),e.uniform1i(r(`samples`),p?2:m?4:8),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.NONE);function g(t,n){let r=h.get(t);if(r)return r;let i=new Image;i.src=`/assets/scenes/`+t;let a=i.decode().then(()=>{let r=e.createTexture(),a=n>=2?e.TEXTURE_3D:e.TEXTURE_2D;if(e.activeTexture(e.TEXTURE0+n),e.bindTexture(a,r),n>=2)e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,64),e.texImage3D(a,0,e.RGBA8,i.width,64,i.height/64,0,e.RGBA,e.UNSIGNED_BYTE,i),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.texParameteri(a,e.TEXTURE_MIN_FILTER,e.LINEAR);else{e.texImage2D(a,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,i);for(let t of[e.TEXTURE_WRAP_S,e.TEXTURE_WRAP_T])e.texParameteri(a,t,e.CLAMP_TO_EDGE);if(n===0)e.generateMipmap(a),e.texParameteri(a,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR);else{let n=t===`canopy.png`?e.NEAREST:e.LINEAR;e.texParameteri(a,e.TEXTURE_MIN_FILTER,n),e.texParameteri(a,e.TEXTURE_MAG_FILTER,n)}}return r});return h.set(t,a),a}function _(t){let{vertices:n,indices:r}=i(t,m),a=e.createVertexArray();return e.bindVertexArray(a),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,n,e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,4,e.FLOAT,!1,16,0),e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ELEMENT_ARRAY_BUFFER,r,e.STATIC_DRAW),e.bindVertexArray(null),{vao:a,count:r.length}}let v=new Map,y=new Float32Array(20),b=new Float32Array(20),x=p?25e4:m?75e4:22e5,S=p?1:m?1.35:1.5;function C(){S=Math.max(.72,S*.85)}e.enable(e.DEPTH_TEST),e.blendFunc(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA);async function w(n){let r=(n?`dark`:`light`)+(m?`-small.webp`:`-still.webp`),i=n?[r,`canopy.png`,null,`vapor.png`]:[r,`range.png`,`air.png`,`vapor.png`],a=await Promise.all(i.map((e,t)=>e?g(e,t):null));v.has(n)||v.set(n,_(n));let o=v.get(n);return(r,i)=>{let f=innerWidth,p=innerHeight,m=Math.min(devicePixelRatio,S,Math.sqrt(x/(f*p)));(s.width!==Math.round(f*m)||s.height!==Math.round(p*m))&&(s.width=Math.round(f*m),s.height=Math.round(p*m),e.viewport(0,0,s.width,s.height)),a.forEach((t,n)=>{t&&(e.activeTexture(e.TEXTURE0+n),e.bindTexture(n>=2?e.TEXTURE_3D:e.TEXTURE_2D,t))});let h=(n?3887/2591:3556/2423)*p/f,g=n?1.012:1.045;if(e.uniform2f(l,g*Math.max(1,h),g*Math.max(1,1/h)),e.uniform1f(c,r),e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT),n){for(let e=1;e<=t.length;e++){let n=r*1.35+t[e-1],a=.06*Math.sin(n)+.024*Math.sin(r*2.3+e*.63),o=.025*Math.cos(n)+.014*Math.sin(r*2.8+e*1.7);for(let t=0;t<3;t++)for(let t=0;t<2;t++){let n=2*e+t;b[n]+=((t===0?a:o)-(4+e%4)*y[n]-2.4*b[n])*i/3,y[n]+=b[n]*i/3}}e.uniform2fv(d,y)}e.uniform1i(u,Number(n)),e.bindVertexArray(o.vao),e.drawElements(e.TRIANGLES,o.count,e.UNSIGNED_INT,0),e.bindVertexArray(null),n&&(e.enable(e.BLEND),e.depthMask(!1),e.uniform1i(u,2),e.drawArrays(e.LINES,0,2*Math.min(1800,Math.round(f*p/670))),e.depthMask(!0),e.disable(e.BLEND))}}return{prepare:w,lowerResolution:C}}var h,g,_=0,v=0,y=0,b=0,x=0,S=c.dataset.scene||`light`;function C(){u.hidden=!g||d.matches,u.classList.toggle(`paused`,f),u.textContent=(f?`Play`:`Pause`)+` · `+(c.dataset.scene===`dark`?`Rainforest`:`Mountain flight`)}function w(e){if(d.matches){D(S);return}if(!g||f||document.hidden)return;let t=e-y;if(t>=31){let n=Math.min(.066,t/1e3);b+=n,g(b,n),y=e,x=t>54?x+1:Math.max(0,x-1),x>12&&(h?.lowerResolution(),x=0)}v=requestAnimationFrame(w)}function T(){cancelAnimationFrame(v),y=performance.now(),!f&&g&&!d.matches&&!document.hidden&&(v=requestAnimationFrame(w))}var E;async function D(e,t=!1){let n=++_;S=e,t||l.forEach(t=>t.setAttribute(`aria-pressed`,String(t.dataset.mode===e)));let r=e===`dark`,i;try{d.matches||(i=await h?.prepare(r))}catch(e){console.warn(`Static background`,e)}if(n!==_)return;function a(){n===_&&(g=d.matches?void 0:i,c.dataset.scene=e,l.forEach(t=>t.setAttribute(`aria-pressed`,String(t.dataset.mode===e))),document.querySelector(`meta[name="theme-color"]`)?.setAttribute(`content`,r?`#09271e`:`#d6efff`),s.hidden=!g,g?.(b,0),C(),T())}if(E?.skipTransition(),!t||d.matches){a();return}if(document.startViewTransition)E=document.startViewTransition(a);else{if(await document.body.animate([{opacity:1},{opacity:.15}],{duration:180,fill:`forwards`}).finished.then(e=>e.cancel()),n!==_)return;a(),document.body.animate([{opacity:.15},{opacity:1}],{duration:240})}}function O(){try{let e=s.getContext(`webgl2`,{antialias:!1,powerPreference:`low-power`});h=e?m(e):void 0}catch(e){console.warn(e),h=void 0}D(S)}s.addEventListener(`webglcontextlost`,e=>{e.preventDefault(),h=void 0,D(S)}),s.addEventListener(`webglcontextrestored`,O),l.forEach(e=>e.onclick=()=>{let t=e.dataset.mode;t!==S&&(p(`scene`,t),D(t,!0))}),document.querySelector(`.modes`).hidden=!1,u.onclick=()=>{f=!f,p(`paused`,String(f)),C(),T()},d.addEventListener(`change`,()=>D(S)),document.addEventListener(`visibilitychange`,T),window.addEventListener(`resize`,()=>{f&&g?.(b,0)}),O();var k=document.querySelector(`.scene-note`);k?.addEventListener(`toggle`,()=>{k.open&&k.scrollIntoView({block:`nearest`,behavior:d.matches?`instant`:`smooth`})});