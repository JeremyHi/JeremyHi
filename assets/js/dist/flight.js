var e=[[99,87,415,439,269,109],[367,291,735,664,465,312],[51,282,354,682,199,362],[583,39,911,347,670,111],[389,0,865,290,638,5],[649,180,1023,682,982,278],[0,0,268,188,0,24],[745,19,1023,208,1017,102],[622,254,1023,682,1003,393]],t=[[[0,0],[1024,0]],[[0,251],[106,298],[180,281],[220,253],[267,219],[302,207],[354,282],[410,314],[520,342],[645,303],[754,332],[884,348],[1024,357]],[[0,344],[91,306],[195,344],[262,322],[368,330],[415,313],[498,354],[543,370],[646,302],[704,317],[791,326],[831,366],[918,346],[1024,355]],[[0,397],[88,424],[140,444],[207,412],[265,428],[371,404],[412,416],[464,457],[527,504],[594,521],[635,519],[679,552],[758,558],[854,608],[1024,590]],[[0,600],[125,560],[190,489],[268,434],[310,426],[364,531],[419,553],[492,601],[560,681],[620,716],[1024,720]]];function n(e,t){let n=1;for(;n<e.length-1&&e[n][0]<t;)n++;let[r,i]=e[n-1],[a,o]=e[n];return i+(o-i)*(t-r)/(a-r)}function r(r,i){let a=[],o=[];function s(e,t,n){let r=a.length/4;for(let i=0;i<=t;i++)for(let s=0;s<=e;s++){a.push(...n(s/e,i/t));let c=r+i*(e+1)+s;s<e&&i<t&&o.push(c,c+1,c+e+1,c+e+1,c+1,c+e+2)}}return r?(s(10,8,(e,t)=>[e,t,0,0]),e.forEach(([e,t,n,r,a,o],c)=>{let l=n-e+10,u=r-t+10,d=i?9:6;s(Math.ceil(l/d),Math.ceil(u/d),(n,r)=>{let i=e-5+n*l,s=t-5+r*u;return[i/1024,s/683,c+1,Math.min(1,Math.hypot(i-a,s-o)/Math.max(l,u))]})})):t.forEach((e,r)=>{s(i?160:288,i?40:68,(i,a)=>{let o=n(e,i*1024),s=r===t.length-1?730:n(t[r+1],i*1024)+30;return[i,(o+a*Math.max(5,s-o))/698,r,a]})}),{vertices:new Float32Array(a),indices:new Uint32Array(o)}}var i=`#version 300 es
precision highp float;
precision highp int;
layout(location=0) in vec4 data;
uniform int pass;
uniform sampler2D field;
uniform vec2 scale, sway[10];
uniform float time, framing;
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
    float a=time*.183;
    // Track the middle snow line. Adjust focal length to hold its
    // apparent size while the camera moves through the valley.
    vec3 camera=framing*vec3(.019*sin(a),.006*sin(a*1.6),.032*sin(a*.82));
    vec3 eye=pos-camera;
    float focus=2.82;
    float lens=(focus-camera.z)/focus;
    vec2 aim=camera.xy/(focus-camera.z);
    gl_Position=vec4((eye.xy+eye.z*aim)*lens*scale,eye.z-2.,eye.z);
  }else if(pass==1){
    // Local curvature across the fingers and the blade midrib.
    float z=id==0?5.:3.8-1.75*f.g-.16*f.b+.12*data.w*data.w;
    pos=vec3(ndc*z,z);
    vec2 angle=sway[id]*data.w;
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
}`,a=`#version 300 es
precision highp float;
precision highp int;
precision highp sampler3D;
uniform int pass;
uniform float time;
uniform sampler2D albedo,field;
uniform sampler3D flow,vapor;
uniform int samples;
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
  vec2 speed=(vec2(.017,-.001)+(wind.gb-.5)*.022)*(.62+material.g);
  float phase=fract(time/11.+.25);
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
  }else if(id==0){
    color=vec4(mist(base*(m.r>.02?.88:1.)),1.);
  }else{
    if(abs(m.r*255.-float(id)*24.)>2.)discard;
    color=vec4(mist(forest(base,m)),1.);
  }
}`,o=document.querySelector(`#flight`),s=document.documentElement,c=document.querySelectorAll(`[data-mode]`),l=document.querySelector(`#motion`),u=matchMedia(`(prefers-reduced-motion: reduce)`),d=!1;try{d=localStorage.getItem(`paused`)===`true`}catch{}function f(e,t){try{localStorage.setItem(e,t)}catch{}}function p(e){let t=e.createProgram();for(let[n,r]of[[e.VERTEX_SHADER,i],[e.FRAGMENT_SHADER,a]]){let i=e.createShader(n);e.shaderSource(i,r),e.compileShader(i),e.attachShader(t,i),e.deleteShader(i)}if(e.linkProgram(t),!e.getProgramParameter(t,e.LINK_STATUS))throw Error(e.getProgramInfoLog(t)+` `+e.getAttachedShaders(t)?.map(t=>e.getShaderInfoLog(t)).join(` `));e.useProgram(t);let n=n=>e.getUniformLocation(t,n),s=n(`framing`),c=n(`time`),l=n(`scale`),u=n(`pass`),d=n(`sway`),f=innerWidth<800||matchMedia(`(pointer: coarse)`).matches,p=new Map;[`albedo`,`field`,`flow`,`vapor`].forEach((t,r)=>e.uniform1i(n(t),r)),e.uniform1i(n(`samples`),f?4:8),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.NONE);function m(t,n){let r=p.get(t);if(r)return r;let i=new Image;i.src=`/assets/scenes/`+t;let a=i.decode().then(()=>{let r=e.createTexture(),a=n>=2?e.TEXTURE_3D:e.TEXTURE_2D;if(e.activeTexture(e.TEXTURE0+n),e.bindTexture(a,r),n>=2)e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,64),e.texImage3D(a,0,e.RGBA8,i.width,64,i.height/64,0,e.RGBA,e.UNSIGNED_BYTE,i),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.texParameteri(a,e.TEXTURE_MIN_FILTER,e.LINEAR);else{e.texImage2D(a,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,i);for(let t of[e.TEXTURE_WRAP_S,e.TEXTURE_WRAP_T])e.texParameteri(a,t,e.CLAMP_TO_EDGE);if(n===0)e.generateMipmap(a),e.texParameteri(a,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR);else{let n=t===`canopy.png`?e.NEAREST:e.LINEAR;e.texParameteri(a,e.TEXTURE_MIN_FILTER,n),e.texParameteri(a,e.TEXTURE_MAG_FILTER,n)}}return r});return p.set(t,a),a}function h(t){let{vertices:n,indices:i}=r(t,f),a=e.createVertexArray();return e.bindVertexArray(a),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,n,e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,4,e.FLOAT,!1,16,0),e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ELEMENT_ARRAY_BUFFER,i,e.STATIC_DRAW),e.bindVertexArray(null),{vao:a,count:i.length}}let g=new Map,_=new Float32Array(20),v=new Float32Array(20),y=f?1.35:1.5;function b(){y=Math.max(.72,y*.85)}e.enable(e.DEPTH_TEST),e.blendFunc(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA);async function x(t){let n=(t?`dark`:`light`)+(f?`-small.webp`:`-still.webp`),r=t?[n,`canopy.png`,null,`vapor.png`]:[n,`range.png`,`air.png`,`vapor.png`],i=await Promise.all(r.map((e,t)=>e?m(e,t):null));g.has(t)||g.set(t,h(t));let a=g.get(t);return(n,r)=>{let p=innerWidth,m=innerHeight,h=Math.min(devicePixelRatio,y,Math.sqrt((f?75e4:22e5)/(p*m)));(o.width!==Math.round(p*h)||o.height!==Math.round(m*h))&&(o.width=Math.round(p*h),o.height=Math.round(m*h),e.viewport(0,0,o.width,o.height)),i.forEach((t,n)=>{t&&(e.activeTexture(e.TEXTURE0+n),e.bindTexture(n>=2?e.TEXTURE_3D:e.TEXTURE_2D,t))});let g=(t?3887/2591:3556/2423)*m/p,b=t?1.012:1.022;if(e.uniform1f(s,Math.min(1,p/m)),e.uniform2f(l,b*Math.max(1,g),b*Math.max(1,1/g)),e.uniform1f(c,n),e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT),t){for(let e=0;e<3;e++)for(let e=2;e<20;e++){let t=.014*Math.sin(n*1.11+e*.63)+.006*Math.sin(n*2.7+e*3.1);v[e]+=(t-(4+e%4)*_[e]-2.4*v[e])*r/3,_[e]+=v[e]*r/3}e.uniform2fv(d,_)}e.uniform1i(u,Number(t)),e.bindVertexArray(a.vao),e.drawElements(e.TRIANGLES,a.count,e.UNSIGNED_INT,0),e.bindVertexArray(null),t&&(e.enable(e.BLEND),e.depthMask(!1),e.uniform1i(u,2),e.drawArrays(e.LINES,0,2*Math.min(1800,Math.round(p*m/670))),e.depthMask(!0),e.disable(e.BLEND))}}return{prepare:x,lowerResolution:b}}var m,h,g=0,_=0,v=0,y=0,b=0,x=s.dataset.scene||`light`;function S(){l.hidden=!h||u.matches,l.classList.toggle(`paused`,d),l.textContent=(d?`Play`:`Pause`)+` · `+(s.dataset.scene===`dark`?`Rainforest`:`Mountain flight`)}function C(e){if(u.matches){E(x);return}if(!h||d||document.hidden)return;let t=e-v;if(t>=31){let n=Math.min(.066,t/1e3);y+=n,h(y,n),v=e,b=t>54?b+1:Math.max(0,b-1),b>12&&(m?.lowerResolution(),b=0)}_=requestAnimationFrame(C)}function w(){cancelAnimationFrame(_),v=performance.now(),!d&&h&&!u.matches&&!document.hidden&&(_=requestAnimationFrame(C))}var T;async function E(e,t=!1){let n=++g;x=e,t||c.forEach(t=>t.setAttribute(`aria-pressed`,String(t.dataset.mode===e)));let r=e===`dark`,i;try{u.matches||(i=await m?.prepare(r))}catch(e){console.warn(`Static background`,e)}if(n!==g)return;function a(){n===g&&(h=u.matches?void 0:i,s.dataset.scene=e,c.forEach(t=>t.setAttribute(`aria-pressed`,String(t.dataset.mode===e))),document.querySelector(`meta[name="theme-color"]`)?.setAttribute(`content`,r?`#09271e`:`#d6efff`),o.hidden=!h,h?.(y,0),S(),w())}if(T?.skipTransition(),!t||u.matches){a();return}if(document.startViewTransition)T=document.startViewTransition(a);else{if(await document.body.animate([{opacity:1},{opacity:.15}],{duration:180,fill:`forwards`}).finished.then(e=>e.cancel()),n!==g)return;a(),document.body.animate([{opacity:.15},{opacity:1}],{duration:240})}}function D(){try{let e=o.getContext(`webgl2`,{antialias:!1,powerPreference:`low-power`});m=e?p(e):void 0}catch(e){console.warn(e),m=void 0}E(x)}o.addEventListener(`webglcontextlost`,e=>{e.preventDefault(),m=void 0,E(x)}),o.addEventListener(`webglcontextrestored`,D),c.forEach(e=>e.onclick=()=>{let t=e.dataset.mode;t!==x&&(f(`scene`,t),E(t,!0))}),document.querySelector(`.modes`).hidden=!1,l.onclick=()=>{d=!d,f(`paused`,String(d)),S(),w()},u.addEventListener(`change`,()=>E(x)),document.addEventListener(`visibilitychange`,w),window.addEventListener(`resize`,()=>{d&&h?.(y,0)}),D();