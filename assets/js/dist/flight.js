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
}`;function s(e){let t=e.querySelector(`button`),n=new AbortController,{signal:r}=n,i=null,a=0,o=0,s=0,c=0,l=!1,u=!1,d=0,f=1,p=null;function m(e){if(p){let{start:t,from:n,target:r}=p,i=Math.max(0,e-t),a=e=>Math.max(0,1-e/360)**3;d=r?i<570?r+(n-r)*Math.max(0,1-i/220)**3:r*a(i-570):n*a(i),i>=(r?930:360)&&(p=null)}return d}function h(){let t=i;i=null,l=!1,e.classList.remove(`dragging`),t!==null&&e.hasPointerCapture(t)&&e.releasePointerCapture(t),window.removeEventListener(`pointermove`,_),window.removeEventListener(`pointerup`,v),window.removeEventListener(`pointercancel`,y)}function g(){i!==null&&(u=!0),h(),p=null,d=0}function _(t){if(t.pointerId!==i)return;let n=t.clientX-a,r=t.clientY-o,f=n;if(!l){if(Math.max(Math.abs(n),Math.abs(r))<s)return;if(Math.abs(n)<1.5*Math.abs(r)){u=!0,h();return}l=!0,u=!0,p=null,e.setPointerCapture(t.pointerId),e.classList.add(`dragging`),f-=Math.sign(n)*s}a=t.clientX,d=Math.max(-1,Math.min(1,d+f/c))}function v(e){e.pointerId===i&&(l&&(p={start:performance.now(),from:d,target:0}),h())}function y(e){e.pointerId===i&&g()}window.addEventListener(`pointerdown`,e=>{i!==null&&e.pointerId!==i&&g()},{capture:!0,signal:r}),e.addEventListener(`pointerdown`,t=>{e.hidden||!t.isPrimary||t.button!==0||i!==null||(i=t.pointerId,u=!1,a=t.clientX,o=t.clientY,c=Math.min(180,Math.max(80,innerWidth/4)),s=t.pointerType===`mouse`?6:10,window.addEventListener(`pointermove`,_,{passive:!0}),window.addEventListener(`pointerup`,v),window.addEventListener(`pointercancel`,y))},{signal:r}),e.addEventListener(`lostpointercapture`,t=>{t.target===e&&y(t)},{signal:r});function b(t){i!==null||e.hidden||(p={start:performance.now(),from:d,target:t},f=-t)}t.addEventListener(`click`,e=>{(!u||e.detail===0)&&b(f),u=!1},{signal:r}),t.addEventListener(`keydown`,e=>{e.key!==`ArrowLeft`&&e.key!==`ArrowRight`||(e.preventDefault(),e.repeat||b(e.key===`ArrowLeft`?-1:1))},{signal:r}),window.addEventListener(`keydown`,e=>{e.key===`Escape`&&(i!==null||p)&&g()},{signal:r});for(let e of[`blur`,`resize`,`hashchange`])window.addEventListener(e,g,{signal:r});function x(){g(),n.abort()}return window.addEventListener(`pagehide`,e=>{e.persisted?g():x()},{signal:r}),{sample:m,setEnabled(n){n!==!e.hidden&&(n||(g(),document.activeElement===t&&document.querySelector(`.quiet-link`)?.focus({preventScroll:!0})),e.hidden=!n)},reset:g,destroy:x}}var c=document.querySelector(`.scene-drag`),l=c?s(c):void 0,u=document.querySelector(`#flight`),d=document.documentElement,f=document.querySelectorAll(`[data-mode]`),p=document.querySelector(`#motion`),m=matchMedia(`(prefers-reduced-motion: reduce)`),h=!1;try{h=localStorage.getItem(`paused`)===`true`}catch{}function g(e,t){try{localStorage.setItem(e,t)}catch{}}function _(e){let n=e.createProgram();for(let[t,r]of[[e.VERTEX_SHADER,a],[e.FRAGMENT_SHADER,o]]){let i=e.createShader(t);e.shaderSource(i,r),e.compileShader(i),e.attachShader(n,i),e.deleteShader(i)}if(e.linkProgram(n),!e.getProgramParameter(n,e.LINK_STATUS))throw Error(e.getProgramInfoLog(n)+` `+e.getAttachedShaders(n)?.map(t=>e.getShaderInfoLog(t)).join(` `));e.useProgram(n);let r=t=>e.getUniformLocation(n,t),s=r(`parallax`),c=r(`time`),l=r(`scale`),d=r(`pass`),f=r(`sway`),p=e.getExtension(`WEBGL_debug_renderer_info`),m=!!p&&/swiftshader|llvmpipe|software rasterizer/i.test(e.getParameter(p.UNMASKED_RENDERER_WEBGL)),h=m||innerWidth<800||matchMedia(`(pointer: coarse)`).matches,g=new Map;[`albedo`,`field`,`flow`,`vapor`].forEach((t,n)=>e.uniform1i(r(t),n)),e.uniform1i(r(`software`),Number(m)),e.uniform1i(r(`samples`),m?2:h?4:8),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.NONE);function _(t,n){let r=g.get(t);if(r)return r;let i=new Image;i.src=`/assets/scenes/`+t;let a=i.decode().then(()=>{let r=e.createTexture(),a=n>=2?e.TEXTURE_3D:e.TEXTURE_2D;if(e.activeTexture(e.TEXTURE0+n),e.bindTexture(a,r),n>=2)e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,64),e.texImage3D(a,0,e.RGBA8,i.width,64,i.height/64,0,e.RGBA,e.UNSIGNED_BYTE,i),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.texParameteri(a,e.TEXTURE_MIN_FILTER,e.LINEAR);else{e.texImage2D(a,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,i);for(let t of[e.TEXTURE_WRAP_S,e.TEXTURE_WRAP_T])e.texParameteri(a,t,e.CLAMP_TO_EDGE);if(n===0)e.generateMipmap(a),e.texParameteri(a,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR);else{let n=t===`canopy.png`?e.NEAREST:e.LINEAR;e.texParameteri(a,e.TEXTURE_MIN_FILTER,n),e.texParameteri(a,e.TEXTURE_MAG_FILTER,n)}}return r});return g.set(t,a),a}function v(t){let{vertices:n,indices:r}=i(t,h),a=e.createVertexArray();return e.bindVertexArray(a),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,n,e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,4,e.FLOAT,!1,16,0),e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ELEMENT_ARRAY_BUFFER,r,e.STATIC_DRAW),e.bindVertexArray(null),{vao:a,count:r.length}}let y=new Map,b=new Float32Array(20),x=new Float32Array(20),S=m?25e4:h?75e4:22e5,C=m?1:h?1.35:1.5;function w(){C=Math.max(.72,C*.85)}e.enable(e.DEPTH_TEST),e.blendFunc(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA);async function T(n){let r=(n?`dark`:`light`)+(h?`-small.webp`:`-still.webp`),i=n?[r,`canopy.png`,null,`vapor.png`]:[r,`range.png`,`air.png`,`vapor.png`],a=await Promise.all(i.map((e,t)=>e?_(e,t):null));y.has(n)||y.set(n,v(n));let o=y.get(n);return(r,i,p=0)=>{let m=u.clientWidth,h=u.clientHeight;if(!m||!h)return;let g=Math.min(devicePixelRatio,C,Math.sqrt(S/(m*h)));(u.width!==Math.round(m*g)||u.height!==Math.round(h*g))&&(u.width=Math.round(m*g),u.height=Math.round(h*g),e.viewport(0,0,u.width,u.height)),a.forEach((t,n)=>{t&&(e.activeTexture(e.TEXTURE0+n),e.bindTexture(n>=2?e.TEXTURE_3D:e.TEXTURE_2D,t))});let _=(n?3887/2591:3556/2423)*h/m,v=n?1.012:1.045;e.uniform2f(l,v*Math.max(1,_),v*Math.max(1,1/_));let y=n?Math.min(29,m*.049):Math.min(39,m*.06);if(e.uniform1f(s,2*y*p/m),e.uniform1f(c,r),e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT),n){for(let e=1;e<=t.length;e++){let n=r*1.35+t[e-1],a=.06*Math.sin(n)+.024*Math.sin(r*2.3+e*.63),o=.025*Math.cos(n)+.014*Math.sin(r*2.8+e*1.7);for(let t=0;t<3;t++)for(let t=0;t<2;t++){let n=2*e+t;x[n]+=((t===0?a:o)-(4+e%4)*b[n]-2.4*x[n])*i/3,b[n]+=x[n]*i/3}}e.uniform2fv(f,b)}e.uniform1i(d,Number(n)),e.bindVertexArray(o.vao),e.drawElements(e.TRIANGLES,o.count,e.UNSIGNED_INT,0),e.bindVertexArray(null),n&&(e.enable(e.BLEND),e.depthMask(!1),e.uniform1i(d,2),e.drawArrays(e.LINES,0,2*Math.min(1800,Math.round(m*h/670))),e.depthMask(!0),e.disable(e.BLEND))}}return{prepare:T,lowerResolution:w}}var v,y,b=0,x=0,S=0,C=0,w=0,T=d.dataset.scene||`light`;function E(){p.hidden=!y||m.matches,p.classList.toggle(`paused`,h),p.textContent=(h?`Play`:`Pause`)+` · `+(d.dataset.scene===`dark`?`Rainforest`:`Mountain flight`)}function D(e){if(m.matches){N(T);return}if(!y||h||document.hidden)return;let t=e-S;if(t>=31){let n=Math.min(.066,t/1e3);C+=n,y(C,n,l?.sample(e)),S=e,w=t>54?w+1:Math.max(0,w-1),w>12&&(v?.lowerResolution(),w=0)}x=requestAnimationFrame(D)}var O=!1,k=0;function A(){l?.setEnabled(!!y&&!O&&!h&&!m.matches&&!document.hidden)}function j(){A(),cancelAnimationFrame(x),S=performance.now(),!k&&!h&&y&&!m.matches&&!document.hidden&&(x=requestAnimationFrame(D))}var M;async function N(e,t=!1){let n=++b;O=!0,A(),T=e,t||f.forEach(t=>t.setAttribute(`aria-pressed`,String(t.dataset.mode===e)));let r=e===`dark`,i;try{m.matches||(i=await v?.prepare(r))}catch(e){console.warn(`Static background`,e)}if(n!==b)return;function a(){n===b&&(y=m.matches?void 0:i,d.dataset.scene=e,f.forEach(t=>t.setAttribute(`aria-pressed`,String(t.dataset.mode===e))),document.querySelector(`meta[name="theme-color"]`)?.setAttribute(`content`,r?`#09271e`:`#d6efff`),u.hidden=!y,y?.(C,0),E(),j())}if(t&&l&&!h&&y?.(C,0),M?.skipTransition(),!t||m.matches)a();else if(document.startViewTransition)M=document.startViewTransition(a),await M.finished;else{if(await document.body.animate([{opacity:1},{opacity:.15}],{duration:180,fill:`forwards`}).finished.then(e=>e.cancel()),n!==b)return;a(),await document.body.animate([{opacity:.15},{opacity:1}],{duration:240}).finished}n===b&&(O=!1,A())}function P(){try{let e=u.getContext(`webgl2`,{antialias:!1,powerPreference:`low-power`});v=e?_(e):void 0}catch(e){console.warn(e),v=void 0}N(T)}u.addEventListener(`webglcontextlost`,e=>{e.preventDefault(),v=void 0,N(T)}),u.addEventListener(`webglcontextrestored`,P),f.forEach(e=>e.onclick=()=>{let t=e.dataset.mode;t!==T&&(g(`scene`,t),N(t,!0))}),document.querySelector(`.modes`).hidden=!1,p.onclick=()=>{h=!h,g(`paused`,String(h)),E(),j(),h&&l&&y?.(C,0)},m.addEventListener(`change`,()=>N(T)),document.addEventListener(`visibilitychange`,j);var F=matchMedia(`(pointer: coarse)`);window.addEventListener(`scroll`,()=>{!F.matches||!y||h||(cancelAnimationFrame(x),clearTimeout(k),k=window.setTimeout(()=>{k=0,j()},150))},{passive:!0}),new ResizeObserver(()=>{h&&y?.(C,0)}).observe(u),P();var I=document.querySelector(`.scene-note`);I?.addEventListener(`toggle`,()=>{I.open&&I.scrollIntoView({block:`nearest`,behavior:m.matches?`instant`:`smooth`})});