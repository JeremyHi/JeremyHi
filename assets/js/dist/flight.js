function e(e){let i=matchMedia(`(prefers-reduced-motion: reduce), (forced-colors: active), (prefers-reduced-transparency: reduce)`),a=document.createElement(`canvas`);a.width=96,a.height=8;let o=a.getContext(`2d`,{willReadFrequently:!0}),s,c=[],l=[],u=[],d=0,f=0,p=0,m=0,h=0,g=!1,_=new ResizeObserver(w),v=new Set,y=new IntersectionObserver(e=>{for(let t of e){let e=t.target;t.isIntersecting&&u.includes(e)?v.add(e):v.delete(e)}w()}),b=new WeakMap,x=0;function S(){cancelAnimationFrame(x),!(c[2]===1||!u.length||!l.length)&&(x=requestAnimationFrame(()=>{x=requestAnimationFrame(C)}))}function C(){if(!o||!l.length||!u.length||e.hidden||i.matches)return;let t=e.height*(1-l[3]);o.drawImage(e,0,t*.79,e.width,t*.2,0,0,96,8),s=o.getImageData(0,0,96,8).data,w()}function w(){!d&&v.size&&!document.hidden&&!i.matches&&c.length&&(d=requestAnimationFrame(E))}function T(){y.disconnect(),_.disconnect(),window.removeEventListener(`scroll`,w),v.clear(),u=Array.from(document.querySelectorAll(`.work-group, .featured-project`)),g=!!u[0]?.classList.contains(`work-group`),h=scrollY,m=f=0,g&&!i.matches&&window.addEventListener(`scroll`,w,{passive:!0});for(let e of u)y.observe(e),g&&_.observe(e);S()}function E(a){if(d=0,!v.size||i.matches||document.hidden||e.hidden)return;if(!g){w();let e=scrollY-h;if(!e&&a-f<1e3/24)return;let t=Math.min(.08,(a-f)/1e3);f=a,h=scrollY,m=Math.max(-1,Math.min(1,m*Math.exp(-5*t)+e*.009)),p+=t*(1+m*2)}let o=e.clientWidth,u=e.clientHeight;if(!o||!u)return;let _=n(o,u,l,c),{sx:y,sy:x,day:S,twilight:C,warm:T,shore:E,fx:D}=_,O=Array.from(v,e=>({panel:e,rect:e.getBoundingClientRect()}));for(let{panel:e,rect:n}of O){if(n.bottom<0||n.top>u)continue;let i=e.querySelector(`.reflections canvas`);if(!i){i=document.createElement(`canvas`);let t=document.createElement(`span`);if(t.className=`reflections`,g){let e=document.createElement(`span`);e.className=`work-bevel`,e.append(i),t.append(e)}else t.append(i);i.setAttribute(`aria-hidden`,`true`),e.append(t)}if(!g){let r=n.left+n.width/2,i=(n.top+n.height/2-E)/D,a=(r-o/2)/D,c=Math.exp(-3*((a-y)**2+(i+x)**2)),l=Math.exp(-18*i*i),u=Math.min(95,Math.max(0,Math.floor(96*r/o))),d=Math.min(7,Math.max(0,4+i*12)),f=Math.min(6,Math.floor(d)),p=4*(f*96+u),m=(1-S)*l,h=T*(S+C)*(.35+.65*c),g=t.map((e,t)=>{let n=[144,201,255][t],r=[255,183,108][t],i=s?.[p+t]??0,a=s?.[p+384+t]??0,o=m*(i+(a-i)*(d-f));return Math.min(255,Math.round(n+(r-n)*h+o*.65+S*c*30))}),_=.04+.09*l+.065*S*c,v=g.join(` `);e.style.getPropertyValue(`--reflection`)!==v&&e.style.setProperty(`--reflection`,v);let b=_.toFixed(3);e.style.getPropertyValue(`--wash`)!==b&&e.style.setProperty(`--wash`,b)}let a=Math.ceil(n.width/5),c=Math.ceil(n.height/5);i.width!==a&&(i.width=a),i.height!==c&&(i.height=c);let l=i.getContext(`2d`);if(!l)continue;let d=b.get(i);if((!d||d.width!==a||d.height!==c)&&(d=l.createImageData(a,c),b.set(i,d)),g){r(d,n,_,s,i.closest(`.reflections`)),l.putImageData(d,0,0);continue}for(let e=0;e<c;e++){let r=n.top+e*5;if(r<-10||r>u+10)continue;let i=(r-E)/D,l=(1-S)*Math.exp(-3*i*i);for(let u=0;u<a;u++){e>=2&&e<c-2&&u===2&&(u=Math.max(u,a-2));let f=n.left+u*5,m=(f-o/2)/D,h=Math.sin(f*.023+r*.016-p*.85)+.46*Math.sin(r*.057-f*.043+p*1.3),g=.36*Math.cos(r*.013+f*.008+p*.51)+.22*h,_=.27*Math.sin(f*.014-r*.012-p*.63)+.18*h,v=Math.exp(-5*((g*2+m-y)**2+(_*2+i-x)**2)),b=1/Math.hypot(1,m+g,i+_),w=4*Math.PI*780*Math.sqrt(1.46**2-1+b**2),E=v*(S+.5*C),O=4*(Math.round(Math.max(0,Math.min(95,95*f/o+3*h)))+96*Math.round(3.5+2*h)),k=4*(e*a+u);for(let e=0;e<3;e++){let n=.89-.11*Math.cos(w/t[e]),r=135+39*e+28*h,i=E*(170-e*68*T),a=l*(s?.[O+e]??0)*2.4;d.data[k+e]=n*(r+i+a)}d.data[k+3]=142+50*h+90*E+l*(s?.[O]??0)+65*(1-b)**5}}l.putImageData(d,0,0)}}return i.addEventListener(`change`,T),document.addEventListener(`visibilitychange`,w),{mount:T,update(e,t){c=e,l=t,S(),w()}}}var t=[650,530,460];function n(e,t,n,r){let[i,a,o,s]=r,c=i*Math.PI/180,l=a-n[0],u=Math.sin(l)*Math.cos(c),d=-Math.sin(c),f=Math.cos(l)*Math.cos(c),p=t*(1-n[3]),m=e*n[1],h=t*n[2];return{width:e,sx:u,sy:d,sz:f,day:o,twilight:s,warm:Math.exp(-Math.abs(i-3)*.09),shore:p,fx:m,fy:h}}function r(e,n,r,i,a){let{width:o,height:s,data:c}=e,{width:l,sx:u,sy:d,sz:f,day:p,twilight:m,shore:h,fx:g,fy:_}=r,v=r.warm*(p+m),y=l/2-n.left+g*u*(.64*p+.32*m),b=h-n.top+_*d*(.8*p+.4*m),x=[151+104*v,207-27*v,255-144*v].map(Math.round).join(` `),S=.022+.032*p+.02*v;a.style.background=`radial-gradient(${Math.round(_*.78)}px at ${y.toFixed(1)}px ${b.toFixed(1)}px,rgb(${x} / ${S.toFixed(3)}),transparent)`;for(let e=0;e<s;e++){let r=(e+.5)*n.height/s,a=(n.top+r-h)/_,y=(1-p)*Math.exp(-6*a*a),b=Math.max(0,Math.min(7,3.5+a*6)),x=Math.min(6,Math.floor(b)),S=e<8||e>=s-8?8:2;for(let h=0;h<o;h++){e>=2&&e<s-2&&h===S&&(h=Math.max(h,o-S));let _=(h+.5)*n.width/o,C=n.left+_,w=(C-l/2)/g,T=.18*Math.cos(_*.018+r*.011),E=.16*Math.sin(r*.021-_*.009),D=1/Math.hypot(1,w,a),O=1+T*T+E*E,k=(1-w*T-a*E)*D,A=k/Math.sqrt(O),j=2*k/O*(u*T+d*E+f)+D*(w*u+a*d-f),M=Math.max(0,j)**8*(p+.45*m),N=4*Math.PI*780*Math.sqrt(1.46**2-1+A**2),P=p*(.5+.5*j),F=Math.max(0,Math.min(95,95*C/l+T*5)),I=Math.min(94,Math.floor(F)),L=4*(e*o+h);for(let e=0;e<3;e++){let n=0;if(i&&y>0){let t=4*(x*96+I)+e,r=t+384,a=i[t]+(i[t+4]-i[t])*(F-I);n=y*(a+(i[r]+(i[r+4]-i[r])*(F-I)-a)*(b-x))}let r=.925-.09*Math.cos(N/t[e]),a=132+36*e+35*(1-A)+P*34;c[L+e]=r*(a+M*(104-e*58*v)+n*.82)}c[L+3]=118+46*(1-A)+32*P+35*M+20*y}}}function i(e){let t=document.querySelector(`#flight`),n=document.createElement(`canvas`),r=document.createElement(`canvas`),i=n.getContext(`2d`),a=r.getContext(`2d`);if(!i||!a||!(`filter`in a)||typeof i.roundRect!=`function`)return;n.className=`work-frost`,n.setAttribute(`aria-hidden`,`true`),n.hidden=!0,e.prepend(n);let o=!1,s=0,c=0;function l(){n.hidden=!0,e.classList.remove(`frosting`)}function u(){o=!1,l(),cancelAnimationFrame(s),s=requestAnimationFrame(()=>{if(t.hidden||!t.clientWidth||!t.clientHeight)return;let e=n.width=r.width=Math.ceil(t.clientWidth/3),i=n.height=r.height=Math.ceil(t.clientHeight/3);a.filter=`blur(4px) saturate(150%)`,a.drawImage(t,0,0,e,i),o=!0})}return t.addEventListener(`skylinepaint`,u),t.hidden||u(),{move(a,s,u,d){if(!o||t.hidden){l();return}let f=n.width,p=n.height;i.setTransform(1,0,0,1,0,0),i.clearRect(0,0,f,p),i.save(),i.scale(1/3,1/3),i.beginPath();for(let e of a){let t=Math.max(e.top,u);e.bottom>u+d&&t<3*p&&i.roundRect(e.x,t,e.width,e.bottom-t,s)}i.clip(),i.drawImage(r,0,0,f*3,p*3),i.restore(),n.hidden&&(n.hidden=!1,e.classList.add(`frosting`)),clearTimeout(c),c=window.setTimeout(l,360)},stop:l,release(){clearTimeout(c),cancelAnimationFrame(s),t.removeEventListener(`skylinepaint`,u),l(),n.remove()}}}var a=52,o=24,s=12,c=48,l=28,u=156,d=e=>Math.max(0,Math.min(1,e));function f(e){let t=d(e);return t*t*(3-2*t)}function p(e){let t=e.querySelector(`.work-page`),n=t?.querySelector(`.page-title`);if(!t||!n)return;let r=[...t.querySelectorAll(`.work-group`)],s=document.createElement(`canvas`);s.className=`work-meniscus`,s.style.height=`156px`,s.setAttribute(`aria-hidden`,`true`);let l=s.getContext(`2d`);if(!l)return;t.append(s);let d=r.map(e=>{let t=document.createElement(`div`);return t.className=`work-window`,e.before(t),t.append(e),t}),p=matchMedia(`(max-width:760px)`),h=matchMedia(`(prefers-reduced-motion:reduce), (forced-colors:active)`),g=i(e),_=!1,v=0;function y(){g?.stop();for(let e of d)e.style.clipPath=``,e.style.removeProperty(`--work-shadow`);s.hidden=!0,l?.clearRect(0,0,s.width,s.height)}let b=()=>{if(v=0,h.matches){y();return}s.hidden&&=!1;let{width:e,top:n}=t.getBoundingClientRect(),i=s.offsetTop+a,b=r.map(e=>e.getBoundingClientRect()),x=p.matches?24:32;_&&g?.move(b,x,i,c),_=!1;let S=Math.min(devicePixelRatio,2),C=Math.round(e*S),w=Math.round(u*S);if(!C||!w)return;(s.width!==C||s.height!==w)&&(s.width=C,s.height=w),l.setTransform(C/e,0,0,w/u,0,0),l.clearRect(0,0,e,u),l.translate(e/2,o);let T=document.documentElement.dataset.scene===`dark`;for(let[t,r]of b.entries()){let a=i-r.top,u=r.bottom-i,p=d[t],h=f(-a/40);if(h===1?p.style.removeProperty(`--work-shadow`):p.style.setProperty(`--work-shadow`,String(.28*h)),a<=0||r.bottom<=0)p.style.clipPath=``;else if(u<=c)p.style.clipPath=`inset(100% 0 0)`;else{let e=Math.min(x,u/2);p.style.clipPath=`inset(`+a+`px 0 0 round `+e+`px `+e+`px 0 0)`}a<=-12||u<=-18||(s.style.transform=`translate3d(0,`+(-n-o)+`px,0)`,m(l,e/2,x,a,u,T))}},x=()=>{!v&&!h.matches&&(v=requestAnimationFrame(b))},S=()=>h.matches?y():x(),C=new ResizeObserver(x);for(let e of[n,...r])C.observe(e);let w=()=>{_=!0,x()};return window.addEventListener(`scroll`,w,{passive:!0}),window.addEventListener(`resize`,x),h.addEventListener(`change`,S),x(),()=>{cancelAnimationFrame(v),C.disconnect(),window.removeEventListener(`scroll`,w),g?.release(),window.removeEventListener(`resize`,x),h.removeEventListener(`change`,S),y(),s.remove(),d.forEach((e,t)=>e.replaceWith(r[t]))}}function m(e,t,n,r,i,u){let d=f((r+s)/68),p=f((76-i)/l),m=f((c-i)/c),h=1-f((6-i)/24),g=t-(t-22)*m,_=a+Math.max(0,-r)-23*m,v=a+Math.max(12,Math.min(76,i)),y=v-14*Math.sin(Math.PI*m),b=Math.min(n,(y-_)/2),x=b*(1-.45*m),S=g-x,C=6+5*Math.sin(Math.PI*f(r/(r+i)))+2*m,w=f((d-.85)/.15),T=_*(1-d)*(1-w),E=T-o*w*w,D=(C+17)*w,O=Math.max(C,Math.min(S*.7,136)),k=(_-T)*.35,A=new Path2D;A.moveTo(-g,_+b),A.arcTo(-g,_,-S,_,x),A.bezierCurveTo(-O,_,-C,_-k*.35,-C,T+k);let j=C*(.55+.45*w);A.bezierCurveTo(-C,T+k*.35,-j,T,-D,T),A.bezierCurveTo(-D,E,D,E,D,T),A.bezierCurveTo(j,T,C,T+k*.35,C,T+k),A.bezierCurveTo(C,_-k*.35,O,_,S,_),A.arcTo(g,_,g,_+b,x),A.lineTo(g,_+b);function M(e){let t=g-b;e.lineTo(g,y-b),e.arcTo(g,y,t,y,b),e.bezierCurveTo(t*.6,y,t*.55,v,0,v),e.bezierCurveTo(-t*.55,v,-t*.6,y,-t,y),e.arcTo(-g,y,-g,y-b,b),e.lineTo(-g,_+b)}let N=new Path2D(A);M(N),e.save(),e.scale(h,h),e.save(),e.clip(N);let P=e.createLinearGradient(-28,0,28,0);for(let[e,t]of[`#253d5d`,`#95bada`,`#f8fdff`,`#5381ad`,`#092343`,`#c5ebff`,`#375779`].entries())P.addColorStop(e/6,t);e.fillStyle=P,e.fillRect(-g,-24,2*g,o+v);let F=e.createLinearGradient(0,T,0,_+12+m*30);F.addColorStop(0,`#b1dfff00`),F.addColorStop(.45,u?`#0b203a88`:`#31567888`),F.addColorStop(.88,u?`#0c223e`:`#23405f`),F.addColorStop(1,u?`#0e223a`:`#27496b`),e.fillStyle=F,e.fillRect(-g,-24,2*g,o+v);let I=T+k*1.4+m*23,L=e.createRadialGradient(-7,I,0,-7,I,18);L.addColorStop(0,`#ffffffbf`),L.addColorStop(.4,`#d1edff47`),L.addColorStop(1,`#d1edff00`),e.fillStyle=L,e.globalAlpha=d,e.fillRect(-26,I-18,42,36);let ee=f((r+s)/s);if(p<1){let n=e.createLinearGradient(0,_+3,0,_+32);n.addColorStop(0,`white`),n.addColorStop(1,`rgba(255,255,255,`+p+`)`),e.globalCompositeOperation=`destination-in`,e.globalAlpha=ee,e.fillStyle=n,e.fillRect(-t,-24,2*t,v+o+2)}e.restore();let R=e.createLinearGradient(-g,0,g,0);for(let[e,t]of[`#a3c9ef`,`#fff`,`#87acd0`,`#f4fcff`,`#8eadd2`,`#fff`,`#94bae2`].entries())R.addColorStop(e/6,t);if(e.strokeStyle=R,e.lineWidth=2.4,e.globalAlpha=ee,e.stroke(A),p>0){e.globalAlpha*=p;let t=new Path2D;t.moveTo(g,_+b),M(t),e.stroke(t)}e.restore()}function h(){if(!window.location.hash)return null;let e;try{e=decodeURIComponent(window.location.hash.slice(1))}catch{return null}let t=document.getElementById(e);return t?.classList.contains(`project`)?t:null}function g(){let e=h();if(!e){location.hash||document.querySelector(`details[data-project-details][open]`)?.closest(`article`)?.scrollIntoView();return}let t=e.querySelector(`details[data-project-details]`);t&&y(t,!0,!1),e.scrollIntoView({block:`start`,behavior:`auto`})}var _=matchMedia(`(prefers-reduced-motion: reduce)`),v=new Map;function y(e,t,n=!0){let r=e.querySelector(`.project-detail-body`),i=e.open?r.getBoundingClientRect().height:0,a=e.open?getComputedStyle(r).opacity:`0`;if(v.get(e)?.cancel(),v.delete(e),e.classList.remove(`closing`),!n||_.matches||!r.animate){e.open=t;return}e.open=!0,e.classList.toggle(`closing`,!t);let o=r.animate([{height:i+`px`,opacity:a},{height:(t?r.scrollHeight:0)+`px`,opacity:Number(t)}],{duration:t?260:190,easing:`cubic-bezier(.22,.7,.25,1)`});v.set(e,o),o.onfinish=()=>{v.get(e)===o&&(v.delete(e),e.open=t,e.classList.remove(`closing`))}}function b(){for(let e of document.querySelectorAll(`details[data-project-details]`))e.querySelector(`summary`).addEventListener(`click`,t=>{t.preventDefault(),y(e,!e.open||e.classList.contains(`closing`))});let e=matchMedia(`(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)`);for(let t of document.querySelectorAll(`.work-group`)){let n=0,r=0,i=0;function a(){cancelAnimationFrame(n),n=0,t.classList.remove(`is-lit`)}t.addEventListener(`pointermove`,a=>{!e.matches||a.pointerType===`touch`||(r=a.clientX,i=a.clientY,!n&&(n=requestAnimationFrame(()=>{n=0;let e=t.getBoundingClientRect();t.style.setProperty(`--light-x`,r-e.left+`px`),t.style.setProperty(`--light-y`,i-e.top+`px`),t.classList.add(`is-lit`)})))}),t.addEventListener(`pointerleave`,a),t.addEventListener(`pointercancel`,a),e.addEventListener(`change`,a)}}function x(){for(let e of document.querySelectorAll(`[data-copy-link], [data-copy-address]`)){let t=e instanceof HTMLAnchorElement,n=t?`copy link`:`copy`,r=t?e.href:e.dataset.copyAddress,i=e.closest(`article, section`)?.querySelector(`h2,h3`)?.textContent.trim()||``;e.hidden=!1,e.textContent=n,e.setAttribute(`aria-label`,n+` for `+i);let a=document.createElement(`span`);a.className=`visually-hidden`,a.setAttribute(`role`,`status`),e.after(a);let o,s;e.addEventListener(`click`,async c=>{if(!(t&&(c.ctrlKey||c.metaKey||c.shiftKey||c.altKey))&&(c.preventDefault(),!e.hasAttribute(`aria-busy`))){e.setAttribute(`aria-busy`,`true`),clearTimeout(o),s?.remove(),a.textContent=``;try{await navigator.clipboard.writeText(r),e.textContent=`copied ✓`,a.textContent=i+(t?` link copied`:` address copied`),o=window.setTimeout(()=>{e.textContent=n},2200)}catch{e.textContent=n;let t=document.createElement(`input`);s=t,t.className=`manual-copy`,t.readOnly=!0,t.value=r,t.setAttribute(`aria-label`,`Copy manually`),e.parentElement.after(t),a.textContent=`Automatic copy unavailable. Copy the selected text manually.`,t.focus(),t.select(),t.addEventListener(`keydown`,n=>{n.key===`Escape`&&(t.remove(),e.focus())})}finally{e.removeAttribute(`aria-busy`)}}})}}var S=`title, link[rel=canonical], meta[name=description], meta[name=robots], meta[property^="og:"], meta[name^="twitter:"], script[type="application/ld+json"]`;function C(e){let t=e.querySelector(`main#main`),n=e.querySelector(`footer.base`);if(!t||!n||!e.querySelector(`#shell > #flight`))throw Error(`Unknown page layout`);return{main:t,footer:n,note:e.querySelector(`.scene-note`),current:e.querySelector(`.primary-nav [aria-current]`)?.getAttribute(`href`),head:[...e.head.querySelectorAll(S)],initialized:!1}}function w(e){let t=document.getElementById(`shell`),n=matchMedia(`(prefers-reduced-motion: reduce)`),r=C(document),i=new Map([[location.pathname,r]]),a,o=0,s=0,c=new Map;history.replaceState({...history.state,entry:s},``),history.scrollRestoration=`manual`;let l;function u(){l?.(),l=p(r.main),r.initialized||(b(),x(),r.initialized=!0),e()}u(),g(),window.addEventListener(`hashchange`,g);async function d(e,l){a?.abort();let d=a=new AbortController;try{let a=i.get(e.pathname);if(!a){let t=await fetch(e,{signal:d.signal});if(!t.ok||t.redirected||!t.headers.get(`content-type`)?.includes(`text/html`))throw Error(`Expected a static page`);let n=new DOMParser().parseFromString(await t.text(),`text/html`);if(d.signal.aborted)return;if(n.querySelector(`script[type=module]`)?.src!==document.querySelector(`script[type=module]`)?.src)throw Error(`Site version changed`);a=C(n),i.set(e.pathname,a)}if(c.set(s,scrollY),l||history.pushState({entry:++o},``,e),s=history.state?.entry??++o,a!==r){r.note?.remove(),r.main.replaceWith(a.main),r.footer.replaceWith(a.footer),t.classList.toggle(`landing`,!!a.note),a.note&&t.after(a.note);for(let e of r.head)e.remove();document.head.append(...a.head);for(let e of document.querySelectorAll(`.primary-nav a`))e.getAttribute(`href`)===a.current?e.setAttribute(`aria-current`,`page`):e.removeAttribute(`aria-current`);if(r=a,u(),!n.matches&&typeof r.main.animate==`function`)for(let e of r.main.querySelectorAll(`.hero, .featured, .subpage, .work-page .subpage-header, .work-group`))e.animate([{opacity:0},{opacity:1}],{duration:180,easing:`ease-out`})}r.main.focus({preventScroll:!0}),window.scrollTo(0,l?c.get(s)??0:0),(!l||!c.has(s))&&(e.hash===`#main`?r.main.scrollIntoView():g())}catch{d.signal.aborted||location.assign(e.href)}}document.addEventListener(`click`,e=>{if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||!(e.target instanceof Element))return;let t=e.target.closest(`a[href]`);if(!t||t.target||t.hasAttribute(`download`)||t.hasAttribute(`data-copy-link`))return;let n=new URL(t.href);if(!(n.origin!==location.origin||!/^\/(?:work\/(?:[\w-]+\/)?|contact\/|socials\/|crypto\/)?$/.test(n.pathname))){if(n.hash&&n.hash!==`#main`&&n.pathname===location.pathname){a?.abort();return}if(e.preventDefault(),n.href===location.href&&r===i.get(n.pathname)){a?.abort(),r.main.focus({preventScroll:!0}),window.scrollTo(0,0);return}d(n,!1)}}),window.addEventListener(`popstate`,()=>{if(r===i.get(location.pathname)&&location.hash&&location.hash!==`#main`){a?.abort();return}d(new URL(location.href),!0)})}function T(e,t,n,r,i,a){let{scale:o,width:s,height:c,offsetLeft:l,offsetTop:u}=t;if(o<1.15||n<=0||e.width<=0)return;let d=Math.max(0,l-e.left),f=Math.max(0,u-e.top),p=Math.min(e.width,l+s-e.left)-d,m=Math.min(n,u+c-e.top)-f;if(p<1||m<1)return;let h=e.width<=760?3e6:5e6,g=Math.min(o*a,r/p,i/m,Math.sqrt(h/(p*m)));if(!(g<=1.05*r/e.width))return{x:d,y:f,w:p,h:m,W:Math.floor(p*g),H:Math.floor(m*g),region:[d/e.width,1-(f+m)/n,p/e.width,m/n]}}function E(e,t){let[n,r,i]=e.region,[a,o,s,c]=t,l=Math.cos(a),u=Math.sin(a);for(let[e,t,a,d]of[[-981,192,54,219],[-868,255,34,170],[-807,306,44,107],[-721,365,37,133]]){let f=e+216,p=t+94,m=p*u-f*l,h=.5+(f*u+p*l)*o/m,g=(o+Math.abs(h-.5))*a/(m-a);if(n<h+g&&n+i>h-g&&r<d*s/((m-a)*(1-c)))return!0}return!1}function D(e,t,n){let r=window.visualViewport,i,a=0,o=``;function s(){n(),clearTimeout(a),o=``,i&&=(i.remove(),i.width=i.height=0,void 0)}function c(){let n=t();if(!r||!n||document.hidden)return s();let a=e.getBoundingClientRect(),c=T(a,r,a.height*(1-n.view[3]),e.width,e.height,devicePixelRatio);if(!c)return s();let l=[...c.region,c.W,c.H].join();if(o===l)return;let{W:u,H:d,x:f,y:p,w:m,h}=c;if(!u||!d)return s();try{let t=i??document.createElement(`canvas`),r=t.getContext(`2d`,{alpha:!1});if(!r)return s();t.width!==u&&(t.width=u),t.height!==d&&(t.height=d),n.paint(c,r),t.setAttribute(`aria-hidden`,`true`),t.className=`skyline-detail`,Object.assign(t.style,{position:getComputedStyle(e).position,pointerEvents:`none`,zIndex:`-2`,left:e.offsetLeft+f+`px`,top:e.offsetTop+p+`px`,width:m+`px`,height:h+`px`}),i||e.after(t),i=t,o=l}catch(e){s(),console.warn(`Skyline detail unavailable`,e)}}function l(){if(clearTimeout(a),!r||r.scale<1.15||document.hidden){i&&s();return}a=window.setTimeout(c,150)}return r?.addEventListener(`resize`,l),r?.addEventListener(`scroll`,l),window.addEventListener(`scroll`,l,{passive:!0}),document.addEventListener(`visibilitychange`,l),()=>{o=``,t()?l():s()}}var{PI:O,sin:k,cos:A,tan:j,asin:M,atan2:N,acos:P,sqrt:F,abs:I,round:L,floor:ee}=Math,R=O/180,z=1e3*60*60*24,te=2440588,ne=2451545;function re(e){return e.valueOf()/z-.5+te-ne}function ie(e){let t=2e3+e/365.2425,n;return t<1920?(n=t-1900,-2.79+n*(1.494119+n*(-.0598939+n*(.0061966-n*197e-6)))):t<1941?(n=t-1920,21.2+n*(.84493+n*(-.0761+n*.0020936))):t<1961?(n=t-1950,29.07+n*(.407+n*(-1/233+n/2547))):t<1986?(n=t-1975,45.45+n*(1.067+n*(-1/260-n/718))):t<2005?(n=t-2e3,63.86+n*(.3345+n*(-.060374+n*(.0017275+n*(651814e-9+n*2373599e-11))))):t<2050?(n=t-2e3,62.92+n*(.32217+n*.005589)):(n=(t-1820)/100,-20+32*n*n-.5628*(2150-t))}function ae(e){return e+ie(e)/86400}function oe(e,t,n){return(N(k(e),A(e)*k(t)-j(n)*A(t))/R+540)%360}function se(e,t,n){return M(k(t)*k(n)+A(t)*A(n)*A(e))}function ce(e,t){return R*(280.46061837+360.98564736629*e)-t}function le(e){return e<0&&(e=0),2967e-7/j(e+.00312536/(e+.08901179))}function ue(e){let t=e/36525,n=R*(280.46646+t*(36000.76983+t*3032e-7)),r=R*(357.52911+t*(35999.05029-t*1537e-7)),i=k(r),a=A(r),o=R*((1.914602-t*(.004817+t*14e-6))*i+(.019993-101e-6*t)*2*i*a+289e-6*i*(3-4*i*i)),s=R*(125.04-1934.136*t),c=n+o-R*(.00569+.00478*k(s)),l=R*(23.439291-t*(.0130042+t*(16e-8-t*504e-9)))+R*.00256*A(s);return{ra:N(A(l)*k(c),A(c)),dec:M(k(l)*k(c)),lon:c}}function de(e,t,n){let r=R*-n,i=R*t,a=re(e),o=ue(ae(a)),s=ce(a,r)-o.ra,c=se(s,i,o.dec);return{azimuth:oe(s,i,o.dec),altitude:(c+le(c))/R}}new Int32Array([0,0,1,0,6288774,-20905355,2,0,-1,0,1274027,-3699111,2,0,0,0,658314,-2955968,0,0,2,0,213618,-569925,0,1,0,0,-185116,48888,0,0,0,2,-114332,-3149,2,0,-2,0,58793,246158,2,-1,-1,0,57066,-152138,2,0,1,0,53322,-170733,2,-1,0,0,45758,-204586,0,1,-1,0,-40923,-129620,1,0,0,0,-34720,108743,0,1,1,0,-30383,104755,2,0,0,-2,15327,10321,0,0,1,2,-12528,0,0,0,1,-2,10980,79661,4,0,-1,0,10675,-34782,0,0,3,0,10034,-23210,4,0,-2,0,8548,-21636,2,1,-1,0,-7888,24208,2,1,0,0,-6766,30824,1,0,-1,0,-5163,-8379,1,1,0,0,4987,-16675,2,-1,1,0,4036,-12831,2,0,2,0,3994,-10445,4,0,0,0,3861,-11650,2,0,-3,0,3665,14403,0,1,-2,0,-2689,-7003,2,0,-1,2,-2602,0,2,-1,-2,0,2390,10056,1,0,1,0,-2348,6322,2,-2,0,0,2236,-9884,0,1,2,0,-2120,5751,0,2,0,0,-2069,0,2,-2,-1,0,2048,-4950,2,0,1,-2,-1773,4130,2,0,0,2,-1595,0,4,-1,-1,0,1215,-3958,0,0,2,2,-1110,0,3,0,-1,0,-892,3258,2,1,1,0,-810,2616,4,-1,-2,0,759,-1897,0,2,-1,0,-713,-2117,2,2,-1,0,-700,2354,2,1,-2,0,691,0,2,-1,0,-2,596,0,4,0,1,0,549,-1423,0,0,4,0,537,-1117,4,-1,0,0,520,-1571,1,0,-2,0,-487,-1739,2,1,0,-2,-399,0,0,0,2,-2,-381,-4421,1,1,1,0,351,0,3,0,-2,0,-340,0,4,0,-3,0,330,0,2,-1,2,0,327,0,0,2,1,0,-323,1165,1,1,-1,0,299,0,2,0,3,0,294,0,2,0,-1,-2,0,8752]),new Int32Array([0,0,0,1,5128122,0,0,1,1,280602,0,0,1,-1,277693,2,0,0,-1,173237,2,0,-1,1,55413,2,0,-1,-1,46271,2,0,0,1,32573,0,0,2,1,17198,2,0,1,-1,9266,0,0,2,-1,8822,2,-1,0,-1,8216,2,0,-2,-1,4324,2,0,1,1,4200,2,1,0,-1,-3359,2,-1,-1,1,2463,2,-1,0,1,2211,2,-1,-1,-1,2065,0,1,-1,-1,-1870,4,0,-1,-1,1828,0,1,0,1,-1794,0,0,0,3,-1749,0,1,-1,1,-1565,1,0,0,1,-1491,0,1,1,1,-1475,0,1,1,-1,-1410,0,1,0,-1,-1344,1,0,0,-1,-1335,0,0,3,1,1107,4,0,0,-1,1021,4,0,-1,1,833,0,0,1,-3,777,4,0,-2,1,671,2,0,0,-3,607,2,0,2,-1,596,2,-1,1,-1,491,2,0,-2,1,-451,0,0,3,-1,439,2,0,2,1,422,2,0,-3,-1,421,2,1,-1,1,-366,2,1,0,1,-351,4,0,0,1,331,2,-1,1,1,315,2,-2,0,-1,302,0,0,1,3,-283,2,1,1,-1,-229,1,1,0,-1,223,1,1,0,1,223,0,1,-2,-1,-220,2,1,-1,-1,-220,1,0,1,1,-185,2,-1,-2,-1,181,0,1,2,1,-177,4,0,-2,-1,176,4,-1,-1,-1,166,1,0,1,-1,-164,4,0,1,-1,132,1,0,-1,-1,-119,4,-1,0,-1,115,2,-2,0,1,107]);function fe(e){let t=de(e,40.7015,-73.99744),{altitude:n}=t,r=document.documentElement;return r.dataset.scene=n>2?`light`:`dark`,r.dataset.phase=n>2?`day`:n<-9?`night`:`blue`,t}var pe={1000005:0,1000006:44,1083346:37,1000867:48,1000868:39,1000830:49,1000871:30,1000874:52,1001007:51,1001004:50,1001018:5,1090257:55,1088795:15,1088797:35,1001162:40,1090562:57,1087485:58,1001677:19,1001389:41,1087763:18,1090115:16,1089428:15,1001021:19,1001137:56,1001394:11,1083349:61,1083350:61,1001674:26},me={0:{2:43},37:{0:38},41:{3:62},44:{0:45},60:{0:59}};function he(e){let t=[],n=45,r=()=>(n=Math.imul(n,1664525)+1013904223>>>0)/4294967296,i=0,a=0,o=e.map(([e,t,n,r,i,a])=>({bin:e,x:t,z:n,h:r,r:Math.sqrt(i*a)*.5})),s=[];function c(e,t,n,r,i){let a=0;for(let o of s){let s=o.h-n;if(s<=0)continue;let c=o.x-e,l=o.z-t,u=c*r+l*i;if(u<=0)continue;let d=Math.sqrt(c*c+l*l),f=Math.max(1,d-o.r),p=s/Math.sqrt(s*s+f*f);a+=u/d*Math.min(1,o.r/d)*p}return .36+.64*Math.exp(-.54*a)}function l(e,n,r,o,s,l,u,d,f=l,p=-1){let m=Math.hypot(o-e,s-n),h=Math.atan2(s-n,o-e),g=me[i]?.[p]??i,_=g>=37?1:Math.min(1,m/(i<3?64:40)),v=g>=37?1:Math.min(1,Math.max(a,1)/(i<3?138:88)),y=(s-n)/m,b=(e-o)/m,x=u<=3?[c(e,n,r,y,b),c(o,s,r,y,b),c(o,s,f,y,b),c(e,n,l,y,b)]:null;for(let i of[0,1,2,0,2,3]){let c=i===1||i===2,p=i<2?r:c?f:l,m=.5+(c?.5:-.5)*_,y=u===9?1-p/16:(a-p)*v/Math.max(1,a);t.push(c?o:e,p,c?s:n,m,y,h,u,d,g,x?.[i]??1)}}function u(e,n,r,i,a,o,s,c,u){let d=Math.cos(s),f=Math.sin(s),p=[-1,1,1,-1].map((t,n)=>e+(t*i*d-(n<2?-1:1)*a*f)/2),m=[-1,1,1,-1].map((e,t)=>n+(e*i*f+(t<2?-1:1)*a*d)/2);for(let e=0;e<4;e++)l(p[e],m[e],r,p[(e+1)%4],m[(e+1)%4],o,c,u,o,e);for(let e of[0,1,2,0,2,3])t.push(p[e],o,m[e],0,0,0,4,u,0,1)}for(let n of e){let[e,c,d,f,p,m,h,g,_]=n,v=r()*100,y=h*.001,b=f+_;s=o.filter(t=>t.bin!==e&&(t.x-c)**2+(t.z-d)**2<190**2);let x=g<1950,S=x?[5,8,11,6,20,25,30]:g<1980?[9,1,3,7,8,19,26,29,36]:[15,4,7,12,3,16,17,18,35];i=pe[e]??S[e%S.length],x&&b<38&&!pe[e]&&(i=e%2?11:5),a=b;let C=(e,t,n,r)=>u(c,d,e,p*n,m*n,t,y,r,v),w=(e,t,n,r,i,a,o)=>u(c+e*Math.cos(y)-t*Math.sin(y),d+e*Math.sin(y)+t*Math.cos(y),n,r,i,a,y,o,v),T=(e,t,n=b)=>{for(let i=0;i<8;i++){let a=(r()-.5)*e,o=(r()-.5)*t,s=n+1+r()*3;w(a,o,n,1+r()*3,2+r()*2,s,4),i%3==0&&w(a,o,s,.32,.32,s+2+i,6)}};function E(e,n,r,i,a){let o=Math.cos(y),s=Math.sin(y),u=(e,t)=>c+o*e-s*t,f=(e,t)=>d+s*e+o*t,p=Math.max(2,Math.round((a?i:r)/(a?2.35:2.96))),m=Math.max(1,Math.round((n-e)/(a?3.76:3.55)));for(let o=0;o<4;o++){let s=o%2?i:r,c=(e,t)=>[e,r/2+t,-e,-r/2-t][o],d=(e,t)=>[-i/2-t,e,i/2+t,-e][o],h=(e,t)=>[u(c(e,t),d(e,t)),f(c(e,t),d(e,t))],g=s/2;if(!(a?o===1:o===2||o===3)){let[t,r]=h(-g,0),[i,a]=h(g,0);l(t,r,e,i,a,n,0,v);continue}let _=o===(a?1:2)?p:Math.max(2,Math.round(s/2.9)),b=(s-1.1)/_,x=(n-e)/m,S=a?.34:.27;function C(n,r,i,o,s,c,l){let[u,d]=h(n,r),[f,p]=h(i,o),m=Math.atan2(p-d,f-u);for(let r of[0,1,2,0,2,3]){let o=r===1||r===2,h=r<2?s:c;t.push(o?f:u,h,o?p:d,((o?i:n)+g-.55)/b,(h-e)/x,m,l,v+e,a?51:30,1)}}C(-g,-S,g,-S,e,n,14);for(let t=0;t<=_;t++){let r=-g+.55+t*b,i=b*(a?.18:.239),o=t?r-i:-g,s=t===_?g:r+i,c=t%3==0?.16:.045;C(o,-S,o,c,e,n,16),C(o,c,s,c,e,n,15),C(s,c,s,-S,e,n,16)}for(let r=0;r<=m;r++){let i=e+r*x,o=r?i-x*.18:e,s=r===m?n:i+x*.24;C(-g,0,g,0,o,s,a?17:15);for(let r of[o,s])if(!(r===e||r===n))for(let e of[0,1,2,0,2,3]){let[n,i]=h(e===1||e===2?g:-g,e<2?0:-S);t.push(n,r,i,0,0,y,r===o?16:15,v,30,1)}}}for(let e of[0,1,2,0,2,3]){let a=(e===1||e===2?1:-1)*r/2,o=(e<2?-1:1)*i/2;t.push(u(a,o),n,f(a,o),0,0,0,4,v,0,1)}for(let[e,t,a,o]of[[-1.06,-.79,.44,17],[-.79,-.2,.74,15],[-.2,.14,1.08,12]])w(0,0,n+e,r+a,i+a,n+t,o)}function D(e,t,n){w(e,t,n,4.5,3.4,n+.38,4),w(e,t,n+.38,4,3,n+2.3,13),w(e,t,n+2.3,4.25,3.23,n+2.55,15);for(let r of[-1,1])w(e+r,t,n+2.55,1.45,1.45,n+3.1,17),w(e+r,t,n+3.1,1.58,1.58,n+3.25,4)}if(e===1085792||e===1000003){i=42;let t=e===1085792?124:78;u(c,d,0,72,t,5,0,4,v),u(c,d,5,57,t,16,0,11,v),u(c,d,16,61,t+3,18,0,10,v),u(c,d,18,49,t-19,22,0,4,v);for(let e=-t/2;e<=t/2;e+=13)u(c+29,d+e,3,3,2,17,0,10,v);continue}if(e===1090548||e===1090738){i=60,C(0,b,.99,2),C(b*.37,b*.4,1.015,4),C(b-.8,b,1.012,12);for(let e of[-1,1])for(let t=0;t<=9;t++)w(e*p*.498,m*(t/9-.5),1,.8,.8,b,12);w(p*.51,0,3,5,m+5,4.3,4),w(p*.53,0,5.5,.25,m+5,5.8,12);for(let e=-m/2;e<=m/2;e+=3.2)w(p*.527,e,-1,1.2,1.2,4,10),w(p*.53,e,4,.26,.26,5.7,4);w(0,0,b,p*.62,m*.58,b+1.1,4);for(let e=-3;e<4;e++)w(e*6,4,b,5,6,b+2+e%2,4);T(p*.76,m*.62);continue}if(e===1088469){C(0,57,1,4);let e=(e,t,n)=>[c+t*Math.cos(y+e*Math.PI/4),n,d+t*Math.sin(y+e*Math.PI/4)];for(let n=0;n<8;n++)for(let r of[n,n+1,n+2]){let i=r%2;t.push(...i?e(r,45,57):e(r,32,417),(r-n)*.5,i,y+(n+1)*Math.PI/4+Math.PI/2,3,v,34,1)}C(416,420,.66,4),C(420,429,.36,4);for(let e of[420,424,429])C(e,e+1.2,.59,5);C(430,458,.075,4),C(458,492,.045,6),C(492,540,.025,5);for(let e=444;e<535;e+=14)C(e,e+1.6,.068,4);C(540,543,.04,7);for(let e of[-1,1])for(let n of[0,1,2,0,2,3])t.push(c+(n<2?e*14:0)+(n===1||n===2?.42:0),n<2?430:479,d,0,0,0,4,v,0,1);continue}if(e===1083346){u(c,d,0,86,61,b,y,1,v),i=2,w(0,-30.6,0,86,.3,58,1);for(let e=0;e<=7;e++)w(-43,-30.5+e*61/7,1,1.55,.94,b,12),w(-43.78,-30.5+e*61/7,1,.1,.71,b-.4,12);for(let e=0;e<=10;e++)w(-43+e*8.6,-30.7,1,.94,1.42,b,12),w(-43+e*8.6,-31.44,1,.71,.11,b-.4,12);w(0,0,b-1,87,62,b+.5,12),w(-2,2,b,48,31,b+4,4),w(-7,6,b+4,17,23,b+7,4);for(let e=-3;e<=3;e++)D(e*6,-9,b+4);for(let e=0;e<40;e++)r();i=46,a=54;let e=t.length;w(-4,-58,0,38,49,54,1);for(let n=e;n<t.length;n+=10){let e=9*(t[n+1]/54-1);t[n]+=e*Math.cos(y),t[n+2]+=e*Math.sin(y)}w(-4,-57,54,35,47,55,12),w(-4,-57,55,20,24,58,4);continue}if(e===1000005){C(0,78,1.05,1),C(78,85,1.06,4),C(85,b-6,.9,1),C(b-6,b,.98,1),C(b,b+6,.48,4);for(let e=-4;e<=4;e++)u(c+e*3,d-4,b+6,1.4,5,b+8,y,4,v);T(38,26,b+6);continue}if(e===1000867){for(let e=0;e<8;e++){let n=y+(e-.5)*Math.PI/4,r=n+Math.PI/4,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),f=Math.sin(r);i=48,l(c+a*30,d+o*30,0,c+s*30,d+f*30,b,2,v);for(let[e,n]of[[c,d],[c+a*30,d+o*30],[c+s*30,d+f*30]])t.push(e,b,n,0,0,0,4,v,0,1);let p=(n+r)/2,m=(e,t,n,r,i,a)=>u(c+Math.cos(p)*i-Math.sin(p)*e,d+Math.sin(p)*i+Math.cos(p)*e,t,.55,n,r,p,a,v);if(m(0,b-.68,23,b+.26,27.84,12),e%2){for(let e of[-1,1])m(e*10.95,0,.48,b,27.85,4);continue}i=47;let h=(n+r)/2;for(let e=0;e<4;e++){let t=e===0?0:b-68+e*16,n=15-e*3,r=28.4+(3-e)*.32,i=c+Math.cos(h)*r,a=d+Math.sin(h)*r,o=b-52+e*16;u(i,a,t,2,n*2,o,h,1,v),m(0,o-.46,n*2+.36,o+.18,r+1.08,12);for(let e of[-1,1])m(e*(n-.38),t,.66,o,r+1,12)}}C(b,b+1,.54,4),C(b+1,b+3.5,.39,13);for(let e=-1;e<=1;e++)D(e*5,0,b+3.5);continue}if(e===1000830||e===1001007){let n=e===1001007,r=n?b-15:b,i=n?[.53,.66,.79,.89,.95,.98,1]:[.4,.53,.86,.94,.98,1],a=0;for(let[e,t]of i.entries()){let i=(n?[64,44,33,27,19,13,8]:[58,43,31,28,24,21])[e],o=r*t;n?E(a,o,i,Math.min(m,i),!0):(u(c,d,a,i,Math.min(m,i),o,y,0,v),C(o-.7,o,i/p+.015,12)),a=o}if(n){let e=[[0,3.7],[4,3.7],[6,2.75],[10,1.9],[15,.72]];for(let n=0;n<8;n++){let i=y+n*Math.PI/4;for(let n=1;n<e.length;n++)for(let a of[0,1,2,0,2,3]){let[o,s]=e[a<2?n-1:n],l=i+(a===1||a===2?Math.PI/4:0);t.push(c+Math.cos(l)*s,r+o,d+Math.sin(l)*s,0,0,i+5*Math.PI/8,n===1?18:15,v,51,1)}w(3.7*Math.cos(i),3.7*Math.sin(i),r,.38,.38,r+4.4,12)}for(let[e,t,n]of[[15,19,1.5],[19,24,.86],[24,35,.46]])w(0,0,r+e,n,n,r+t,4);continue}for(let e=0;e<4;e++)C(r+1.4*e,r+1.4*(e+1),.11-e*.011,4);C(r,r+10,.009,6);continue}if(e===1001004){C(0,b-20,.94,19);for(let e of[-9,-7,-5,-3,3,5,7,9])w(e*p*.046,m*.47,0,.79,.96,b-20,15),w(-p*.47,e*m*.046,0,.96,.79,b-20,15);for(let e of[-.45,.45])for(let t of[-.45,.45])w(e*p,t*m,0,3,3,b-18,12);C(b-21,b-18,.99,12);for(let e=0;e<4;e++){let n=(e,t)=>{let n=(e===1||e===2?1:-1)*p*t/2,r=(e<2?-1:1)*m*t/2;return[c+n*Math.cos(y)-r*Math.sin(y),d+n*Math.sin(y)+r*Math.cos(y)]};for(let r of[0,1,2,0,2,3]){let i=r===1||r===2,[a,o]=n(i?(e+1)%4:e,r<2?.97:.41);t.push(a,r<2?b-18:b,o,+!!i,r<2?0:1,y+e*Math.PI/2,20,v,50,1)}}C(b,b+2,.42,13);for(let e of[-6,6])D(e,0,b+2);C(b+2,b+9,.033,8);continue}if(e===1000871){let e=[0,.46,.55,.63,.7,.77,.85,.94,1];for(let t=1;t<e.length;t++){let n=b*e[t-1],r=b*e[t],i=1.11-.105*t;E(n,r,p*i,m*i,!1);for(let e of[-1,1])for(let t of[-1,1])w(e*(p*i/2-.46),t*(m*i/2-.46),n,1.26,1.26,r-.8,12)}w(0,0,b,11,6,b+3,13),w(0,0,b+3,11.4,6.4,b+3.36,15);for(let e of[-1,1])D(e*2.55,0,b+3.36);continue}if(e===1000874){let e=25.823,t=16.488;for(let n=0;n<4;n++){let r=.015+n*Math.PI/2,a=Math.cos(r),o=Math.sin(r),s=c+a*e,f=d+o*e;i=n%2?54:52,l(s+o*t,f-a*t,0,s-o*t,f+a*t,b,2,v),i=53,l(s-o*t,f+a*t,0,c+a*t-o*e,d+o*t+a*e,b,2,v);for(let e of[-1,1])u(s+e*o*t,f-e*a*t,0,.18,.18,b+.18,r,13,v)}C(b-.5,b+.22,.63,4),C(b,b+10.7,.47,13),C(b+10.7,b+11.1,.475,4);for(let e=-4;e<=4;e++)w(e*3,0,b,.21,m*.47+.22,b+11.1,4),w(0,e*3,b,p*.47+.2,.25,b+11.1,4);for(let e=-2;e<=2;e++)D(e*5,1,b+11.1);for(let e of[-1,1])for(let t=1;t<=3;t++)w(0,e*m*.235,b+t*2.8,p*.47,.45,b+t*2.8+.18,4);for(let e=0;e<40;e++)r();continue}if(e===1090257){C(0,b-8,1,2);for(let e=48;e<b-9;e+=3.36)w(p*.43,-m*.45,e,8.7,5.4,e+.45,12);for(let e of[-1,1])w(6,e*(m*.5+.45),0,1.4,1.1,b-2,12);C(b-8,b,.8,2),C(b,b+4,.44,4);for(let e=-2;e<=2;e++)u(c+e*2,d,b+4,.75,1.8,b+6+(e+2)%3,y,4,v);continue}if(e===1001162){for(let e of[-1,0,1]){let t=b-7*Math.abs(e);w(e*23,Math.abs(e)*4,0,22,m,t,1),w(e*23,Math.abs(e)*4,t-.9,22.7,m+1,t,12),w(e*23,Math.abs(e)*4,t,14,18,t+4,4)}i=3,w(0,6,0,54,m,b-9,2),T(17,19);continue}if(e===1090562||e===1001389){C(0,b,1,2),C(b,b+9,.79,4);for(let e=-3;e<=3;e++)w(e*5,3,b+8,3,8,b+10+e*e%4,4);e===1001389&&w(18,-20,b-3,19,7,b+12,12);continue}if(e===1001394){C(0,b-57,1,0),C(b-58,b-55,1.03,12);for(let e=0;e<5;e++){let t=b-55+10*e;u(c,d,t,41-e*7,41-e*7,t+10,y,0,v),u(c,d,t+9,43-e*7,43-e*7,t+10.5,y,12,v)}C(b-5,b+5,.05,10),C(b+5,b+10,.02,5);continue}if(e===1087485){for(let e=0;e<4;e++){let n=y+e*Math.PI/2,r=Math.cos(n),i=Math.sin(n),a=(t,n)=>{let a=2.1*Math.sin(Math.PI*t)*Math.sin(27*t+2*Math.sin(14*n)+e),o=1-.12*n,s=(t-.5)*(e%2?m:p)*o,l=-(e%2?p:m)*o/2-a;return[c+r*s-i*l,b*n,d+i*s+r*l]};for(let e=0;e<16;e++)for(let n=0;n<22;n++){let r=e/16,i=n/22,o=(e+1)/16,s=(n+1)/22,c=[a(r,i),a(o,i),a(o,s),a(r,s)],l=Math.atan2(c[1][2]-c[0][2],c[1][0]-c[0][0]);for(let e of[0,1,2,0,2,3])t.push(...c[e],e===1||e===2?o:r,1-(e<2?i:s),l,2,v,58,.65+.35*i)}}C(b,b+.8,.88,12),C(b,b+4,.38,4),T(42,34);continue}let[O,k,A,j]=[n[9]/20,n[10]/20,n[11]/20,n[12]/20],M=n[13],N=14+M;if(!M)throw Error(`Missing footprint for `+e);let P=e=>c+n[N+2*e]/20,F=e=>d+n[N+2*e+1]/20,I=x&&b>75,L=I?b*.54:b,ee=x?0:g<1980?1:2,R=0;for(let t=0;t<M;t++){let r=R+n[14+t];for(let t=R;t<r;t++){let n=t+1<r?t+1:R,i=P(t),a=F(t),o=P(n)-i,s=F(n)-a;if(l(i,a,0,P(n),F(n),L,ee,v),e===1000868){let e=Math.hypot(o,s),t=Math.atan2(s,o),n=Math.max(1,Math.round(e/4.25)),r=(n,r,c,l,d)=>u(i+n*o+.13*s/e,a+n*s-.13*o/e,r,c,.5,l,t,d,v);for(let e=0;e<n;e++)r(e/n,6,.24,L,12);r(.5,5.55,e,6.1,12),r(.5,L-3.4,e,L-2.9,4),r(.5,L-.7,e,L+.38,12)}}R=r}for(let e=N+R*2;e<n.length;e++){let r=n[e];t.push(P(r),L,F(r),0,0,0,4,v,0,1)}let z=(e,t,n,r)=>w(O,k,e,A*n,j*n,t,r);if(I){if(z(L,b*.73,.81,0),z(b*.73,b*.92,.58,0),z(b*.92,b*.97,.46,0),z(b*.97,b,.32,4),b>180){let t=e===1001018,n=t?2.3:1.6;for(let e=0;e<10;e++)z(b+e*n,b+(e+1)*n,.31-e*.028,t?8:12);z(b+n*10,b+n*10+11,.019,6)}}else b>80&&z(b,b+2,.68,4);if(b>22&&(!x||b<75)){let e=3+r()*6;if(z(b,b+e,.46,4),b>60){for(let e=0;e<4;e++)w(O+(r()-.5)*A*.58,k+(r()-.5)*j*.58,b,Math.min(3+r()*5,A*.4),Math.min(5,j*.4),b+r()*8,4);if(r()>.53){let t=b+e+r()*11;z(b,t,.015,4),z(t,t+1.2,.022,7)}}}}s=[];for(let e=0;e<700;e++){let t=-7800+r()*900,n=e*11-5990;a=15+r()**3*38+12*Math.sin(e*.4),i=8,u(t,n,-12,38,16+r()*19,a,0,0,e)}let d=[[-1320,-98],[-1130,-38],[-994,61],[-780,243],[-610,382],[-466,531],[-330,705],[-187,995],[120,1550]];for(let e=1;e<d.length;e++){let[t,n]=d[e-1],[i,a]=d[e],o=Math.ceil(Math.hypot(i-t,a-n)/8);l(t+8,n-8,-10,i+8,a-8,16,9,0);for(let e=0;e<o;e++){let s=t+(i-t)*e/o,c=n+(a-n)*e/o;e%3==1&&u(s+10,c-10,3,1+r()*2,1,4,0,r()<.8?5:7,2),e%3==0&&(u(s+9,c-9,10,.3,.3,16,0,4,2),u(s+9,c-9,16,1.6,1,17,0,5,2))}}let f=(e,t=0)=>[-383+.77*e+.638*t,754-.638*e+.77*t];function p(e,t,n,r,i,a,o=4){let[s,c]=f(e,t);u(s,c,n,r,i,a,-.692,o,3)}function m(e,n,r,i,a,o,s=4){let[c,l]=f(e,n),[u,d]=f(i,n);for(let e of[0,1,2,0,2,3]){let n=e===1||e===2;t.push(n?u:c,(n?a:r)+(e<2?0:o),n?d:l,0,0,-.692,s,3,0,1)}}for(let e of[0,486]){p(e,0,-6,26,47,15,10);for(let t of[-16,0,16])p(e,t,15,14,6,82,10);for(let t of[-8,8])for(let n=0;n<13;n++)for(let r of[-1,1])p(e,t+r*(5-n*.19),58+n,14,.8+n*.38,71,10);p(e,0,71,14,38,81,10);for(let t of[-19,19])for(let n of[-6,0,6])p(e+n,t,14,1.7,1.5,80,10);for(let t of[15,31,70,80])p(e,0,t,16,40,t+1.4,10);p(e,0,81,15,38,82,10);for(let t of[-16,0,16])p(e,t,82,12,6,83.2,10),p(e,t,83.2,8,5,83.6,5);p(e,0,82,.5,.5,94),p(e+2,0,90,4,.25,93,7)}let h=e=>e<0?36+43*((e+345)/345)**2:42+37*((e-243)/243)**2;for(let e=-345;e<510;e+=5){p(e,0,32,5.02,26,35);for(let t of[-12,12])p(e,t,34.6,5.02,.5,34.97,12),p(e,t,35,.29,.29,h(e)),m(e,t,h(e),e+5,h(e+5),.74),m(e,t,37,e+5,37,.35),m(e,t,35,e+2.5,37,.3),m(e+2.5,t,37,e+5,35,.3),e%15==0&&p(e,t,h(e)+.74,1.2,1.2,h(e)+1.94,5);e%10==0&&p(e,-13,37,1.6,1,38,5)}for(let e of[0,486])for(let t of[-1,1])for(let n=1;n<17;n++)for(let r of[-12,12])m(e,r,76,e+t*n*9,37,.29);return new Float32Array(t)}var ge=`#version 300 es
out vec2 uv;
void main(){
  uv=vec2((gl_VertexID<<1)&2, gl_VertexID&2);
  gl_Position=vec4(uv*2.-1.,0.,1.);
}`,_e=`vec2(-216.,-94.)`,ve=`#version 300 es
layout(location=0) in vec3 pos;
layout(location=1) in vec2 texcoord;
layout(location=2) in vec4 wall;
layout(location=3) in float accessToSky;
uniform vec4 region;
uniform vec4 camera; // bearing from west, focal lengths, horizon
flat out vec4 facade;
out vec2 wallUV;
out vec3 world;
out float skylight;
void main(){
  vec2 axis=vec2(-cos(camera.x),sin(camera.x));
  vec2 offset=pos.xz-${_e};
  float depth=dot(offset,axis);
  float horizontal=dot(offset,axis.yx*vec2(1.,-1.));
  gl_Position=vec4(horizontal*camera.y*2.,(pos.y-5.)*camera.z*2./(1.-camera.w)-depth,depth-100.,depth);
  gl_Position.xy=(gl_Position.xy+(1.-region.zw-2.*region.xy)*depth)/region.zw;
  facade=wall;
  wallUV=texcoord;
  world=pos;
  skylight=accessToSky;
}`,ye=`#version 300 es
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
`,be=ye+`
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
  col+=vec3(1.,.77,.49)*(.014/(.007+radius)+1.-smoothstep(.004,.005,radius))*smoothstep(-2.,1.,sun.x);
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
  col+=lowSun*vec3(.24,.092,.018)*exp(-radius*2.6);
  col+=smoothstep(.99942,1.,hash(floor(full*skySize)))*.46*(1.-max(t,d))*(1.-cloud)*smoothstep(.16,.44,v);
  color=vec4(col+(hash(gl_FragCoord.xy)-.5)/255.,1.);
}`,xe=`
vec3 solar(vec3 pos){
  vec3 p=pos-vec3(-900,100,920);
  vec2 axis=vec2(-cos(sun.y),sin(sun.y));
  float horizontal=dot(p.xz,axis);
  float a=radians(sun.x);
  return vec3(dot(p.xz,vec2(axis.y,-axis.x))/1680.,
    (p.y*cos(a)-horizontal*sin(a))/1450.,
    -(horizontal*cos(a)+p.y*sin(a))/2400.);
}`,Se=`#version 300 es
layout(location=0) in vec3 pos;
uniform vec4 sun;
`+xe+`
void main(){gl_Position=vec4(solar(pos),1.);}`,Ce=ye+xe+`
uniform highp vec4 region;
uniform highp sampler2DShadow occluders;
uniform sampler2D stone,office,detailMap;
uniform bool useDetail;
flat in vec4 facade;
in vec2 wallUV;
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
void main(){
  float y=world.y, id=facade.z, k=facade.y, d=sun.z, t=sun.w;
  vec2 normal=vec2(sin(facade.x),-cos(facade.x));
  vec2 solarDir=vec2(-cos(sun.y),sin(sun.y));
  vec2 eye=normalize(${_e}-world.xz);
  float dist=length(world.xz-${_e});
  float alt=radians(sun.x);
  float exposure=max(0.,dot(normal,solarDir)*cos(alt));
  float direct=0.;
  if(sun.x>0. && exposure>0.){
    direct=exposure*visibility(world,exposure)*smoothstep(0.,4.,sun.x);
  }
  float variation=hash(vec2(id,4.));
  float face=clamp(dot(normal,eye),0.,1.);
  float up=smoothstep(0.,205.,y);
  float warm=exp(-abs(sun.x-3.)*.091);
  vec3 beam=mix(vec3(1.,.94,.83),vec3(1.,.44,.125),warm);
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
        if(concrete&&drop<10.92)lit*=.07;
      }
      night=display(lit*(.65+.62*face));
      night+=vec3(.013,.026,.047)+vec3(.064,.102,.18)*t*(.44+up)*(1.24-.51*face);
      if(quay)night=display(tex*(.46+.39*noise(world.xz*.19)));
    }
    base=mix(night,day,smoothstep(0.,.65,d));
    if(!quay)base*=.76+.24*smoothstep(3.,58.,y);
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
  }else if(k==15.||k==16.){
    float joint=hash(floor(world.xz*.44)+floor(y*1.3));
    vec3 stone=tile==51.?vec3(.86,.83,.78):vec3(1.07,.99,.85);
    base=stone*(vec3(.43,.46,.49)*(.85+.15*face)+beam*direct*.54)*(.96+.08*joint);
    base=mix(vec3(.052,.061,.083)+vec3(.11,.077,.039)*up,base,d);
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
}`,we=ye+`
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
  float gold=exp(-abs(sun.x-2.)*.129);
  float bearing=atan((uv.x-.5)/camera.y)+camera.x;
  float path=exp(-abs(bearing-sun.y)*13./(.36+range));
  surface+=gold*path*vec3(1.,.59,.21)*(.35+max(0.,ripples*7.+crest));
  vec3 dusk=vec3(.014,.039,.088)+t*vec3(.047,.084,.165);
  dusk+=film.g*vec3(.29,.22,.192)+reflection*vec3(.31,.32,.38);
  dusk+=max(vec3(0.),lights-.11)*(.24+.61*fresnel)*(.72+.54*crest+.8*swell);
  dusk+=glints*(.21+.43*crest)+ripples*.19;
  dusk+=gold*path*vec3(.61,.29,.088)*(.58+crest+2.*ripples);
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
}`;function Te(e,t){let n=[0,0,1,1],r=0,i=0;function a(t,a){let o=e.createProgram();for(let[n,r]of[[e.VERTEX_SHADER,t],[e.FRAGMENT_SHADER,a]]){let t=e.createShader(n);e.shaderSource(t,r),e.compileShader(t),e.attachShader(o,t),e.deleteShader(t)}if(e.linkProgram(o),!e.getProgramParameter(o,e.LINK_STATUS))throw Error(e.getProgramInfoLog(o)+` `+e.getAttachedShaders(o)?.map(t=>e.getShaderInfoLog(t)));let s=e.getUniformLocation(o,`camera`),c=e.getUniformLocation(o,`sun`),l=e.getUniformLocation(o,`useDetail`),u=e.getUniformLocation(o,`waveTime`),d=e.getUniformLocation(o,`region`),f=e.getUniformLocation(o,`skySize`);return e.useProgram(o),e.uniform1i(e.getUniformLocation(o,`occluders`),1),e.uniform1i(e.getUniformLocation(o,`stone`),2),e.uniform1i(e.getUniformLocation(o,`office`),3),e.uniform1i(e.getUniformLocation(o,`clouds`),4),e.uniform1i(e.getUniformLocation(o,`detailMap`),5),(t,a,p=0,m=n)=>{e.useProgram(o),l&&e.uniform1i(l,+(m!==n&&_)),d&&e.uniform4fv(d,m),f&&e.uniform2f(f,r,i),e.uniform4fv(s,t),e.uniform4fv(c,a),u&&e.uniform1f(u,p)}}let o=a(ge,be),s=a(ve,Ce),c=a(ge,we),l=a(Se,`#version 300 es
    precision highp float;
    void main(){}`),u=he(t);e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,u,e.STATIC_DRAW);for(let[t,n,r]of[[0,3,0],[1,2,3],[2,4,5],[3,1,9]])e.enableVertexAttribArray(t),e.vertexAttribPointer(t,n,e.FLOAT,!1,40,r*4);let d=Math.min(e.getParameter(e.MAX_TEXTURE_SIZE),e.getParameter(e.MAX_RENDERBUFFER_SIZE)),f=e.getExtension(`EXT_texture_filter_anisotropic`),p=f?e.getParameter(f.MAX_TEXTURE_MAX_ANISOTROPY_EXT):1,m=e.TEXTURE_2D;function h(t){e.activeTexture(e.TEXTURE0+t);let n=e.createTexture();e.bindTexture(m,n);for(let t of[e.TEXTURE_WRAP_S,e.TEXTURE_WRAP_T])e.texParameteri(m,t,e.CLAMP_TO_EDGE);return n}let g=new Map,_=!1;function v(t,n){t===5&&(_=!!n);let r=g.get(t);if(r&&e.deleteTexture(r),g.set(t,h(t)),n){let r=t===4?e.RGBA8:e.SRGB8_ALPHA8;e.texStorage2D(m,Math.floor(Math.log2(n.width))+1,r,n.width,n.height),e.texSubImage2D(m,0,0,0,e.RGBA,e.UNSIGNED_BYTE,n),e.texParameteri(m,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),f&&e.texParameterf(m,f.TEXTURE_MAX_ANISOTROPY_EXT,p),e.generateMipmap(m)}else e.texStorage2D(m,1,e.RGBA8,1,1);e.activeTexture(e.TEXTURE0)}v(2),v(3),v(5);function y(){let t=e.createFramebuffer();return e.bindFramebuffer(e.FRAMEBUFFER,t),t}function b(){if(e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE)throw Error(`Incomplete skyline framebuffer`)}let x=y(),S=innerWidth>760?4096:2048,C=h(1);e.texStorage2D(m,1,e.DEPTH_COMPONENT24,S,S),e.texParameteri(m,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(m,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,m,C,0),e.drawBuffers([e.NONE]),e.readBuffer(e.NONE),b();let w=y(),T=h(0),E=e.createRenderbuffer();e.texParameteri(m,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,m,T,0),e.bindRenderbuffer(e.RENDERBUFFER,E),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.RENDERBUFFER,E),e.bindFramebuffer(e.FRAMEBUFFER,null);let D;function O(t,n,a){let{width:f,height:p}=e.canvas,h=Math.round(p*t[3]);n[0]>0&&D!==n&&(e.bindFramebuffer(e.FRAMEBUFFER,x),e.viewport(0,0,S,S),e.enable(e.DEPTH_TEST),e.clear(e.DEPTH_BUFFER_BIT),l(t,n),e.drawArrays(e.TRIANGLES,0,u.length/10),e.disable(e.DEPTH_TEST)),D=n;let g=Math.min(2,Math.sqrt((S===4096?155e5:72e5)/(f*(p-h))),d/Math.max(f,p-h)),_=Math.floor(f*g),v=Math.floor((p-h)*g);e.bindFramebuffer(e.FRAMEBUFFER,w),(r!==_||i!==v)&&(r=_,i=v,e.texImage2D(m,0,e.RGBA,r,i,0,e.RGBA,e.UNSIGNED_BYTE,null),e.bindRenderbuffer(e.RENDERBUFFER,E),e.renderbufferStorage(e.RENDERBUFFER,e.DEPTH_COMPONENT24,r,i),b()),e.viewport(0,0,r,i),o(t,n),e.drawArrays(e.TRIANGLES,0,3),e.enable(e.DEPTH_TEST),e.clear(e.DEPTH_BUFFER_BIT),s(t,n),e.drawArrays(e.TRIANGLES,0,u.length/10),e.disable(e.DEPTH_TEST),e.invalidateFramebuffer(e.FRAMEBUFFER,[e.DEPTH_ATTACHMENT]),e.bindFramebuffer(e.FRAMEBUFFER,null),e.generateMipmap(m),e.viewport(0,0,f,p),c(t,n,a),e.drawArrays(e.TRIANGLES,0,3)}function k(t,n,r){let{width:i,height:a}=e.canvas;e.enable(e.SCISSOR_TEST),e.scissor(0,0,i,Math.round(a*t[3])),c(t,n,r),e.drawArrays(e.TRIANGLES,0,3),e.disable(e.SCISSOR_TEST)}function A(t,n,r,i,a){let{W:l,H:d,region:f}=i,p=e.canvas;if(e.isContextLost()||!e.getContextAttributes()?.depth)throw Error(`No depth buffer`);try{e.viewport(0,0,l,d),o(t,n,r,f),e.drawArrays(e.TRIANGLES,0,3),e.enable(e.DEPTH_TEST),e.clear(e.DEPTH_BUFFER_BIT),s(t,n,r,f),e.drawArrays(e.TRIANGLES,0,u.length/10),a.drawImage(p,0,p.height-d,l,d,0,0,l,d)}finally{e.disable(e.DEPTH_TEST),e.viewport(0,0,p.width,p.height),c(t,n,r),e.drawArrays(e.TRIANGLES,0,3)}}return{draw:O,upload:v,waves:k,detail:A}}function Ee(e){let t=e?.querySelector(`label`),n=e?.querySelector(`progress`),r=e?.querySelector(`output`),i=new Map,a=!1,o=!1;function s(e){!n||!r||n.value===e||(t&&(t.textContent=e===100?`Skyline ready`:e>=90?`Rendering skyline`:`Loading skyline`),n.value=e,r.textContent=e+`%`)}function c(t){if(!(!e||a)){a=!0;for(let e of t)i.set(e,{received:0,total:0,uploaded:!1});e.hidden=!1}}function l(){if(o||!i.size)return;let e=0,t=0,n=0;for(let r of i.values()){if(!r.total)return;e+=r.received,t+=r.total,r.uploaded&&n++}s(Math.min(99,Math.floor(90*e/t+9*n/i.size)))}async function u(e,t){let a=i.get(e);if(!a||o||!t.body||typeof TransformStream>`u`)return t.blob();a.total=Number(t.headers.get(`Content-Length`)),!a.total&&n&&r&&(n.removeAttribute(`value`),r.textContent=`…`);let s=t.body.pipeThrough(new TransformStream({transform(e,t){a.received+=e.byteLength,l(),t.enqueue(e)}})),c=await new Response(s,{headers:{"Content-Type":t.headers.get(`Content-Type`)||``}}).blob();return a.total=a.received=c.size,l(),c}function d(e){let t=i.get(e);t&&(t.uploaded=!0,l())}function f(t){if(!(!e||!a||o)){if(o=!0,i.clear(),!t){e.hidden=!0;return}s(100),e.classList.add(`complete`),window.setTimeout(()=>{e.hidden=!0},480)}}return{begin:c,read:u,uploaded:d,finish:f}}function De(e){let t=document.querySelector(`.scene-fallback`);if(!t)return;let n=document.createElement(`dialog`);if(typeof n.showModal!=`function`){t.addEventListener(`toggle`,()=>{t.open&&t.scrollIntoView({block:`start`})});return}let r=document.createElement(`button`);r.type=`button`,r.id=`scene-open`,r.textContent=t.querySelector(`summary`).textContent,r.setAttribute(`aria-haspopup`,`dialog`),n.id=`scene-dialog`,n.setAttribute(`aria-labelledby`,`scene-title`);let i=t.querySelector(`.scene-body`),a=i.querySelector(`.scene-credits`);n.append(t.querySelector(`header`),i),t.replaceWith(r,n),r.addEventListener(`click`,()=>{a.open=!1,n.showModal(),i.scrollTop=0}),n.querySelector(`#scene-close`).addEventListener(`click`,()=>n.close());let o=!1;return n.addEventListener(`pointerdown`,e=>{o=e.target===n}),n.addEventListener(`click`,e=>{o&&e.target===n&&n.close(),o=!1}),n.addEventListener(`close`,()=>{r.focus({preventScroll:!0}),e()}),a.addEventListener(`toggle`,()=>{a.open&&a.scrollIntoView({block:`start`})}),n}var B=document.querySelector(`#flight`),Oe=e(B),V=document.querySelector(`#ny-time`),ke=new Intl.DateTimeFormat(`en-US`,{timeZone:`America/New_York`,hour:`numeric`,minute:`2-digit`}),Ae=matchMedia(`(prefers-reduced-motion: reduce)`),je=navigator.connection?.saveData,H=Ae.matches||!!je,U=Ee(document.querySelector(`.sky-load`)),W=null,G=[],K,q=!1,Me=``,J=[],Ne=!1,Pe=0,Y=0,Fe=0,Ie=0,Le,X;function Re(){Le?.abort(),Le=void 0,X&&X===K&&X.upload(5),X=void 0}async function ze(e,t){if(innerWidth>760||G[2]<=0||t.region[2]>.36||!E(t,J)){Re();return}if(Le||X===e)return;let n=Le=new AbortController;try{let t=await fetch(`/assets/scenes/detail.webp`,{signal:n.signal,priority:`low`});if(!t.ok)throw Error(`Detail atlas unavailable`);let r=await createImageBitmap(await t.blob());try{if(n.signal.aborted||e!==K||!q||H)return;e.upload(5,r),X=e,Be()}finally{r.close()}}catch(e){n.signal.aborted||console.warn(String(e))}}var Be=D(B,()=>{let e=K;if(!(!e||!q||H||B.hidden))return{view:J,paint:(t,n)=>{e.detail(J,G,Fe,t,n),ze(e,t)}}},Re),Ve,Z=null;function He(e){Pe=0,!(!K||!q||Ne||Ve?.open||document.hidden||H)&&(e<Ie?Y=0:e-Y>=1e3/24&&(Y&&(Fe+=Math.min(e-Y,100)/1e3),Y=e,K.waves(J,G,Fe)),Pe=requestAnimationFrame(He))}function Ue(){!Pe&&q&&!Ne&&!Ve?.open&&!document.hidden&&!H&&(Y=0,Pe=requestAnimationFrame(He))}var We=0;function Ge(){clearTimeout(We);let e=Ie-performance.now();q&&!H&&e>0?We=window.setTimeout(Ge,Math.ceil(e)):document.hidden||Je()}window.addEventListener(`scroll`,()=>{Ie=performance.now()+380},{passive:!0});function Ke(){if(Oe.mount(),document.querySelector(`.landing`)){if(!W){Ve=De(Ue),Z=document.querySelector(`.scene-time`),Z&&V.dateTime&&(Z.textContent=ke.format(new Date(V.dateTime)),Z.dateTime=V.dateTime,Z.hidden=!1);let e=W=document.querySelector(`#water-toggle`);W.addEventListener(`click`,()=>{Ne=!Ne,e.textContent=Ne?`Resume water`:`Pause water`,Ue()})}}else Ve?.open&&Ve.close();W&&(W.hidden=!q)}function qe(e,t,n){let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)}function Je(){let e=new Date,{altitude:t,azimuth:n}=fe(e),r=qe(-5,10,t),i=[t,(n-270)*Math.PI/180,r,qe(-14,-4,t)*(1-r)];V.textContent=`NYC · `+ke.format(e),V.dateTime=e.toISOString(),V.hidden=!1,Z&&(Z.textContent=ke.format(e),Z.dateTime=V.dateTime,Z.hidden=!1),et(i)}function Q(){if(B.hidden=!q,W&&(W.hidden=!q),!q||!K||document.hidden){Be();return}let e=B.clientWidth,t=B.clientHeight;if(!e||!t)return;let n=Math.min(devicePixelRatio,3,Math.sqrt((e<=760?42e5:126e5)/(e*t))),r=Math.round(e*n),i=Math.round(t*n),a=Math.round(t*Number(getComputedStyle(B).getPropertyValue(`--shore-ratio`))),o=a*1.26,s=[41*Math.PI/180,Math.max(o/e,.41),o/t,1-a/t],c=[r,i,...s,...G].join();if(c===Me){Ue();return}(B.width!==r||B.height!==i)&&(B.width=r,B.height=i);try{K.draw(s,G,Fe),J=s,Be(),Ue(),Me=c,U.finish(!0),Oe.update(G,s),B.dispatchEvent(new Event(`skylinepaint`))}catch(e){q=!1,B.hidden=!0,Be(),W&&(W.hidden=!0),U.finish(!1),console.warn(String(e))}}var Ye=0,$,Xe=0,Ze=new Set,Qe=new Map;function $e(e,t,n){if(Ze.has(e))return;let r=Qe.get(e);if(r)return r;let i=(async()=>{let r=await fetch(`/assets/scenes/`+t,{priority:`low`});if(!r.ok)throw Error(`Material unavailable: `+t);let i=await createImageBitmap(await U.read(e,r));try{let t=await n;t===K&&!H&&(t.upload(e,i),Ze.add(e),U.uploaded(e))}finally{i.close()}})().finally(()=>{Qe.get(e)===i&&Qe.delete(e)});return Qe.set(e,i),i}async function et(e){let t=++Xe;if(H){q=!1,U.finish(!1),Me=``,Q();return}let n=B.getContext(`webgl2`,{alpha:!1,antialias:!1,preserveDrawingBuffer:!0});if(!n||n.isContextLost()){Q();return}if(Ye||=n.getParameter(n.MAX_TEXTURE_SIZE),Ye<4096){Q();return}if(!$){let e=fetch(`/assets/scenes/pier.json`).then(e=>{if(!e.ok)throw Error(`Skyline model unavailable`);return e.json()}).then(t=>{if(n.isContextLost())throw Error(`Lost skyline context`);let r=Te(n,t);return $===e&&(K=r),r}).catch(t=>{throw $===e&&($=void 0),t});$=e}let[r,,i]=e,a=innerWidth>760&&Ye>=8192,o=a?`walls.webp`:`walls-phone.webp`,s=a?`windows.webp`:`windows-phone.webp`;U.begin([4,...i>0?[2]:[],...i<1?[3]:[]]),q||Q();try{if(await Promise.all([$,$e(4,`clouds.webp`,$),i>0&&$e(2,o,$),i<1&&$e(3,s,$)]),t!==Xe)return;G=e,q=!0,i===1&&r<13&&$e(3,s,$)?.catch(console.warn),i===0&&r>-8&&$e(2,o,$)?.catch(console.warn)}catch(e){if(t!==Xe)return;U.finish(!1),console.warn(String(e))}Q()}B.addEventListener(`webglcontextlost`,e=>{e.preventDefault(),U.finish(!1),Xe++,Ye=0,Me=``,$=void 0,K=void 0,Qe.clear(),Ze.clear(),q=!1,Q()});var tt=0;function nt(){clearTimeout(tt),!document.hidden&&(Ge(),tt=window.setTimeout(nt,15e3-Date.now()%15e3))}B.addEventListener(`webglcontextrestored`,nt),Ae.addEventListener(`change`,e=>{H=e.matches||!!je,nt()}),document.addEventListener(`visibilitychange`,nt),new ResizeObserver(Q).observe(B),window.addEventListener(`resize`,Q),w(Ke),nt();