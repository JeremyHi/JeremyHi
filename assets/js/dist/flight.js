function e(e,t,n){let r=e.at(-1);if(!r)return;let i=t-r.at,a=n?20:40;if(i>=a||i<-3)return;let o=t-(n?6:12),s=e.findIndex(e=>e.at>=o),c=s<0?r:e[s],l=s>0?e[s-1]:c,u=l===c?0:(o-l.at)/(c.at-l.at),d=(e,t)=>e+(t-e)*u,f=(l.course??c.course??45)*Math.PI/180,p=c.course===null?0:c.course*Math.PI/180-f,m=f+u*Math.atan2(Math.sin(p),Math.cos(p)),h=(r.course===null?0:Math.min(n?1:2,Math.max(0,o-r.at)))*r.speed,g=d(l.x,c.x)+Math.sin(m)*h,_=d(l.z,c.z)+Math.cos(m)*h,v=d(l.h,c.h),y=d(l.speed,c.speed);if(!(![g,_,v,m,y].every(Number.isFinite)||!n&&_-g>1200))return{x:g,z:_,h:v,yaw:m,speed:y,air:n,alpha:Math.min(1,(a-i)/4)}}function t(){let t,n=0,r=0,i,a=e=>{let t=document.querySelector(`.traffic-status`);t&&(t.textContent=e)};async function o(){let e=i=new AbortController,s=setTimeout(()=>e.abort(),6e3),c=5e3;try{let r=await fetch(`/api/pier-traffic`,{signal:e.signal,cache:`no-store`,priority:`low`});if(!r.ok)throw Error();let o=await r.json();if(!Number.isFinite(o.now)||![o.ferries,o.helicopters].every(e=>Array.isArray(e?.tracks)&&e.tracks.every(e=>Array.isArray(e)&&e.every(e=>e&&[e.at,e.x,e.z,e.h,e.speed].every(Number.isFinite)&&(e.course===null||Number.isFinite(e.course))))))throw Error();if(i!==e)return;t=o,n=performance.now();let s=[o.ferries.available&&`NYC Ferry`,o.helicopters.available&&`adsb.fi`].filter(Boolean);a(s.length?`Connected to `+s.join(` and `)+`.`:`Traffic feeds unavailable.`)}catch{if(i!==e)return;c=3e4,a(`Traffic feeds unavailable.`)}finally{clearTimeout(s),i===e&&(r=window.setTimeout(o,c))}}return{enable(e,n=!1){e?i||o():(clearTimeout(r),i?.abort(),i=void 0,n&&(t=void 0,a(``)))},frame(){let r=[];if(t){let i=t.now+(performance.now()-n)/1e3;for(let n of[t.ferries,t.helicopters])for(let a of n.tracks){let o=e(a,i,n===t.helicopters);o&&r.push(o)}}return r}}}function n(e){let t=matchMedia(`(prefers-reduced-motion: reduce), (forced-colors: active), (prefers-reduced-transparency: reduce)`),n=document.createElement(`canvas`);n.width=96,n.height=8;let o=n.getContext(`2d`,{willReadFrequently:!0}),s,c=[],l=[],u=[],d=0,f=!1,p=new ResizeObserver(b),m=new Set,h=new IntersectionObserver(e=>{for(let t of e){let e=t.target;t.isIntersecting&&u.includes(e)?m.add(e):m.delete(e)}b()}),g=new WeakMap,_=0;function v(){cancelAnimationFrame(_),!(c[2]===1||!u.length||!l.length)&&(_=requestAnimationFrame(()=>{_=requestAnimationFrame(y)}))}function y(){if(!o||!l.length||!u.length||e.hidden||t.matches)return;let n=e.height*(1-l[3]);o.drawImage(e,0,n*.79,e.width,n*.2,0,0,96,8),s=o.getImageData(0,0,96,8).data,b()}function b(){!d&&m.size&&!document.hidden&&!t.matches&&c.length&&(d=requestAnimationFrame(S))}function x(){h.disconnect(),p.disconnect(),window.removeEventListener(`scroll`,b),m.clear(),u=Array.from(document.querySelectorAll(`.work-group, .featured-project`)),f=!!u[0]?.classList.contains(`work-group`),u.length&&!t.matches&&window.addEventListener(`scroll`,b,{passive:!0});for(let e of u)h.observe(e),p.observe(e);v()}function S(){if(d=0,!m.size||t.matches||document.hidden||e.hidden)return;let n=e.clientWidth,o=e.clientHeight;if(!n||!o)return;let u=i(n,o,l,c),{sx:p,sy:h,day:_,twilight:v,warm:y,shore:b,fx:x}=u,S=Array.from(m,e=>({panel:e,rect:e.getBoundingClientRect()}));for(let{panel:e,rect:t}of S){if(t.bottom<0||t.top>o)continue;let i=e.querySelector(`.reflections canvas`);if(!i){i=document.createElement(`canvas`);let t=document.createElement(`span`);if(t.className=`reflections`,f){let e=document.createElement(`span`);e.className=`work-bevel`,e.append(i),t.append(e)}else t.append(i);i.setAttribute(`aria-hidden`,`true`),e.append(t)}if(!f){let i=t.left+t.width/2,a=(t.top+t.height/2-b)/u.fy,o=(i-n/2)/x,c=Math.exp(-3*((o-p)**2+(a+h)**2)),l=Math.exp(-18*a*a),d=Math.min(95,Math.max(0,Math.floor(96*i/n))),f=Math.min(7,Math.max(0,4+a*12)),m=Math.min(6,Math.floor(f)),g=4*(m*96+d),S=(1-_)*l,C=y*(_+v)*(.35+.65*c),w=r.map((e,t)=>{let n=[144,201,255][t],r=[255,183,108][t],i=s?.[g+t]??0,a=s?.[g+384+t]??0,o=S*(i+(a-i)*(f-m));return Math.min(255,Math.round(n+(r-n)*C+o*.65+_*c*30))}),T=.022+.04*l+.026*_*c,E=w.join(` `);e.style.getPropertyValue(`--reflection`)!==E&&e.style.setProperty(`--reflection`,E);let D=T.toFixed(3);e.style.getPropertyValue(`--wash`)!==D&&e.style.setProperty(`--wash`,D)}let c=Math.ceil(t.width/5),l=Math.ceil(t.height/5);i.width!==c&&(i.width=c),i.height!==l&&(i.height=l);let d=i.getContext(`2d`);if(!d)continue;let m=g.get(i);(!m||m.width!==c||m.height!==l)&&(m=d.createImageData(c,l),g.set(i,m)),a(m,t,u,s,f?i.closest(`.reflections`):null),d.putImageData(m,0,0)}}return t.addEventListener(`change`,x),document.addEventListener(`visibilitychange`,b),{mount:x,update(e,t){c=e,l=t,v(),b()}}}var r=[650,530,460];function i(e,t,n,r){let[i,a,o,s]=r,c=i*Math.PI/180,l=a-n[0],u=Math.sin(l)*Math.cos(c),d=-Math.sin(c),f=Math.cos(l)*Math.cos(c),p=t*(1-n[3]),m=e*n[1],h=t*n[2];return{width:e,sx:u,sy:d,sz:f,day:o,twilight:s,warm:Math.exp(-Math.abs(i-3)*.09),shore:p,fx:m,fy:h}}function a(e,t,n,i,a){let{width:o,height:s,data:c}=e,{width:l,sx:u,sy:d,sz:f,day:p,twilight:m,shore:h,fx:g,fy:_}=n,v=n.warm*(p+m);if(a){let e=l/2-t.left+g*u*(.64*p+.32*m),n=h-t.top+_*d*(.8*p+.4*m),r=[151+104*v,207-27*v,255-144*v].map(Math.round).join(` `),i=.022+.032*p+.02*v;a.style.background=`radial-gradient(${Math.round(_*.78)}px at ${e.toFixed(1)}px ${n.toFixed(1)}px,rgb(${r} / ${i.toFixed(3)}),transparent)`}for(let e=0;e<s;e++){let n=(e+.5)*t.height/s,y=(t.top+n-h)/_,b=(1-p)*Math.exp(-6*y*y),x=Math.max(0,Math.min(7,3.5+y*6)),S=Math.min(6,Math.floor(x));if(!a&&e>=2&&e<s-2)continue;let C=e<8||e>=s-8?8:2;for(let a=0;a<o;a++){e>=2&&e<s-2&&a===C&&(a=Math.max(a,o-C));let h=(a+.5)*t.width/o,_=t.left+h,w=(_-l/2)/g,T=.18*Math.cos(h*.018+n*.011),E=.16*Math.sin(n*.021-h*.009),D=1/Math.hypot(1,w,y),O=1+T*T+E*E,k=(1-w*T-y*E)*D,A=k/Math.sqrt(O),j=2*k/O*(u*T+d*E+f)+D*(w*u+y*d-f),M=Math.max(0,j)**8*(p+.45*m),N=4*Math.PI*780*Math.sqrt(1.46**2-1+A**2),P=p*(.5+.5*j),F=Math.max(0,Math.min(95,95*_/l+T*5)),I=Math.min(94,Math.floor(F)),L=4*(e*o+a);for(let e=0;e<3;e++){let t=0;if(i&&b>0){let n=4*(S*96+I)+e,r=n+384,a=i[n]+(i[n+4]-i[n])*(F-I);t=b*(a+(i[r]+(i[r+4]-i[r])*(F-I)-a)*(x-S))}let n=.925-.09*Math.cos(N/r[e]),a=132+36*e+35*(1-A)+P*34;c[L+e]=n*(a+M*(104-e*58*v)+t*.82)}c[L+3]=118+46*(1-A)+32*P+35*M+20*b}}}function o(){if(!window.location.hash)return null;let e;try{e=decodeURIComponent(window.location.hash.slice(1))}catch{return null}let t=document.getElementById(e);return t?.classList.contains(`project`)?t:null}function s(){let e=o();if(!e){location.hash||document.querySelector(`details[data-project-details][open]`)?.closest(`article`)?.scrollIntoView();return}let t=e.querySelector(`details[data-project-details]`);t&&u(t,!0,!1),e.scrollIntoView({block:`start`,behavior:`auto`})}var c=matchMedia(`(prefers-reduced-motion: reduce)`),l=new Map;function u(e,t,n=!0){let r=e.querySelector(`.project-detail-body`),i=e.open?r.getBoundingClientRect().height:0,a=e.open?getComputedStyle(r).opacity:`0`;if(l.get(e)?.cancel(),l.delete(e),e.classList.remove(`closing`),!n||c.matches||!r.animate){e.open=t;return}e.open=!0,e.classList.toggle(`closing`,!t);let o=r.animate([{height:i+`px`,opacity:a},{height:(t?r.scrollHeight:0)+`px`,opacity:Number(t)}],{duration:t?260:190,easing:`cubic-bezier(.22,.7,.25,1)`});l.set(e,o),o.onfinish=()=>{l.get(e)===o&&(l.delete(e),e.open=t,e.classList.remove(`closing`))}}function d(){for(let e of document.querySelectorAll(`details[data-project-details]`))e.querySelector(`summary`).addEventListener(`click`,t=>{t.preventDefault(),u(e,!e.open||e.classList.contains(`closing`))});let e=matchMedia(`(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)`);for(let t of document.querySelectorAll(`.work-group`)){let n=0,r=0,i=0;function a(){cancelAnimationFrame(n),n=0,t.classList.remove(`is-lit`)}t.addEventListener(`pointermove`,a=>{!e.matches||a.pointerType===`touch`||(r=a.clientX,i=a.clientY,!n&&(n=requestAnimationFrame(()=>{n=0;let e=t.getBoundingClientRect();t.style.setProperty(`--light-x`,r-e.left+`px`),t.style.setProperty(`--light-y`,i-e.top+`px`),t.classList.add(`is-lit`)})))}),t.addEventListener(`pointerleave`,a),t.addEventListener(`pointercancel`,a),e.addEventListener(`change`,a)}}function f(){for(let e of document.querySelectorAll(`[data-copy-link], [data-copy-address]`)){let t=e instanceof HTMLAnchorElement,n=t?`copy link`:`copy`,r=t?e.href:e.dataset.copyAddress,i=e.closest(`article, section`)?.querySelector(`h2,h3`)?.textContent.trim()||``;e.hidden=!1,e.textContent=n,e.setAttribute(`aria-label`,n+` for `+i);let a=document.createElement(`span`);a.className=`visually-hidden`,a.setAttribute(`role`,`status`),e.after(a);let o,s;e.addEventListener(`click`,async c=>{if(!(t&&(c.ctrlKey||c.metaKey||c.shiftKey||c.altKey))&&(c.preventDefault(),!e.hasAttribute(`aria-busy`))){e.setAttribute(`aria-busy`,`true`),clearTimeout(o),s?.remove(),a.textContent=``;try{await navigator.clipboard.writeText(r),e.textContent=`copied ✓`,a.textContent=i+(t?` link copied`:` address copied`),o=window.setTimeout(()=>{e.textContent=n},2200)}catch{e.textContent=n;let t=document.createElement(`input`);s=t,t.className=`manual-copy`,t.readOnly=!0,t.value=r,t.setAttribute(`aria-label`,`Copy manually`),e.parentElement.after(t),a.textContent=`Automatic copy unavailable. Copy the selected text manually.`,t.focus(),t.select(),t.addEventListener(`keydown`,n=>{n.key===`Escape`&&(t.remove(),e.focus())})}finally{e.removeAttribute(`aria-busy`)}}})}}var p=`title, link[rel=canonical], meta[name=description], meta[name=robots], meta[property^="og:"], meta[name^="twitter:"], script[type="application/ld+json"]`;function m(e){let t=e.querySelector(`main#main`),n=e.querySelector(`footer.base`);if(!t||!n||!e.querySelector(`#shell > #flight`))throw Error(`Unknown page layout`);return{main:t,footer:n,note:e.querySelector(`.scene-note`),current:e.querySelector(`.primary-nav [aria-current]`)?.getAttribute(`href`),head:[...e.head.querySelectorAll(p)],initialized:!1}}function h(e){let t=document.getElementById(`shell`),n=matchMedia(`(prefers-reduced-motion: reduce)`),r=m(document),i=new Map([[location.pathname,r]]),a,o=0,c=0,l=new Map;history.replaceState({...history.state,entry:c},``),history.scrollRestoration=`manual`;function u(){r.initialized||(d(),f(),r.initialized=!0),e()}u(),s(),window.addEventListener(`hashchange`,s);async function p(e,d){a?.abort();let f=a=new AbortController;try{let a=i.get(e.pathname);if(!a){let t=await fetch(e,{signal:f.signal});if(!t.ok||t.redirected||!t.headers.get(`content-type`)?.includes(`text/html`))throw Error(`Expected a static page`);let n=new DOMParser().parseFromString(await t.text(),`text/html`);if(f.signal.aborted)return;if(n.querySelector(`script[type=module]`)?.src!==document.querySelector(`script[type=module]`)?.src)throw Error(`Site version changed`);a=m(n),i.set(e.pathname,a)}if(l.set(c,scrollY),d||history.pushState({entry:++o},``,e),c=history.state?.entry??++o,a!==r){r.note?.remove(),r.main.replaceWith(a.main),r.footer.replaceWith(a.footer),t.classList.toggle(`landing`,!!a.note),a.note&&t.after(a.note);for(let e of r.head)e.remove();document.head.append(...a.head);for(let e of document.querySelectorAll(`.primary-nav a`))e.getAttribute(`href`)===a.current?e.setAttribute(`aria-current`,`page`):e.removeAttribute(`aria-current`);if(r=a,u(),!n.matches&&typeof r.main.animate==`function`)for(let e of r.main.querySelectorAll(`.hero, .featured, .subpage, .work-page .subpage-header, .work-group`))e.animate([{opacity:0},{opacity:1}],{duration:180,easing:`ease-out`})}r.main.focus({preventScroll:!0}),window.scrollTo(0,d?l.get(c)??0:0),(!d||!l.has(c))&&(e.hash===`#main`?r.main.scrollIntoView():s())}catch{f.signal.aborted||location.assign(e.href)}}document.addEventListener(`click`,e=>{if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||!(e.target instanceof Element))return;let t=e.target.closest(`a[href]`);if(!t||t.target||t.hasAttribute(`download`)||t.hasAttribute(`data-copy-link`))return;let n=new URL(t.href);if(!(n.origin!==location.origin||!/^\/(?:work\/(?:[\w-]+\/)?|contact\/|socials\/|crypto\/)?$/.test(n.pathname))){if(n.hash&&n.hash!==`#main`&&n.pathname===location.pathname){a?.abort();return}if(e.preventDefault(),n.href===location.href&&r===i.get(n.pathname)){a?.abort(),r.main.focus({preventScroll:!0}),window.scrollTo(0,0);return}p(n,!1)}}),window.addEventListener(`popstate`,()=>{if(r===i.get(location.pathname)&&location.hash&&location.hash!==`#main`){a?.abort();return}p(new URL(location.href),!0)})}function g(e,t,n,r,i,a){let{scale:o,width:s,height:c,offsetLeft:l,offsetTop:u}=t;if(o<1.15||n<=0||e.width<=0)return;let d=Math.max(0,l-e.left),f=Math.max(0,u-e.top),p=Math.min(e.width,l+s-e.left)-d,m=Math.min(n,u+c-e.top)-f;if(p<1||m<1)return;let h=e.width<=760?3e6:5e6,g=Math.min(o*a,r/p,i/m,Math.sqrt(h/(p*m)));if(!(g<=1.05*r/e.width))return{x:d,y:f,w:p,h:m,W:Math.floor(p*g),H:Math.floor(m*g),region:[d/e.width,1-(f+m)/n,p/e.width,m/n]}}function _(e,t){let[n,r,i]=e.region,[a,o,s,c]=t,l=Math.cos(a),u=Math.sin(a);for(let[e,t,a,d]of[[-981,192,54,219],[-868,255,34,170],[-807,306,44,107],[-721,365,37,133]]){let f=e+216,p=t+94,m=p*u-f*l,h=.5+(f*u+p*l)*o/m,g=(o+Math.abs(h-.5))*a/(m-a);if(n<h+g&&n+i>h-g&&r<d*s/((m-a)*(1-c)))return!0}return!1}function v(e,t,n){let r=window.visualViewport,i,a=0,o=``;function s(){n(),clearTimeout(a),o=``,i&&=(i.remove(),i.width=i.height=0,void 0)}function c(){let n=t();if(!r||!n||document.hidden)return s();let a=e.getBoundingClientRect(),c=g(a,r,a.height*(1-n.view[3]),e.width,e.height,devicePixelRatio);if(!c)return s();let l=[...c.region,c.W,c.H].join();if(o===l)return;let{W:u,H:d,x:f,y:p,w:m,h}=c;if(!u||!d)return s();try{let t=i??document.createElement(`canvas`),r=t.getContext(`2d`,{alpha:!1});if(!r)return s();t.width!==u&&(t.width=u),t.height!==d&&(t.height=d),n.paint(c,r),t.setAttribute(`aria-hidden`,`true`),t.className=`skyline-detail`,Object.assign(t.style,{position:getComputedStyle(e).position,pointerEvents:`none`,zIndex:`-2`,left:e.offsetLeft+f+`px`,top:e.offsetTop+p+`px`,width:m+`px`,height:h+`px`}),i||e.after(t),i=t,o=l}catch(e){s(),console.warn(`Skyline detail unavailable`,e)}}function l(){if(clearTimeout(a),!r||r.scale<1.15||document.hidden){i&&s();return}a=window.setTimeout(c,150)}return r?.addEventListener(`resize`,l),r?.addEventListener(`scroll`,l),window.addEventListener(`scroll`,l,{passive:!0}),document.addEventListener(`visibilitychange`,l),()=>{o=``,t()?l():s()}}var{PI:y,sin:b,cos:x,tan:S,asin:C,atan2:w,acos:T,sqrt:E,abs:D,round:O,floor:k}=Math,A=y/180,j=1e3*60*60*24,M=2440588,N=2451545;function P(e){return e.valueOf()/j-.5+M-N}function F(e){let t=2e3+e/365.2425,n;return t<1920?(n=t-1900,-2.79+n*(1.494119+n*(-.0598939+n*(.0061966-n*197e-6)))):t<1941?(n=t-1920,21.2+n*(.84493+n*(-.0761+n*.0020936))):t<1961?(n=t-1950,29.07+n*(.407+n*(-1/233+n/2547))):t<1986?(n=t-1975,45.45+n*(1.067+n*(-1/260-n/718))):t<2005?(n=t-2e3,63.86+n*(.3345+n*(-.060374+n*(.0017275+n*(651814e-9+n*2373599e-11))))):t<2050?(n=t-2e3,62.92+n*(.32217+n*.005589)):(n=(t-1820)/100,-20+32*n*n-.5628*(2150-t))}function I(e){return e+F(e)/86400}function L(e,t,n){return(w(b(e),x(e)*b(t)-S(n)*x(t))/A+540)%360}function ee(e,t,n){return C(b(t)*b(n)+x(t)*x(n)*x(e))}function R(e,t){return A*(280.46061837+360.98564736629*e)-t}function z(e){return e<0&&(e=0),2967e-7/S(e+.00312536/(e+.08901179))}function te(e){let t=e/36525,n=A*(280.46646+t*(36000.76983+t*3032e-7)),r=A*(357.52911+t*(35999.05029-t*1537e-7)),i=b(r),a=x(r),o=A*((1.914602-t*(.004817+t*14e-6))*i+(.019993-101e-6*t)*2*i*a+289e-6*i*(3-4*i*i)),s=A*(125.04-1934.136*t),c=n+o-A*(.00569+.00478*b(s)),l=A*(23.439291-t*(.0130042+t*(16e-8-t*504e-9)))+A*.00256*x(s);return{ra:w(x(l)*b(c),x(c)),dec:C(b(l)*b(c)),lon:c}}function ne(e,t,n){let r=A*-n,i=A*t,a=P(e),o=te(I(a)),s=R(a,r)-o.ra,c=ee(s,i,o.dec);return{azimuth:L(s,i,o.dec),altitude:(c+z(c))/A}}new Int32Array([0,0,1,0,6288774,-20905355,2,0,-1,0,1274027,-3699111,2,0,0,0,658314,-2955968,0,0,2,0,213618,-569925,0,1,0,0,-185116,48888,0,0,0,2,-114332,-3149,2,0,-2,0,58793,246158,2,-1,-1,0,57066,-152138,2,0,1,0,53322,-170733,2,-1,0,0,45758,-204586,0,1,-1,0,-40923,-129620,1,0,0,0,-34720,108743,0,1,1,0,-30383,104755,2,0,0,-2,15327,10321,0,0,1,2,-12528,0,0,0,1,-2,10980,79661,4,0,-1,0,10675,-34782,0,0,3,0,10034,-23210,4,0,-2,0,8548,-21636,2,1,-1,0,-7888,24208,2,1,0,0,-6766,30824,1,0,-1,0,-5163,-8379,1,1,0,0,4987,-16675,2,-1,1,0,4036,-12831,2,0,2,0,3994,-10445,4,0,0,0,3861,-11650,2,0,-3,0,3665,14403,0,1,-2,0,-2689,-7003,2,0,-1,2,-2602,0,2,-1,-2,0,2390,10056,1,0,1,0,-2348,6322,2,-2,0,0,2236,-9884,0,1,2,0,-2120,5751,0,2,0,0,-2069,0,2,-2,-1,0,2048,-4950,2,0,1,-2,-1773,4130,2,0,0,2,-1595,0,4,-1,-1,0,1215,-3958,0,0,2,2,-1110,0,3,0,-1,0,-892,3258,2,1,1,0,-810,2616,4,-1,-2,0,759,-1897,0,2,-1,0,-713,-2117,2,2,-1,0,-700,2354,2,1,-2,0,691,0,2,-1,0,-2,596,0,4,0,1,0,549,-1423,0,0,4,0,537,-1117,4,-1,0,0,520,-1571,1,0,-2,0,-487,-1739,2,1,0,-2,-399,0,0,0,2,-2,-381,-4421,1,1,1,0,351,0,3,0,-2,0,-340,0,4,0,-3,0,330,0,2,-1,2,0,327,0,0,2,1,0,-323,1165,1,1,-1,0,299,0,2,0,3,0,294,0,2,0,-1,-2,0,8752]),new Int32Array([0,0,0,1,5128122,0,0,1,1,280602,0,0,1,-1,277693,2,0,0,-1,173237,2,0,-1,1,55413,2,0,-1,-1,46271,2,0,0,1,32573,0,0,2,1,17198,2,0,1,-1,9266,0,0,2,-1,8822,2,-1,0,-1,8216,2,0,-2,-1,4324,2,0,1,1,4200,2,1,0,-1,-3359,2,-1,-1,1,2463,2,-1,0,1,2211,2,-1,-1,-1,2065,0,1,-1,-1,-1870,4,0,-1,-1,1828,0,1,0,1,-1794,0,0,0,3,-1749,0,1,-1,1,-1565,1,0,0,1,-1491,0,1,1,1,-1475,0,1,1,-1,-1410,0,1,0,-1,-1344,1,0,0,-1,-1335,0,0,3,1,1107,4,0,0,-1,1021,4,0,-1,1,833,0,0,1,-3,777,4,0,-2,1,671,2,0,0,-3,607,2,0,2,-1,596,2,-1,1,-1,491,2,0,-2,1,-451,0,0,3,-1,439,2,0,2,1,422,2,0,-3,-1,421,2,1,-1,1,-366,2,1,0,1,-351,4,0,0,1,331,2,-1,1,1,315,2,-2,0,-1,302,0,0,1,3,-283,2,1,1,-1,-229,1,1,0,-1,223,1,1,0,1,223,0,1,-2,-1,-220,2,1,-1,-1,-220,1,0,1,1,-185,2,-1,-2,-1,181,0,1,2,1,-177,4,0,-2,-1,176,4,-1,-1,-1,166,1,0,1,-1,-164,4,0,1,-1,132,1,0,-1,-1,-119,4,-1,0,-1,115,2,-2,0,1,107]);function re(e){let t=ne(e,40.7015,-73.99744),{altitude:n}=t,r=document.documentElement;return r.dataset.scene=n>2?`light`:`dark`,r.dataset.phase=n>2?`day`:n<-9?`night`:`blue`,t}function ie(){let e=[];function t(t,n,r,i){let[a,o,s]=n.map((e,n)=>e-t[n]),[c,l,u]=r.map((e,n)=>e-t[n]),d=[o*u-s*l,s*c-a*u,a*l-o*c],f=Math.hypot(...d);if(!(f<1e-8))for(let a of[t,n,r])e.push(...a,...d.map(e=>e/f),i)}function n(e,n,r,i,a){t(e,n,r,a),t(e,r,i,a)}function r(e,r,...i){let a=i.map(([t,n,r,i,a])=>Array.from({length:36},(o,s)=>{let c=Math.floor(s/9),l=(c+s%9/8)*Math.PI/2;return[e+([1,2].includes(c)?-1:1)*(n-a)+a*Math.cos(l),t,(c<2?i-a:r+a)+a*Math.sin(l)]}));for(let e=1;e<a.length;e++){let i=a[e-1],o=a[e];o.forEach((s,c)=>{let l=(c+1)%o.length;n(i[c],i[l],o[l],s,r),e===a.length-1&&t(o[0],s,o[l],r),e===1&&t(i[0],i[l],i[c],r)})}}function i(t,n,r,i,a,o,s,c=12){let l=(l,u)=>{let d=l*Math.PI/c,f=(u/c-.5)*Math.PI,p=Math.cos(d)*Math.cos(f),m=Math.sin(f),h=Math.sin(d)*Math.cos(f);e.push(t+i*p,n+a*m,r+o*h,p/i,m/a,h/o,s)};for(let e=0;e<c*2;e++)for(let t=0;t<c;t++)l(e,t),l(e+1,t),l(e+1,t+1),l(e,t),l(e+1,t+1),l(e,t+1)}function a(e,t,r,i=3,a=r){let[o,s,c]=t.map((t,n)=>t-e[n]),l=Math.hypot(o,s,c),u=Math.hypot(o,c),d=u?[c/u,0,-o/u]:[1,0,0],f=[s*d[2]/l,(c*d[0]-o*d[2])/l,-s*d[0]/l];function p(e,t,n){let r=t*Math.PI/5;return e.map((e,t)=>e+n*(d[t]*Math.sin(r)+f[t]*Math.cos(r)))}for(let o=0;o<10;o++)n(p(e,o,r),p(e,o+1,r),p(t,o+1,a),p(t,o,a),i)}for(let e of[-1,1]){let t=e*3.05;r(t,1,[-.3,.77,-12,11,.68],[1.18,1.08,-12.7,13.2,1.07]),r(t,10,[1.15,1.1,-12.7,13.2,1.08],[1.68,1.11,-12.75,13.3,1.09]),a([e*3.95,2,-11],[e*3.95,2,10],.12,1);for(let e of[2,5.12]){let n=e===2?11:4.5;a([t*1.2,e+1,-11.5],[t*1.2,e+1,n],.055,0);for(let r=-11.5;r<n;r+=1.6)a([t*1.2,e,r],[t*1.2,e+1,r],.046,0)}for(let e=-9;e<9;e+=1.52)a([t*1.16,2.64,e],[t*1.16,4.59,e-.36],.09,0);i(e*3.25,5.54,7,.23,.18,.2,e<0?4:5,6)}r(0,0,[1.58,4.05,-12.6,12.5,2.6],[2.75,3.95,-12.4,12.1,2.5]),r(0,2,[2.71,3.55,-9.8,10.4,1.1],[4.62,3.55,-10,9.3,1.2]),r(0,0,[4.57,3.91,-11.8,10.5,1.3],[5.13,3.86,-11.8,10,1.3]),r(0,10,[5.13,3.78,-11.6,9.9,1.25],[5.37,3.78,-11.6,9.9,1.25]),r(0,0,[5.26,2.82,1,8,.8],[6.07,2.77,1,8,.8]),r(0,2,[6.06,2.77,1,8,.8],[7.29,2.79,1,8.57,.8]),r(0,0,[7.28,2.92,.8,8.85,1],[7.61,2.92,.8,8.8,1]),a([0,7.6,3],[0,10.43,3],.1),a([-1.5,9.2,3],[1.5,9.2,3],.13,0),i(0,10.48,3,.2,.18,.2,6,6),n([-19,0,-70],[19,0,-70],[19,0,16],[-19,0,16],9);let o=e.length/7;i(0,0,.82,1.13,1.16,2.78,7,24),i(0,1.03,-.21,.76,.53,1.64,3,14),a([0,.31,-1],[0,.85,-7.05],.46,0,.11),a([0,.83,-6.78],[0,2.08,-7.21],.26,1,.12),a([0,1.18,0],[0,1.91,0],.094);for(let e of[-1,1]){let t=.97*e;a([t,-1.48,-1.4],[t,-1.48,2.56],.056),a([t,-1.48,2.56],[t,-1.3,2.89],.056);for(let e of[-.6,1.85])a([t*.57,-.65,e],[t,-1.48,e],.057);a([0,.68,-5.22],[e*1.33,.68,-5.22],.12,3),i(e*1.33,.68,-5.22,.1,.11,.14,e<0?4:5,6)}return i(0,2.15,-7.21,.21,.19,.21,4,6),i(0,-.54,3.2,.24,.2,.24,6,6),n([-5.6,1.91,-5.6],[5.6,1.91,-5.6],[5.6,1.91,5.6],[-5.6,1.91,5.6],8),n([.24,-.03,-8],[.24,1.93,-8],[.24,1.93,-6.04],[.24,-.03,-6.04],8),{data:new Float32Array(e),split:o}}var ae=`
uniform float roomTime;
// Stagger changes by suite. A 90-second fade works with the existing
// 15-second solar pass and keeps every window fixed in architectural space.
float activity(vec2 suite){
  float seed=hash(suite+19.);
  float period=roomTime/600.+seed;
  float slot=floor(period);
  float a=hash(suite+mod(slot,144.)*3.71);
  float b=hash(suite+mod(slot+1.,144.)*3.71);
  return mix(a,b,smoothstep(.85,1.,fract(period)));
}
// Behind the glass, clip small seated and standing figures to lit rooms.
// Anti-alias in pane coordinates and omit the silhouette when unresolved.
float figure(vec2 pane,vec2 fw,float seed,float busy){
  float visibility=1.-smoothstep(.18,.5,max(fw.x,fw.y));
  if(visibility<=0.||seed<.75||busy<.48)return 0.;
  vec2 p=pane-vec2(.26+.46*fract(seed*14.7),.09);
  float seated=step(.87,seed);
  p.y+=.18*seated;
  float head=length((p-vec2(.019,.52))*vec2(.59,1.))-.059;
  float shoulders=length(vec2(p.x*.62,p.y-.36))-.124;
  float torso=max(abs(p.x)*.63-.088,abs(p.y-.22)-.17);
  float legs=max(abs(abs(p.x)-.067)*.63-.029,abs(p.y-.07)-.135);
  float sdf=min(min(head,shoulders),min(torso,legs));
  float aa=max(.006,.5*max(fw.y,.63*fw.x));
  return (1.-smoothstep(-aa,aa,sdf))*visibility*smoothstep(.48,.63,busy);
}
vec2 openingIntegral(vec2 x,vec2 size){
  return floor(x)*size+min(fract(x),size);
}
vec2 opening(vec2 pos,vec2 size,vec2 fw){
  vec2 origin=pos-(1.-size)*.5;
  return clamp((openingIntegral(origin+fw*.5,size)-openingIntegral(origin-fw*.5,size))/fw,0.,1.);
}
vec3 finishBays(vec3 photo,float tile,float id,float face,float up,float daylight,
                float direct,vec3 beam,vec2 normal,vec2 eye,float dist){
  vec2 fw=max(fwidth(bays),vec2(.0001));
  vec2 cell=fract(bays),index=floor(bays);
  float resolvable=1.-smoothstep(.35,1.2,max(fw.x,fw.y));
  float family=hash(vec2(id,61.));
  // Distinguish adjacent elevations, even on buildings sharing an atlas patch.
  vec2 seed=vec2(id,1.7*id)+floor(normal*13.);
  // Offset the random sequence at setbacks and separate parallel walls.
  seed+=floor(dot(world.xz,normal)*.25+0.13);
  float pane=hash(index+seed);
  float floorTone=hash(vec2(index.y,id));
  float span=2.+floor(family*5.);
  vec2 suite=vec2(floor(index.x/span),index.y);
  float tenant=hash(suite+seed+51.);
  bool plaza=tile==0.||tile==43.;
  bool fins=tile==44.||tile==45.||tile==22.;
  bool granite=tile==47.||tile==24.||tile==33.||tile==46.;
  bool masonry=tile==5.||tile==6.||tile==8.||tile==11.||tile==20.||tile==25.||
    tile==26.||tile==30.||tile==36.||tile==40.||tile==49.||tile==51.||tile==56.||tile==62.;
  bool steel=tile==58.||tile==27.;
  bool terrace=tile==61.||tile==28.||tile==55.;
  bool commercial=tile==39.||tile==59.||tile==60.;
  vec2 aperture=vec2(.93,.74+.18*family);
  if(masonry)aperture=vec2(.44+.23*family,.61+.10*family);
  if(plaza)aperture=vec2(.74,.76);
  if(fins)aperture=vec2(.47,.97);
  if(granite)aperture=vec2(.935,.53);
  if(terrace)aperture=vec2(.83,.76);
  if(steel)aperture=vec2(.79,.72);
  if(commercial)aperture=vec2(.91,.69);
  vec2 frame=opening(bays,aperture,fw);
  vec2 inner=opening(bays,aperture-vec2(.064,.041),fw);
  float windowArea=frame.x*frame.y;
  float glassArea=inner.x*inner.y;
  vec2 local=(cell-.5)/aperture+.5;
  float shade=clamp((tenant-.47)*1.8+(pane-.5)*.33,0.,.97);
  float blind=smoothstep(1.-shade-fw.y*.52,1.-shade+fw.y*.52,local.y)*smoothstep(.08,.29,shade);
  float reveal=min(local.x,1.-local.x);
  float shadeEdge=smoothstep(.0,.16,min(reveal,1.-local.y));
  float sash=opening(bays+vec2(.0,.075),vec2(.049,.039),fw).y;

  // Broad photographic colour and simulated reflected light, with the
  // actual mullions, blinds, recessed sills and reveals in the same grid.
  float along=dot(world.xz,vec2(-normal.y,normal.x));
  float field=noise(vec2(along*.047,world.y*.035)+id);
  float run=noise(vec2(along*1.7,world.y*.065)+id);
  vec2 reflected=reflect(-eye,normal);
  float heading=atan(reflected.y,-reflected.x);
  vec2 skyUV=vec2(.5+.46*sin(heading-camera.x),.65-.72*atan(world.y-5.,dist));
  skyUV+=vec2(.017,.036)*(pane-.5)+.014*(cell-.5)*resolvable;
  float cloud=textureLod(clouds,clamp(skyUV,vec2(.01),vec2(.99,.651)),2.4).g;
  vec3 tint=mix(vec3(.84,.97,1.04),vec3(1.13,.98,.82),family);
  if(tile==48.)tint=vec3(.79,.88,.96);
  if(tile==16.||tile==57.)tint=vec3(.96,1.02,.92);
  if(tile==3.||tile==19.)tint=vec3(.83,.84,.8);
  float heat=hash(suite+seed+17.);
  float curtain=hash(vec2(index.x,id));
  float transom=opening(bays-vec2(0.,aperture.y*.29),vec2(.97,.032),fw).y;
  // A bent pane shifts the reflected horizon. Fade fine interior detail
  // when the projected window becomes smaller than a few pixels.
  float skyline=.21+.32*noise(vec2(floor(along*.035),id));
  float skyView=smoothstep(skyline-.14,skyline+.12,up+.06*(pane-.5)+.02*(cell.y-.5));
  float corner=pow(1.-face,3.);
  float viewLight=.72+.25*skyView+.28*corner+.09*curtain;
  float light=.56+.25*face+.23*up+.36*direct;
  vec3 glass=mix(vec3(.083,.12,.166),vec3(.32,.45,.57),.17+.51*up+.29*cloud);
  glass=mix(vec3(dot(glass,vec3(.299,.587,.114))),glass,.48);
  glass*=tint*(.58+.41*field+.24*floorTone+.28*pane)*viewLight;
  glass+=vec3(.023,.04,.057)*skyView*(.24+cloud);
  glass+=vec3(.12,.115,.104)*smoothstep(.74,.95,heat)*resolvable*(.25+pane);
  glass*=1.-.29*transom;
  glass+=vec3(.13,.126,.103)*blind*(.32+.68*floorTone)*resolvable;
  glass+=vec3(.22,.15,.09)*exp(-abs(sun.x-3.)*.13)*max(0.,dot(reflected,vec2(-cos(sun.y),sin(sun.y))));
  glass*=.78+.22*skylight;
  if(masonry||plaza||fins)glass*=(.57+.33*shadeEdge)*(1.-.34*sash);
  if(tile==48.)glass*=vec3(.85,.96,.99);
  if(tile==47.)glass*=vec3(.81,.91,.93);
  if(fins)glass*=.73+.32*curtain;
  if(plaza){
    // Shadowed soffit and illuminated return of a precast coffer.
    float recess=min(reveal,1.-local.y);
    glass*=.64+.54*smoothstep(-.03,.19,recess);
    glass+=vec3(.11,.14,.17)*smoothstep(.1,.95,local.x)*resolvable;
  }
  if(tile==39.)glass*=vec3(.77,.82,.79);
  if(tile==60.||tile==59.){
    float interior=step(.73,heat)*smoothstep(.21,.84,cell.y);
    glass=glass*.53+interior*vec3(.093,.083,.063)+vec3(.03,.05,.057)*field;
    glass+=vec3(.18,.17,.14)*opening(bays-vec2(0.,.235),vec2(.95,.02),fw).y;
  }
  if(steel)glass*=1.23;

  vec3 stone=mix(vec3(.57,.55,.52),vec3(.33,.28,.26),family);
  if(tile==11.||tile==25.)stone=vec3(.46,.32,.265);
  if(tile==49.||tile==51.||tile==30.)stone=vec3(.76,.74,.68);
  if(plaza||fins)stone=vec3(.8,.81,.82);
  if(granite)stone=vec3(.57,.55,.53);
  if(steel)stone=vec3(.67,.72,.76);
  if(tile==39.)stone=vec3(.42,.445,.465);
  if(tile==59.||tile==60.)stone=vec3(.28,.275,.255);
  if(!(masonry||plaza||fins||granite||steel||commercial||terrace))
    stone=mix(glass*.63,vec3(.45,.47,.48),family*.54);
  stone*=vec3(.78,.865,1.)*(.52+.16*face+.23*up)*(.64+.36*skylight)+.52*direct*beam;
  stone*=.82+.15*run+.11*field+.08*pane;
  if(masonry){
    vec2 course=vec2(bays.x*2.+.5*mod(floor(bays.y*5.),2.),bays.y*5.);
    vec2 mortar=opening(course,vec2(.976,.955),fw*vec2(2.,5.));
    float relief=hash(floor(course)+seed);
    stone*=.81+.12*mortar.x*mortar.y+.13*relief;
    stone*=.8+.2*smoothstep(.0,.34,abs(local.y-1.));
    glass+=vec3(.054,.053,.044)*step(.69,curtain)*blind;
  }
  if(tile==43.||tile==45.)stone*=vec3(1.08,1.08,1.09);
  if(fins)stone*=.86+.12*run+.12*curtain;
  // A sill catches light on the lower edge. Recessed concrete coffers
  // and vertical fins have deeper returns than flush curtain walls.
  float lip=opening(bays+vec2(0.,aperture.y*.5+.017),vec2(.98,.034),fw).y;
  float edgeLight=opening(bays+vec2(aperture.x*.5+.019,0.),vec2(.038,.97),fw).x;
  if(plaza||fins){
    float bevel=clamp((cell.x-.5)*3.,-1.,1.);
    stone*=1.+.29*bevel*resolvable;
    if(plaza)stone*=.72+.28*smoothstep(.0,.18,abs(cell.y-.88));
  }
  if(terrace){
    float rail=opening(bays+vec2(0.,.235),vec2(.98,.046),fw).y;
    float bars=opening(bays*vec2(7.,1.),vec2(.12,.31),fw*vec2(7.,1.)).x;
    glass=glass*(.75+.25*smoothstep(.0,.31,local.y))+.18*rail;
    glass+=.09*bars*(1.-smoothstep(.23,.26,cell.y));
    stone*=.74+.26*smoothstep(.0,.09,cell.y);
  }
  vec3 wall=stone*(1.-windowArea)+glass*glassArea+vec3(.092,.109,.135)*(windowArea-glassArea);
  wall+=light*(lip*.13+edgeLight*.09)*vec3(.91,.93,.98);
  if(steel){
    // The undulating metal cladding changes brightness as its normal turns.
    wall*=.81+.34*face+.085*run;
  }
  float grit=hash(floor(vec2(along,world.y)*9.));
  wall+=.032*(grit-.5)*resolvable;
  float closeUp=1.-smoothstep(.14,.66,max(fw.x,fw.y));
  float weight=mix(.23,.82,closeUp);
  if(plaza||fins||steel||granite)weight=mix(.38,.91,closeUp);
  // The source photo still carries building-specific colour. Reduce its
  // contribution as pixel density exposes stretched photographic windows.
  vec3 result=mix(photo,wall,weight);
  if(!masonry&&!fins&&!plaza){
    float response=.93+.15*field+.18*(floorTone-.5);
    result*=response;
  }
  if(daylight<1.){
    float busy=activity(suite+seed);
    float occupiedFloor=smoothstep(.08,.65,floorTone);
    float occupancy=smoothstep(.47,.73,tenant)*smoothstep(.02,.36,pane)*(.28+.72*occupiedFloor);
    float on=1.-smoothstep(-6.+5.*tenant,-1.+5.*tenant,sun.x);
    vec3 lamp=mix(vec3(1.,.66,.34),vec3(.68,.813,1.),heat);
    float ceiling=opening(bays-vec2(0.,aperture.y*.26),vec2(.8,.09),fw).y;
    vec3 room=lamp*occupancy*on*(.31+.43*pane+.29*ceiling)*(1.-blind*.69);
    float person=figure(local,fw/aperture,pane,busy);
    room*=(.57+.43*smoothstep(.04,.29,busy))*(1.-.87*person);
    vec3 dark=vec3(.022,.041,.077)+sun.w*vec3(.063,.095,.17)*(.46+up);
    // Match the photographic offices' transfer curve. Multiplying linear
    // lamp power directly into the display colour underexposes whole suites.
    dark+=stone*.095*(1.-windowArea)+display(room*glassArea*(.83+.44*face));
    result=mix(mix(photo,dark,.35+.31*closeUp),result,smoothstep(0.,.65,daylight));
  }
  return result;
}
`,oe=`#version 300 es
out vec2 uv;
void main(){
  uv=vec2((gl_VertexID<<1)&2, gl_VertexID&2);
  gl_Position=vec4(uv*2.-1.,0.,1.);
}`,se=`vec2(-216.,-94.)`,ce=`#version 300 es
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
  vec2 offset=pos.xz-${se};
  float depth=dot(offset,axis);
  float horizontal=dot(offset,axis.yx*vec2(1.,-1.));
  gl_Position=vec4(horizontal*camera.y*2.,(pos.y-5.)*camera.z*2./(1.-camera.w)-depth,depth-100.,depth);
  gl_Position.xy=(gl_Position.xy+(1.-region.zw-2.*region.xy)*depth)/region.zw;
  facade=wall;
  bays=architecture;
  wallUV=texcoord;
  world=pos;
  skylight=accessToSky;
}`,le=`#version 300 es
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
`,ue=le+`
uniform vec4 region;
uniform vec2 skySize;
in vec2 uv;
void main(){
  vec2 full=region.xy+uv*region.zw;
  float v=full.y*.63;
  float x=atan((full.x-.5)/camera.y)+camera.x;
  float a=atan(full.y*(1.-camera.w)/camera.z*cos(x-camera.x));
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
  vec2 cloudPatch=texture(clouds,vec2(.5+(x-camera.x)/3.141593,min(.662,(1.-a/1.22718)*.666667))).rg;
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
}`,de=`
vec3 solar(vec3 pos){
  vec3 p=pos-vec3(-900,100,920);
  vec2 axis=vec2(-cos(sun.y),sin(sun.y));
  float horizontal=dot(p.xz,axis);
  float a=radians(sun.x);
  return vec3(dot(p.xz,vec2(axis.y,-axis.x))/1680.,
    (p.y*cos(a)-horizontal*sin(a))/1450.,
    -(horizontal*cos(a)+p.y*sin(a))/2400.);
}`,fe=`#version 300 es
layout(location=0) in vec3 pos;
uniform vec4 sun;
`+de+`
void main(){gl_Position=vec4(solar(pos),1.);}`,pe=le+de+`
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
${ae}
void main(){
  float y=world.y, id=facade.z, k=facade.y, d=sun.z, t=sun.w;
  vec2 normal=vec2(sin(facade.x),-cos(facade.x));
  vec2 solarDir=vec2(-cos(sun.y),sin(sun.y));
  vec2 eye=normalize(${se}-world.xz);
  float dist=length(world.xz-${se});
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
      float pitch=atan(y-5.,dist)+.014*tilt;
      float bearing=atan(mirror.y,-mirror.x)+.012*tilt;
      vec2 cloudUV=vec2(.5+sin(bearing-camera.x)*.45,clamp(.658-pitch*.78,.05,.659));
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
}`,me=le+de+`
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
  vec2 point=${se}+dir*distanceToEye;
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
}`,he=`#version 300 es
layout(location=0) in vec3 pos;
layout(location=1) in vec3 normal;
layout(location=2) in float material;
uniform vec4 camera, tile, pose;
out vec3 local, surface, projection;
flat out int part;
void main(){
  float s=sin(pose.w),c=cos(pose.w);
  mat2 turn=mat2(c,-s,s,c);
  vec2 offset=pose.xz+turn*pos.xz-vec2(-216.,-94.);
  vec2 axis=vec2(-cos(camera.x),sin(camera.x));
  float depth=dot(offset,axis);
  float across=dot(offset,vec2(axis.y,-axis.x));
  vec2 p=vec2(.5,camera.w)*depth+camera.yz*vec2(across,pose.y+pos.y-5.);
  gl_Position=vec4((p-tile.xy*depth)*2./tile.zw-depth,depth-100.,depth);
  projection=vec3(p,depth);
  part=int(material);
  surface=normal;
  surface.xz=turn*normal.xz;
  local=pos;
}`,ge=`#version 300 es
precision highp float;
uniform highp sampler2D cityDepth;
uniform vec4 camera,sun;
uniform float time, speed;
in vec3 local, surface, projection;
flat in int part;
out vec4 color;
void main(){
  vec2 uv=projection.xy/projection.z;
  uv.y=(uv.y-camera.w)/(1.-camera.w);
  if(uv.y>0. && texture(cityDepth,uv).r<gl_FragCoord.z)discard;
  float day=sun.z;
  if(part==9){
    // Two diverging ridges with a broken propeller wash between them.
    float aft=-local.z-11., edge=abs(local.x);
    float drive=smoothstep(.3,5.5,speed);
    float pulse=sin(.74*aft-3.*time+cos(local.x*2.))+.6*sin(aft*2.1+time+local.x);
    float front=smoothstep(-24.,-10.,aft);
    float trail=1.-smoothstep(2.,47.*sqrt(drive)+10.,aft);
    float ridge=abs(edge-(3.6+.22*aft+.36*pulse));
    float foam=sqrt(drive)*front*trail*(.62*exp(-ridge*ridge*.38)+
      .32*(1.-smoothstep(.3,3.6+.06*max(aft,0.),abs(edge-2.9-.5*pulse))));
    float shade=(1.-smoothstep(3.,7.,edge+.43*pulse))*(1.-smoothstep(11.,15.,abs(local.z)));
    // Break the warm saloon reflection toward the eye over the nearby water.
    float reflection=(1.-smoothstep(3.,15.,edge+.84*pulse))*(1.-smoothstep(8.,15.,abs(local.z)));
    float light=reflection*max(0.,.46+.37*pulse)*(1.-day);
    float alpha=clamp(.48*shade+foam+.26*light,0.,.93);
    vec3 tint=mix(vec3(.24,.35,.46),vec3(.85,.94,1.),day);
    color=vec4(.048*shade+foam*tint+vec3(.42,.26,.13)*light,alpha);
    return;
  }
  if(part==8){
    // Integrate the rotating blade through part of a turn for motion blur.
    vec2 p=local.z> -6.?local.xz/5.6:(local.zy-vec2(-7.02,.95))/.98;
    float r=length(p);
    if(r>1.)discard;
    float blade=pow(abs(cos(2.*atan(p.y,p.x)+time*17.)),9.);
    float alpha=.085+.21*blade+.18*smoothstep(.94,1.,r);
    color=vec4(vec3(.10,.13,.16)*alpha,alpha);
    return;
  }
  vec3 N=normalize(surface);
  if(dot(N,vec3(cos(camera.x),0.,-sin(camera.x)))<0.)N=-N;
  float alt=radians(sun.x);
  vec3 L=vec3(-cos(sun.y)*cos(alt),sin(alt),sin(sun.y)*cos(alt));
  float direct=max(0.,dot(N,L))*smoothstep(-.2,5.,sun.x);
  vec3 paint=vec3(.89,.91,.91);
  if(part==1)paint=vec3(.052,.105,.18);
  if(part==3)paint=vec3(.39,.46,.53);
  if(part==10)paint=vec3(.055,.46,.75);
  bool pane=part==2;
  if(part==7){
    paint=mix(vec3(.12,.18,.26),vec3(.92,.88,.77),smoothstep(-.59,-.48,local.y));
    if(local.y>-.53&&local.y<-.38)paint=vec3(.72,.16,.084);
    pane=local.y>-.25&&local.y<.83&&local.z>-.6&&
         abs(local.z-.5)>.06&&abs(local.z-1.65)>.069&&abs(local.x)>.06;
  }
  vec3 col=paint*(vec3(.102,.15,.24)+sun.w*.23+day*(.46+.09*N.y));
  col+=paint*mix(vec3(.69,.27,.09),vec3(.58,.53,.46),day)*direct;
  if(pane){
    float bar=step(.061,fract((local.x+local.z)*.66));
    vec3 glass=vec3(.052,.119,.19)+vec3(.13,.22,.28)*max(0.,N.y);
    glass+=pow(direct,16.)*vec3(.83,.74,.53);
    if(part==2){
      float blind=.59+.36*fract(sin(floor((local.x+local.z)*.66)*1.31)*37.);
      glass=mix(vec3(1.,.78,.45)*blind,glass,day);
    }
    col=mix(vec3(.059,.082,.1),glass,bar);
  }
  if(part>=4&&part<=6){
    col=part==4?vec3(1.,.09,.03):part==5?vec3(.06,1.,.47):vec3(1.,.93,.68);
    if(part==4&&local.z<0.)col*=.29+.71*step(.82,fract(time*1.1));
  }
  vec3 haze=mix(vec3(.1,.155,.24)+sun.w*.25,vec3(.73,.82,.92),day);
  color=vec4(mix(col,haze,1.-exp(-projection.z*.00016)),1.);
}`,_e=`#version 300 es
precision highp float;
uniform sampler2D model;
uniform vec2 size;
uniform vec2 offset;
uniform float opacity;
uniform vec4 river; // waterline, height in patch units, night, wave time
in vec2 uv;
out vec4 color;
void main(){
  vec2 p=uv*size;
  vec2 d=vec2(offset);
  vec4 paint=.25*(texture(model,p+d)+texture(model,p-d)+
    texture(model,p+vec2(d.x,-d.y))+texture(model,p+vec2(-d.x,d.y)));
  if(river.y>0. && uv.y<river.x){
    // Reflect the actual saloon lights below the twin hulls. Wider, broken
    // strokes toward the eye approximate rays scattered by the short waves.
    float t=(river.x-uv.y)/river.y;
    float chop=sin(47.*t+2.6*river.w+sin(uv.x*38.))+.53*sin(18.*t-3.*river.w);
    vec2 q=vec2(uv.x+.012*chop,river.x+(.48*t+.17*chop)*river.y);
    vec4 reflected=texture(model,clamp(q,.002,.998)*size);
    float strength=(1.-paint.a)*(.24+.34*river.z)*(1.-smoothstep(.04,1.,t));
    paint+=reflected*strength;
  }
  color=paint*opacity;
}`,ve=[0,0,1,1],ye=1024,be=512;function xe(e,t,n,r,i){let[a,o,s,c]=t,[l,u,d,f]=n,p=Math.sin(a-e.yaw),m=Math.cos(a-e.yaw),h=e.x+216,g=e.z+94,_=g*Math.sin(a)-h*Math.cos(a);if(_<65)return;let v=h*Math.sin(a)+g*Math.cos(a),y=r,b=0,x=i,S=0,C=e.air?6:19;for(let t of[-C,C])for(let n of e.air?[-8,6]:[-70,16]){let a=Math.max(50,_-t*m+n*p),h=(.5+o*(v+t*p+n*m)/a-l)*r/d;y=Math.min(y,Math.floor(h)-1),b=Math.max(b,Math.ceil(h)+1),x=Math.min(x,Math.floor((c+s*(e.h-(e.air?7:17))/a-u)*i/f)-1),S=Math.max(S,Math.ceil((c+s*(e.h+(e.air?-2:6))/a-u)*i/f)+1)}if(y=Math.max(y,0),b=Math.min(r,b),x=Math.max(x,0),S=Math.min(i,S),!(y>=b||x>=S))return{rect:[y,x,b-y,S-x],depth:_,v:e}}function Se(e,t){let n=ie(),r=e.createVertexArray(),i=e.createFramebuffer();e.bindVertexArray(r),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,n.data,e.STATIC_DRAW);for(let[t,n,r]of[[0,3,0],[1,3,3],[2,1,6]])e.enableVertexAttribArray(t),e.vertexAttribPointer(t,n,e.FLOAT,!1,28,r*4);e.bindVertexArray(null);let a=e.TEXTURE_2D;e.activeTexture(e.TEXTURE7);let o=e.createTexture();e.bindTexture(a,o),e.texStorage2D(a,1,e.RGBA8,ye,be),e.texParameteri(a,e.TEXTURE_MIN_FILTER,e.LINEAR),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,i),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,a,o,0);let s=e.createRenderbuffer();e.bindRenderbuffer(e.RENDERBUFFER,s),e.renderbufferStorage(e.RENDERBUFFER,e.DEPTH_COMPONENT24,ye,be),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.RENDERBUFFER,s),e.bindFramebuffer(e.FRAMEBUFFER,null);let c=t(he,ge),l=t(oe,_e),u=t=>e.getUniformLocation(c,t),d=u(`tile`),f=u(`pose`),p=u(`speed`),m=u(`time`),h=u(`camera`),g=u(`sun`),_=e.getUniformLocation(l,`size`),v=e.getUniformLocation(l,`opacity`),y=e.getUniformLocation(l,`offset`),b=e.getUniformLocation(l,`river`);return e.useProgram(c),e.uniform1i(u(`cityDepth`),6),e.useProgram(l),e.uniform1i(e.getUniformLocation(l,`model`),7),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA),(t,a,o,s,u,x,S=ve)=>{let C=t.map(e=>xe(e,a,S,u,x)).filter(e=>e!==void 0).sort((e,t)=>t.depth-e.depth);for(let{rect:t,v:w,depth:T}of C){let[C,E,D,O]=t,k=Math.min(4,ye/D,be/O),A=Math.floor(D*k),j=Math.floor(O*k);e.bindFramebuffer(e.FRAMEBUFFER,i),e.viewport(0,0,A,j),e.enable(e.SCISSOR_TEST),e.scissor(0,0,A,j),e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT),e.disable(e.SCISSOR_TEST),e.enable(e.DEPTH_TEST),e.enable(e.BLEND),e.useProgram(c),e.uniform4fv(h,a),e.uniform4fv(g,o),e.uniform4f(d,S[0]+C/u*S[2],S[1]+E/x*S[3],D/u*S[2],O/x*S[3]),e.uniform4f(f,w.x,w.h,w.z,w.yaw),e.uniform1f(p,w.speed),e.uniform1f(m,s),e.bindVertexArray(r);let M=w.air?n.split:0;e.drawArrays(e.TRIANGLES,M,w.air?n.data.length/7-M:n.split),e.bindVertexArray(null),e.disable(e.DEPTH_TEST),e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(C,E,D,O),e.useProgram(l),e.uniform2f(_,A/ye,j/be),e.uniform1f(v,w.alpha);let N=((a[3]-5*a[2]/T-S[1])*x/S[3]-E)/O;e.uniform4f(b,N,w.air?0:12*a[2]*x/(T*S[3]*O),1-o[2],s),e.uniform2f(y,k>=3.99?1/ye:0,k>=3.99?1/be:0),e.drawArrays(e.TRIANGLES,0,3),e.disable(e.BLEND)}return e.viewport(0,0,u,x),C.map(e=>e.rect)}}var Ce={1000005:0,1000006:44,1083346:37,1000867:48,1000868:39,1000830:49,1000871:30,1000874:52,1001007:51,1001004:50,1001018:5,1090257:55,1088795:15,1088797:35,1001162:40,1090562:57,1087485:58,1001677:19,1001389:41,1087763:18,1090115:16,1089428:15,1001021:19,1001137:56,1001394:11,1083349:61,1083350:61,1001674:26},we={0:{2:43},37:{0:38},41:{3:62},44:{0:45},60:{0:59}};function Te(e){let t=[],n=45,r=()=>(n=Math.imul(n,1664525)+1013904223>>>0)/4294967296,i=0,a=0,o=e.map(([e,t,n,r,i,a])=>({bin:e,x:t,z:n,h:r,r:Math.sqrt(i*a)*.5})),s=[];function c(e,t,n,r,i){let a=0;for(let o of s){let s=o.h-n;if(s<=0)continue;let c=o.x-e,l=o.z-t,u=c*r+l*i;if(u<=0)continue;let d=Math.sqrt(c*c+l*l),f=Math.max(1,d-o.r),p=s/Math.sqrt(s*s+f*f);a+=u/d*Math.min(1,o.r/d)*p}return .36+.64*Math.exp(-.54*a)}function l(e,t,n){let r=e===39?4.25/3:e===0||e===43?3.05:e===44||e===45?2.82:e===47?1.52:e===48?1.43:e===61?3.18:e===60||e===59?2.25:[5,6,8,11,20,25,26,30,36,40,49,51,56,62].includes(e)?2.4+n%1*.86:1.33+n%1*.58;return Math.max(1,Math.round(t/r))}function u(e,t){let n=e===39?3.88:e===0||e===43?4.06:e===44||e===45?3.93:e===47||e===48?4.12:e===55||e===61?3.36:e===60||e===59?5.1:3.45+t%1*.66;return Math.max(1,Math.round(a/n))/Math.max(1,a)}function d(e,n,r,o,s,d,f,p,m=d,h=-1){let g=Math.hypot(o-e,s-n),_=Math.atan2(s-n,o-e),v=we[i]?.[h]??i,y=v>=37?1:Math.min(1,g/(i<3?64:40)),b=v>=37?1:Math.min(1,Math.max(a,1)/(i<3?138:88)),x=(s-n)/g,S=(e-o)/g,C=f<=3?l(v,g,p):0,w=f<=3?u(v,p):0,T=f<=3?[c(e,n,r,x,S),c(o,s,r,x,S),c(o,s,m,x,S),c(e,n,d,x,S)]:null;for(let i of[0,1,2,0,2,3]){let c=i===1||i===2,l=i<2?r:c?m:d,u=.5+(c?.5:-.5)*y,h=f===9?1-l/16:(a-l)*b/Math.max(1,a);t.push(c?o:e,l,c?s:n,u,h,_,f,p,v,T?.[i]??1,c?C:0,l*w)}}function f(e,n,r,i,a,o,s,c,l){let u=Math.cos(s),f=Math.sin(s),p=[-1,1,1,-1].map((t,n)=>e+(t*i*u-(n<2?-1:1)*a*f)/2),m=[-1,1,1,-1].map((e,t)=>n+(e*i*f+(t<2?-1:1)*a*u)/2);for(let e=0;e<4;e++)d(p[e],m[e],r,p[(e+1)%4],m[(e+1)%4],o,c,l,o,e);for(let e of[0,1,2,0,2,3])t.push(p[e],o,m[e],0,0,0,4,l,0,1,0,0)}for(let n of e){let[e,c,l,u,p,m,h,g,_]=n,v=r()*100,y=h*.001,b=u+_;s=o.filter(t=>t.bin!==e&&(t.x-c)**2+(t.z-l)**2<190**2);let x=g<1950,S=x?[5,8,11,6,20,25,30]:g<1980?[9,1,3,7,8,19,26,29,36]:[15,4,7,12,3,16,17,18,35];i=Ce[e]??S[e%S.length],x&&b<38&&!Ce[e]&&(i=e%2?11:5),a=b;let C=(e,t,n,r)=>f(c,l,e,p*n,m*n,t,y,r,v),w=(e,t,n,r,i,a,o)=>f(c+e*Math.cos(y)-t*Math.sin(y),l+e*Math.sin(y)+t*Math.cos(y),n,r,i,a,y,o,v),T=(e,t,n=b)=>{for(let i=0;i<8;i++){let a=(r()-.5)*e,o=(r()-.5)*t,s=n+1+r()*3;w(a,o,n,1+r()*3,2+r()*2,s,4),i%3==0&&w(a,o,s,.32,.32,s+2+i,6)}};function E(e,n,r,i,a){let o=Math.cos(y),s=Math.sin(y),u=(e,t)=>c+o*e-s*t,f=(e,t)=>l+s*e+o*t,p=Math.max(2,Math.round((a?i:r)/(a?2.35:2.96))),m=Math.max(1,Math.round((n-e)/(a?3.76:3.55)));for(let o=0;o<4;o++){let s=o%2?i:r,c=(e,t)=>[e,r/2+t,-e,-r/2-t][o],l=(e,t)=>[-i/2-t,e,i/2+t,-e][o],h=(e,t)=>[u(c(e,t),l(e,t)),f(c(e,t),l(e,t))],g=s/2;if(!(a?o===1:o===2||o===3)){let[t,r]=h(-g,0),[i,a]=h(g,0);d(t,r,e,i,a,n,0,v);continue}let _=o===(a?1:2)?p:Math.max(2,Math.round(s/2.9)),b=(s-1.1)/_,x=(n-e)/m,S=a?.34:.27;function C(n,r,i,o,s,c,l){let[u,d]=h(n,r),[f,p]=h(i,o),m=Math.atan2(p-d,f-u);for(let r of[0,1,2,0,2,3]){let o=r===1||r===2,h=r<2?s:c;t.push(o?f:u,h,o?p:d,((o?i:n)+g-.55)/b,(h-e)/x,m,l,v+e,a?51:30,1,0,0)}}C(-g,-S,g,-S,e,n,14);for(let t=0;t<=_;t++){let r=-g+.55+t*b,i=b*(a?.18:.239),o=t?r-i:-g,s=t===_?g:r+i,c=t%3==0?.16:.045;C(o,-S,o,c,e,n,16),C(o,c,s,c,e,n,15),C(s,c,s,-S,e,n,16)}for(let r=0;r<=m;r++){let i=e+r*x,o=r?i-x*.18:e,s=r===m?n:i+x*.24;C(-g,0,g,0,o,s,a?17:15),!a&&r<m&&(C(-g,.075,g,.075,s-.105,s,15),C(-g,.076,g,.076,s-.14,s-.105,16));for(let r of[o,s])if(!(r===e||r===n))for(let e of[0,1,2,0,2,3]){let[n,i]=h(e===1||e===2?g:-g,e<2?0:-S);t.push(n,r,i,0,0,y,r===o?16:15,v,30,1,0,0)}}}for(let e of[0,1,2,0,2,3]){let a=(e===1||e===2?1:-1)*r/2,o=(e<2?-1:1)*i/2;t.push(u(a,o),n,f(a,o),0,0,0,4,v,0,1,0,0)}for(let[e,t,a,o]of[[-1.06,-.79,.44,17],[-.79,-.2,.74,15],[-.2,.14,1.08,12]])w(0,0,n+e,r+a,i+a,n+t,o)}function D(e,t,n){w(e,t,n,4.5,3.4,n+.38,4),w(e,t,n+.38,4,3,n+2.3,13),w(e,t,n+2.3,4.25,3.23,n+2.55,15);for(let r of[-1,1])w(e+r,t,n+2.55,1.45,1.45,n+3.1,17),w(e+r,t,n+3.1,1.58,1.58,n+3.25,4)}if(e===1085792||e===1000003){i=42;let t=e===1085792?124:78;f(c,l,0,72,t,5,0,4,v),f(c,l,5,57,t,16,0,11,v),f(c,l,16,61,t+3,18,0,10,v),f(c,l,18,49,t-19,22,0,4,v);for(let e=-t/2;e<=t/2;e+=13)f(c+29,l+e,3,3,2,17,0,10,v);continue}if(e===1090548||e===1090738){i=60,C(0,b,.99,2),C(b*.37,b*.4,1.015,4),C(b-.8,b,1.012,12);for(let e of[-1,1])for(let t=0;t<=9;t++)w(e*p*.498,m*(t/9-.5),1,.8,.8,b,12);w(p*.51,0,3,5,m+5,4.3,4),w(p*.53,0,5.5,.25,m+5,5.8,12);for(let e=-m/2;e<=m/2;e+=3.2)w(p*.527,e,-1,1.2,1.2,4,10),w(p*.53,e,4,.26,.26,5.7,4);w(0,0,b,p*.62,m*.58,b+1.1,4);for(let e=-3;e<4;e++)w(e*6,4,b,5,6,b+2+e%2,4);T(p*.76,m*.62);continue}if(e===1088469){C(0,57,1,4);let e=(e,t,n)=>[c+t*Math.cos(y+e*Math.PI/4),n,l+t*Math.sin(y+e*Math.PI/4)];for(let n=0;n<8;n++)for(let r of[n,n+1,n+2]){let i=r%2;t.push(...i?e(r,45,57):e(r,32,417),(r-n)*.5,i,y+(n+1)*Math.PI/4+Math.PI/2,3,v,34,1,(r-n)*20,i?0:87)}C(416,420,.66,4),C(420,429,.36,4);function n(e,n,r,i,a,o=24){let s=(e,t,n)=>{let r=e*2*Math.PI/o;return[c+n*Math.cos(r),t,l+n*Math.sin(r)]};for(let c=0;c<o;c++){let l=(c+.5)*2*Math.PI/o+Math.PI/2,u=[s(c,e,r),s(c+1,e,r),s(c+1,n,i),s(c,n,i)];for(let e of[0,1,2,0,2,3])t.push(...u[e],0,0,l,a,v,0,1,0,0)}}for(let e of[420,424,429])n(e,e+.87,15.9,15.9,4,40),n(e+.87,e+1.19,16,16,5,40),n(e+1.19,e+1.21,16,9,4,40);for(let[e,t,r,i,a]of[[429,437,3.4,2.45,4],[437,458,2.45,1.75,4],[458,492,1.75,1.14,6],[492,526,1.14,.86,5],[526,540,.86,.52,6],[540,542,.72,.72,7],[542,543,.72,0,7]])n(e,t,r,i,a);for(let e=444;e<535;e+=14){let t=2.7-(e-444)*.017;n(e,e+1.1,t,t,4,16)}for(let e of[-1,1])for(let n of[0,1,2,0,2,3])t.push(c+(n<2?e*14:0)+(n===1||n===2?.42:0),n<2?430:479,l,0,0,0,4,v,0,1,0,0);continue}if(e===1083346){f(c,l,0,86,61,b,y,1,v),i=2,w(0,-30.6,0,86,.3,58,1);for(let e=0;e<=7;e++)w(-43,-30.5+e*61/7,1,1.55,.94,b,21),w(-43.78,-30.5+e*61/7,1,.1,.71,b-.4,21);for(let e=0;e<=10;e++)w(-43+e*8.6,-30.7,1,.94,1.42,b,21),w(-43+e*8.6,-31.44,1,.71,.11,b-.4,21);for(let[e,t,n,r]of[[10.92,.32,.48,17],[9.02,.25,.6,21],[3.16,.38,.54,21],[1.3,.32,.82,17]])w(0,0,b-e,86+n,61+n,b-e+t,r);w(0,0,b-1,87,62,b+.5,12),w(0,0,b+.5,87.34,62.34,b+.72,21),w(-2,2,b,48,31,b+4,4),w(-7,6,b+4,17,23,b+7,4);for(let e=-3;e<=3;e++)D(e*6,-9,b+4);for(let e=0;e<40;e++)r();i=46,a=54;let e=t.length;w(-4,-58,0,38,49,54,1);for(let n=e;n<t.length;n+=12){let e=9*(t[n+1]/54-1);t[n]+=e*Math.cos(y),t[n+2]+=e*Math.sin(y)}w(-4,-57,54,35,47,55,12),w(-4,-57,55,20,24,58,4);continue}if(e===1000005){C(0,78,1.05,1),C(78,85,1.06,4),C(85,b-6,.9,1),C(b-6,b,.98,1),C(b,b+6,.48,4);for(let e=-4;e<=4;e++)f(c+e*3,l-4,b+6,1.4,5,b+8,y,4,v);T(38,26,b+6);continue}if(e===1000867){for(let e=0;e<8;e++){let n=y+(e-.5)*Math.PI/4,r=n+Math.PI/4,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),u=Math.sin(r);i=48,d(c+a*30,l+o*30,0,c+s*30,l+u*30,b,2,v);for(let[e,n]of[[c,l],[c+a*30,l+o*30],[c+s*30,l+u*30]])t.push(e,b,n,0,0,0,4,v,0,1,0,0);let p=(n+r)/2,m=(e,t,n,r,i,a)=>f(c+Math.cos(p)*i-Math.sin(p)*e,l+Math.sin(p)*i+Math.cos(p)*e,t,.55,n,r,p,a,v);if(m(0,b-.68,23,b+.26,27.84,12),e%2){for(let e of[-1,1])m(e*10.95,0,.48,b,27.85,4);continue}i=47;let h=(n+r)/2;for(let e=0;e<4;e++){let t=e===0?0:b-68+e*16,n=15-e*3,r=28.4+(3-e)*.32,i=c+Math.cos(h)*r,a=l+Math.sin(h)*r,o=b-52+e*16;f(i,a,t,2,n*2,o,h,1,v),m(0,o-.46,n*2+.36,o+.18,r+1.08,12);for(let e of[-1,1])m(e*(n-.38),t,.66,o,r+1,12)}}C(b,b+1,.54,4),C(b+1,b+3.5,.39,13);for(let e=-1;e<=1;e++)D(e*5,0,b+3.5);continue}if(e===1000830||e===1001007){let n=e===1001007,r=n?b-15:b,i=n?[.53,.66,.79,.89,.95,.98,1]:[.4,.53,.86,.94,.98,1],a=0;for(let[e,t]of i.entries()){let i=(n?[64,44,33,27,19,13,8]:[58,43,31,28,24,21])[e],o=r*t;n?E(a,o,i,Math.min(m,i),!0):(f(c,l,a,i,Math.min(m,i),o,y,0,v),C(o-.7,o,i/p+.015,12)),a=o}if(n){let e=[[0,3.7],[4,3.7],[6,2.75],[10,1.9],[15,.72]];for(let n=0;n<8;n++){let i=y+n*Math.PI/4;for(let n=1;n<e.length;n++)for(let a of[0,1,2,0,2,3]){let[o,s]=e[a<2?n-1:n],u=i+(a===1||a===2?Math.PI/4:0);t.push(c+Math.cos(u)*s,r+o,l+Math.sin(u)*s,0,0,i+5*Math.PI/8,n===1?18:15,v,51,1,0,0)}w(3.7*Math.cos(i),3.7*Math.sin(i),r,.38,.38,r+4.4,12)}for(let[e,t,n]of[[15,19,1.5],[19,24,.86],[24,35,.46]])w(0,0,r+e,n,n,r+t,4);continue}for(let e=0;e<4;e++)C(r+1.4*e,r+1.4*(e+1),.11-e*.011,4);C(r,r+10,.009,6);continue}if(e===1001004){C(0,b-20,.94,19);for(let e of[-9,-7,-5,-3,3,5,7,9])w(e*p*.046,m*.47,0,.79,.96,b-20,15),w(-p*.47,e*m*.046,0,.96,.79,b-20,15);for(let e of[-.45,.45])for(let t of[-.45,.45])w(e*p,t*m,0,3,3,b-18,12);C(b-21,b-18,.99,12);for(let e=0;e<4;e++){let n=(e,t)=>{let n=(e===1||e===2?1:-1)*p*t/2,r=(e<2?-1:1)*m*t/2;return[c+n*Math.cos(y)-r*Math.sin(y),l+n*Math.sin(y)+r*Math.cos(y)]};for(let r of[0,1,2,0,2,3]){let i=r===1||r===2,[a,o]=n(i?(e+1)%4:e,r<2?.97:.41);t.push(a,r<2?b-18:b,o,+!!i,r<2?0:1,y+e*Math.PI/2,20,v,50,1,0,0)}}C(b,b+2,.42,13);for(let e of[-6,6])D(e,0,b+2);C(b+2,b+9,.033,8);continue}if(e===1000871){let e=[0,.46,.55,.63,.7,.77,.85,.94,1];for(let t=1;t<e.length;t++){let n=b*e[t-1],r=b*e[t],i=1.11-.105*t;E(n,r,p*i,m*i,!1);for(let e of[-1,1])for(let t of[-1,1])w(e*(p*i/2-.46),t*(m*i/2-.46),n,1.26,1.26,r-.8,12)}w(0,0,b,11,6,b+3,13),w(0,0,b+3,11.4,6.4,b+3.36,15);for(let e of[-1,1])D(e*2.55,0,b+3.36);continue}if(e===1000874){let e=25.823,t=16.488;for(let n=0;n<4;n++){let r=.015+n*Math.PI/2,a=Math.cos(r),o=Math.sin(r),s=c+a*e,u=l+o*e;i=n%2?54:52,d(s+o*t,u-a*t,0,s-o*t,u+a*t,b,2,v),i=53,d(s-o*t,u+a*t,0,c+a*t-o*e,l+o*t+a*e,b,2,v);for(let e of[-1,1])f(s+e*o*t,u-e*a*t,0,.18,.18,b+.18,r,13,v)}C(b-.5,b+.22,.63,4),C(b,b+10.7,.47,13),C(b+10.7,b+11.1,.475,4);for(let e=-4;e<=4;e++)w(e*3,0,b,.21,m*.47+.22,b+11.1,4),w(0,e*3,b,p*.47+.2,.25,b+11.1,4);for(let e=-2;e<=2;e++)D(e*5,1,b+11.1);for(let e of[-1,1])for(let t=1;t<=3;t++)w(0,e*m*.235,b+t*2.8,p*.47,.45,b+t*2.8+.18,4);for(let e=0;e<40;e++)r();continue}if(e===1090257){C(0,b-8,1,2);for(let e=48;e<b-9;e+=3.36)w(p*.43,-m*.45,e,8.7,5.4,e+.45,12);for(let e of[-1,1])w(6,e*(m*.5+.45),0,1.4,1.1,b-2,12);C(b-8,b,.8,2),C(b,b+4,.44,4);for(let e=-2;e<=2;e++)f(c+e*2,l,b+4,.75,1.8,b+6+(e+2)%3,y,4,v);continue}if(e===1001162){for(let e of[-1,0,1]){let t=b-7*Math.abs(e);w(e*23,Math.abs(e)*4,0,22,m,t,1),w(e*23,Math.abs(e)*4,t-.9,22.7,m+1,t,12),w(e*23,Math.abs(e)*4,t,14,18,t+4,4)}i=3,w(0,6,0,54,m,b-9,2),T(17,19);continue}if(e===1090562||e===1001389){C(0,b,1,2),C(b,b+9,.79,4);for(let e=-3;e<=3;e++)w(e*5,3,b+8,3,8,b+10+e*e%4,4);e===1001389&&w(18,-20,b-3,19,7,b+12,12);continue}if(e===1001394){C(0,b-57,1,0),C(b-58,b-55,1.03,12);for(let e=0;e<5;e++){let t=b-55+10*e;f(c,l,t,41-e*7,41-e*7,t+10,y,0,v),f(c,l,t+9,43-e*7,43-e*7,t+10.5,y,12,v)}C(b-5,b+5,.05,10),C(b+5,b+10,.02,5);continue}if(e===1087485){for(let e=0;e<4;e++){let n=y+e*Math.PI/2,r=Math.cos(n),i=Math.sin(n),a=(t,n)=>{let a=2.1*Math.sin(Math.PI*t)*Math.sin(27*t+2*Math.sin(14*n)+e),o=1-.12*n,s=(t-.5)*(e%2?m:p)*o,u=-(e%2?p:m)*o/2-a;return[c+r*s-i*u,b*n,l+i*s+r*u]};for(let n=0;n<16;n++)for(let r=0;r<22;r++){let i=n/16,o=r/22,s=(n+1)/16,c=(r+1)/22,l=[a(i,o),a(s,o),a(s,c),a(i,c)],u=Math.atan2(l[1][2]-l[0][2],l[1][0]-l[0][0]);for(let n of[0,1,2,0,2,3])t.push(...l[n],n===1||n===2?s:i,1-(n<2?o:c),u,2,v,58,.65+.35*o,(n===1||n===2?s:i)*Math.round((e%2?m:p)/1.6),(n<2?o:c)*Math.round(b/3.35))}}C(b,b+.8,.88,12),C(b,b+4,.38,4),T(42,34);continue}let[O,k,A,j]=[n[9]/20,n[10]/20,n[11]/20,n[12]/20],M=n[13],N=14+M;if(!M)throw Error(`Missing footprint for `+e);let P=e=>c+n[N+2*e]/20,F=e=>l+n[N+2*e+1]/20,I=x&&b>75,L=I?b*.54:b,ee=x?0:g<1980?1:2,R=0;for(let t=0;t<M;t++){let r=R+n[14+t];for(let t=R;t<r;t++){let n=t+1<r?t+1:R,i=P(t),a=F(t),o=P(n)-i,s=F(n)-a;if(d(i,a,0,P(n),F(n),L,ee,v),e===1000868){let e=Math.hypot(o,s),t=Math.atan2(s,o),n=Math.max(1,Math.round(e/4.25)),r=(n,r,c,l,u)=>f(i+n*o+.13*s/e,a+n*s-.13*o/e,r,c,.5,l,t,u,v);for(let e=0;e<n;e++)r(e/n,6,.24,L,12);r(.5,5.55,e,6.1,12),r(.5,L-3.4,e,L-2.9,4),r(.5,L-.7,e,L+.38,12)}}R=r}for(let e=N+R*2;e<n.length;e++){let r=n[e];t.push(P(r),L,F(r),0,0,0,4,v,0,1,0,0)}let z=(e,t,n,r)=>w(O,k,e,A*n,j*n,t,r);if(I){if(z(L,b*.73,.81,0),z(b*.73,b*.92,.58,0),z(b*.92,b*.97,.46,0),z(b*.97,b,.32,4),b>180){let t=e===1001018,n=t?2.3:1.6;for(let e=0;e<10;e++)z(b+e*n,b+(e+1)*n,.31-e*.028,t?8:12);z(b+n*10,b+n*10+11,.019,6)}}else b>80&&z(b,b+2,.68,4);if(b>22&&(!x||b<75)){let e=3+r()*6;if(z(b,b+e,.46,4),b>60){for(let e=0;e<4;e++)w(O+(r()-.5)*A*.58,k+(r()-.5)*j*.58,b,Math.min(3+r()*5,A*.4),Math.min(5,j*.4),b+r()*8,4);if(r()>.53){let t=b+e+r()*11;z(b,t,.015,4),z(t,t+1.2,.022,7)}}}}s=[];for(let e=0;e<700;e++){let t=-7800+r()*900,n=e*11-5990;a=15+r()**3*38+12*Math.sin(e*.4),i=8,f(t,n,-12,38,16+r()*19,a,0,0,e)}let p=[[-1320,-98],[-1130,-38],[-994,61],[-780,243],[-610,382],[-466,531],[-330,705],[-187,995],[120,1550]];for(let e=1;e<p.length;e++){let[t,n]=p[e-1],[i,a]=p[e],o=Math.ceil(Math.hypot(i-t,a-n)/8);d(t+8,n-8,-10,i+8,a-8,16,9,0);for(let e=0;e<o;e++){let s=t+(i-t)*e/o,c=n+(a-n)*e/o;e%3==1&&f(s+10,c-10,3,1+r()*2,1,4,0,r()<.8?5:7,2),e%3==0&&(f(s+9,c-9,10,.3,.3,16,0,4,2),f(s+9,c-9,16,1.6,1,17,0,5,2))}}let m=(e,t=0)=>[-383+.77*e+.638*t,754-.638*e+.77*t];function h(e,t,n,r,i,a,o=4){let[s,c]=m(e,t);f(s,c,n,r,i,a,-.692,o,3)}function g(e,n,r,i,a,o,s=4){let[c,l]=m(e,n),[u,d]=m(i,n);for(let e of[0,1,2,0,2,3]){let n=e===1||e===2;t.push(n?u:c,(n?a:r)+(e<2?0:o),n?d:l,0,0,-.692,s,3,0,1,0,0)}}for(let e of[0,486]){h(e,0,-6,26,47,15,10);for(let t of[-16,0,16])h(e,t,15,14,6,82,10);for(let n of[-8,8])for(let r of[-1,1]){let i=(t,i,a)=>{let o=t/28,[s,c]=m(e+i*7,n+r*5*(1-o*o));return[s,a?71:58+13*o,c]};for(let e=0;e<28;e++){for(let n of[-1,1]){let r=[i(e,n,!1),i(e+1,n,!1),i(e+1,n,!0),i(e,n,!0)];for(let e of[0,1,2,0,2,3])t.push(...r[e],0,0,-.692+n*Math.PI/2,10,3,0,1,0,0)}let n=[i(e,-1,!1),i(e,1,!1),i(e+1,1,!1),i(e+1,-1,!1)];for(let e of[0,1,2,0,2,3])t.push(...n[e],0,0,-.692,17,3,0,1,0,0)}}h(e,0,71,14,38,81,10);for(let t of[-19,19])for(let n of[-6,0,6])h(e+n,t,14,1.7,1.5,80,10);for(let t of[15,31,70,80])h(e,0,t,16,40,t+1.4,10);h(e,0,81,15,38,82,10);for(let t of[-16,0,16])h(e,t,82,12,6,83.2,10),h(e,t,83.2,8,5,83.6,5);h(e,0,82,.5,.5,94),h(e+2,0,90,4,.25,93,7)}let _=e=>e<0?36+43*((e+345)/345)**2:42+37*((e-243)/243)**2;for(let e=-345;e<510;e+=5){h(e,0,32,5.02,26,35);for(let t of[-12,12])h(e,t,34.6,5.02,.5,34.97,12),h(e,t,35,.29,.29,_(e)),g(e,t,_(e),e+5,_(e+5),.74),g(e,t,37,e+5,37,.35),g(e,t,35,e+2.5,37,.3),g(e+2.5,t,37,e+5,35,.3),e%15==0&&h(e,t,_(e)+.74,1.2,1.2,_(e)+1.94,5);e%10==0&&h(e,-13,37,1.6,1,38,5)}for(let e of[0,486])for(let t of[-1,1])for(let n=1;n<17;n++)for(let r of[-12,12])g(e,r,76,e+t*n*9,37,.29);return new Float32Array(t)}function Ee(e,t){let n=[0,0,1,1],r=0,i=0,a=0;function o(t,n){let r=e.createProgram();for(let[i,a]of[[e.VERTEX_SHADER,t],[e.FRAGMENT_SHADER,n]]){let t=e.createShader(i);e.shaderSource(t,a),e.compileShader(t),e.attachShader(r,t),e.deleteShader(t)}if(e.linkProgram(r),!e.getProgramParameter(r,e.LINK_STATUS))throw Error(e.getProgramInfoLog(r)+` `+e.getAttachedShaders(r)?.map(t=>e.getShaderInfoLog(t)));return r}function s(t,s){let c=o(t,s),l=e.getUniformLocation(c,`camera`),u=e.getUniformLocation(c,`sun`),d=e.getUniformLocation(c,`useDetail`),f=e.getUniformLocation(c,`waveTime`),p=e.getUniformLocation(c,`roomTime`),m=e.getUniformLocation(c,`region`),h=e.getUniformLocation(c,`skySize`);return e.useProgram(c),e.uniform1i(e.getUniformLocation(c,`occluders`),1),e.uniform1i(e.getUniformLocation(c,`stone`),2),e.uniform1i(e.getUniformLocation(c,`office`),3),e.uniform1i(e.getUniformLocation(c,`clouds`),4),e.uniform1i(e.getUniformLocation(c,`detailMap`),5),(t,o,s=0,g=n)=>{e.useProgram(c),d&&e.uniform1i(d,+(g!==n&&x)),m&&e.uniform4fv(m,g),h&&e.uniform2f(h,r,i),e.uniform4fv(l,t),e.uniform4fv(u,o),f&&e.uniform1f(f,s),p&&e.uniform1f(p,a)}}let c=s(oe,ue),l=s(ce,pe),u=s(oe,me),d=`#version 300 es
    precision highp float;
    void main(){}`,f=s(fe,d),p=s(ce,d),m=Te(t);e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,m,e.STATIC_DRAW);for(let[t,n,r]of[[0,3,0],[1,2,3],[2,4,5],[3,1,9],[4,2,10]])e.enableVertexAttribArray(t),e.vertexAttribPointer(t,n,e.FLOAT,!1,48,r*4);let h=Math.min(e.getParameter(e.MAX_TEXTURE_SIZE),e.getParameter(e.MAX_RENDERBUFFER_SIZE)),g=e.getExtension(`EXT_texture_filter_anisotropic`),_=g?e.getParameter(g.MAX_TEXTURE_MAX_ANISOTROPY_EXT):1,v=e.TEXTURE_2D;function y(t){e.activeTexture(e.TEXTURE0+t);let n=e.createTexture();e.bindTexture(v,n);for(let t of[e.TEXTURE_WRAP_S,e.TEXTURE_WRAP_T])e.texParameteri(v,t,e.CLAMP_TO_EDGE);return n}let b=new Map,x=!1;function S(t,n){t===5&&(x=!!n);let r=b.get(t);if(r&&e.deleteTexture(r),b.set(t,y(t)),n){let r=t===4?e.RGBA8:e.SRGB8_ALPHA8;e.texStorage2D(v,Math.floor(Math.log2(n.width))+1,r,n.width,n.height),e.texSubImage2D(v,0,0,0,e.RGBA,e.UNSIGNED_BYTE,n),e.texParameteri(v,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),g&&e.texParameterf(v,g.TEXTURE_MAX_ANISOTROPY_EXT,_),e.generateMipmap(v)}else e.texStorage2D(v,1,e.RGBA8,1,1);e.activeTexture(e.TEXTURE0)}S(2),S(3),S(5);function C(){let t=e.createFramebuffer();return e.bindFramebuffer(e.FRAMEBUFFER,t),t}function w(){if(e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE)throw Error(`Incomplete skyline framebuffer`)}let T=C(),E=innerWidth>760?4096:2048,D=y(1);e.texStorage2D(v,1,e.DEPTH_COMPONENT24,E,E),e.texParameteri(v,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(v,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,v,D,0),e.drawBuffers([e.NONE]),e.readBuffer(e.NONE),w();let O=C(),k=y(6);e.texParameteri(v,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(v,e.TEXTURE_MAG_FILTER,e.NEAREST),e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,v,k,0);let A=y(0);e.texParameteri(v,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,v,A,0),e.bindFramebuffer(e.FRAMEBUFFER,null);let j,M,N=[],P=[];function F(t,n,r){P.length&&(M??=Se(e,o)),N=M?.(P,t,n,r,e.canvas.width,e.canvas.height)??[]}function I(t,r,i,a=n){e.enable(e.DEPTH_TEST),e.clear(e.DEPTH_BUFFER_BIT),e.colorMask(!1,!1,!1,!1),p(t,r,i,a),e.drawArrays(e.TRIANGLES,0,m.length/12),e.colorMask(!0,!0,!0,!0),e.depthFunc(e.EQUAL),l(t,r,i,a),e.drawArrays(e.TRIANGLES,0,m.length/12),e.depthFunc(e.LESS),e.disable(e.DEPTH_TEST)}function L(t,n,o){let{width:s,height:l}=e.canvas,d=Math.round(l*t[3]);n[0]>0&&j!==n&&(e.bindFramebuffer(e.FRAMEBUFFER,T),e.viewport(0,0,E,E),e.enable(e.DEPTH_TEST),e.clear(e.DEPTH_BUFFER_BIT),f(t,n),e.drawArrays(e.TRIANGLES,0,m.length/12),e.disable(e.DEPTH_TEST)),j=n,a=Math.floor(Date.now()/15e3)*15%86400;let p=Math.min(2,Math.sqrt((E===4096?155e5:72e5)/(s*(l-d))),h/Math.max(s,l-d)),g=Math.floor(s*p),_=Math.floor((l-d)*p);e.bindFramebuffer(e.FRAMEBUFFER,O),(r!==g||i!==_)&&(r=g,i=_,e.texImage2D(v,0,e.RGBA,r,i,0,e.RGBA,e.UNSIGNED_BYTE,null),e.activeTexture(e.TEXTURE6),e.texImage2D(v,0,e.DEPTH_COMPONENT24,r,i,0,e.DEPTH_COMPONENT,e.UNSIGNED_INT,null),e.activeTexture(e.TEXTURE0),w()),e.viewport(0,0,r,i),c(t,n),e.drawArrays(e.TRIANGLES,0,3),I(t,n,o),e.bindFramebuffer(e.FRAMEBUFFER,null),e.generateMipmap(v),e.viewport(0,0,s,l),u(t,n,o),e.drawArrays(e.TRIANGLES,0,3),F(t,n,o)}function ee(t,n,r,i){P=i;let{width:a,height:o}=e.canvas;e.enable(e.SCISSOR_TEST),e.scissor(0,0,a,Math.round(o*t[3])),u(t,n,r),e.drawArrays(e.TRIANGLES,0,3);let s=Math.round(o*t[3]);for(let[t,n,r,i]of N){let a=Math.max(n,s);n+i<=a||(e.scissor(t,a,r,n+i-a),e.drawArrays(e.TRIANGLES,0,3))}e.disable(e.SCISSOR_TEST),F(t,n,r)}function R(t,n,r,{W:i,H:a,region:o}){let s=()=>{c(t,n,r,o),e.drawArrays(e.TRIANGLES,0,3),I(t,n,r,o)};if(e.getParameter(e.MAX_SAMPLES)>=4){let t=C(),n=e.createRenderbuffer(),r=C(),o=e.createRenderbuffer(),c=e.createRenderbuffer(),l=Math.min(i,innerWidth>760?1024:768),u=Math.min(a,innerWidth>760?672:448);try{e.bindFramebuffer(e.FRAMEBUFFER,t),e.bindRenderbuffer(e.RENDERBUFFER,n),e.renderbufferStorage(e.RENDERBUFFER,e.RGBA8,l,u),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,n);let d=e.checkFramebufferStatus(e.FRAMEBUFFER)===e.FRAMEBUFFER_COMPLETE;if(e.bindFramebuffer(e.FRAMEBUFFER,r),e.bindRenderbuffer(e.RENDERBUFFER,o),e.renderbufferStorageMultisample(e.RENDERBUFFER,4,e.RGBA8,l,u),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,o),e.bindRenderbuffer(e.RENDERBUFFER,c),e.renderbufferStorageMultisample(e.RENDERBUFFER,4,e.DEPTH_COMPONENT24,l,u),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.RENDERBUFFER,c),d&&e.checkFramebufferStatus(e.FRAMEBUFFER)===e.FRAMEBUFFER_COMPLETE){for(let n=0;n<a;n+=u)for(let o=0;o<i;o+=l){e.bindFramebuffer(e.FRAMEBUFFER,r),e.viewport(-o,-n,i,a),s();let c=Math.min(i-o,l),d=Math.min(a-n,u);e.bindFramebuffer(e.DRAW_FRAMEBUFFER,t),e.blitFramebuffer(0,0,c,d,0,0,c,d,e.COLOR_BUFFER_BIT,e.NEAREST),e.bindFramebuffer(e.READ_FRAMEBUFFER,t),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.blitFramebuffer(0,0,c,d,o,n,o+c,n+d,e.COLOR_BUFFER_BIT,e.NEAREST)}return}}finally{e.bindFramebuffer(e.FRAMEBUFFER,null),e.deleteFramebuffer(t),e.deleteRenderbuffer(n),e.deleteFramebuffer(r),e.deleteRenderbuffer(o),e.deleteRenderbuffer(c)}}e.viewport(0,0,i,a),s()}function z(t,n,r,i,a){let{W:o,H:s,region:c}=i,l=e.canvas;if(e.isContextLost()||!e.getContextAttributes()?.depth)throw Error(`No depth buffer`);try{R(t,n,r,i),P.length&&M?.(P,t,n,r,o,s,[c[0],t[3]+c[1]*(1-t[3]),c[2],c[3]*(1-t[3])]),a.drawImage(l,0,l.height-s,o,s,0,0,o,s)}finally{e.disable(e.DEPTH_TEST),e.viewport(0,0,l.width,l.height),u(t,n,r),e.drawArrays(e.TRIANGLES,0,3),F(t,n,r)}}return{draw:L,upload:S,waves:ee,detail:z}}function De(e){let t=e?.querySelector(`label`),n=e?.querySelector(`progress`),r=e?.querySelector(`output`),i=new Map,a=!1,o=!1;function s(e){!n||!r||n.value===e||(t&&(t.textContent=e===100?`Skyline ready`:e>=90?`Rendering skyline`:`Loading skyline`),n.value=e,r.textContent=e+`%`)}function c(t){if(!(!e||a)){a=!0;for(let e of t)i.set(e,{received:0,total:0,uploaded:!1});e.hidden=!1}}function l(){if(o||!i.size)return;let e=0,t=0,n=0;for(let r of i.values()){if(!r.total)return;e+=r.received,t+=r.total,r.uploaded&&n++}s(Math.min(99,Math.floor(90*e/t+9*n/i.size)))}async function u(e,t){let a=i.get(e);if(!a||o||!t.body||typeof TransformStream>`u`)return t.blob();a.total=Number(t.headers.get(`Content-Length`)),!a.total&&n&&r&&(n.removeAttribute(`value`),r.textContent=`…`);let s=t.body.pipeThrough(new TransformStream({transform(e,t){a.received+=e.byteLength,l(),t.enqueue(e)}})),c=await new Response(s,{headers:{"Content-Type":t.headers.get(`Content-Type`)||``}}).blob();return a.total=a.received=c.size,l(),c}function d(e){let t=i.get(e);t&&(t.uploaded=!0,l())}function f(t){if(!(!e||!a||o)){if(o=!0,i.clear(),!t){e.hidden=!0;return}s(100),e.classList.add(`complete`),window.setTimeout(()=>{e.hidden=!0},480)}}return{begin:c,read:u,uploaded:d,finish:f}}function Oe(e){let t=document.querySelector(`.scene-fallback`);if(!t)return;let n=document.createElement(`dialog`);if(typeof n.showModal!=`function`){t.addEventListener(`toggle`,()=>{t.open&&t.scrollIntoView({block:`start`})});return}let r=document.createElement(`button`);r.type=`button`,r.id=`scene-open`,r.textContent=t.querySelector(`summary`).textContent,r.setAttribute(`aria-haspopup`,`dialog`),n.id=`scene-dialog`,n.setAttribute(`aria-labelledby`,`scene-title`);let i=t.querySelector(`.scene-body`),a=i.querySelector(`.scene-credits`);n.append(t.querySelector(`header`),i),t.replaceWith(r,n),r.addEventListener(`click`,()=>{a.open=!1,n.showModal(),i.scrollTop=0}),n.querySelector(`#scene-close`).addEventListener(`click`,()=>n.close());let o=!1;return n.addEventListener(`pointerdown`,e=>{o=e.target===n}),n.addEventListener(`click`,e=>{o&&e.target===n&&n.close(),o=!1}),n.addEventListener(`close`,()=>{r.focus({preventScroll:!0}),e()}),a.addEventListener(`toggle`,()=>{a.open&&a.scrollIntoView({block:`start`})}),n}var B=document.querySelector(`#flight`),ke=n(B),V=document.querySelector(`#ny-time`),Ae=new Intl.DateTimeFormat(`en-US`,{timeZone:`America/New_York`,hour:`numeric`,minute:`2-digit`}),je=matchMedia(`(prefers-reduced-motion: reduce)`),Me=navigator.connection?.saveData,H=je.matches||!!Me,U=De(document.querySelector(`.sky-load`)),W=null,G=[],K,q=!1,Ne=``,Pe=[],J=!1,Fe=0,Y=0,Ie=0,Le=0,Re,ze;function Be(){Re?.abort(),Re=void 0,ze&&ze===K&&ze.upload(5),ze=void 0}async function Ve(e,t){if(innerWidth>760||G[2]<=0||t.region[2]>.36||!_(t,Pe)){Be();return}if(Re||ze===e)return;let n=Re=new AbortController;try{let t=await fetch(`/assets/scenes/detail.webp`,{signal:n.signal,priority:`low`});if(!t.ok)throw Error(`Detail atlas unavailable`);let r=await createImageBitmap(await t.blob());try{if(n.signal.aborted||e!==K||!q||H)return;e.upload(5,r),ze=e,He()}finally{r.close()}}catch(e){n.signal.aborted||console.warn(String(e))}}var He=v(B,()=>{let e=K;if(!(!e||!q||H||B.hidden))return{view:Pe,paint:(t,n)=>{e.detail(Pe,G,Ie,t,n),Ve(e,t)}}},Be),Ue=t(),We=!1;function Ge(){Ue.enable(We&&q&&!J&&!X?.open&&!document.hidden&&!H,!We||!q||document.hidden||H)}var X,Z=null;function Ke(e){Fe=0,!(!K||!q||J||X?.open||document.hidden||H)&&(e<Le?Y=0:e-Y>=1e3/24&&(Y&&(Ie+=Math.min(e-Y,100)/1e3),Y=e,K.waves(Pe,G,Ie,Ue.frame())),Fe=requestAnimationFrame(Ke))}function qe(){Ge(),!Fe&&q&&!J&&!X?.open&&!document.hidden&&!H&&(Y=0,Fe=requestAnimationFrame(Ke))}var Je=0;function Ye(){clearTimeout(Je);let e=Le-performance.now();q&&!H&&e>0?Je=window.setTimeout(Ye,Math.ceil(e)):document.hidden||$e()}window.addEventListener(`scroll`,()=>{Le=performance.now()+380},{passive:!0});function Xe(){if(ke.mount(),We=!!document.querySelector(`.landing`),We){if(!W){X=Oe(qe),X?.addEventListener(`toggle`,Ge),Z=document.querySelector(`.scene-time`),Z&&V.dateTime&&(Z.textContent=Ae.format(new Date(V.dateTime)),Z.dateTime=V.dateTime,Z.hidden=!1);let e=W=document.querySelector(`#water-toggle`);W.addEventListener(`click`,()=>{J=!J,e.textContent=J?`Resume water`:`Pause water`,qe()})}}else X?.open&&X.close(),q&&K&&K.waves(Pe,G,Ie,[]);Ge(),W&&(W.hidden=!q)}function Ze(e,t,n){let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)}function Qe(e){V.textContent=`NYC · `+Ae.format(e),V.dateTime=e.toISOString(),V.hidden=!1,Z&&(Z.textContent=Ae.format(e),Z.dateTime=V.dateTime,Z.hidden=!1)}function $e(){let e=new Date,{altitude:t,azimuth:n}=re(e),r=Ze(-5,10,t),i=[t,(n-270)*Math.PI/180,r,Ze(-14,-4,t)*(1-r)];Qe(e),at(i)}function Q(){if(q||Ge(),B.hidden=!q,W&&(W.hidden=!q),!q||!K||document.hidden){He();return}let e=B.clientWidth,t=B.clientHeight;if(!e||!t)return;let n=Math.min(devicePixelRatio,3,Math.sqrt((e<=760?42e5:126e5)/(e*t))),r=Math.round(e*n),i=Math.round(t*n),a=Math.round(t*Number(getComputedStyle(B).getPropertyValue(`--shore-ratio`))),o=a*1.26,s=[41*Math.PI/180,Math.max(o/e,.41),o/t,1-a/t],c=[r,i,...s,...G].join();if(c===Ne){qe();return}(B.width!==r||B.height!==i)&&(B.width=r,B.height=i);try{K.draw(s,G,Ie),Pe=s,He(),qe(),Ne=c,U.finish(!0),ke.update(G,s)}catch(e){q=!1,Ge(),B.hidden=!0,He(),W&&(W.hidden=!0),U.finish(!1),console.warn(String(e))}}var et=0,$,tt=0,nt=new Set,rt=new Map;function it(e,t,n){if(nt.has(e))return;let r=rt.get(e);if(r)return r;let i=(async()=>{let r=await fetch(`/assets/scenes/`+t,{priority:`low`});if(!r.ok)throw Error(`Material unavailable: `+t);let i=await createImageBitmap(await U.read(e,r));try{let t=await n;t===K&&!H&&(t.upload(e,i),nt.add(e),U.uploaded(e))}finally{i.close()}})().finally(()=>{rt.get(e)===i&&rt.delete(e)});return rt.set(e,i),i}async function at(e){let t=++tt;if(H){q=!1,U.finish(!1),Ne=``,Q();return}let n=B.getContext(`webgl2`,{alpha:!1,antialias:!1,preserveDrawingBuffer:!0});if(!n||n.isContextLost()){Q();return}if(et||=n.getParameter(n.MAX_TEXTURE_SIZE),et<4096){Q();return}if(!$){let e=fetch(`/assets/scenes/pier.json`,{priority:`low`}).then(e=>{if(!e.ok)throw Error(`Skyline model unavailable`);return e.json()}).then(t=>{if(n.isContextLost())throw Error(`Lost skyline context`);let r=Ee(n,t);return $===e&&(K=r),r}).catch(t=>{throw $===e&&($=void 0),t});$=e}let[r,,i]=e,a=innerWidth>760&&et>=8192,o=a?`walls.webp`:`walls-phone.webp`,s=a?`windows.webp`:`windows-phone.webp`;U.begin([4,...i>0?[2]:[],...i<1?[3]:[]]),q||Q();try{if(await Promise.all([$,it(4,`clouds.webp`,$),i>0&&it(2,o,$),i<1&&it(3,s,$)]),t!==tt)return;G=e,q=!0,i===1&&r<13&&it(3,s,$)?.catch(console.warn),i===0&&r>-8&&it(2,o,$)?.catch(console.warn)}catch(e){if(t!==tt)return;U.finish(!1),console.warn(String(e))}Q()}B.addEventListener(`webglcontextlost`,e=>{e.preventDefault(),U.finish(!1),tt++,et=0,Ne=``,$=void 0,K=void 0,rt.clear(),nt.clear(),q=!1,Q()});var ot=0;function st(){if(clearTimeout(ot),document.hidden){Ge();return}Ye(),ot=window.setTimeout(st,15e3-Date.now()%15e3)}B.addEventListener(`webglcontextrestored`,st),je.addEventListener(`change`,e=>{H=e.matches||!!Me,st()}),document.addEventListener(`visibilitychange`,st),new ResizeObserver(Q).observe(B),window.addEventListener(`resize`,Q),h(Xe),H?st():(Qe(new Date),requestAnimationFrame(()=>requestAnimationFrame(st)));