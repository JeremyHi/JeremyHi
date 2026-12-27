function e(e,t,n){let r=e.at(-1);if(!r)return;let i=t-r.at,a=n?20:40;if(i>=a||i<-3)return;let o=t-(n?6:12),s=e.findIndex(e=>e.at>=o),c=s<0?r:e[s],l=s>0?e[s-1]:c,u=l===c?0:(o-l.at)/(c.at-l.at),d=(e,t)=>e+(t-e)*u,f=(l.course??c.course??45)*Math.PI/180,p=c.course===null?0:c.course*Math.PI/180-f,m=f+u*Math.atan2(Math.sin(p),Math.cos(p)),h=(r.course===null?0:Math.min(n?1:2,Math.max(0,o-r.at)))*r.speed,g=d(l.x,c.x)+Math.sin(m)*h,_=d(l.z,c.z)+Math.cos(m)*h,v=d(l.h,c.h),y=d(l.speed,c.speed);if(!(![g,_,v,m,y].every(Number.isFinite)||!n&&_-g>1200))return{x:g,z:_,h:v,yaw:m,speed:y,air:n,alpha:Math.min(1,(a-i)/4)}}function t(){let t,n=0,r=0,i,a=e=>{let t=document.querySelector(`.traffic-status`);t&&(t.textContent=e)};async function o(){let e=i=new AbortController,s=setTimeout(()=>e.abort(),6e3),c=5e3;try{let r=await fetch(`/api/pier-traffic`,{signal:e.signal,cache:`no-store`,priority:`low`});if(!r.ok)throw Error();let o=await r.json();if(!Number.isFinite(o.now)||![o.ferries,o.helicopters].every(e=>Array.isArray(e?.tracks)&&e.tracks.every(e=>Array.isArray(e)&&e.every(e=>e&&[e.at,e.x,e.z,e.h,e.speed].every(Number.isFinite)&&(e.course===null||Number.isFinite(e.course))))))throw Error();if(i!==e)return;t=o,n=performance.now();let s=[o.ferries.available&&`NYC Ferry`,o.helicopters.available&&`adsb.fi`].filter(Boolean);a(s.length?`Connected to `+s.join(` and `)+`.`:`Traffic feeds unavailable.`)}catch{if(i!==e)return;c=3e4,a(`Traffic feeds unavailable.`)}finally{clearTimeout(s),i===e&&(r=window.setTimeout(o,c))}}return{enable(e,n=!1){e?i||o():(clearTimeout(r),i?.abort(),i=void 0,n&&(t=void 0,a(``)))},frame(){let r=[];if(t){let i=t.now+(performance.now()-n)/1e3;for(let n of[t.ferries,t.helicopters])for(let a of n.tracks){let o=e(a,i,n===t.helicopters);o&&r.push(o)}}return r}}}function n(e){let t=matchMedia(`(prefers-reduced-motion: reduce), (forced-colors: active), (prefers-reduced-transparency: reduce)`),n=document.createElement(`canvas`);n.width=96,n.height=8;let o=n.getContext(`2d`,{willReadFrequently:!0}),s,c=[],l=[],u=[],d=0,f=!1,p=new ResizeObserver(b),m=new Set,h=new IntersectionObserver(e=>{for(let t of e){let e=t.target;t.isIntersecting&&u.includes(e)?m.add(e):m.delete(e)}b()}),g=new WeakMap,_=0;function v(){cancelAnimationFrame(_),!(c[2]===1||!u.length||!l.length)&&(_=requestAnimationFrame(()=>{_=requestAnimationFrame(y)}))}function y(){if(!o||!l.length||!u.length||e.hidden||t.matches)return;let n=e.height*(1-l[3]);o.drawImage(e,0,n*.79,e.width,n*.2,0,0,96,8),s=o.getImageData(0,0,96,8).data,b()}function b(){!d&&m.size&&!document.hidden&&!t.matches&&c.length&&(d=requestAnimationFrame(S))}function x(){h.disconnect(),p.disconnect(),window.removeEventListener(`scroll`,b),m.clear(),u=Array.from(document.querySelectorAll(`.work-group, .featured-project`)),f=!!u[0]?.classList.contains(`work-group`),u.length&&!t.matches&&window.addEventListener(`scroll`,b,{passive:!0});for(let e of u)h.observe(e),p.observe(e);v()}function S(){if(d=0,!m.size||t.matches||document.hidden||e.hidden)return;let n=e.clientWidth,o=e.clientHeight;if(!n||!o)return;let u=i(n,o,l,c),{sx:p,sy:h,day:_,twilight:v,warm:y,shore:b,fx:x}=u,S=Array.from(m,e=>({panel:e,rect:e.getBoundingClientRect()}));for(let{panel:e,rect:t}of S){if(t.bottom<0||t.top>o)continue;let i=e.querySelector(`.reflections canvas`);if(!i){i=document.createElement(`canvas`);let t=document.createElement(`span`);if(t.className=`reflections`,f){let e=document.createElement(`span`);e.className=`work-bevel`,e.append(i),t.append(e)}else t.append(i);i.setAttribute(`aria-hidden`,`true`),e.append(t)}if(!f){let i=t.left+t.width/2,a=(t.top+t.height/2-b)/u.fy,o=(i-n/2)/x,c=Math.exp(-3*((o-p)**2+(a+h)**2)),l=Math.exp(-18*a*a),d=Math.min(95,Math.max(0,Math.floor(96*i/n))),f=Math.min(7,Math.max(0,4+a*12)),m=Math.min(6,Math.floor(f)),g=4*(m*96+d),S=(1-_)*l,C=y*(_+v)*(.35+.65*c),w=r.map((e,t)=>{let n=[144,201,255][t],r=[255,183,108][t],i=s?.[g+t]??0,a=s?.[g+384+t]??0,o=S*(i+(a-i)*(f-m));return Math.min(255,Math.round(n+(r-n)*C+o*.65+_*c*30))}),T=.022+.04*l+.026*_*c,E=w.join(` `);e.style.getPropertyValue(`--reflection`)!==E&&e.style.setProperty(`--reflection`,E);let D=T.toFixed(3);e.style.getPropertyValue(`--wash`)!==D&&e.style.setProperty(`--wash`,D)}let c=Math.ceil(t.width/5),l=Math.ceil(t.height/5);i.width!==c&&(i.width=c),i.height!==l&&(i.height=l);let d=i.getContext(`2d`);if(!d)continue;let m=g.get(i);(!m||m.width!==c||m.height!==l)&&(m=d.createImageData(c,l),g.set(i,m)),a(m,t,u,s,f?i.closest(`.reflections`):null),d.putImageData(m,0,0)}}return t.addEventListener(`change`,x),document.addEventListener(`visibilitychange`,b),{mount:x,update(e,t){c=e,l=t,v(),b()}}}var r=[650,530,460];function i(e,t,n,r){let[i,a,o,s]=r,c=i*Math.PI/180,l=a-n[0],u=Math.sin(l)*Math.cos(c),d=-Math.sin(c),f=Math.cos(l)*Math.cos(c),p=t*(1-n[3]),m=e*n[1],h=t*n[2];return{width:e,sx:u,sy:d,sz:f,day:o,twilight:s,warm:Math.exp(-Math.abs(i-3)*.09),shore:p,fx:m,fy:h}}function a(e,t,n,i,a){let{width:o,height:s,data:c}=e,{width:l,sx:u,sy:d,sz:f,day:p,twilight:m,shore:h,fx:g,fy:_}=n,v=n.warm*(p+m);if(a){let e=l/2-t.left+g*u*(.64*p+.32*m),n=h-t.top+_*d*(.8*p+.4*m),r=[151+104*v,207-27*v,255-144*v].map(Math.round).join(` `),i=.022+.032*p+.02*v;a.style.background=`radial-gradient(${Math.round(_*.78)}px at ${e.toFixed(1)}px ${n.toFixed(1)}px,rgb(${r} / ${i.toFixed(3)}),transparent)`}for(let e=0;e<s;e++){let n=(e+.5)*t.height/s,y=(t.top+n-h)/_,b=(1-p)*Math.exp(-6*y*y),x=Math.max(0,Math.min(7,3.5+y*6)),S=Math.min(6,Math.floor(x));if(!a&&e>=2&&e<s-2)continue;let C=e<8||e>=s-8?8:2;for(let a=0;a<o;a++){e>=2&&e<s-2&&a===C&&(a=Math.max(a,o-C));let h=(a+.5)*t.width/o,_=t.left+h,w=(_-l/2)/g,T=.18*Math.cos(h*.018+n*.011),E=.16*Math.sin(n*.021-h*.009),D=1/Math.hypot(1,w,y),O=1+T*T+E*E,k=(1-w*T-y*E)*D,A=k/Math.sqrt(O),j=2*k/O*(u*T+d*E+f)+D*(w*u+y*d-f),M=Math.max(0,j)**8*(p+.45*m),N=4*Math.PI*780*Math.sqrt(1.46**2-1+A**2),P=p*(.5+.5*j),F=Math.max(0,Math.min(95,95*_/l+T*5)),I=Math.min(94,Math.floor(F)),L=4*(e*o+a);for(let e=0;e<3;e++){let t=0;if(i&&b>0){let n=4*(S*96+I)+e,r=n+384,a=i[n]+(i[n+4]-i[n])*(F-I);t=b*(a+(i[r]+(i[r+4]-i[r])*(F-I)-a)*(x-S))}let n=.925-.09*Math.cos(N/r[e]),a=132+36*e+35*(1-A)+P*34;c[L+e]=n*(a+M*(104-e*58*v)+t*.82)}c[L+3]=118+46*(1-A)+32*P+35*M+20*b}}}function o(){if(!window.location.hash)return null;let e;try{e=decodeURIComponent(window.location.hash.slice(1))}catch{return null}let t=document.getElementById(e);return t?.classList.contains(`project`)?t:null}function s(){let e=o();if(!e){location.hash||document.querySelector(`details[data-project-details][open]`)?.closest(`article`)?.scrollIntoView();return}let t=e.querySelector(`details[data-project-details]`);t&&u(t,!0,!1),e.scrollIntoView({block:`start`,behavior:`auto`})}var c=matchMedia(`(prefers-reduced-motion: reduce)`),l=new Map;function u(e,t,n=!0){let r=e.querySelector(`.project-detail-body`),i=e.open?r.getBoundingClientRect().height:0,a=e.open?getComputedStyle(r).opacity:`0`;if(l.get(e)?.cancel(),l.delete(e),e.classList.remove(`closing`),!n||c.matches||!r.animate){e.open=t;return}e.open=!0,e.classList.toggle(`closing`,!t);let o=r.animate([{height:i+`px`,opacity:a},{height:(t?r.scrollHeight:0)+`px`,opacity:Number(t)}],{duration:t?260:190,easing:`cubic-bezier(.22,.7,.25,1)`});l.set(e,o),o.onfinish=()=>{l.get(e)===o&&(l.delete(e),e.open=t,e.classList.remove(`closing`))}}function d(){for(let e of document.querySelectorAll(`details[data-project-details]`))e.querySelector(`summary`).addEventListener(`click`,t=>{t.preventDefault(),u(e,!e.open||e.classList.contains(`closing`))});let e=matchMedia(`(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)`);for(let t of document.querySelectorAll(`.work-group`)){let n=0,r=0,i=0;function a(){cancelAnimationFrame(n),n=0,t.classList.remove(`is-lit`)}t.addEventListener(`pointermove`,a=>{!e.matches||a.pointerType===`touch`||(r=a.clientX,i=a.clientY,!n&&(n=requestAnimationFrame(()=>{n=0;let e=t.getBoundingClientRect();t.style.setProperty(`--light-x`,r-e.left+`px`),t.style.setProperty(`--light-y`,i-e.top+`px`),t.classList.add(`is-lit`)})))}),t.addEventListener(`pointerleave`,a),t.addEventListener(`pointercancel`,a),e.addEventListener(`change`,a)}}function f(){for(let e of document.querySelectorAll(`[data-copy-link], [data-copy-address]`)){let t=e instanceof HTMLAnchorElement,n=t?`copy link`:`copy`,r=t?e.href:e.dataset.copyAddress,i=e.closest(`article, section`)?.querySelector(`h2,h3`)?.textContent.trim()||``;e.hidden=!1,e.textContent=n,e.setAttribute(`aria-label`,n+` for `+i);let a=document.createElement(`span`);a.className=`visually-hidden`,a.setAttribute(`role`,`status`),e.after(a);let o,s;e.addEventListener(`click`,async c=>{if(!(t&&(c.ctrlKey||c.metaKey||c.shiftKey||c.altKey))&&(c.preventDefault(),!e.hasAttribute(`aria-busy`))){e.setAttribute(`aria-busy`,`true`),clearTimeout(o),s?.remove(),a.textContent=``;try{await navigator.clipboard.writeText(r),e.textContent=`copied ✓`,a.textContent=i+(t?` link copied`:` address copied`),o=window.setTimeout(()=>{e.textContent=n},2200)}catch{e.textContent=n;let t=document.createElement(`input`);s=t,t.className=`manual-copy`,t.readOnly=!0,t.value=r,t.setAttribute(`aria-label`,`Copy manually`),e.parentElement.after(t),a.textContent=`Automatic copy unavailable. Copy the selected text manually.`,t.focus(),t.select(),t.addEventListener(`keydown`,n=>{n.key===`Escape`&&(t.remove(),e.focus())})}finally{e.removeAttribute(`aria-busy`)}}})}}var p=`title, link[rel=canonical], meta[name=description], meta[name=robots], meta[property^="og:"], meta[name^="twitter:"], script[type="application/ld+json"]`;function m(e){let t=e.querySelector(`main#main`),n=e.querySelector(`footer.base`);if(!t||!n||!e.querySelector(`#shell > #flight`))throw Error(`Unknown page layout`);return{main:t,footer:n,note:e.querySelector(`.scene-note`),current:e.querySelector(`.primary-nav [aria-current]`)?.getAttribute(`href`),head:[...e.head.querySelectorAll(p)],initialized:!1}}function h(e){let t=document.getElementById(`shell`),n=matchMedia(`(prefers-reduced-motion: reduce)`),r=m(document),i=new Map([[location.pathname,r]]),a,o=0,c=0,l=new Map;history.replaceState({...history.state,entry:c},``),history.scrollRestoration=`manual`;function u(){r.initialized||(d(),f(),r.initialized=!0),e()}u(),s(),window.addEventListener(`hashchange`,s);async function p(e,d){a?.abort();let f=a=new AbortController;try{let a=i.get(e.pathname);if(!a){let t=await fetch(e,{signal:f.signal});if(!t.ok||t.redirected||!t.headers.get(`content-type`)?.includes(`text/html`))throw Error(`Expected a static page`);let n=new DOMParser().parseFromString(await t.text(),`text/html`);if(f.signal.aborted)return;if(n.querySelector(`script[type=module]`)?.src!==document.querySelector(`script[type=module]`)?.src)throw Error(`Site version changed`);a=m(n),i.set(e.pathname,a)}if(l.set(c,scrollY),d||history.pushState({entry:++o},``,e),c=history.state?.entry??++o,a!==r){r.note?.remove(),r.main.replaceWith(a.main),r.footer.replaceWith(a.footer),t.classList.toggle(`landing`,!!a.note),a.note&&t.after(a.note);for(let e of r.head)e.remove();document.head.append(...a.head);for(let e of document.querySelectorAll(`.primary-nav a`))e.getAttribute(`href`)===a.current?e.setAttribute(`aria-current`,`page`):e.removeAttribute(`aria-current`);if(r=a,u(),!n.matches&&typeof r.main.animate==`function`)for(let e of r.main.querySelectorAll(`.hero, .featured, .subpage, .work-page .subpage-header, .work-group`))e.animate([{opacity:0},{opacity:1}],{duration:180,easing:`ease-out`})}r.main.focus({preventScroll:!0}),window.scrollTo(0,d?l.get(c)??0:0),(!d||!l.has(c))&&(e.hash===`#main`?r.main.scrollIntoView():s())}catch{f.signal.aborted||location.assign(e.href)}}document.addEventListener(`click`,e=>{if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||!(e.target instanceof Element))return;let t=e.target.closest(`a[href]`);if(!t||t.target||t.hasAttribute(`download`)||t.hasAttribute(`data-copy-link`))return;let n=new URL(t.href);if(!(n.origin!==location.origin||!/^\/(?:work\/(?:[\w-]+\/)?|contact\/|socials\/|crypto\/)?$/.test(n.pathname))){if(n.hash&&n.hash!==`#main`&&n.pathname===location.pathname){a?.abort();return}if(e.preventDefault(),n.href===location.href&&r===i.get(n.pathname)){a?.abort(),r.main.focus({preventScroll:!0}),window.scrollTo(0,0);return}p(n,!1)}}),window.addEventListener(`popstate`,()=>{if(r===i.get(location.pathname)&&location.hash&&location.hash!==`#main`){a?.abort();return}p(new URL(location.href),!0)})}function g(e,t,n,r,i,a){let{scale:o,width:s,height:c,offsetLeft:l,offsetTop:u}=t;if(o<1.15||n<=0||e.width<=0)return;let d=Math.max(0,l-e.left),f=Math.max(0,u-e.top),p=Math.min(e.width,l+s-e.left)-d,m=Math.min(n,u+c-e.top)-f;if(p<1||m<1)return;let h=e.width<=760?3e6:126e5,g=Math.min(o*a,r/p,i/m,Math.sqrt(h/(p*m)));if(!(g<=1.05*r/e.width))return{x:d,y:f,w:p,h:m,W:Math.floor(p*g),H:Math.floor(m*g),region:[d/e.width,1-(f+m)/n,p/e.width,m/n]}}function _(e,t){let n=window.visualViewport,r,i=0,a=``;function o(){clearTimeout(i),a=``,r&&=(r.remove(),r.width=r.height=0,void 0)}function s(){let i=t();if(!n||!i||document.hidden)return o();let s=e.getBoundingClientRect(),c=g(s,n,s.height*(1-i.view[3]),e.width,e.height,devicePixelRatio);if(!c)return o();let l=[...c.region,c.W,c.H].join();if(a===l)return;let{W:u,H:d,x:f,y:p,w:m,h}=c;if(!u||!d)return o();try{let t=r??document.createElement(`canvas`),n=t.getContext(`2d`,{alpha:!1});if(!n)return o();t.width!==u&&(t.width=u),t.height!==d&&(t.height=d),i.paint(c,n),t.setAttribute(`aria-hidden`,`true`),t.className=`skyline-detail`,Object.assign(t.style,{position:getComputedStyle(e).position,pointerEvents:`none`,zIndex:`-2`,left:e.offsetLeft+f+`px`,top:e.offsetTop+p+`px`,width:m+`px`,height:h+`px`}),r||e.after(t),r=t,a=l}catch(e){o(),console.warn(`Skyline detail unavailable`,e)}}function c(){if(clearTimeout(i),!n||n.scale<1.15||document.hidden){r&&o();return}i=window.setTimeout(s,150)}return n?.addEventListener(`resize`,c),n?.addEventListener(`scroll`,c),window.addEventListener(`scroll`,c,{passive:!0}),document.addEventListener(`visibilitychange`,c),()=>{a=``,t()?c():o()}}var{PI:v,sin:y,cos:b,tan:x,asin:S,atan2:C,acos:w,sqrt:T,abs:E,round:D,floor:O}=Math,k=v/180,A=1e3*60*60*24,j=2440588,M=2451545;function N(e){return e.valueOf()/A-.5+j-M}function P(e){let t=2e3+e/365.2425,n;return t<1920?(n=t-1900,-2.79+n*(1.494119+n*(-.0598939+n*(.0061966-n*197e-6)))):t<1941?(n=t-1920,21.2+n*(.84493+n*(-.0761+n*.0020936))):t<1961?(n=t-1950,29.07+n*(.407+n*(-1/233+n/2547))):t<1986?(n=t-1975,45.45+n*(1.067+n*(-1/260-n/718))):t<2005?(n=t-2e3,63.86+n*(.3345+n*(-.060374+n*(.0017275+n*(651814e-9+n*2373599e-11))))):t<2050?(n=t-2e3,62.92+n*(.32217+n*.005589)):(n=(t-1820)/100,-20+32*n*n-.5628*(2150-t))}function F(e){return e+P(e)/86400}function I(e,t,n){return(C(y(e),b(e)*y(t)-x(n)*b(t))/k+540)%360}function L(e,t,n){return S(y(t)*y(n)+b(t)*b(n)*b(e))}function ee(e,t){return k*(280.46061837+360.98564736629*e)-t}function R(e){return e<0&&(e=0),2967e-7/x(e+.00312536/(e+.08901179))}function z(e){let t=e/36525,n=k*(280.46646+t*(36000.76983+t*3032e-7)),r=k*(357.52911+t*(35999.05029-t*1537e-7)),i=y(r),a=b(r),o=k*((1.914602-t*(.004817+t*14e-6))*i+(.019993-101e-6*t)*2*i*a+289e-6*i*(3-4*i*i)),s=k*(125.04-1934.136*t),c=n+o-k*(.00569+.00478*y(s)),l=k*(23.439291-t*(.0130042+t*(16e-8-t*504e-9)))+k*.00256*b(s);return{ra:C(b(l)*y(c),b(c)),dec:S(y(l)*y(c)),lon:c}}function te(e,t,n){let r=k*-n,i=k*t,a=N(e),o=z(F(a)),s=ee(a,r)-o.ra,c=L(s,i,o.dec);return{azimuth:I(s,i,o.dec),altitude:(c+R(c))/k}}new Int32Array([0,0,1,0,6288774,-20905355,2,0,-1,0,1274027,-3699111,2,0,0,0,658314,-2955968,0,0,2,0,213618,-569925,0,1,0,0,-185116,48888,0,0,0,2,-114332,-3149,2,0,-2,0,58793,246158,2,-1,-1,0,57066,-152138,2,0,1,0,53322,-170733,2,-1,0,0,45758,-204586,0,1,-1,0,-40923,-129620,1,0,0,0,-34720,108743,0,1,1,0,-30383,104755,2,0,0,-2,15327,10321,0,0,1,2,-12528,0,0,0,1,-2,10980,79661,4,0,-1,0,10675,-34782,0,0,3,0,10034,-23210,4,0,-2,0,8548,-21636,2,1,-1,0,-7888,24208,2,1,0,0,-6766,30824,1,0,-1,0,-5163,-8379,1,1,0,0,4987,-16675,2,-1,1,0,4036,-12831,2,0,2,0,3994,-10445,4,0,0,0,3861,-11650,2,0,-3,0,3665,14403,0,1,-2,0,-2689,-7003,2,0,-1,2,-2602,0,2,-1,-2,0,2390,10056,1,0,1,0,-2348,6322,2,-2,0,0,2236,-9884,0,1,2,0,-2120,5751,0,2,0,0,-2069,0,2,-2,-1,0,2048,-4950,2,0,1,-2,-1773,4130,2,0,0,2,-1595,0,4,-1,-1,0,1215,-3958,0,0,2,2,-1110,0,3,0,-1,0,-892,3258,2,1,1,0,-810,2616,4,-1,-2,0,759,-1897,0,2,-1,0,-713,-2117,2,2,-1,0,-700,2354,2,1,-2,0,691,0,2,-1,0,-2,596,0,4,0,1,0,549,-1423,0,0,4,0,537,-1117,4,-1,0,0,520,-1571,1,0,-2,0,-487,-1739,2,1,0,-2,-399,0,0,0,2,-2,-381,-4421,1,1,1,0,351,0,3,0,-2,0,-340,0,4,0,-3,0,330,0,2,-1,2,0,327,0,0,2,1,0,-323,1165,1,1,-1,0,299,0,2,0,3,0,294,0,2,0,-1,-2,0,8752]),new Int32Array([0,0,0,1,5128122,0,0,1,1,280602,0,0,1,-1,277693,2,0,0,-1,173237,2,0,-1,1,55413,2,0,-1,-1,46271,2,0,0,1,32573,0,0,2,1,17198,2,0,1,-1,9266,0,0,2,-1,8822,2,-1,0,-1,8216,2,0,-2,-1,4324,2,0,1,1,4200,2,1,0,-1,-3359,2,-1,-1,1,2463,2,-1,0,1,2211,2,-1,-1,-1,2065,0,1,-1,-1,-1870,4,0,-1,-1,1828,0,1,0,1,-1794,0,0,0,3,-1749,0,1,-1,1,-1565,1,0,0,1,-1491,0,1,1,1,-1475,0,1,1,-1,-1410,0,1,0,-1,-1344,1,0,0,-1,-1335,0,0,3,1,1107,4,0,0,-1,1021,4,0,-1,1,833,0,0,1,-3,777,4,0,-2,1,671,2,0,0,-3,607,2,0,2,-1,596,2,-1,1,-1,491,2,0,-2,1,-451,0,0,3,-1,439,2,0,2,1,422,2,0,-3,-1,421,2,1,-1,1,-366,2,1,0,1,-351,4,0,0,1,331,2,-1,1,1,315,2,-2,0,-1,302,0,0,1,3,-283,2,1,1,-1,-229,1,1,0,-1,223,1,1,0,1,223,0,1,-2,-1,-220,2,1,-1,-1,-220,1,0,1,1,-185,2,-1,-2,-1,181,0,1,2,1,-177,4,0,-2,-1,176,4,-1,-1,-1,166,1,0,1,-1,-164,4,0,1,-1,132,1,0,-1,-1,-119,4,-1,0,-1,115,2,-2,0,1,107]);function ne(e){let t=te(e,40.7015,-73.99744),{altitude:n}=t,r=document.documentElement;return r.dataset.scene=n>2?`light`:`dark`,r.dataset.phase=n>2?`day`:n<-9?`night`:`blue`,t}function re(){let e=[];function t(t,n,r,i){let[a,o,s]=n.map((e,n)=>e-t[n]),[c,l,u]=r.map((e,n)=>e-t[n]),d=[o*u-s*l,s*c-a*u,a*l-o*c],f=Math.hypot(...d);if(!(f<1e-8))for(let a of[t,n,r])e.push(...a,...d.map(e=>e/f),i)}function n(e,n,r,i,a){t(e,n,r,a),t(e,r,i,a)}function r(e,r,...i){let a=i.map(([t,n,r,i,a])=>Array.from({length:36},(o,s)=>{let c=Math.floor(s/9),l=(c+s%9/8)*Math.PI/2;return[e+([1,2].includes(c)?-1:1)*(n-a)+a*Math.cos(l),t,(c<2?i-a:r+a)+a*Math.sin(l)]}));for(let e=1;e<a.length;e++){let i=a[e-1],o=a[e];o.forEach((s,c)=>{let l=(c+1)%o.length;n(i[c],i[l],o[l],s,r),e===a.length-1&&t(o[0],s,o[l],r),e===1&&t(i[0],i[l],i[c],r)})}}function i(t,n,r,i,a,o,s,c=12){let l=(l,u)=>{let d=l*Math.PI/c,f=(u/c-.5)*Math.PI,p=Math.cos(d)*Math.cos(f),m=Math.sin(f),h=Math.sin(d)*Math.cos(f);e.push(t+i*p,n+a*m,r+o*h,p/i,m/a,h/o,s)};for(let e=0;e<c*2;e++)for(let t=0;t<c;t++)l(e,t),l(e+1,t),l(e+1,t+1),l(e,t),l(e+1,t+1),l(e,t+1)}function a(e,t,r,i=3,a=r){let[o,s,c]=t.map((t,n)=>t-e[n]),l=Math.hypot(o,s,c),u=Math.hypot(o,c),d=u?[c/u,0,-o/u]:[1,0,0],f=[s*d[2]/l,(c*d[0]-o*d[2])/l,-s*d[0]/l];function p(e,t,n){let r=t*Math.PI/5;return e.map((e,t)=>e+n*(d[t]*Math.sin(r)+f[t]*Math.cos(r)))}for(let o=0;o<10;o++)n(p(e,o,r),p(e,o+1,r),p(t,o+1,a),p(t,o,a),i)}for(let e of[-1,1]){let t=e*3.05;r(t,1,[-.3,.77,-12,11,.68],[1.18,1.08,-12.7,13.2,1.07]),r(t,10,[1.15,1.1,-12.7,13.2,1.08],[1.68,1.11,-12.75,13.3,1.09]),a([e*3.95,2,-11],[e*3.95,2,10],.12,1);for(let e of[2,5.12]){let n=e===2?11:4.5;a([t*1.2,e+1,-11.5],[t*1.2,e+1,n],.055,0);for(let r=-11.5;r<n;r+=1.6)a([t*1.2,e,r],[t*1.2,e+1,r],.046,0)}for(let e=-9;e<9;e+=1.52)a([t*1.16,2.64,e],[t*1.16,4.59,e-.36],.09,0);i(e*3.25,5.54,7,.23,.18,.2,e<0?4:5,6)}r(0,0,[1.58,4.05,-12.6,12.5,2.6],[2.75,3.95,-12.4,12.1,2.5]),r(0,2,[2.71,3.55,-9.8,10.4,1.1],[4.62,3.55,-10,9.3,1.2]),r(0,0,[4.57,3.91,-11.8,10.5,1.3],[5.13,3.86,-11.8,10,1.3]),r(0,10,[5.13,3.78,-11.6,9.9,1.25],[5.37,3.78,-11.6,9.9,1.25]),r(0,0,[5.26,2.82,1,8,.8],[6.07,2.77,1,8,.8]),r(0,2,[6.06,2.77,1,8,.8],[7.29,2.79,1,8.57,.8]),r(0,0,[7.28,2.92,.8,8.85,1],[7.61,2.92,.8,8.8,1]),a([0,7.6,3],[0,10.43,3],.1),a([-1.5,9.2,3],[1.5,9.2,3],.13,0),i(0,10.48,3,.2,.18,.2,6,6),n([-19,0,-70],[19,0,-70],[19,0,16],[-19,0,16],9);let o=e.length/7;i(0,0,.82,1.13,1.16,2.78,7,24),i(0,1.03,-.21,.76,.53,1.64,3,14),a([0,.31,-1],[0,.85,-7.05],.46,0,.11),a([0,.83,-6.78],[0,2.08,-7.21],.26,1,.12),a([0,1.18,0],[0,1.91,0],.094);for(let e of[-1,1]){let t=.97*e;a([t,-1.48,-1.4],[t,-1.48,2.56],.056),a([t,-1.48,2.56],[t,-1.3,2.89],.056);for(let e of[-.6,1.85])a([t*.57,-.65,e],[t,-1.48,e],.057);a([0,.68,-5.22],[e*1.33,.68,-5.22],.12,3),i(e*1.33,.68,-5.22,.1,.11,.14,e<0?4:5,6)}return i(0,2.15,-7.21,.21,.19,.21,4,6),i(0,-.54,3.2,.24,.2,.24,6,6),n([-5.6,1.91,-5.6],[5.6,1.91,-5.6],[5.6,1.91,5.6],[-5.6,1.91,5.6],8),n([.24,-.03,-8],[.24,1.93,-8],[.24,1.93,-6.04],[.24,-.03,-6.04],8),{data:new Float32Array(e),split:o}}var ie=`
struct Style{
  vec3 wall,glass,frame;
  vec2 aperture;
  float layer,size;   // scan and the metres it covers
  float recess,coat;  // metres behind the wall, reflectance at normal incidence
  float fin;          // projecting mullion in metres
  float home;         // 1 residential, 0 offices
  float curtain;      // 1 when the spandrels are glass too
};
Style style(float tile,float id){
  float h=hash(vec2(id,61.)),g=hash(vec2(id,17.)),j=hash(vec2(id,5.3));
  Style s;
  // Curtain wall is the default. Low-emissivity coatings differ by decade.
  s.curtain=1.;
  s.glass=h<.32?vec3(.60,.76,.92):h<.55?vec3(.62,.82,.76):h<.82?vec3(.80,.85,.88):vec3(.72,.60,.47);
  s.coat=.13+.17*g;
  s.wall=mix(vec3(.045,.056,.068),vec3(.15,.16,.17),j)*mix(vec3(1.),s.glass,.5);
  s.frame=j<.5?vec3(.055,.058,.062):vec3(.42,.44,.46);
  s.aperture=vec2(.955,.70+.13*g);
  s.recess=.07; s.fin=.05+.13*j;
  s.layer=0.; s.size=5.; s.home=0.;
  bool masonry=tile==5.||tile==6.||tile==8.||tile==11.||tile==20.||tile==25.||
    tile==26.||tile==30.||tile==49.||tile==51.||tile==56.||tile==62.||tile==1.||tile==63.;
  if(masonry){
    s.curtain=0.; s.fin=0.; s.recess=.24+.14*g; s.coat=.055;
    s.glass=vec3(.86,.9,.9);
    s.aperture=vec2(.42+.18*h,.53+.1*j);
    s.frame=j<.45?vec3(.045,.05,.048):j<.75?vec3(.42,.40,.36):vec3(.13,.09,.065);
    s.home=step(.62,g);
    // Pre-war Lower Manhattan: brick below limestone, buff and glazed white.
    s.layer=1.; s.size=2.6;
    s.wall=h<.24?vec3(.27,.125,.085):h<.40?vec3(.185,.125,.092):h<.62?vec3(.41,.315,.22):
      h<.86?vec3(.47,.425,.35):vec3(.53,.515,.475);
    if(h>=.62){s.layer=0.;s.size=6.;}
    if(tile==11.||tile==25.){s.wall=vec3(.31,.145,.095);s.layer=1.;s.size=2.6;}
    if(tile==49.||tile==1.){s.wall=vec3(.50,.46,.385);s.layer=0.;s.size=6.;}
    if(tile==63.||tile==51.){s.wall=vec3(.45,.365,.265);s.layer=1.;s.size=2.6;}
    if(tile==30.){s.wall=vec3(.52,.465,.375);s.layer=0.;s.size=6.;}
    if(tile==56.||tile==26.){s.wall=vec3(.30,.265,.245);s.layer=3.;s.size=1.8;}
  }
  if(tile==0.||tile==43.){ // One New York Plaza, deep aluminium coffers
    s.curtain=0.;s.fin=0.;s.recess=.85;s.aperture=vec2(.74,.72);
    s.wall=vec3(.46,.47,.48);s.glass=vec3(.55,.60,.64);s.coat=.10;s.frame=vec3(.06);
  }
  if(tile==44.||tile==45.||tile==22.){ // continuous limestone piers
    s.curtain=0.;s.fin=0.;s.recess=.62;s.aperture=vec2(.49,.975);
    s.wall=vec3(.52,.50,.465);s.glass=vec3(.56,.54,.52);s.coat=.09;s.frame=vec3(.05);
  }
  if(tile==47.||tile==24.||tile==33.||tile==46.||tile==7.){ // ribbon windows
    s.curtain=0.;s.fin=0.;s.recess=.13;s.aperture=vec2(.985,.50);s.layer=3.;s.size=1.8;
    s.wall=tile==47.?vec3(.42,.355,.33):tile==7.?vec3(.45,.46,.47):mix(vec3(.38,.34,.32),vec3(.30,.20,.17),h);
    if(tile==7.){s.layer=0.;s.size=6.;}
    s.glass=vec3(.58,.70,.78);s.coat=.15;
  }
  if(tile==9.||tile==36.||tile==40.||tile==19.||tile==2.||tile==41.){ // post-war grids
    s.curtain=0.;s.fin=0.;s.recess=.34+.2*g;s.aperture=vec2(.66+.12*h,.60);s.layer=2.;s.size=2.7;
    s.wall=tile==40.?vec3(.255,.185,.155):tile==41.?vec3(.24,.21,.19):mix(vec3(.42,.39,.345),vec3(.30,.285,.27),h);
    s.glass=vec3(.62,.62,.60);s.coat=.10;
    if(tile==40.||tile==41.){s.layer=3.;s.size=1.8;}
  }
  if(tile==29.||tile==3.||tile==42.||tile==57.){ // bronze and black Miesian towers
    s.wall=vec3(.035,.031,.027);s.glass=vec3(.62,.54,.45);s.coat=.10;s.frame=vec3(.05,.042,.034);
    s.fin=.2;s.aperture=vec2(.95,.72);
    if(tile==57.){s.glass=vec3(.55,.62,.68);s.coat=.17;}
  }
  if(tile==37.||tile==38.){ // 55 Water between its precast ribs
    s.wall=vec3(.040,.043,.050);s.glass=vec3(.56,.62,.70);s.coat=.12;s.frame=vec3(.055,.056,.06);
    s.fin=.09;s.aperture=vec2(.95,.70);
  }
  if(tile==39.){s.wall=vec3(.20,.205,.21);s.curtain=0.;s.aperture=vec2(.95,.66);s.recess=.12;
    s.glass=vec3(.56,.62,.60);s.coat=.11;s.fin=.06;s.frame=vec3(.10);}
  if(tile==48.){s.glass=vec3(.44,.64,.86);s.coat=.20;s.wall=vec3(.03,.05,.08);s.fin=.05;s.aperture=vec2(.96,.72);}
  if(tile==52.||tile==53.||tile==54.||tile==31.||tile==32.){ // 180 Maiden Lane
    s.glass=vec3(.40,.70,.66);s.coat=tile==53.?.27:.20;s.wall=vec3(.028,.062,.060);
    s.frame=vec3(.05,.07,.07);s.fin=.035;s.aperture=vec2(.97,.74);
  }
  if(tile==50.){ // 60 Wall Street, pale granite and blue ribbons
    s.curtain=0.;s.wall=vec3(.47,.475,.475);s.layer=3.;s.size=1.8;s.aperture=vec2(.95,.70);
    s.recess=.16;s.glass=vec3(.50,.66,.88);s.coat=.20;s.frame=vec3(.38,.39,.4);s.fin=0.;
  }
  if(tile==58.){ // 8 Spruce Street stainless steel
    s.curtain=0.;s.wall=vec3(.60,.615,.63);s.layer=0.;s.size=7.;s.aperture=vec2(.66,.60);s.recess=.12;
    s.glass=vec3(.72,.78,.82);s.coat=.12;s.home=1.;s.fin=0.;s.frame=vec3(.11,.115,.12);
  }
  if(tile==61.||tile==28.||tile==55.||tile==16.){ // apartments with slab edges
    s.curtain=0.;s.wall=vec3(.46,.45,.43);s.layer=2.;s.size=2.7;s.aperture=vec2(.90,.79);
    s.recess=tile==55.||tile==28.?.95:.2;s.glass=vec3(.74,.80,.82);s.coat=.12;s.home=1.;s.fin=0.;
  }
  if(tile==59.||tile==60.){ // Pier 17
    s.wall=vec3(.05,.05,.052);s.glass=vec3(.78,.84,.84);s.coat=.10;s.aperture=vec2(.95,.86);
    s.recess=.12;s.frame=vec3(.09,.09,.09);s.fin=.05;
  }
  if(tile==34.){ // One World Trade Center
    s.glass=vec3(.72,.84,.95);s.coat=.36;s.wall=vec3(.10,.125,.15);s.aperture=vec2(.985,.90);
    s.fin=0.;s.frame=vec3(.16,.18,.2);s.recess=.03;
  }
  return s;
}`,ae=`
uniform float roomTime;
// Average occupancy of a periodic opening over the footprint of the pixel.
float span(float x,float lo,float size,float fw){
  float a=x-lo+.5*fw,b=a-fw;
  return clamp((floor(a)*size+min(fract(a),size)-floor(b)*size-min(fract(b),size))/fw,0.,1.);
}
float inside(float x,float lo,float hi,float fw){
  return smoothstep(lo-.5*fw,lo+.5*fw,x)*(1.-smoothstep(hi-.5*fw,hi+.5*fw,x));
}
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
// A small standing or seated silhouette near the glass, in metres.
float figure(vec2 p,float fw,float seed){
  float visible=1.-smoothstep(.10,.32,fw);
  if(visible<=0.)return 0.;
  p.y+=.42*step(.6,fract(seed*31.7));
  float head=length((p-vec2(.03,1.60))*vec2(1.15,1.))-.115;
  float torso=max(abs(p.x)-.21+.05*smoothstep(1.1,1.45,p.y),abs(p.y-1.13)-.34);
  float legs=max(abs(abs(p.x)-.09)-.075,abs(p.y-.4)-.42);
  float d=min(head,min(torso,legs)),aa=max(.012,fw*.6);
  return (1.-smoothstep(-aa,aa,d))*visible;
}
vec3 lampColor(float home,float heat){
  return home>.5?mix(vec3(1.,.52,.22),vec3(1.,.72,.44),heat):
    heat<.55?mix(vec3(1.,.70,.41),vec3(1.,.83,.62),heat/.55):mix(vec3(.90,.96,1.),vec3(.72,.88,1.),(heat-.55)/.45);
}
// Trace the view ray into a box behind the glass: ceiling and luminaires,
// partitions, floor and back wall. p enters at the pane, r points inward.
vec3 room(vec2 p,vec3 r,vec3 size,vec2 suite,float home,float lamp,vec3 tint,vec3 skyIn,float fine){
  vec3 inv=1./max(abs(r),vec3(1e-4));
  vec3 far=vec3(r.x>0.?size.x-p.x:p.x,r.y>0.?size.y-p.y:p.y,size.z)*inv;
  float t=min(far.x,min(far.y,far.z));
  vec3 q=vec3(p,0.)+r*t;
  float decor=hash(suite+3.1);
  vec3 paint=mix(vec3(.62,.60,.56),decor<.5?vec3(.50,.53,.55):vec3(.58,.47,.35),.55*home+.25*decor);
  vec3 daylight=skyIn*(.05+.50*exp(-q.z*.55));
  vec3 color;
  if(t==far.y&&r.y>0.){
    // Rows of recessed fittings in offices, one soft pool in apartments.
    vec2 g=fract(q.xz/vec2(2.4,1.9)+.5*decor);
    float fitting=inside(g.x,.22,.78,.04)*inside(g.y,.38,.62,.06);
    fitting=mix(.134,fitting,fine)*(1.-home);
    float pool=home*exp(-1.1*dot(q.xz-size.xz*.5,q.xz-size.xz*.5));
    color=vec3(.66)*(daylight+tint*lamp*.42)+tint*lamp*(2.6*fitting+1.5*pool);
  }else if(t==far.y){
    color=vec3(.13,.115,.10)*(daylight*1.4+tint*lamp*.8);
  }else{
    float back=float(t==far.z);
    float fall=mix(.55,1.,smoothstep(0.,size.y,q.y));
    color=paint*mix(.82,1.,back)*(daylight+tint*lamp*fall*.78);
    // Doors, shelving and screens break up the far wall.
    float along=mix(q.z,q.x,back);
    vec2 cell=floor(vec2(along/1.25,q.y/.95));
    float item=hash(cell+suite*1.7);
    float solid=step(.52,item)*step(q.y,2.25)*fine;
    color*=1.-.62*solid*(.5+.5*hash(cell+8.));
    color+=tint*lamp*vec3(.10,.14,.2)*step(.93,item)*fine*back*(1.-home);
    // Desks and sofas against the light.
    float desk=step(q.y,.78+.3*hash(vec2(floor(along/.9),suite.y)));
    color*=1.-.58*desk*fine;
  }
  return color;
}
struct Light{vec3 L,sun;float shadow,access;};
// Sky dome, horizon and bounced street light around a surface normal.
vec3 ambient(vec3 N,float access,float y){
  float d=sun.z,t=sun.w;
  vec3 zenith=mix(vec3(.0035,.0055,.0125)+t*vec3(.030,.048,.115),vec3(.24,.37,.60),d);
  vec3 rim=mix(vec3(.0065,.0080,.0150)+t*vec3(.085,.070,.105),vec3(.44,.53,.62),d);
  vec3 ground=mix(vec3(.0045,.0042,.0045)+t*vec3(.016,.016,.022),vec3(.115,.115,.11),d);
  ground+=sunlight()*d*.085*max(0.,sin(radians(max(sun.x,0.))));
  float up=.5+.5*N.y;
  vec3 dome=mix(ground,mix(rim,zenith,smoothstep(.5,1.,up)),smoothstep(0.,.78,up));
  // Sodium and storefront light climbs the first few storeys after dark.
  vec3 street=vec3(.62,.35,.15)*exp(-max(0.,y-4.)/9.)*.85+vec3(.075,.048,.030)*exp(-y/75.)*.36;
  return dome*access+street*(1.-d)*(1.-.5*t);
}
float ggx(vec3 N,vec3 V,vec3 L,float rough){
  vec3 H=normalize(L-V);
  float a=rough*rough,n=max(dot(N,H),0.),k=n*n*(a*a-1.)+1.;
  return min(a*a/(3.1416*k*k)*.25/max(.12,dot(N,-V)*.5+.1),24.);
}
vec3 opaque(vec3 albedo,vec3 N,vec3 V,float rough,float metal,Light s,float y){
  float c=max(dot(N,s.L),0.)*s.shadow;
  vec3 f0=mix(vec3(.04),albedo,metal);
  float grazing=pow(1.-clamp(dot(N,-V),0.,1.),5.);
  vec3 col=albedo*(1.-metal)*(ambient(N,s.access,y)+s.sun*c);
  col+=f0*ggx(N,V,s.L,max(rough,.16))*s.sun*c;
  vec3 R=reflect(V,N);
  vec3 mirror=mix(ambient(normalize(N+R),s.access,y),environment(R),(1.-rough)*metal);
  return col+(f0+(1.-f0)*grazing*(1.-rough)*.4)*mirror*mix(.35,1.,metal);
}
vec3 elevation(Style s,vec2 grid,vec3 n,vec3 V,float along,float id,float tile,float k,Light light){
  float y=world.y,d=sun.z;
  vec3 T=vec3(-n.z,0.,n.x),up=vec3(0.,1.,0.);
  // Metres per cell. Both coordinates are affine on the wall, so the ratio
  // of their screen gradients is exact and independent of the camera.
  vec2 fw=max(fwidth(grid),vec2(1e-4));
  vec2 pitch=vec2(length(vec2(dFdx(along),dFdy(along)))/max(1e-6,length(vec2(dFdx(grid.x),dFdy(grid.x)))),
    length(vec2(dFdx(y),dFdy(y)))/max(1e-6,length(vec2(dFdx(grid.y),dFdy(grid.y)))));
  pitch=clamp(pitch,vec2(.6,2.2),vec2(8.,7.));
  float metres=max(fw.x*pitch.x,fw.y*pitch.y);
  float fine=1.-smoothstep(.12,.55,metres);
  vec3 r=vec3(dot(V,T),V.y,max(.10,-dot(V,n)));
  // The glass sits behind the wall. Slide it along the view ray to expose
  // the jamb and soffit, exactly as an extruded opening would.
  bool physical=k==14.;
  vec2 lo=vec2(.5-.5*s.aperture.x,(1.-s.aperture.y)*.40),hi=lo+s.aperture;
  if(physical){lo=tile==30.?vec2(.239,.24):vec2(.18,.24);hi=vec2(1.-lo.x,.82);s.recess=0.;}
  vec2 shift=clamp(r.xy/r.z*s.recess/pitch,-s.aperture,s.aperture);
  vec2 inset=vec2(.055)/pitch;
  vec2 a=max(lo,lo-shift),b=min(hi,hi-shift);
  vec2 ai=max(lo,lo+inset-shift),bi=min(hi,hi-inset-shift);
  float open=span(grid.x,lo.x,hi.x-lo.x,fw.x)*span(grid.y,lo.y,hi.y-lo.y,fw.y);
  float pane=span(grid.x,a.x,max(0.,b.x-a.x),fw.x)*span(grid.y,a.y,max(0.,b.y-a.y),fw.y);
  float glass=span(grid.x,ai.x,max(0.,bi.x-ai.x),fw.x)*span(grid.y,ai.y,max(0.,bi.y-ai.y),fw.y);
  if(physical){open=1.;pane=1.;}
  vec2 g=grid+shift,cell=fract(g),index=floor(g);
  // Meeting rail of a sash window, or the transom of an office light.
  float rail=s.curtain<.5&&s.recess>.2&&s.aperture.x<.7||physical?.5:.80;
  float thick=.06/pitch.y;
  float bar=span(g.y,mix(lo.y,hi.y,rail)-.5*thick,thick,fw.y);
  if(tile==0.||tile==43.||tile==34.)bar=0.;
  if(s.aperture.x>.85&&s.home>.5)bar=max(bar,span(g.x,.5,.06/pitch.x,fw.x));
  glass*=1.-bar;
  vec2 seed=vec2(id,1.7*id)+floor(n.xz*13.)+floor(dot(world.xz,n.xz)*.25+.13);
  float unique=hash(index+seed),floorTone=hash(vec2(index.y,id));
  float family=hash(vec2(id,61.));
  float bays=s.home>.5?1.+floor(family*2.):2.+floor(family*5.);
  vec2 suite=vec2(floor(index.x/bays),index.y);
  float tenant=hash(suite+seed+51.),heat=hash(suite+seed+17.);

  // Wall: a tiling scan tinted for this building, relief, and long stains.
  vec2 uv=vec2(along,y)/s.size,dx=dFdx(uv),dy=dFdy(uv);
  vec3 tone=textureGrad(scan,vec3(uv,s.layer),dx,dy).rgb*2.;
  vec3 relief=textureGrad(bump,vec3(uv,s.layer),dx,dy).rgb;
  vec2 far=vec2(along/17.+id*.37,y/52.+id*.11);
  float stain=textureGrad(scan,vec3(far,5.),dFdx(far),dFdy(far)).g*2.;
  vec3 N=normalize(n+(T*(relief.x*2.-1.)+up*(relief.y*2.-1.))*.75);
  vec3 albedo=s.wall*tone*tone*mix(1.,stain,s.curtain>.5?.10:.42);
  float patch_=noise(vec2(along*.05,y*.03)+id);
  albedo*=.90+.20*patch_;
  if(s.layer==0.&&s.curtain<.5&&tile!=58.&&tile!=0.&&tile!=43.){
    // Ashlar courses, 1.22 by 0.61 metres.
    vec2 block=vec2(along/1.22+.5*mod(floor(y/.61),2.),y/.61),bw=max(fwidth(vec2(along/1.22,y/.61)),vec2(1e-4));
    float joint=max(span(block.x,0.,.011,bw.x),span(block.y,0.,.022,bw.y));
    albedo*=(1.-.45*joint)*mix(1.,.90+.20*hash(floor(block)),1.-smoothstep(.25,.9,max(bw.x,bw.y)));
  }
  if(s.curtain<.5){
    // Rain drags soot from the sills down the wall below.
    float below=fract(grid.y-lo.y);
    float streak=noise(vec2(along*5.,y*.35))*span(grid.x,lo.x,hi.x-lo.x,fw.x);
    albedo*=1.-.26*streak*smoothstep(.45,1.,below)*fine;
  }
  float metal=tile==58.?.92:tile==0.||tile==43.?.25:0.;
  float rough=tile==58.?.34:mix(.62,1.,relief.z);
  vec3 wall=opaque(albedo,N,V,rough,metal,light,y);

  // Reflection. Roller waves bend each pane; installation tilts it slightly.
  vec2 bow=(cell-.5)*vec2(.010,.008)*(hash(index+seed+7.)-.35);
  vec2 tilt=(vec2(unique,hash(index+seed+2.))-.5)*vec2(.011,.008)+bow;
  tilt+=.0022*(vec2(noise(vec2(along*.55,y*.31)),noise(vec2(along*.37+9.,y*.62)))-.5);
  vec3 Ng=normalize(n+T*tilt.x+up*tilt.y);
  vec3 R=reflect(V,Ng);
  float cosine=clamp(-dot(V,Ng),0.,1.);
  float F=s.coat+(1.-s.coat)*pow(1.-cosine,5.);
  vec3 mirror=reflection(world+n*.4,R);
  mirror*=mix(vec3(1.),s.glass,.45);
  // Sun lands on the glazing plane only through the opening.
  vec3 l=vec3(dot(light.L,T),light.L.y,dot(light.L,n));
  float lit=0.;
  if(l.z>0.){
    vec2 q=cell+l.xy/l.z*s.recess/pitch;
    lit=light.shadow*inside(q.x,lo.x,hi.x,fw.x+.02)*inside(q.y,lo.y,hi.y,fw.y+.02);
  }
  vec3 glint=light.sun*lit*F*(pow(max(dot(R,light.L),0.),900.)*46.+pow(max(dot(R,light.L),0.),90.)*.9);

  // Interior. Offices share a ceiling across the suite.
  vec2 entry=vec2((mod(index.x,bays)+cell.x)*pitch.x,cell.y*pitch.y);
  vec3 size=vec3(bays*pitch.x,pitch.y*.93,s.home>.5?4.2:6.5+4.*family);
  entry.y=min(entry.y,size.y-.02);
  float busy=activity(suite+seed);
  float wanted=s.home>.5?.56:.30+.45*smoothstep(.25,.8,floorTone);
  float on=smoothstep(1.-wanted-.05,1.-wanted+.05,tenant)*smoothstep(.10,.32,busy+.25*unique);
  on*=1.-smoothstep(-6.+8.*tenant,1.+8.*tenant,sun.x);
  on=max(on,.16*step(.80,tenant)*d);
  vec3 lamp=lampColor(s.home,heat);
  float power=on*(.62+1.15*hash(suite+seed+29.))*mix(1.,1.3,1.-d)*mix(1.,.55+.9*unique,s.home);
  vec3 skyIn=ambient(n,light.access,y)*1.1+light.sun*lit*l.z*.35;
  vec3 inner=room(entry,r,size,suite+seed,s.home,power,lamp,skyIn,fine);
  // Corridors and exit lights keep dark floors from going completely black.
  inner+=lamp*(1.-d)*.011*(1.-on)*(.3+floorTone);
  // Shades drop to a stable height. Lit rooms glow through the fabric.
  float drawn=s.home>.5?smoothstep(.45,1.,unique)*.95:clamp((hash(suite+seed+71.)-.42)*1.5+(unique-.5)*.3,0.,.96);
  float local=(cell.y-lo.y)/(hi.y-lo.y),lw=fw.y/(hi.y-lo.y);
  float shade=smoothstep(1.-drawn-.5*lw,1.-drawn+.5*lw,local)*step(.06,drawn);
  float weave=.93+.07*sin(cell.y*pitch.y*52.)*(1.-smoothstep(.02,.06,metres));
  vec3 fabric=mix(vec3(.50,.48,.43),vec3(.33,.33,.32),step(.7,heat))*weave;
  inner=mix(inner,fabric*(skyIn*.62+lamp*power*.30),shade*.94);
  // Someone near the window, only where the lights are on.
  float who=hash(index+seed+37.);
  if(who>.80&&on>.3&&shade<.5){
    vec2 p=vec2((cell.x-.5)*pitch.x+.5*(who-.9)*pitch.x,cell.y*pitch.y-.25);
    inner*=1.-.90*figure(p+r.xy/r.z*.7*vec2(1.,1.),metres,who)*(1.-shade);
  }
  vec3 window=mirror*F+glint+inner*s.glass*(1.-F)*.86;

  vec3 frameLight=ambient(n,light.access,y)+light.sun*lit*l.z;
  vec3 frame=s.frame*frameLight+.04*mirror;
  // Jambs, soffit and sill, each with its own light.
  vec3 side=vec3(0.);
  if(open>pane&&s.recess>.02){
    vec2 hidden=vec2(max(0.,open-span(grid.x,a.x,max(0.,b.x-a.x),fw.x)*span(grid.y,lo.y,hi.y-lo.y,fw.y)),0.);
    hidden.y=max(0.,open-pane-hidden.x);
    float amount=hidden.x+hidden.y+1e-4;
    vec3 J=-T*sign(r.x),S=vec3(0.,-sign(r.y),0.);
    float depth=1.-.45*smoothstep(.0,.9,s.recess);
    vec3 a1=ambient(normalize(J+n*.4),light.access,y)*.62*depth+light.sun*light.shadow*max(0.,dot(J,light.L))*.8;
    vec3 a2=ambient(normalize(S+n*.5),light.access,y)*.50*depth+light.sun*light.shadow*max(0.,S.y*light.L.y)*.8;
    side=albedo*(a1*hidden.x+a2*hidden.y)/amount;
    side+=albedo*lamp*power*.10*(1.-d);
  }
  if(s.curtain>.5){
    // Back-painted glass at the slab edge has the same skin as the windows.
    wall=albedo*(ambient(n,light.access,y)+light.sun*light.shadow*max(0.,l.z))+mirror*F*.92+glint*.8;
    float joint=span(grid.x,-.5*.02/pitch.x,.02/pitch.x,fw.x);
    wall*=1.-.5*joint;
  }
  vec3 col=wall*(1.-open)+side*max(0.,open-pane)+frame*max(0.,pane-glass)+window*glass;
  if(tile==55.||tile==28.||tile==61.){
    // Glass balcony rail with a steel cap at the slab edge.
    float cap=span(grid.y,lo.y+1.05/pitch.y,.055/pitch.y,fw.y)*open;
    float posts=span(grid.x*3.,0.,.05,fw.x*3.)*span(grid.y,lo.y,1.05/pitch.y,fw.y)*open;
    col=mix(col,vec3(.34,.35,.36)*(ambient(n,light.access,y)+light.sun*light.shadow*max(0.,l.z)),max(cap,posts*.8));
    float rail_=span(grid.y,lo.y,1.05/pitch.y,fw.y)*open;
    col=mix(col,mirror*.55,rail_*(.05+.6*pow(1.-cosine,4.)));
  }
  if(s.fin>0.&&!physical){
    // Projecting mullions hide more glass the more oblique the view.
    float w=.055/pitch.x,e=s.fin*abs(r.x)/r.z/pitch.x;
    float left=r.x>0.?-.5*w:-.5*w-e;
    float cover=span(grid.x,left,min(.9,w+e),fw.x),tip=span(grid.x,r.x>0.?.5*w+e-w:-.5*w-e,w,fw.x);
    vec3 J=-T*sign(r.x);
    vec3 faceLight=ambient(n,light.access,y)+light.sun*light.shadow*max(0.,l.z);
    vec3 sideLight=ambient(normalize(J+n*.3),light.access,y)*.8+light.sun*light.shadow*max(0.,dot(J,light.L));
    vec3 metalwork=s.frame*mix(sideLight,faceLight,clamp(tip/max(cover,1e-3),0.,1.))+mirror*.05;
    col=mix(col,metalwork,cover);
  }
  return col;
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
`,ue=`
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
`,de=le+ue+`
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
}`,fe=`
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
`,pe=`#version 300 es
layout(location=0) in vec3 pos;
uniform vec4 sun;
uniform bool near;
`+fe+`
void main(){gl_Position=vec4(near?solarNear(pos):solar(pos),1.);}`,me=[1024,1664],he=`#version 300 es
layout(location=0) in vec3 pos;
layout(location=2) in vec4 wall;
flat out vec4 facade;
const vec4 planBox=vec4(-1750.,-150.,1600.,2600.);const float planTop=560.;

void main(){
  facade=wall;
  gl_Position=vec4((pos.xz-planBox.xy)/planBox.zw*2.-1.,1.-2.*clamp(pos.y/planTop,0.,1.),1.);
}`,ge=le+ie+`
flat in vec4 facade;
void main(){
  Style s=style(facade.w,facade.z);
  // Average of wall and glass, the way a defocused neighbour reads.
  color=vec4(sqrt(mix(s.wall,s.glass*.10,s.aperture.x*s.aperture.y*.8)),s.curtain);
}`,_e=`#version 300 es
#define MIRROR
`+le.replace(`#version 300 es
`,``)+fe+ue+`const vec4 planBox=vec4(-1750.,-150.,1600.,2600.);const float planTop=560.;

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
`+ie+ae+`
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
}`,ve=le+fe+`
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
}`,ye=`#version 300 es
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
}`,be=`#version 300 es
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
}`,xe=`#version 300 es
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
}`,Se=[0,0,1,1],Ce=1024,we=512;function Te(e,t,n,r,i){let[a,o,s,c]=t,[l,u,d,f]=n,p=Math.sin(a-e.yaw),m=Math.cos(a-e.yaw),h=e.x+216,g=e.z+94,_=g*Math.sin(a)-h*Math.cos(a);if(_<65)return;let v=h*Math.sin(a)+g*Math.cos(a),y=r,b=0,x=i,S=0,C=e.air?6:19;for(let t of[-C,C])for(let n of e.air?[-8,6]:[-70,16]){let a=Math.max(50,_-t*m+n*p),h=(.5+o*(v+t*p+n*m)/a-l)*r/d;y=Math.min(y,Math.floor(h)-1),b=Math.max(b,Math.ceil(h)+1),x=Math.min(x,Math.floor((c+s*(e.h-(e.air?7:17))/a-u)*i/f)-1),S=Math.max(S,Math.ceil((c+s*(e.h+(e.air?-2:6))/a-u)*i/f)+1)}if(y=Math.max(y,0),b=Math.min(r,b),x=Math.max(x,0),S=Math.min(i,S),!(y>=b||x>=S))return{rect:[y,x,b-y,S-x],depth:_,v:e}}function Ee(e,t){let n=re(),r=e.createVertexArray(),i=e.createFramebuffer();e.bindVertexArray(r),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,n.data,e.STATIC_DRAW);for(let[t,n,r]of[[0,3,0],[1,3,3],[2,1,6]])e.enableVertexAttribArray(t),e.vertexAttribPointer(t,n,e.FLOAT,!1,28,r*4);e.bindVertexArray(null);let a=e.TEXTURE_2D;e.activeTexture(e.TEXTURE7);let o=e.createTexture();e.bindTexture(a,o),e.texStorage2D(a,1,e.RGBA8,Ce,we),e.texParameteri(a,e.TEXTURE_MIN_FILTER,e.LINEAR),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,i),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,a,o,0);let s=e.createRenderbuffer();e.bindRenderbuffer(e.RENDERBUFFER,s),e.renderbufferStorage(e.RENDERBUFFER,e.DEPTH_COMPONENT24,Ce,we),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.RENDERBUFFER,s),e.bindFramebuffer(e.FRAMEBUFFER,null);let c=t(ye,be),l=t(oe,xe),u=t=>e.getUniformLocation(c,t),d=u(`tile`),f=u(`pose`),p=u(`speed`),m=u(`time`),h=u(`camera`),g=u(`sun`),_=e.getUniformLocation(l,`size`),v=e.getUniformLocation(l,`opacity`),y=e.getUniformLocation(l,`offset`),b=e.getUniformLocation(l,`river`);return e.useProgram(c),e.uniform1i(u(`cityDepth`),6),e.useProgram(l),e.uniform1i(e.getUniformLocation(l,`model`),7),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA),(t,a,o,s,u,x,S=Se)=>{let C=t.map(e=>Te(e,a,S,u,x)).filter(e=>e!==void 0).sort((e,t)=>t.depth-e.depth);for(let{rect:t,v:w,depth:T}of C){let[C,E,D,O]=t,k=Math.min(4,Ce/D,we/O),A=Math.floor(D*k),j=Math.floor(O*k);e.bindFramebuffer(e.FRAMEBUFFER,i),e.viewport(0,0,A,j),e.enable(e.SCISSOR_TEST),e.scissor(0,0,A,j),e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT),e.disable(e.SCISSOR_TEST),e.enable(e.DEPTH_TEST),e.enable(e.BLEND),e.useProgram(c),e.uniform4fv(h,a),e.uniform4fv(g,o),e.uniform4f(d,S[0]+C/u*S[2],S[1]+E/x*S[3],D/u*S[2],O/x*S[3]),e.uniform4f(f,w.x,w.h,w.z,w.yaw),e.uniform1f(p,w.speed),e.uniform1f(m,s),e.bindVertexArray(r);let M=w.air?n.split:0;e.drawArrays(e.TRIANGLES,M,w.air?n.data.length/7-M:n.split),e.bindVertexArray(null),e.disable(e.DEPTH_TEST),e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(C,E,D,O),e.useProgram(l),e.uniform2f(_,A/Ce,j/we),e.uniform1f(v,w.alpha);let N=((a[3]-5*a[2]/T-S[1])*x/S[3]-E)/O;e.uniform4f(b,N,w.air?0:12*a[2]*x/(T*S[3]*O),1-o[2],s),e.uniform2f(y,k>=3.99?1/Ce:0,k>=3.99?1/we:0),e.drawArrays(e.TRIANGLES,0,3),e.disable(e.BLEND)}return e.viewport(0,0,u,x),C.map(e=>e.rect)}}var De=[[-1320,-98],[-1130,-38],[-994,61],[-780,243],[-610,382],[-466,531],[-330,705],[-187,995],[120,1550]],B=[[0,-22],[1e3,-22],[1060,2],[1120,25],[1180,34],[1235,44],[1300,60],[1420,40],[2260,40]],V=(e,t)=>{for(let n=1;n<e.length;n++)if(t<=e[n][0]||n===e.length-1){let[r,i]=e[n-1],[a,o]=e[n],s=Math.max(0,Math.min(1,(t-r)/(a-r)));return i+(o-i)*s*s*(3-2*s)}return 0};function H(e,t=0){let n=e;for(let e=1;e<De.length;e++){let[r,i]=De[e-1],[a,o]=De[e],s=Math.hypot(a-r,o-i);if(n<=s||e===De.length-1){let e=(a-r)/s,c=(o-i)/s;return{x:r+e*n+c*t,z:i+c*n-e*t,a:Math.atan2(c,e)}}n-=s}throw Error(`Shoreline`)}function Oe(e,t){let n=977,r=()=>(n=Math.imul(n,1664525)+1013904223>>>0)/4294967296;function i(t,n,r,i=0,a=1,o=[0,0,1,0,1,1,0,1]){let[s,c]=t,l=Math.atan2(c[2]-s[2],c[0]-s[0]);for(let s of[0,1,2,0,2,3])e.push(...t[s],o[2*s],o[2*s+1],l,n,r,i,a,0,0)}function a(e,t,n,r,a,o,s,c=0,l=1){for(let u=e;u<t;u+=12){let e=Math.min(t,u+12),d=H(u,V(B,u)+n),f=H(e,V(B,e)+n),p=H(e,V(B,e)+r),m=H(u,V(B,u)+r);i([[d.x,a,d.z],[f.x,a,f.z],[p.x,o,p.z],[m.x,o,m.z]],s,2,c,l)}}function o(e,n,r,i,a,o,s,c=0,l=2,u=0){let d=H(e,n);t(d.x,d.z,r,i,a,o,d.a+u,s,l,c)}let s=2240,c=9.2;for(let e of[-1,1])a(236,s,e*c,e*c,8.15,9.75,25),a(236,s,e*c,e*9.62,9.75,9.75,22),a(236,s,e*9.62,e*9.62,9.75,11,22),a(236,s,e*9.62,e*9.25,11,11,22),a(236,s,e*9.25,e*(c-.05),11,9.9,22);a(236,s,-9.2,c,8.9,8.9,17,0,.35),a(236,s,-9.2,c,9.9,9.9,22),a(236,s,-.3,-.3,9.9,10.8,22),a(236,s,.3,.3,9.9,10.8,22);for(let e=242;e<s;e+=18){let t=V(B,e);for(let n of[-6.4,6.4])o(e,t+n,2,1.05,1.05,7.3,25);o(e,t,7.2,1.15,17.6,8.3,25),o(e+9,t+5,7.95,2.6,.5,8.1,5),e%36<18&&(o(e,t+c+.2,11,.16,.16,18.4,4),o(e,t+c-1,18.35,.16,2.5,18.5,4),o(e,t+c-2.1,18.2,.4,.95,18.36,5))}for(let e=256;e<s;e+=11+r()*34)for(let t of[-6.6,-3.3,3.3,6.6])if(r()>.52){let n=e+r()*8,i=V(B,n)+t,a=[0,7,3,7,1,2,6,0][Math.floor(r()*8)];if(r()>.9){o(n,i,10.4,6.4,2.4,13.1,24,r()>.4?0:7),o(n+(t>0?4.2:-4.2),i,10.3,1.9,2.2,12.3,27,0);continue}let s=r()>.72?.45:0;o(n,i,10.25,4.6,1.84,10.98+s*.5,27,a),o(n-.2,i,10.98+s*.5,2.5+s*2,1.62,11.48+s,27,a)}for(let e=236;e<1010;e+=9){let t=V(B,e);r()>.36&&o(e+4,t-c-5.5,2,7.6,.5,6.9,11,42,2+Math.floor(r()*40))}function l(e,n,a,o,s){let c=H(e,n),l=r()*100;t(c.x,c.z,2,.34,.34,a-o*.9,r(),26,l,0);let u=Array.from({length:7},()=>{let e=r()*6.283,t=o*.52*Math.sqrt(r());return[c.x+t*Math.cos(e),a-o*(.15+.95*r()),c.z+t*Math.sin(e),o*(.42+.26*r())]});for(let e=0;e<250;e++){let[t,n,a,o]=u[e%u.length],c=r()*6.283,d=r()*2-1,f=Math.sqrt(1-d*d)*o*(.62+.36*r()),p=[t+f*Math.cos(c),n+d*o*.82,a+f*Math.sin(c)];if(p[1]<4.4)continue;let m=.2+.24*r(),h=r()*6.283,g=r()*1.2-.6,_=[Math.cos(h)*m,g*m*.6,Math.sin(h)*m],v=[-Math.sin(h)*m*g,m*.85,Math.cos(h)*m*g],y=(e,t)=>[p[0]+e*_[0]+t*v[0],p[1]+e*_[1]+t*v[1],p[2]+e*_[2]+t*v[2]],b=Math.max(.3,Math.min(1,.62+.42*d));i([y(-1,-.3),y(.2,-1),y(1,.2),y(-.1,1)],23,l,s,b)}}for(let e=300;e<1010;e+=8.5+r()*8)e>575&&e<640||l(e,-5+r()*7,9+r()*4.2,2.6+r()*1.1,+(r()>.8));for(let e=285;e<1040;e+=21)o(e,6,2,.14,.14,7.1,4),o(e,6,7.1,.5,.5,7.65,5);o(318,48,3,20,12,6.4,1,60,7),o(318,48,6.4,21,13,6.75,12,60),o(300,80,3,.16,.16,11,4),o(299,80,10.5,1.8,.4,10.95,24,5);for(let e of[52,104])o(886,e,3,12,34,7.2,1,60,11);o(886,82,7.2,24,118,7.75,12,60),o(886,82,7.75,23.6,117.6,7.95,22);for(let e of[-11.7,11.7])for(let t=26;t<140;t+=3.5)o(886+e,t,7.95,.07,.07,9,4);for(let e of[-11.7,11.7])o(886+e,82,8.98,.08,117,9.06,4);for(let e=36;e<136;e+=16)l(886+(r()-.5)*12,e,10.2+r()*1.4,1.7,0);function u(e,n,r,a,o,s,c,l=2){let u=H(e,n),d=u.a+r,p=Math.cos(d),m=Math.sin(d),h=(e,t,n,r)=>{let i=e/14,s=(i-.5)*a,c=.5*o*Math.min(1,(Math.max(0,1-i)*3.1)**.62)*Math.min(1,.72+i*1.6)*r;return[u.x+s*p-t*c*m,n,u.z+s*m+t*c*p]};for(let e=0;e<14;e++){let t=e=>s+1.5*(e/14)**3+.5*(1-e/14)**4;for(let n of[-1,1])i([h(e,n,.3,.84),h(e+1,n,.3,.84),h(e+1,n,t(e+1),1),h(e,n,t(e),1)],24,f(),c),i([h(e,n,t(e),1),h(e+1,n,t(e+1),1),h(e+1,n,t(e+1)+.7,1),h(e,n,t(e)+.7,1)],24,f(),l);i([h(e,-1,t(e),1),h(e+1,-1,t(e+1),1),h(e+1,1,t(e+1),1),h(e,1,t(e),1)],26,2)}return(e,n,r,i,a,o,s,c=0)=>t(u.x+e*p-n*m,u.z+e*m+n*p,r,i,a,o,d,s,2,c)}let d=200,f=()=>d++%90+4;function p(e,t,n,r,a=0){let o=[t[0]-e[0],t[1]-e[1],t[2]-e[2]],s=Math.hypot(...o),c=Math.hypot(o[0],o[2]),l=c>.001?[-o[2]/c,0,o[0]/c]:[1,0,0],u=[(o[1]*l[2]-o[2]*l[1])/s,(o[2]*l[0]-o[0]*l[2])/s,(o[0]*l[1]-o[1]*l[0])/s],d=(e,t,n)=>{let r=t*2.0944;return[0,1,2].map(t=>e[t]+n*(Math.cos(r)*l[t]+Math.sin(r)*u[t]))};for(let o=0;o<3;o++)i([d(e,o,n),d(e,o+1,n),d(t,o+1,n*.7),d(t,o,n*.7)],r,2,a)}function m(e,t,n,r,i,a){let o=u(e,t,n,r,r*.15,5.6,a,8);o(-r*.33,0,5.6,r*.14,r*.09,7.6,24,0),o(r*.05,0,5.6,r*.08,r*.07,7.3,24,0);let s=H(e,t),c=s.a+n,l=Math.cos(c),d=Math.sin(c),f=(e,t,n)=>[s.x+e*l-t*d,n,s.z+e*d+t*l];for(let[e,t,n]of i){p(f(e,0,4),f(e-.6,0,t),.34,26);for(let i=0;i<n;i++){let a=12+i*(t-16)/Math.max(1,n-1),o=r*.13*(1-.13*i);p(f(e,-o,a),f(e,o,a),.17,26)}for(let n of[-1,1])for(let i of[-3,-1,1.5])p(f(e+i,n*r*.072,6),f(e-.3,0,t*.72),.045,24,3);p(f(e,0,t*.95),f(e+r*.17,0,Math.max(8,t*.3)),.05,24,3)}p(f(r*.46,0,7),f(r*.62,0,10.5),.24,26)}m(985,92,1.45,84,[[24,39,5],[0,41,5],[-23,34,4]],3),m(1014,104,1.45,40,[[9,24,1],[-8,21,1]],2),m(955,66,1.5,30,[[5,25,1],[-6,23,1]],1);function h(e,t,n,r){let i=u(e,t,n,27,8.4,4.2,0,r);i(-1.5,0,4.6,20,7.4,7.1,1,60),i(-1.5,0,7.1,20.6,7.9,7.35,24,0),i(-3,0,7.35,12,6.2,9.3,1,60),i(-3,0,9.3,12.8,6.8,9.5,24,r),i(4.6,0,7.35,3.6,4.6,10.1,27,0),i(4.4,0,10.1,4.2,5,10.3,24,0),i(1.5,0,10.3,.14,.14,13.4,4),i(1.5,0,13.4,.24,.24,13.6,5)}h(560,58,1.5,1),h(578,92,1.62,1),h(652,66,1.52,4),h(676,38,1.4,1),h(752,34,.1,6),h(438,40,.06,4)}var ke={1000005:0,1000006:44,1083346:37,1000867:48,1000868:39,1001018:63,1000830:49,1000871:30,1000874:52,1001007:51,1001004:50,1090257:55,1088795:15,1088797:35,1001162:40,1090562:57,1087485:58,1001677:49,1001389:41,1087763:18,1090115:16,1089428:15,1001021:19,1001137:56,1001394:49,1087760:60,1087583:60,1087761:60,1075697:60,1091031:60,1087301:60,1083349:61,1083350:61,1001674:26},Ae={0:{2:43},37:{0:38},41:{3:62},44:{0:45},60:{0:59}};function je(e){let t=[],n=45,r=()=>(n=Math.imul(n,1664525)+1013904223>>>0)/4294967296,i=0,a=0,o=e.map(([e,t,n,r,i,a])=>({bin:e,x:t,z:n,h:r,r:Math.sqrt(i*a)*.5})),s=[];function c(e,t,n,r,i){let a=0;for(let o of s){let s=o.h-n;if(s<=0)continue;let c=o.x-e,l=o.z-t,u=c*r+l*i;if(u<=0)continue;let d=Math.sqrt(c*c+l*l),f=Math.max(1,d-o.r),p=s/Math.sqrt(s*s+f*f);a+=u/d*Math.min(1,o.r/d)*p}return .36+.64*Math.exp(-.54*a)}function l(e,t,n){let r=e===39?4.25/3:e===0||e===43?3.05:e===44||e===45?2.82:e===47?1.52:e===48?1.43:e===61?3.18:e===60||e===59?2.25:[5,6,8,11,20,25,26,30,36,40,49,51,56,62,63].includes(e)?2.4+n%1*.86:1.33+n%1*.58;return Math.max(1,Math.round(t/r))}function u(e,t){let n=e===39?3.88:e===0||e===43?4.06:e===44||e===45?3.93:e===47||e===48?4.12:e===55||e===61?3.36:e===60||e===59?5.1:3.45+t%1*.66;return Math.max(1,Math.round(a/n))/Math.max(1,a)}function d(e,n,r,o,s,d,f,p,m=d,h=-1){let g=Math.hypot(o-e,s-n),_=Math.atan2(s-n,o-e),v=Ae[i]?.[h]??i,y=v>=37?1:Math.min(1,g/(i<3?64:40)),b=v>=37?1:Math.min(1,Math.max(a,1)/(i<3?138:88)),x=(s-n)/g,S=(e-o)/g,C=f<=3?l(v,g,p):0,w=f<=3?u(v,p):0,T=f<=3?[c(e,n,r,x,S),c(o,s,r,x,S),c(o,s,m,x,S),c(e,n,d,x,S)]:null;for(let i of[0,1,2,0,2,3]){let c=i===1||i===2,l=i<2?r:c?m:d,u=.5+(c?.5:-.5)*y,h=f===9?1-l/16:(a-l)*b/Math.max(1,a);t.push(c?o:e,l,c?s:n,u,h,_,f,p,v,T?.[i]??1,c?C:0,l*w)}}function f(e,n,r,a,o,s,c,l,u,f){let p=i;f!==void 0&&(i=f);let m=Math.cos(c),h=Math.sin(c),g=[-1,1,1,-1].map((t,n)=>e+(t*a*m-(n<2?-1:1)*o*h)/2),_=[-1,1,1,-1].map((e,t)=>n+(e*a*h+(t<2?-1:1)*o*m)/2);for(let e=0;e<4;e++)d(g[e],_[e],r,g[(e+1)%4],_[(e+1)%4],s,l,u,s,e);let v=l>=8&&l!==11&&l!==13?l:4;for(let e of[0,1,2,0,2,3])t.push(g[e],s,_[e],0,0,0,v,u,i,1,0,0);if(r>5&&Math.min(a,o)>.6)for(let e of[0,2,1,0,3,2])t.push(g[e],r,_[e],0,0,0,17,u,i,.45,0,0);i=p}for(let n of e){let[e,c,l,u,p,m,h,g,_]=n,v=r()*100,y=h*.001,b=u+_;s=o.filter(t=>t.bin!==e&&(t.x-c)**2+(t.z-l)**2<190**2);let x=g<1950,S=x?[5,8,11,6,20,25,30]:g<1980?[9,1,3,7,8,19,26,29,36]:[15,4,7,12,3,16,17,18,35];i=ke[e]??S[e%S.length],x&&b<38&&!ke[e]&&(i=e%2?11:5),a=b;let C=(e,t,n,r)=>f(c,l,e,p*n,m*n,t,y,r,v),w=(e,t,n,r,i,a,o)=>f(c+e*Math.cos(y)-t*Math.sin(y),l+e*Math.sin(y)+t*Math.cos(y),n,r,i,a,y,o,v),T=(e,t,n=b)=>{for(let i=0;i<8;i++){let a=(r()-.5)*e,o=(r()-.5)*t,s=n+1+r()*3;w(a,o,n,1+r()*3,2+r()*2,s,4),i%3==0&&w(a,o,s,.32,.32,s+2+i,6)}};function E(e,n,r,i,a){let o=Math.cos(y),s=Math.sin(y),u=(e,t)=>c+o*e-s*t,f=(e,t)=>l+s*e+o*t,p=Math.max(2,Math.round((a?i:r)/(a?2.35:2.96))),m=Math.max(1,Math.round((n-e)/(a?3.76:3.55)));for(let o=0;o<4;o++){let s=o%2?i:r,c=(e,t)=>[e,r/2+t,-e,-r/2-t][o],l=(e,t)=>[-i/2-t,e,i/2+t,-e][o],h=(e,t)=>[u(c(e,t),l(e,t)),f(c(e,t),l(e,t))],g=s/2;if(!(a?o===1:o===2||o===3)){let[t,r]=h(-g,0),[i,a]=h(g,0);d(t,r,e,i,a,n,0,v);continue}let _=o===(a?1:2)?p:Math.max(2,Math.round(s/2.9)),b=(s-1.1)/_,x=(n-e-(a?0:.85))/m,S=a?.34:.27;function C(n,r,i,o,s,c,l){let[u,d]=h(n,r),[f,p]=h(i,o),m=Math.atan2(p-d,f-u);for(let r of[0,1,2,0,2,3]){let o=r===1||r===2,h=r<2?s:c;t.push(o?f:u,h,o?p:d,((o?i:n)+g-.55)/b,(h-e)/x,m,l,v+e,a?51:30,1,0,0)}}C(-g,-S,g,-S,e,n,14);for(let t=0;t<=_;t++){let r=-g+.55+t*b,i=b*(a?.18:.239),o=t?r-i:-g,s=t===_?g:r+i,c=t%3==0?.16:.045;C(o,-S,o,c,e,n,16),C(o,c,s,c,e,n,15),C(s,c,s,-S,e,n,16)}for(let r=0;r<=m;r++){let i=e+r*x,o=r?i-x*.18:e,s=r===m?n:i+x*.24;C(-g,0,g,0,o,s,a?17:15),!a&&r<m&&(C(-g,.075,g,.075,s-.105,s,15),C(-g,.076,g,.076,s-.14,s-.105,16));for(let r of[o,s])if(!(r===e||r===n))for(let e of[0,1,2,0,2,3]){let[n,i]=h(e===1||e===2?g:-g,e<2?0:-S);t.push(n,r,i,0,0,y,r===o?16:15,v,30,1,0,0)}}}for(let e of[0,1,2,0,2,3]){let a=(e===1||e===2?1:-1)*r/2,o=(e<2?-1:1)*i/2;t.push(u(a,o),n,f(a,o),0,0,0,4,v,0,1,0,0)}for(let[e,t,a,o]of[[-1.06,-.79,.44,17],[-.79,-.2,.74,15],[-.2,.14,1.08,12]])w(0,0,n+e,r+a,i+a,n+t,o)}function D(e,t,n){w(e,t,n,4.5,3.4,n+.38,4),w(e,t,n+.38,4,3,n+2.3,13),w(e,t,n+2.3,4.25,3.23,n+2.55,15);for(let r of[-1,1])w(e+r,t,n+2.55,1.45,1.45,n+3.1,17),w(e+r,t,n+3.1,1.58,1.58,n+3.25,4)}if(e===1085792||e===1000003){i=42;let t=e===1085792?124:78;f(c,l,0,72,t,5,0,4,v),f(c,l,5,57,t,16,0,11,v),f(c,l,16,61,t+3,18,0,10,v),f(c,l,18,49,t-19,22,0,4,v);for(let e=-t/2;e<=t/2;e+=13)f(c+29,l+e,3,3,2,17,0,10,v);continue}if(e===1090548||e===1090738){i=60,C(0,b,.99,2),C(b*.37,b*.4,1.015,4),C(b-.8,b,1.012,12);for(let e of[-1,1])for(let t=0;t<=9;t++)w(e*p*.498,m*(t/9-.5),1,.8,.8,b,12);w(p*.51,0,3,5,m+5,4.3,4),w(p*.53,0,5.5,.25,m+5,5.8,12);for(let e=-m/2;e<=m/2;e+=3.2)w(p*.527,e,-1,1.2,1.2,4,10),w(p*.53,e,4,.26,.26,5.7,4);w(0,0,b,p*.62,m*.58,b+1.1,4);for(let e=-3;e<4;e++)w(e*6,4,b,5,6,b+2+e%2,4);T(p*.76,m*.62);continue}if(e===1088469){C(0,57,1,4);let e=(e,t,n)=>[c+t*Math.cos(y+e*Math.PI/4),n,l+t*Math.sin(y+e*Math.PI/4)];for(let n=0;n<8;n++)for(let r of[n,n+1,n+2]){let i=r%2;t.push(...i?e(r,45,57):e(r,32,417),(r-n)*.5,i,y+(n+1)*Math.PI/4+Math.PI/2,3,v,34,1,(r-n)*20,i?0:87)}C(416,420,.5,4),C(420,429,.36,4);function n(e,n,r,i,a,o=24){let s=(e,t,n)=>{let r=e*2*Math.PI/o;return[c+n*Math.cos(r),t,l+n*Math.sin(r)]};for(let c=0;c<o;c++){let l=(c+.5)*2*Math.PI/o+Math.PI/2,u=[s(c,e,r),s(c+1,e,r),s(c+1,n,i),s(c,n,i)];for(let e of[0,1,2,0,2,3])t.push(...u[e],0,0,l,a,v,0,1,0,0)}}for(let e of[420,424,429])n(e,e+.87,15.9,15.9,4,40),n(e+.87,e+1.19,16,16,5,40),n(e+1.19,e+1.21,16,9,4,40);for(let[e,t,r,i,a]of[[429,437,3.4,2.45,4],[437,458,2.45,1.75,4],[458,492,1.75,1.14,6],[492,526,1.14,.86,5],[526,540,.86,.52,6],[540,542,.72,.72,7],[542,543,.72,0,7]])n(e,t,r,i,a);for(let e=444;e<535;e+=14){let t=2.7-(e-444)*.017;n(e,e+1.1,t,t,4,16)}for(let e of[-1,1])for(let n of[0,1,2,0,2,3])t.push(c+(n<2?e*14:0)+(n===1||n===2?.42:0),n<2?430:479,l,0,0,0,4,v,0,1,0,0);continue}if(e===1083346){f(c,l,0,86,61,b,y,1,v),i=2,w(0,-30.6,0,86,.3,58,1);for(let e=0;e<=7;e++)w(-43,-30.5+e*61/7,1,1.55,.94,b,21),w(-43.78,-30.5+e*61/7,1,.1,.71,b-.4,21);for(let e=0;e<=10;e++)w(-43+e*8.6,-30.7,1,.94,1.42,b,21),w(-43+e*8.6,-31.44,1,.71,.11,b-.4,21);for(let[e,t,n,r]of[[10.92,.32,.48,17],[9.02,.25,.6,21],[3.16,.38,.54,21],[1.3,.32,.82,17]])w(0,0,b-e,86+n,61+n,b-e+t,r);w(0,0,b-1,87,62,b+.5,12),w(0,0,b+.5,87.34,62.34,b+.72,21),w(-2,2,b,48,31,b+4,4),w(-7,6,b+4,17,23,b+7,4);for(let e=-3;e<=3;e++)D(e*6,-9,b+4);for(let e=0;e<40;e++)r();i=46,a=54;let e=t.length;w(-4,-58,0,38,49,54,1);for(let n=e;n<t.length;n+=12){let e=9*(t[n+1]/54-1);t[n]+=e*Math.cos(y),t[n+2]+=e*Math.sin(y)}w(-4,-57,54,35,47,55,12),w(-4,-57,55,20,24,58,4);continue}if(e===1000005){C(0,78,1.05,1),C(78,85,1.06,4),C(85,b-6,.9,1),C(b-6,b,.98,1),C(b,b+6,.48,4);for(let e=-4;e<=4;e++)f(c+e*3,l-4,b+6,1.4,5,b+8,y,4,v);T(38,26,b+6);continue}if(e===1000867){for(let e=0;e<8;e++){let n=y+(e-.5)*Math.PI/4,r=n+Math.PI/4,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),u=Math.sin(r);i=48,d(c+a*30,l+o*30,0,c+s*30,l+u*30,b,2,v);for(let[e,n]of[[c,l],[c+a*30,l+o*30],[c+s*30,l+u*30]])t.push(e,b,n,0,0,0,4,v,i,1,0,0);let p=(n+r)/2,m=(e,t,n,r,i,a)=>f(c+Math.cos(p)*i-Math.sin(p)*e,l+Math.sin(p)*i+Math.cos(p)*e,t,.55,n,r,p,a,v);if(m(0,b-.68,23,b+.26,27.84,12),e%2){for(let e of[-1,1])m(e*10.95,0,.48,b,27.85,4);continue}i=47;let h=(n+r)/2;for(let e=0;e<4;e++){let t=e===0?0:b-68+e*16,n=15-e*3,r=28.4+(3-e)*.32,i=c+Math.cos(h)*r,a=l+Math.sin(h)*r,o=b-52+e*16;f(i,a,t,2,n*2,o,h,1,v),m(0,o-.46,n*2+.36,o+.18,r+1.08,12);for(let e of[-1,1])m(e*(n-.38),t,.66,o,r+1,12)}}C(b,b+1,.54,4),C(b+1,b+3.5,.39,13);for(let e=-1;e<=1;e++)D(e*5,0,b+3.5);continue}if(e===1000830||e===1001007){let n=e===1001007,r=n?b-15:b,i=n?[.53,.66,.79,.89,.95,.98,1]:[.4,.53,.86,.94,.98,1],a=0;for(let[e,t]of i.entries()){let i=(n?[64,44,33,27,19,13,8]:[58,43,31,28,24,21])[e],o=r*t;n?E(a,o,i,Math.min(m,i),!0):(f(c,l,a,i,Math.min(m,i),o,y,0,v),C(o-.7,o,i/p+.015,12)),a=o}if(n){let e=[[0,3.7],[4,3.7],[6,2.75],[10,1.9],[15,.72]];for(let n=0;n<8;n++){let i=y+n*Math.PI/4;for(let n=1;n<e.length;n++)for(let a of[0,1,2,0,2,3]){let[o,s]=e[a<2?n-1:n],u=i+(a===1||a===2?Math.PI/4:0);t.push(c+Math.cos(u)*s,r+o,l+Math.sin(u)*s,0,0,i+5*Math.PI/8,n===1?18:15,v,51,1,0,0)}w(3.7*Math.cos(i),3.7*Math.sin(i),r,.38,.38,r+4.4,12)}for(let[e,t,n]of[[15,19,1.5],[19,24,.86],[24,35,.46]])w(0,0,r+e,n,n,r+t,4);continue}for(let e=0;e<4;e++)C(r+1.4*e,r+1.4*(e+1),.11-e*.011,4);C(r,r+10,.009,6);continue}if(e===1001004){C(0,b-20,.94,2);for(let e of[-9,-7,-5,-3,3,5,7,9])w(e*p*.046,m*.47,0,.79,.96,b-20,15),w(-p*.47,e*m*.046,0,.96,.79,b-20,15);for(let e of[-.45,.45])for(let t of[-.45,.45])w(e*p,t*m,0,3,3,b-18,12);C(b-21,b-18,.99,12);for(let e=0;e<4;e++){let n=(e,t)=>{let n=(e===1||e===2?1:-1)*p*t/2,r=(e<2?-1:1)*m*t/2;return[c+n*Math.cos(y)-r*Math.sin(y),l+n*Math.sin(y)+r*Math.cos(y)]};for(let r of[0,1,2,0,2,3]){let i=r===1||r===2,[a,o]=n(i?(e+1)%4:e,r<2?.97:.41);t.push(a,r<2?b-18:b,o,+!!i,r<2?0:1,y+e*Math.PI/2,20,v,50,1,0,0)}}C(b,b+2,.42,13);for(let e of[-6,6])D(e,0,b+2);continue}if(e===1000871){let e=[0,.46,.55,.63,.7,.77,.85,.94,1];for(let t=1;t<e.length;t++){let n=b*e[t-1],r=b*e[t],i=1.11-.105*t;E(n,r,p*i,m*i,!1);for(let e of[-1,1])for(let t of[-1,1])w(e*(p*i/2-.46),t*(m*i/2-.46),n,1.26,1.26,r-.8,12)}w(0,0,b,11,6,b+3,13),w(0,0,b+3,11.4,6.4,b+3.36,15);for(let e of[-1,1])D(e*2.55,0,b+3.36);continue}if(e===1000874){let e=25.823,t=16.488;for(let n=0;n<4;n++){let r=.015+n*Math.PI/2,a=Math.cos(r),o=Math.sin(r),s=c+a*e,u=l+o*e;i=n%2?54:52,d(s+o*t,u-a*t,0,s-o*t,u+a*t,b,2,v),i=53,d(s-o*t,u+a*t,0,c+a*t-o*e,l+o*t+a*e,b,2,v);for(let e of[-1,1])f(s+e*o*t,u-e*a*t,0,.18,.18,b+.18,r,13,v)}C(b-.5,b+.22,.63,4),C(b,b+10.7,.47,13),C(b+10.7,b+11.1,.475,4);for(let e=-4;e<=4;e++)w(e*3,0,b,.21,m*.47+.22,b+11.1,4),w(0,e*3,b,p*.47+.2,.25,b+11.1,4);for(let e=-2;e<=2;e++)D(e*5,1,b+11.1);for(let e of[-1,1])for(let t=1;t<=3;t++)w(0,e*m*.235,b+t*2.8,p*.47,.45,b+t*2.8+.18,4);for(let e=0;e<40;e++)r();continue}if(e===1090257){C(0,b-8,1,2);for(let e=48;e<b-9;e+=3.36)w(p*.43,-m*.45,e,8.7,5.4,e+.45,12);for(let e of[-1,1])w(6,e*(m*.5+.45),0,1.4,1.1,b-2,12);C(b-8,b,.8,2),C(b,b+4,.44,4);for(let e=-2;e<=2;e++)f(c+e*2,l,b+4,.75,1.8,b+6+(e+2)%3,y,4,v);continue}if(e===1001162){for(let e of[-1,0,1]){let t=b-7*Math.abs(e);w(e*23,Math.abs(e)*4,0,22,m,t,1),w(e*23,Math.abs(e)*4,t-.9,22.7,m+1,t,12),w(e*23,Math.abs(e)*4,t,14,18,t+4,4)}i=3,w(0,6,0,54,m,b-9,2),T(17,19);continue}if(e===1090562||e===1001389){C(0,b,1,2),C(b,b+9,.79,4);for(let e=-3;e<=3;e++)w(e*5,3,b+8,3,8,b+10+e*e%4,4);e===1001389&&w(18,-20,b-3,19,7,b+12,12);continue}if(e===1001394){C(0,b-57,1,0),C(b-58,b-55,1.03,12);for(let e=0;e<5;e++){let t=b-55+10*e;f(c,l,t,41-e*7,41-e*7,t+10,y,0,v),f(c,l,t+9,43-e*7,43-e*7,t+10.5,y,12,v)}C(b-5,b+5,.05,10),C(b+5,b+10,.02,5);continue}if(e===1087485){for(let e=0;e<4;e++){let n=y+e*Math.PI/2,r=Math.cos(n),i=Math.sin(n),a=(t,n)=>{let a=2.1*Math.sin(Math.PI*t)*Math.sin(27*t+2*Math.sin(14*n)+e),o=1-.12*n,s=(t-.5)*(e%2?m:p)*o,u=-(e%2?p:m)*o/2-a;return[c+r*s-i*u,b*n,l+i*s+r*u]};for(let n=0;n<44;n++)for(let r=0;r<30;r++){let i=n/44,o=r/30,s=(n+1)/44,c=(r+1)/30,l=[a(i,o),a(s,o),a(s,c),a(i,c)],u=Math.atan2(l[1][2]-l[0][2],l[1][0]-l[0][0]);for(let n of[0,1,2,0,2,3])t.push(...l[n],n===1||n===2?s:i,1-(n<2?o:c),u,2,v,58,.65+.35*o,(n===1||n===2?s:i)*Math.round((e%2?m:p)/1.6),(n<2?o:c)*Math.round(b/3.35))}}C(b,b+.8,.88,12),C(b,b+4,.38,4),T(42,34);continue}let[O,k,A,j]=[n[9]/20,n[10]/20,n[11]/20,n[12]/20],M=n[13],N=14+M;if(!M)throw Error(`Missing footprint for `+e);let P=e=>c+n[N+2*e]/20,F=e=>l+n[N+2*e+1]/20,I=x&&b>75,L=I?b*.54:b,ee=x?0:g<1980?1:2,R=0;for(let t=0;t<M;t++){let r=R+n[14+t];for(let t=R;t<r;t++){let n=t+1<r?t+1:R,i=P(t),a=F(t),o=P(n)-i,s=F(n)-a;if(d(i,a,0,P(n),F(n),L,ee,v),e===1000868){let e=Math.hypot(o,s),t=Math.atan2(s,o),n=Math.max(1,Math.round(e/4.25)),r=(n,r,c,l,u)=>f(i+n*o+.13*s/e,a+n*s-.13*o/e,r,c,.5,l,t,u,v);for(let e=0;e<n;e++)r(e/n,6,.24,L,12);r(.5,5.55,e,6.1,12),r(.5,L-3.4,e,L-2.9,4),r(.5,L-.7,e,L+.38,12)}}R=r}for(let e=N+R*2;e<n.length;e++){let r=n[e];t.push(P(r),L,F(r),0,0,0,4,v,i,1,0,0)}let z=(e,t,n,r)=>w(O,k,e,A*n,j*n,t,r),te=(e,t,n,r,i,a)=>w(O+e,k+t,n,r,i,a,8);if(I){if(z(L,b*.73,.81,0),z(b*.73,b*.92,.58,0),z(b*.92,b*.97,.46,0),z(b*.97,b,.32,4),b>180){let n=e===1001018,r=n?2.3:1.6,a=n?.4:.31,o=n?.045:.03;for(let e=0;e<4;e++){let s=(e,t)=>{let n=O+(e===1||e===2?1:-1)*A*t/2,r=k+(e<2?-1:1)*j*t/2;return[c+n*Math.cos(y)-r*Math.sin(y),l+n*Math.sin(y)+r*Math.cos(y)]};for(let c of[0,1,2,0,2,3]){let[l,u]=s(c===1||c===2?(e+1)%4:e,c<2?a:o);t.push(l,c<2?b:b+r*10,u,0,0,y+e*Math.PI/2,n?8:15,v,i,1,0,0)}}if(n){for(let e of[-1,1])for(let t of[-.09,.09])te(e*A*.155,t*j,b+2.2,1.6,1.5,b+5.4),te(t*A,e*j*.155,b+2.2,1.5,1.6,b+5.4);z(b+r*10,b+r*10+2.6,.055,18),z(b+r*10+2.6,b+r*10+4.2,.04,8)}z(b+r*10,b+r*10+11,.019,6)}}else b>80&&z(b,b+2,.68,4);if(b>22&&(!x||b<75)){let e=3+r()*6;if(z(b,b+e,.46,4),b>60){for(let e=0;e<4;e++)w(O+(r()-.5)*A*.58,k+(r()-.5)*j*.58,b,Math.min(3+r()*5,A*.4),Math.min(5,j*.4),b+r()*8,4);if(r()>.53){let t=b+e+r()*11;z(b,t,.015,4),z(t,t+1.2,.022,7)}}}}s=[];for(let e=0;e<700;e++){let t=-7800+r()*900,n=e*11-5990;a=15+r()**3*38+12*Math.sin(e*.4),i=8,f(t,n,-12,38,16+r()*19,a,0,0,e)}i=0,Oe(t,f);let p=(e,t=0)=>[-383+.77*e+.638*t,754-.638*e+.77*t];function m(e,t,n,r,i,a,o=4){let[s,c]=p(e,t);f(s,c,n,r,i,a,-.692,o,3)}function h(e,n,r,i,a,o,s=4){let[c,l]=p(e,n),[u,d]=p(i,n);for(let e of[0,1,2,0,2,3]){let n=e===1||e===2;t.push(n?u:c,(n?a:r)+(e<2?0:o),n?d:l,0,0,-.692,s,3,0,1,0,0)}}for(let e of[0,486]){m(e,0,-6,26,47,15,10);for(let t of[-16,0,16])m(e,t,15,14,6,82,10);for(let n of[-8,8])for(let r of[-1,1]){let i=(t,i,a)=>{let o=t/28,[s,c]=p(e+i*7,n+r*5*(1-o*o));return[s,a?71:58+13*o,c]};for(let e=0;e<28;e++){for(let n of[-1,1]){let r=[i(e,n,!1),i(e+1,n,!1),i(e+1,n,!0),i(e,n,!0)];for(let e of[0,1,2,0,2,3])t.push(...r[e],0,0,-.692+n*Math.PI/2,10,3,0,1,0,0)}let n=[i(e,-1,!1),i(e,1,!1),i(e+1,1,!1),i(e+1,-1,!1)];for(let e of[0,1,2,0,2,3])t.push(...n[e],0,0,-.692,17,3,0,1,0,0)}}m(e,0,71,14,38,81,10);for(let t of[-19,19])for(let n of[-6,0,6])m(e+n,t,14,1.7,1.5,80,10);for(let t of[15,31,70,80])m(e,0,t,16,40,t+1.4,10);m(e,0,81,15,38,82,10);for(let t of[-16,0,16])m(e,t,82,12,6,83.2,10),m(e,t,83.2,8,5,83.6,5);m(e,0,82,.5,.5,94),m(e+1.6,0,91.6,3,.12,93.6,24)}let g=e=>e<0?36+43*((e+345)/345)**2:42+37*((e-243)/243)**2;for(let e=-345;e<510;e+=5){m(e,0,32,5.02,26,35);for(let t of[-12,12])m(e,t,34.6,5.02,.5,34.97,12),m(e,t,35,.29,.29,g(e)),h(e,t,g(e),e+5,g(e+5),.74),h(e,t,37,e+5,37,.35),h(e,t,35,e+2.5,37,.3),h(e+2.5,t,37,e+5,35,.3),e%15==0&&m(e,t,g(e)+.74,.55,.55,g(e)+1.35,5);e%10==0&&m(e,-13,37,1.6,1,38,5)}for(let e of[0,486])for(let t of[-1,1])for(let n=1;n<17;n++)for(let r of[-12,12])h(e,r,76,e+t*n*9,37,.29);return new Float32Array(t)}function Me(e,t){let n=[0,0,1,1],r=0,i=0,a=0;function o(t,n){let r=e.createProgram();for(let[i,a]of[[e.VERTEX_SHADER,t],[e.FRAGMENT_SHADER,n]]){let t=e.createShader(i);e.shaderSource(t,a),e.compileShader(t),e.attachShader(r,t),e.deleteShader(t)}if(e.linkProgram(r),!e.getProgramParameter(r,e.LINK_STATUS))throw Error(e.getProgramInfoLog(r)+` `+e.getAttachedShaders(r)?.map(t=>e.getShaderInfoLog(t)));return r}function s(t,s){let c=o(t,s),l=e.getUniformLocation(c,`camera`),u=e.getUniformLocation(c,`sun`),d=e.getUniformLocation(c,`waveTime`),f=e.getUniformLocation(c,`roomTime`),p=e.getUniformLocation(c,`region`),m=e.getUniformLocation(c,`skySize`);return e.useProgram(c),e.uniform1i(e.getUniformLocation(c,`occluders`),1),e.uniform1i(e.getUniformLocation(c,`scan`),2),e.uniform1i(e.getUniformLocation(c,`bump`),3),e.uniform1i(e.getUniformLocation(c,`clouds`),4),e.uniform1i(e.getUniformLocation(c,`sharp`),5),e.uniform1i(e.getUniformLocation(c,`plan`),8),e.uniform1i(e.getUniformLocation(c,`planColor`),9),e.uniform1i(e.getUniformLocation(c,`marches`),innerWidth>760?30:18),(t,o,s=0,h=n)=>{e.useProgram(c),p&&e.uniform4fv(p,h),m&&e.uniform2f(m,r,i),e.uniform4fv(l,t),e.uniform4fv(u,o),d&&e.uniform1f(d,s),f&&e.uniform1f(f,a)}}let c=s(oe,de),l=s(ce,_e),u=s(oe,ve),d=`#version 300 es
    precision highp float;
    void main(){}`,f=o(pe,d),p=s(ce,d),m=o(he,ge),h=e.getUniformLocation(f,`near`),g=e.getUniformLocation(f,`sun`),_=je(t);e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,_,e.STATIC_DRAW);for(let[t,n,r]of[[0,3,0],[1,2,3],[2,4,5],[3,1,9],[4,2,10]])e.enableVertexAttribArray(t),e.vertexAttribPointer(t,n,e.FLOAT,!1,48,r*4);let v=Math.min(e.getParameter(e.MAX_TEXTURE_SIZE),e.getParameter(e.MAX_RENDERBUFFER_SIZE)),y=e.getExtension(`EXT_texture_filter_anisotropic`),b=y?e.getParameter(y.MAX_TEXTURE_MAX_ANISOTROPY_EXT):1,x=e.TEXTURE_2D;function S(t){e.activeTexture(e.TEXTURE0+t);let n=e.createTexture();e.bindTexture(x,n);for(let t of[e.TEXTURE_WRAP_S,e.TEXTURE_WRAP_T])e.texParameteri(x,t,e.CLAMP_TO_EDGE);return n}let C=e.TEXTURE_2D_ARRAY,w=new Map;async function T(t,n){if(t===4){let r=w.get(t);r&&e.deleteTexture(r),w.set(t,S(t)),e.texStorage2D(x,Math.floor(Math.log2(n.width))+1,e.RGBA8,n.width,n.height),e.texSubImage2D(x,0,0,0,e.RGBA,e.UNSIGNED_BYTE,n),e.texParameteri(x,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),y&&e.texParameterf(x,y.TEXTURE_MAX_ANISOTROPY_EXT,b),e.generateMipmap(x),e.activeTexture(e.TEXTURE0);return}let r=n.height/512,i=await Promise.all([0,1].map(e=>createImageBitmap(n,e*512,0,512,n.height)));for(let[t,n]of i.entries())e.activeTexture(e.TEXTURE2+t),e.bindTexture(C,e.createTexture()),e.texStorage3D(C,10,e.RGBA8,512,512,r),e.texSubImage3D(C,0,0,0,0,512,512,r,e.RGBA,e.UNSIGNED_BYTE,n),e.texParameteri(C,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),y&&e.texParameterf(C,y.TEXTURE_MAX_ANISOTROPY_EXT,b),e.generateMipmap(C),n.close();e.activeTexture(e.TEXTURE0)}function E(){let t=e.createFramebuffer();return e.bindFramebuffer(e.FRAMEBUFFER,t),t}function D(){if(e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE)throw Error(`Incomplete skyline framebuffer`)}let O=innerWidth>760,k=[[1,O?2048:1024],[5,O?4096:2048]].map(([t,n])=>{let r=E(),i=S(t);return e.texStorage2D(x,1,e.DEPTH_COMPONENT24,n,n),e.texParameteri(x,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(x,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,x,i,0),e.drawBuffers([e.NONE]),e.readBuffer(e.NONE),D(),{frame:r,size:n}});{let t=E(),[n,r]=me,i=S(8);e.texStorage2D(x,1,e.DEPTH_COMPONENT24,n,r),e.texParameteri(x,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(x,e.TEXTURE_MAG_FILTER,e.NEAREST),e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,x,i,0);let a=S(9);e.texStorage2D(x,1,e.RGBA8,n,r),e.texParameteri(x,e.TEXTURE_MIN_FILTER,e.NEAREST),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,x,a,0),D(),e.viewport(0,0,n,r),e.enable(e.DEPTH_TEST),e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT),e.useProgram(m),e.drawArrays(e.TRIANGLES,0,_.length/12),e.disable(e.DEPTH_TEST),e.bindFramebuffer(e.FRAMEBUFFER,null),e.deleteFramebuffer(t),e.activeTexture(e.TEXTURE0)}let A=E(),j=S(6);e.texParameteri(x,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(x,e.TEXTURE_MAG_FILTER,e.NEAREST),e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,x,j,0);let M=S(0);e.texParameteri(x,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,x,M,0),e.bindFramebuffer(e.FRAMEBUFFER,null);let N,P,F=[],I=[];function L(t,n,r){I.length&&(P??=Ee(e,o)),F=P?.(I,t,n,r,e.canvas.width,e.canvas.height)??[]}function ee(t,r,i,a=n){e.enable(e.DEPTH_TEST),e.clear(e.DEPTH_BUFFER_BIT),e.colorMask(!1,!1,!1,!1),p(t,r,i,a),e.drawArrays(e.TRIANGLES,0,_.length/12),e.colorMask(!0,!0,!0,!0),e.depthFunc(e.EQUAL),l(t,r,i,a),e.drawArrays(e.TRIANGLES,0,_.length/12),e.depthFunc(e.LESS),e.disable(e.DEPTH_TEST)}function R(t,n,o){let{width:s,height:l}=e.canvas,d=Math.round(l*t[3]);if(n[0]>0&&N!==n){e.enable(e.DEPTH_TEST),e.useProgram(f),e.uniform4fv(g,n);for(let[t,{frame:n,size:r}]of k.entries())e.bindFramebuffer(e.FRAMEBUFFER,n),e.viewport(0,0,r,r),e.clear(e.DEPTH_BUFFER_BIT),e.uniform1i(h,t),e.drawArrays(e.TRIANGLES,0,_.length/12);e.disable(e.DEPTH_TEST)}N=n,a=Math.floor(Date.now()/15e3)*15%86400;let p=Math.min(2,Math.sqrt((O?155e5:72e5)/(s*(l-d))),v/Math.max(s,l-d)),m=Math.floor(s*p),y=Math.floor((l-d)*p);e.bindFramebuffer(e.FRAMEBUFFER,A),(r!==m||i!==y)&&(r=m,i=y,e.texImage2D(x,0,e.RGBA,r,i,0,e.RGBA,e.UNSIGNED_BYTE,null),e.activeTexture(e.TEXTURE6),e.texImage2D(x,0,e.DEPTH_COMPONENT24,r,i,0,e.DEPTH_COMPONENT,e.UNSIGNED_INT,null),e.activeTexture(e.TEXTURE0),D()),e.viewport(0,0,r,i),c(t,n),e.drawArrays(e.TRIANGLES,0,3),ee(t,n,o),e.bindFramebuffer(e.FRAMEBUFFER,null),e.generateMipmap(x),e.viewport(0,0,s,l),u(t,n,o),e.drawArrays(e.TRIANGLES,0,3),L(t,n,o)}function z(t,n,r,i){I=i;let{width:a,height:o}=e.canvas;e.enable(e.SCISSOR_TEST),e.scissor(0,0,a,Math.round(o*t[3])),u(t,n,r),e.drawArrays(e.TRIANGLES,0,3);let s=Math.round(o*t[3]);for(let[t,n,r,i]of F){let a=Math.max(n,s);n+i<=a||(e.scissor(t,a,r,n+i-a),e.drawArrays(e.TRIANGLES,0,3))}e.disable(e.SCISSOR_TEST),L(t,n,r)}function te(t,n,r,{W:i,H:a,region:o}){let s=()=>{c(t,n,r,o),e.drawArrays(e.TRIANGLES,0,3),ee(t,n,r,o)};if(e.getParameter(e.MAX_SAMPLES)>=4){let t=E(),n=e.createRenderbuffer(),r=E(),o=e.createRenderbuffer(),c=e.createRenderbuffer(),l=Math.min(i,innerWidth>760?1024:768),u=Math.min(a,innerWidth>760?672:448);try{e.bindFramebuffer(e.FRAMEBUFFER,t),e.bindRenderbuffer(e.RENDERBUFFER,n),e.renderbufferStorage(e.RENDERBUFFER,e.RGBA8,l,u),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,n);let d=e.checkFramebufferStatus(e.FRAMEBUFFER)===e.FRAMEBUFFER_COMPLETE;if(e.bindFramebuffer(e.FRAMEBUFFER,r),e.bindRenderbuffer(e.RENDERBUFFER,o),e.renderbufferStorageMultisample(e.RENDERBUFFER,4,e.RGBA8,l,u),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,o),e.bindRenderbuffer(e.RENDERBUFFER,c),e.renderbufferStorageMultisample(e.RENDERBUFFER,4,e.DEPTH_COMPONENT24,l,u),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.RENDERBUFFER,c),d&&e.checkFramebufferStatus(e.FRAMEBUFFER)===e.FRAMEBUFFER_COMPLETE){for(let n=0;n<a;n+=u)for(let o=0;o<i;o+=l){e.bindFramebuffer(e.FRAMEBUFFER,r),e.viewport(-o,-n,i,a),s();let c=Math.min(i-o,l),d=Math.min(a-n,u);e.bindFramebuffer(e.DRAW_FRAMEBUFFER,t),e.blitFramebuffer(0,0,c,d,0,0,c,d,e.COLOR_BUFFER_BIT,e.NEAREST),e.bindFramebuffer(e.READ_FRAMEBUFFER,t),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.blitFramebuffer(0,0,c,d,o,n,o+c,n+d,e.COLOR_BUFFER_BIT,e.NEAREST)}return}}finally{e.bindFramebuffer(e.FRAMEBUFFER,null),e.deleteFramebuffer(t),e.deleteRenderbuffer(n),e.deleteFramebuffer(r),e.deleteRenderbuffer(o),e.deleteRenderbuffer(c)}}e.viewport(0,0,i,a),s()}function ne(t,n,r,i,a){let{W:o,H:s,region:c}=i,l=e.canvas;if(e.isContextLost()||!e.getContextAttributes()?.depth)throw Error(`No depth buffer`);try{te(t,n,r,i),I.length&&P?.(I,t,n,r,o,s,[c[0],t[3]+c[1]*(1-t[3]),c[2],c[3]*(1-t[3])]),a.drawImage(l,0,l.height-s,o,s,0,0,o,s)}finally{e.disable(e.DEPTH_TEST),e.viewport(0,0,l.width,l.height),u(t,n,r),e.drawArrays(e.TRIANGLES,0,3),L(t,n,r)}}return{draw:R,upload:T,waves:z,detail:ne}}function Ne(e){let t=e?.querySelector(`label`),n=e?.querySelector(`progress`),r=e?.querySelector(`output`),i=new Map,a=!1,o=!1;function s(e){!n||!r||n.value===e||(t&&(t.textContent=e===100?`Skyline ready`:e>=90?`Rendering skyline`:`Loading skyline`),n.value=e,r.textContent=e+`%`)}function c(t){if(!(!e||a)){a=!0;for(let e of t)i.set(e,{received:0,total:0,uploaded:!1});e.hidden=!1}}function l(){if(o||!i.size)return;let e=0,t=0,n=0;for(let r of i.values()){if(!r.total)return;e+=r.received,t+=r.total,r.uploaded&&n++}s(Math.min(99,Math.floor(90*e/t+9*n/i.size)))}async function u(e,t){let a=i.get(e);if(!a||o||!t.body||typeof TransformStream>`u`)return t.blob();a.total=Number(t.headers.get(`Content-Length`)),!a.total&&n&&r&&(n.removeAttribute(`value`),r.textContent=`…`);let s=t.body.pipeThrough(new TransformStream({transform(e,t){a.received+=e.byteLength,l(),t.enqueue(e)}})),c=await new Response(s,{headers:{"Content-Type":t.headers.get(`Content-Type`)||``}}).blob();return a.total=a.received=c.size,l(),c}function d(e){let t=i.get(e);t&&(t.uploaded=!0,l())}function f(t){if(!(!e||!a||o)){if(o=!0,i.clear(),!t){e.hidden=!0;return}s(100),e.classList.add(`complete`),window.setTimeout(()=>{e.hidden=!0},480)}}return{begin:c,read:u,uploaded:d,finish:f}}function Pe(e){let t=document.querySelector(`.scene-fallback`);if(!t)return;let n=document.createElement(`dialog`);if(typeof n.showModal!=`function`){t.addEventListener(`toggle`,()=>{t.open&&t.scrollIntoView({block:`start`})});return}let r=document.createElement(`button`);r.type=`button`,r.id=`scene-open`,r.textContent=t.querySelector(`summary`).textContent,r.setAttribute(`aria-haspopup`,`dialog`),n.id=`scene-dialog`,n.setAttribute(`aria-labelledby`,`scene-title`);let i=t.querySelector(`.scene-body`),a=i.querySelector(`.scene-credits`);n.append(t.querySelector(`header`),i),t.replaceWith(r,n),r.addEventListener(`click`,()=>{a.open=!1,n.showModal(),i.scrollTop=0}),n.querySelector(`#scene-close`).addEventListener(`click`,()=>n.close());let o=!1;return n.addEventListener(`pointerdown`,e=>{o=e.target===n}),n.addEventListener(`click`,e=>{o&&e.target===n&&n.close(),o=!1}),n.addEventListener(`close`,()=>{r.focus({preventScroll:!0}),e()}),a.addEventListener(`toggle`,()=>{a.open&&a.scrollIntoView({block:`start`})}),n}var U=document.querySelector(`#flight`),Fe=n(U),W=document.querySelector(`#ny-time`),Ie=new Intl.DateTimeFormat(`en-US`,{timeZone:`America/New_York`,hour:`numeric`,minute:`2-digit`}),Le=matchMedia(`(prefers-reduced-motion: reduce)`),Re=navigator.connection?.saveData,G=Le.matches||!!Re,K=Ne(document.querySelector(`.sky-load`)),q=null,J=[],Y,X=!1,ze=``,Be=[],Ve=!1,He=0,Ue=0,We=0,Ge=0,Ke=_(U,()=>{let e=Y;if(!(!e||!X||G||U.hidden))return{view:Be,paint:(t,n)=>e.detail(Be,J,We,t,n)}}),qe=t(),Je=!1;function Ye(){qe.enable(Je&&X&&!Ve&&!Xe?.open&&!document.hidden&&!G,!Je||!X||document.hidden||G)}var Xe,Z=null;function Ze(e){He=0,!(!Y||!X||Ve||Xe?.open||document.hidden||G)&&(e<Ge?Ue=0:e-Ue>=1e3/24&&(Ue&&(We+=Math.min(e-Ue,100)/1e3),Ue=e,Y.waves(Be,J,We,qe.frame())),He=requestAnimationFrame(Ze))}function Qe(){Ye(),!He&&X&&!Ve&&!Xe?.open&&!document.hidden&&!G&&(Ue=0,He=requestAnimationFrame(Ze))}var $e=0;function et(){clearTimeout($e);let e=Ge-performance.now();X&&!G&&e>0?$e=window.setTimeout(et,Math.ceil(e)):document.hidden||it()}window.addEventListener(`scroll`,()=>{Ge=performance.now()+380},{passive:!0});function tt(){if(Fe.mount(),Je=!!document.querySelector(`.landing`),Je){if(!q){Xe=Pe(Qe),Xe?.addEventListener(`toggle`,Ye),Z=document.querySelector(`.scene-time`),Z&&W.dateTime&&(Z.textContent=Ie.format(new Date(W.dateTime)),Z.dateTime=W.dateTime,Z.hidden=!1);let e=q=document.querySelector(`#water-toggle`);q.addEventListener(`click`,()=>{Ve=!Ve,e.textContent=Ve?`Resume water`:`Pause water`,Qe()})}}else Xe?.open&&Xe.close(),X&&Y&&Y.waves(Be,J,We,[]);Ye(),q&&(q.hidden=!X)}function nt(e,t,n){let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)}function rt(e){W.textContent=`NYC · `+Ie.format(e),W.dateTime=e.toISOString(),W.hidden=!1,Z&&(Z.textContent=Ie.format(e),Z.dateTime=W.dateTime,Z.hidden=!1)}function it(){let e=new Date,{altitude:t,azimuth:n}=ne(e),r=nt(-5,10,t),i=[t,(n-270)*Math.PI/180,r,nt(-14,-4,t)*(1-r)];rt(e),ut(i)}function Q(){if(X||Ye(),U.hidden=!X,q&&(q.hidden=!X),!X||!Y||document.hidden){Ke();return}let e=U.clientWidth,t=U.clientHeight;if(!e||!t)return;let n=Math.min(devicePixelRatio,3,Math.sqrt((e<=760?42e5:126e5)/(e*t))),r=Math.round(e*n),i=Math.round(t*n),a=Math.round(t*Number(getComputedStyle(U).getPropertyValue(`--shore-ratio`))),o=a*1.26,s=[41*Math.PI/180,Math.max(o/e,.41),o/t,1-a/t],c=[r,i,...s,...J].join();if(c===ze){Qe();return}(U.width!==r||U.height!==i)&&(U.width=r,U.height=i);try{Y.draw(s,J,We),Be=s,Ke(),Qe(),ze=c,K.finish(!0),Fe.update(J,s)}catch(e){X=!1,Ye(),U.hidden=!0,Ke(),q&&(q.hidden=!0),K.finish(!1),console.warn(String(e))}}var at=0,$,ot=0,st=new Set,ct=new Map;function lt(e,t,n){if(st.has(e))return;let r=ct.get(e);if(r)return r;let i=(async()=>{let r=await fetch(`/assets/scenes/`+t,{priority:`low`});if(!r.ok)throw Error(`Material unavailable: `+t);let i=await createImageBitmap(await K.read(e,r),{colorSpaceConversion:`none`,premultiplyAlpha:`none`});try{let t=await n;t===Y&&!G&&(await t.upload(e,i),st.add(e),K.uploaded(e))}finally{i.close()}})().finally(()=>{ct.get(e)===i&&ct.delete(e)});return ct.set(e,i),i}async function ut(e){let t=++ot;if(G){X=!1,K.finish(!1),ze=``,Q();return}let n=U.getContext(`webgl2`,{alpha:!1,antialias:!1,preserveDrawingBuffer:!0});if(!n||n.isContextLost()){Q();return}if(at||=n.getParameter(n.MAX_TEXTURE_SIZE),at<4096){Q();return}if(!$){let e=fetch(`/assets/scenes/pier.json`,{priority:`low`}).then(e=>{if(!e.ok)throw Error(`Skyline model unavailable`);return e.json()}).then(t=>{if(n.isContextLost())throw Error(`Lost skyline context`);let r=Me(n,t);return $===e&&(Y=r),r}).catch(t=>{throw $===e&&($=void 0),t});$=e}K.begin([4,2]),X||Q();try{if(await Promise.all([$,lt(4,`clouds.webp`,$),lt(2,`materials.webp`,$)]),t!==ot)return;J=e,X=!0}catch(e){if(t!==ot)return;K.finish(!1),console.warn(String(e))}Q()}U.addEventListener(`webglcontextlost`,e=>{e.preventDefault(),K.finish(!1),ot++,at=0,ze=``,$=void 0,Y=void 0,ct.clear(),st.clear(),X=!1,Q()});var dt=0;function ft(){if(clearTimeout(dt),document.hidden){Ye();return}et(),dt=window.setTimeout(ft,15e3-Date.now()%15e3)}U.addEventListener(`webglcontextrestored`,ft),Le.addEventListener(`change`,e=>{G=e.matches||!!Re,ft()}),document.addEventListener(`visibilitychange`,ft),new ResizeObserver(Q).observe(U),window.addEventListener(`resize`,Q),h(tt),G?ft():(rt(new Date),requestAnimationFrame(()=>requestAnimationFrame(ft)));