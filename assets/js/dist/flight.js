var e=[[99,87,415,439,269,109],[367,291,735,664,465,312],[51,282,354,682,199,362],[583,39,911,347,670,111],[389,0,865,290,638,5],[649,180,1023,682,982,278],[0,0,268,188,0,24],[745,19,1023,208,1017,102],[622,254,1023,682,1003,393]],t=e.map(([e,t,n,r])=>(e+n)/(2*1024)*2.4-(t+r)/(2*683)*.5),n=[[[0,0],[1024,0]],[[0,251],[106,298],[180,281],[220,253],[267,219],[302,207],[354,282],[410,314],[520,342],[645,303],[754,332],[884,348],[1024,357]],[[0,344],[91,306],[195,344],[262,322],[368,330],[415,313],[498,354],[543,370],[646,302],[704,317],[791,326],[831,366],[918,346],[1024,355]],[[0,397],[88,424],[140,444],[207,412],[265,428],[371,404],[412,416],[464,457],[527,504],[594,521],[635,519],[679,552],[758,558],[854,608],[1024,590]],[[0,600],[125,560],[190,489],[268,434],[310,426],[364,531],[419,553],[492,601],[560,681],[620,716],[1024,720]]];function r(e,t){let n=1;for(;n<e.length-1&&e[n][0]<t;)n++;let[r,i]=e[n-1],[a,o]=e[n];return i+(o-i)*(t-r)/(a-r)}function i(t,i){let a=[],o=[];function s(e,t,n){let r=a.length/4;for(let i=0;i<=t;i++)for(let s=0;s<=e;s++){a.push(...n(s/e,i/t));let c=r+i*(e+1)+s;s<e&&i<t&&o.push(c,c+1,c+e+1,c+e+1,c+1,c+e+2)}}return t?(s(10,8,(e,t)=>[e,t,0,0]),e.forEach(([e,t,n,r,a,o],c)=>{let l=n-e+10,u=r-t+10,d=i?9:6;s(Math.ceil(l/d),Math.ceil(u/d),(n,r)=>{let i=e-5+n*l,s=t-5+r*u;return[i/1024,s/683,c+1,Math.min(1,Math.hypot(i-a,s-o)/Math.max(l,u))]})})):n.forEach((e,t)=>{s(i?160:288,i?40:68,(i,a)=>{let o=r(e,i*1024),s=t===n.length-1?730:r(n[t+1],i*1024)+30;return[i,(o+a*Math.max(5,s-o))/698,t,a]})}),{vertices:new Float32Array(a),indices:new Uint32Array(o)}}var a=`#version 300 es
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
}`;function s(e){let t=e.querySelector(`button`),n=new AbortController,{signal:r}=n,i=null,a=0,o=0,s=0,c=0,l=!1,u=!1,d=0,f=1,p=null;function m(e){if(p){let{start:t,from:n,target:r}=p,i=Math.max(0,e-t),a=e=>Math.max(0,1-e/360)**3;d=r?i<570?r+(n-r)*Math.max(0,1-i/220)**3:r*a(i-570):n*a(i),i>=(r?930:360)&&(p=null)}return d}function h(){let t=i;i=null,l=!1,e.classList.remove(`dragging`),t!==null&&e.hasPointerCapture(t)&&e.releasePointerCapture(t),window.removeEventListener(`pointermove`,_),window.removeEventListener(`pointerup`,v),window.removeEventListener(`pointercancel`,y)}function g(){i!==null&&(u=!0),h(),p=null,d=0}function _(t){if(t.pointerId!==i)return;let n=t.clientX-a,r=t.clientY-o,f=n;if(!l){if(Math.max(Math.abs(n),Math.abs(r))<s)return;if(Math.abs(n)<1.5*Math.abs(r)){u=!0,h();return}l=!0,u=!0,p=null,e.setPointerCapture(t.pointerId),e.classList.add(`dragging`),f-=Math.sign(n)*s}a=t.clientX,d=Math.max(-1,Math.min(1,d+f/c))}function v(e){e.pointerId===i&&(l&&(p={start:performance.now(),from:d,target:0}),h())}function y(e){e.pointerId===i&&g()}window.addEventListener(`pointerdown`,e=>{i!==null&&e.pointerId!==i&&g()},{capture:!0,signal:r}),e.addEventListener(`pointerdown`,t=>{e.hidden||!t.isPrimary||t.button!==0||i!==null||(i=t.pointerId,u=!1,a=t.clientX,o=t.clientY,c=Math.min(180,Math.max(80,innerWidth/4)),s=t.pointerType===`mouse`?6:10,window.addEventListener(`pointermove`,_,{passive:!0}),window.addEventListener(`pointerup`,v),window.addEventListener(`pointercancel`,y))},{signal:r}),e.addEventListener(`lostpointercapture`,t=>{t.target===e&&y(t)},{signal:r});function b(t){i!==null||e.hidden||(p={start:performance.now(),from:d,target:t},f=-t)}t.addEventListener(`click`,e=>{(!u||e.detail===0)&&b(f),u=!1},{signal:r}),t.addEventListener(`keydown`,e=>{e.key!==`ArrowLeft`&&e.key!==`ArrowRight`||(e.preventDefault(),e.repeat||b(e.key===`ArrowLeft`?-1:1))},{signal:r}),window.addEventListener(`keydown`,e=>{e.key===`Escape`&&(i!==null||p)&&g()},{signal:r});for(let e of[`blur`,`resize`,`hashchange`])window.addEventListener(e,g,{signal:r});function x(){g(),n.abort()}return window.addEventListener(`pagehide`,e=>{e.persisted?g():x()},{signal:r}),{sample:m,setEnabled(n){n!==!e.hidden&&(n||(g(),document.activeElement===t&&document.querySelector(`.quiet-link`)?.focus({preventScroll:!0})),e.hidden=!n)},reset:g,destroy:x}}function c(){if(!window.location.hash)return null;let e;try{e=decodeURIComponent(window.location.hash.slice(1))}catch{return null}let t=document.getElementById(e);return t?.classList.contains(`project`)?t:null}function l(){let e=c();if(!e)return;let t=e.querySelector(`details[data-project-details]`);t&&f(t,!0,!1),requestAnimationFrame(()=>e.scrollIntoView({block:`start`,behavior:`auto`}))}var u=matchMedia(`(prefers-reduced-motion: reduce)`),d=new WeakMap;function f(e,t,n=!0){let r=e.querySelector(`.project-detail-body`),i=e.open?r.getBoundingClientRect().height:0,a=e.open?getComputedStyle(r).opacity:`0`;if(d.get(e)?.cancel(),d.delete(e),e.classList.remove(`closing`),!n||u.matches||!r.animate){e.open=t;return}e.open=!0,e.classList.toggle(`closing`,!t);let o=r.animate([{height:i+`px`,opacity:a},{height:(t?r.scrollHeight:0)+`px`,opacity:Number(t)}],{duration:t?260:190,easing:`cubic-bezier(.22,.7,.25,1)`});d.set(e,o),o.onfinish=()=>{d.get(e)===o&&(d.delete(e),e.open=t,e.classList.remove(`closing`))}}function p(){for(let e of document.querySelectorAll(`details[data-project-details]`))e.querySelector(`summary`).addEventListener(`click`,t=>{t.preventDefault(),f(e,!e.open||e.classList.contains(`closing`))});l()}window.addEventListener(`hashchange`,l);function m(){for(let e of document.querySelectorAll(`[data-copy-link], [data-copy-address]`)){let t=e instanceof HTMLAnchorElement,n=[...e.childNodes],r=t?e.href:e.dataset.copyAddress,i=e.closest(`article, section`)?.querySelector(`h2,.project-name`)?.textContent.trim()||`email`;e.hidden=!1,e.setAttribute(`aria-label`,t?`Copy link for `+i:`Copy `+i+` address`);function a(){e.replaceChildren(...n),e.removeAttribute(`data-copied`)}let o=document.createElement(`span`);o.className=`visually-hidden`,o.setAttribute(`role`,`status`),e.after(o);let s,c;e.addEventListener(`click`,async n=>{if(!(t&&(n.ctrlKey||n.metaKey||n.shiftKey||n.altKey))&&(n.preventDefault(),!e.hasAttribute(`aria-busy`))){e.setAttribute(`aria-busy`,`true`),clearTimeout(s),c?.remove(),o.textContent=``;try{await navigator.clipboard.writeText(r),e.dataset.copied=``,e.textContent=t||i===`email`?`✓`:`Copied ✓`,o.textContent=i+(t?` link copied`:` address copied`),s=window.setTimeout(a,1800)}catch{a();let n=document.createElement(`input`);c=n,n.className=`manual-copy`,n.readOnly=!0,n.value=r,n.setAttribute(`aria-label`,`Copy manually`),t?e.after(n):e.parentElement.after(n),o.textContent=`Automatic copy unavailable. Copy the selected text manually.`,n.focus(),n.select(),n.addEventListener(`keydown`,t=>{t.key===`Escape`&&(n.remove(),e.focus())})}finally{e.removeAttribute(`aria-busy`)}}})}}var h=new Set([`/`,`/work/`,`/contact/`,`/socials/`,`/crypto/`]),g=matchMedia(`(prefers-reduced-motion: reduce)`),_=document.querySelector(`#shell`),v=`title,link[rel=canonical],meta[name=description],meta[property^="og:"],meta[name^="twitter:"],script[type="application/ld+json"]`;function y(){p(),m();let e=document.querySelector(`.scene-note`);e?.addEventListener(`toggle`,()=>{e.open&&e.scrollIntoView({block:`nearest`,behavior:g.matches?`instant`:`smooth`})})}function b(e){let t=location.pathname,n,r=new Map([[t,document.documentElement.outerHTML]]);y();async function i(i,a){n?.abort();let o=n=new AbortController;try{let n=r.get(i.pathname);if(!n){let e=await fetch(i.pathname,{signal:o.signal});if(!e.ok||e.redirected)throw Error(`Use regular navigation`);if(n=await e.text(),o.signal.aborted)return;r.set(i.pathname,n)}let s=new DOMParser().parseFromString(n,`text/html`),c=s.querySelector(`main`);if(!c||!s.querySelector(`#shell`))throw Error(`No shared layout`);a||history.pushState(null,``,i),t=i.pathname,document.head.querySelectorAll(v).forEach(e=>e.remove()),document.head.append(...s.head.querySelectorAll(v)),_.classList.toggle(`landing`,t===`/`),_.querySelector(`main`).replaceWith(c);let l=s.querySelector(`nav a[aria-current]`)?.getAttribute(`href`);_.querySelectorAll(`nav a`).forEach(e=>{l&&l===e.getAttribute(`href`)?e.setAttribute(`aria-current`,`page`):e.removeAttribute(`aria-current`)}),document.querySelector(`.scene-note`)?.remove();let u=s.querySelector(`.scene-note`);u&&_.after(u),e(),y();let d=document.getElementById(i.hash.slice(1));d?d.scrollIntoView():a||scrollTo(0,0),(d?.querySelector(`summary`)??d??c).focus({preventScroll:!0}),!g.matches&&c.animate&&c.animate([{opacity:.3,transform:`translateY(5px)`},{opacity:1,transform:`none`}],{duration:230,easing:`ease-out`})}catch{o.signal.aborted||location.assign(i.href)}}document.addEventListener(`click`,e=>{if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||!(e.target instanceof Element))return;let r=e.target.closest(`a`);if(!(r instanceof HTMLAnchorElement)||r.target||r.hasAttribute(`download`))return;let a=new URL(r.href);a.origin!==location.origin||a.search||!h.has(a.pathname)||(n?.abort(),a.pathname!==t&&(e.preventDefault(),i(a,!1)))}),window.addEventListener(`popstate`,()=>{n?.abort(),t!==location.pathname&&i(new URL(location.href),!0)})}var x,S=!1,C=document.querySelector(`#flight`),w=document.documentElement,T=document.querySelectorAll(`[data-mode]`),E=document.querySelector(`#motion`),D=matchMedia(`(prefers-reduced-motion: reduce)`),O=!1;try{O=localStorage.getItem(`paused`)===`true`}catch{}function k(e,t){try{localStorage.setItem(e,t)}catch{}}function A(e){let n=e.createProgram();for(let[t,r]of[[e.VERTEX_SHADER,a],[e.FRAGMENT_SHADER,o]]){let i=e.createShader(t);e.shaderSource(i,r),e.compileShader(i),e.attachShader(n,i),e.deleteShader(i)}if(e.linkProgram(n),!e.getProgramParameter(n,e.LINK_STATUS))throw Error(e.getProgramInfoLog(n)+` `+e.getAttachedShaders(n)?.map(t=>e.getShaderInfoLog(t)).join(` `));e.useProgram(n);let r=t=>e.getUniformLocation(n,t),s=r(`parallax`),c=r(`time`),l=r(`scale`),u=r(`pass`),d=r(`sway`),f=e.getExtension(`WEBGL_debug_renderer_info`),p=!!f&&/swiftshader|llvmpipe|software rasterizer/i.test(e.getParameter(f.UNMASKED_RENDERER_WEBGL)),m=p||innerWidth<800||matchMedia(`(pointer: coarse)`).matches,h=new Map;[`albedo`,`field`,`flow`,`vapor`].forEach((t,n)=>e.uniform1i(r(t),n)),e.uniform1i(r(`software`),Number(p)),e.uniform1i(r(`samples`),p?2:m?4:8),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.NONE);function g(t,n){let r=h.get(t);if(r)return r;let i=new Image;i.src=`/assets/scenes/`+t;let a=i.decode().then(()=>{let r=e.createTexture(),a=n>=2?e.TEXTURE_3D:e.TEXTURE_2D;if(e.activeTexture(e.TEXTURE0+n),e.bindTexture(a,r),n>=2)e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,64),e.texImage3D(a,0,e.RGBA8,i.width,64,i.height/64,0,e.RGBA,e.UNSIGNED_BYTE,i),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.texParameteri(a,e.TEXTURE_MIN_FILTER,e.LINEAR);else{e.texImage2D(a,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,i);for(let t of[e.TEXTURE_WRAP_S,e.TEXTURE_WRAP_T])e.texParameteri(a,t,e.CLAMP_TO_EDGE);if(n===0)e.generateMipmap(a),e.texParameteri(a,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR);else{let n=t===`canopy.png`?e.NEAREST:e.LINEAR;e.texParameteri(a,e.TEXTURE_MIN_FILTER,n),e.texParameteri(a,e.TEXTURE_MAG_FILTER,n)}}return r});return h.set(t,a),a}function _(t){let{vertices:n,indices:r}=i(t,m),a=e.createVertexArray();return e.bindVertexArray(a),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,n,e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,4,e.FLOAT,!1,16,0),e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ELEMENT_ARRAY_BUFFER,r,e.STATIC_DRAW),e.bindVertexArray(null),{vao:a,count:r.length}}let v=new Map,y=new Float32Array(20),b=new Float32Array(20),x=p?25e4:m?75e4:22e5,S=p?1:m?1.35:1.5;function w(){S=Math.max(.72,S*.85)}e.enable(e.DEPTH_TEST),e.blendFunc(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA);async function T(n){let r=(n?`dark`:`light`)+(m?`-small.webp`:`-still.webp`),i=n?[r,`canopy.png`,null,`vapor.png`]:[r,`range.png`,`air.png`,`vapor.png`],a=await Promise.all(i.map((e,t)=>e?g(e,t):null));v.has(n)||v.set(n,_(n));let o=v.get(n);return(r,i,f=0)=>{let p=innerWidth,m=innerHeight,h=Math.min(devicePixelRatio,S,Math.sqrt(x/(p*m)));(C.width!==Math.round(p*h)||C.height!==Math.round(m*h))&&(C.width=Math.round(p*h),C.height=Math.round(m*h),e.viewport(0,0,C.width,C.height)),a.forEach((t,n)=>{t&&(e.activeTexture(e.TEXTURE0+n),e.bindTexture(n>=2?e.TEXTURE_3D:e.TEXTURE_2D,t))});let g=(n?3887/2591:3556/2423)*m/p,_=n?1.012:1.045;e.uniform2f(l,_*Math.max(1,g),_*Math.max(1,1/g));let v=n?Math.min(29,p*.049):Math.min(39,p*.06);if(e.uniform1f(s,2*v*f/p),e.uniform1f(c,r),e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT),n){for(let e=1;e<=t.length;e++){let n=r*1.35+t[e-1],a=.06*Math.sin(n)+.024*Math.sin(r*2.3+e*.63),o=.025*Math.cos(n)+.014*Math.sin(r*2.8+e*1.7);for(let t=0;t<3;t++)for(let t=0;t<2;t++){let n=2*e+t;b[n]+=((t===0?a:o)-(4+e%4)*y[n]-2.4*b[n])*i/3,y[n]+=b[n]*i/3}}e.uniform2fv(d,y)}e.uniform1i(u,Number(n)),e.bindVertexArray(o.vao),e.drawElements(e.TRIANGLES,o.count,e.UNSIGNED_INT,0),e.bindVertexArray(null),n&&(e.enable(e.BLEND),e.depthMask(!1),e.uniform1i(u,2),e.drawArrays(e.LINES,0,2*Math.min(1800,Math.round(p*m/670))),e.depthMask(!0),e.disable(e.BLEND))}}return{prepare:T,lowerResolution:w}}var j,M,N=0,P=0,F=0,I=0,L=0,R=w.dataset.scene||`light`;function z(){E.hidden=!M||D.matches,E.classList.toggle(`paused`,O),E.textContent=(O?`Play`:`Pause`)+` · `+(w.dataset.scene===`dark`?`Rainforest`:`Mountain flight`)}function B(e){if(D.matches){G(R);return}if(!M||O||document.hidden)return;let t=e-F;if(t>=31){let n=Math.min(.066,t/1e3)*(S?.72:1);I+=n,M(I,n,x?.sample(e)),F=e,L=t>54?L+1:Math.max(0,L-1),L>12&&(j?.lowerResolution(),L=0)}P=requestAnimationFrame(B)}var V=!1;function H(){x?.setEnabled(!!M&&!V&&!O&&!D.matches&&!document.hidden)}function U(){H(),cancelAnimationFrame(P),F=performance.now(),!O&&M&&!D.matches&&!document.hidden&&(P=requestAnimationFrame(B))}var W;async function G(e,t=!1){let n=++N;V=!0,H(),R=e,t||T.forEach(t=>t.setAttribute(`aria-pressed`,String(t.dataset.mode===e)));let r=e===`dark`,i;try{D.matches||(i=await j?.prepare(r))}catch(e){console.warn(`Static background`,e)}if(n!==N)return;function a(){n===N&&(M=D.matches?void 0:i,w.dataset.scene=e,T.forEach(t=>t.setAttribute(`aria-pressed`,String(t.dataset.mode===e))),document.querySelector(`meta[name="theme-color"]`)?.setAttribute(`content`,r?`#09271e`:`#d6efff`),C.hidden=!M,M?.(I,0),z(),U())}if(t&&x&&!O&&M?.(I,0),W?.skipTransition(),!t||D.matches)a();else if(document.startViewTransition)W=document.startViewTransition(a),await W.finished;else{if(await document.body.animate([{opacity:1},{opacity:.15}],{duration:180,fill:`forwards`}).finished.then(e=>e.cancel()),n!==N)return;a(),await document.body.animate([{opacity:.15},{opacity:1}],{duration:240}).finished}n===N&&(V=!1,H())}function K(){try{let e=C.getContext(`webgl2`,{antialias:!1,powerPreference:`low-power`});j=e?A(e):void 0}catch(e){console.warn(e),j=void 0}G(R)}C.addEventListener(`webglcontextlost`,e=>{e.preventDefault(),j=void 0,G(R)}),C.addEventListener(`webglcontextrestored`,K),T.forEach(e=>e.onclick=()=>{let t=e.dataset.mode;t!==R&&(k(`scene`,t),G(t,!0))}),document.querySelector(`.modes`).hidden=!1,E.onclick=()=>{O=!O,k(`paused`,String(O)),z(),U(),O&&x&&M?.(I,0)},D.addEventListener(`change`,()=>G(R)),document.addEventListener(`visibilitychange`,U),window.addEventListener(`resize`,()=>{O&&M?.(I,0)});function q(){x?.destroy();let e=document.querySelector(`.scene-drag`);x=e?s(e):void 0,S=!!document.querySelector(`.work`),H()}q(),b(q),K();