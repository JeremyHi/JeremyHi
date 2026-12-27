var e=[[-216,5,-94],[-216.4167,7.2389,-93.6506],[-216.8063,9.4855,-93.3201],[-217.1758,11.7374,-93.0036],[-217.533,13.9926,-92.6958],[-217.8858,16.2488,-92.391],[-218.2423,18.5042,-92.0836],[-218.6103,20.7565,-91.7682],[-218.9976,23.0038,-91.4393],[-219.4114,25.2435,-91.0919],[-219.8581,27.4731,-90.7217],[-220.3432,29.6899,-90.3246],[-220.8716,31.8915,-89.8975],[-221.4466,34.0744,-89.4379],[-222.0711,36.2365,-88.9441],[-222.7423,38.3774,-88.4225],[-223.4531,40.5009,-87.88],[-224.197,42.608,-87.3192],[-224.9693,44.701,-86.7421],[-225.7657,46.7802,-86.1506],[-226.5829,48.8476,-85.5458],[-227.4183,50.9043,-84.9286],[-228.2692,52.9512,-84.3001],[-229.1333,54.989,-83.6608],[-230.0089,57.0188,-83.0113],[-230.894,59.0412,-82.3519],[-231.787,61.0571,-81.683],[-232.6862,63.0669,-81.0048],[-233.59,65.0715,-80.3174],[-234.497,67.0718,-79.6205],[-235.4053,69.0681,-78.9144],[-236.3131,71.0608,-78.1987],[-237.2186,73.0515,-77.473],[-238.1192,75.0402,-76.7368],[-239.0201,77.045,-75.983],[-239.9061,79.0084,-75.2235],[-240.8089,80.9755,-74.4336],[-241.7202,82.9292,-73.6213],[-242.6392,84.871,-72.7885],[-243.565,86.8015,-71.9377],[-244.4964,88.7225,-71.0715],[-245.4324,90.6357,-70.1931],[-246.3716,92.5432,-69.3057],[-247.3127,94.4473,-68.4131],[-248.2544,96.3504,-67.5188],[-249.1953,98.2548,-66.6268],[-250.1341,100.1631,-65.7407],[-251.0694,102.0775,-64.8639],[-252,104,-64]],t=Math.PI/180,n=e[0].concat(0),r={pier:{rise:0,landing:0,bridge:0},rise:{rise:1,landing:0,bridge:0},landing:{rise:0,landing:1,bridge:0},bridge:{rise:0,landing:0,bridge:1}};function i(r,i,{rise:a,landing:o,bridge:s},c=1){if(!a&&!o&&!s&&c===1)return;let l=Math.min(1,a/Math.max(1-o-s,1e-8))*(e.length-1),u=Math.min(Math.floor(l),e.length-2),d=[-532,48,181],f=[1065,86,657],p=e[u].map((t,n)=>{let r=t+(e[u+1][n]-t)*(l-u);return r+(d[n]-r)*o+(f[n]-r)*s}),m=s*(1-s);p[1]+=485*m,p[2]+=104*o*(1-o)-180*m,p.push((-6*a-10*o-4.8*s-32*m)*t);let h=Math.min(1.55,2.05*i),g=[35*t,1.08/i,1.08,.5],_=[8*t,h/i,h,.5],v=Math.max(0,Math.min(1,(1.15-i)/.7)),y=1.47-.47*v,b=[(-1+(-3+14*v)/c**2)*t,y/i,y,.5],x=r.map((e,t)=>e+(g[t]-e)*a+(_[t]-e)*o+(b[t]-e)*s);return x[1]*=c,x[2]*=c,{eye:a||o||s?p:n,view:x}}function a(e){let t=.28;if(e>.5)return 1-a(1-e);let n=e/t;return(e<t?t*n*n*n*(1-.5*n):e-.5*t)/(1-t)}function o(e){let t=document.querySelector(`#river-rise`),n=document.querySelector(`#river-view`),i=document.querySelector(`#river-pause`),o=n.querySelectorAll(`[data-view]`),s=n.querySelectorAll(`[data-zoom]`),c=n.querySelector(`#rail-status`),l=0,u=0,d=0,f=1,p=r.pier,m=p,h=p,g=p,_=0,v=0,y=0,b=!1,x=!1;function S(){c.hidden=g!==r.bridge&&p.bridge<.6;for(let e of s)e.disabled=+e.dataset.zoom>0?u===3:u===0;i.title=b?`Resume scene`:`Pause scene`,i.setAttribute(`aria-label`,i.title),i.querySelector(`path`).setAttribute(`d`,b?`M6 4l13 8-13 8Z`:`M8 5v14M16 5v14`);for(let e of o)e.setAttribute(`aria-pressed`,String(r[e.dataset.view]===g))}function C(){p=m=h=g=r.pier,_=v=y=l=u=d=0,f=1,b=!1,S(),n.showModal(),e()}function w(){x=!1,n.close(),t.focus({preventScroll:!0}),e()}function T(){x||(x=!0,history.state?.riverRise?history.back():w())}function E(){m=p,h=g,_=y=0;let e=Math.max(Math.abs(h.rise-m.rise),Math.abs(h.landing-m.landing),Math.abs(h.bridge-m.bridge));v=(h.bridge||m.bridge?20:h.landing||m.landing?18:14)*Math.sqrt(e)}function D(e){u=Math.max(0,Math.min(3,e)),d=l,f=+(d===u)}for(let t of s)t.addEventListener(`click`,()=>{D(u+Number(t.dataset.zoom)),b=!1,S(),e()});for(let t of o)t.addEventListener(`click`,()=>{let n=r[t.dataset.view];n!==g&&(g=n,D(0),_<v&&!b?y||=.48:E(),b=!1,S(),e())});return t.addEventListener(`click`,()=>{history.pushState({...history.state,riverRise:!0},``),C()}),n.addEventListener(`cancel`,e=>{e.preventDefault(),T()}),n.querySelector(`#river-close`).addEventListener(`click`,T),i.addEventListener(`click`,()=>{b=!b,S(),e()}),{get open(){return n.open},get paused(){return b},get shot(){return p},get bridge(){return g===r.bridge||p.bridge>.01},get zoom(){return 1.5**l},get zoomed(){return u>0},get moving(){return _<v||f<1},enable(e){t.hidden=!e||typeof n.showModal!=`function`,n.open&&t.hidden&&T()},historyChange(){return n.open?(w(),location.pathname===`/`):history.state?.riverRise&&!t.hidden&&t.isConnected?(C(),!0):!1},advance(e){let t=f<1;if(t&&(f=Math.min(1,f+e/(.65+.22*Math.abs(u-d))),l=f===1?u:d+(u-d)*a(f)),_>=v)return t;_=Math.min(v,_+e*(y?.5-.5*Math.cos(Math.PI*y/.48):1));let n=a(_/v);return p=_===v?h:{rise:m.rise+(h.rise-m.rise)*n,landing:m.landing+(h.landing-m.landing)*n,bridge:m.bridge+(h.bridge-m.bridge)*n},y&&((y-=e)<=0||_===v)&&E(),g!==r.bridge&&p.bridge<.6&&!c.hidden&&(c.hidden=!0),!0}}}var s=e=>Math.atan2(Math.sin(e),Math.cos(e)),c=e=>e?20:40;function l(e,t,n){let r=e.at(-1);if(!r)return;let i=t-r.at,a=c(n);if(i>=a||i<-3)return;let o=t-(n?12:20);if(o<e[0].at&&e[0].speed>=.5)return;let l=e.findIndex(e=>e.at>=o),u=l<0?r:e[l],d=l>0?e[l-1]:u,f=d===u?0:(o-d.at)/(u.at-d.at),p=(e,t)=>e+(t-e)*f,m=u.x-d.x,h=u.z-d.z,g=Math.hypot(m,h),_=g>4?Math.atan2(m,h):void 0,v=d.course===null?_:d.course*Math.PI/180,y=u.course===null?_:u.course*Math.PI/180;if(v===void 0&&y===void 0)return;let b=!n&&d.speed<.5&&u.speed<.5&&g<4,x=v===void 0?y:v+(b||y===void 0?0:f*s(y-v)),S=(b?0:Math.min(n?1:2,Math.max(0,o-r.at)))*r.speed,C=b?d.x:p(d.x,u.x)+Math.sin(x)*S,w=b?d.z:p(d.z,u.z)+Math.cos(x)*S,T=p(d.h,u.h),E=b?0:p(d.speed,u.speed)||(g>4?g/(u.at-d.at):0);if(![C,w,T,x,E].every(Number.isFinite)||!n&&w-C>1200)return;let D=E>=.5?1-Math.max(0,o-r.at-(n?1:2))/4:1;if(!(D<=0))return{x:C,z:w,h:T,yaw:x,speed:E,air:n,alpha:Math.min(D,(a-i)/4)}}function u(e,t,n){let r=Math.sin(e.yaw),i=Math.cos(e.yaw),a=e.x-11*r,o=e.z-11*i;for(;t.length&&n-t.at(-1)[2]>14;)t.pop();(!t.length||Math.hypot(a-t[0][0],o-t[0][1])>=2)&&(t.unshift([a,o,n]),t.length>37&&t.pop());let s=[],c=0,l=0;for(let[e,n]of t){let t=(a-e)*r+(o-n)*i,u=(e-a)*i-(n-o)*r;if(t<c)break;for(;s.length<3&&t>=15*(s.length+1);){let e=(15*(s.length+1)-c)/(t-c);s.push(Math.max(-8,Math.min(8,l+e*(u-l))))}c=t,l=u}for(;s.length<3;)s.push(Math.max(-8,Math.min(8,l)));return s.push(Math.min(62,c)),s}function d(){let e=[],t=0,n=0,r=0,i=0,a=0;function o(e){let i=Math.max(0,e-n);n=e,t+=i+Math.max(-i*.05,Math.min(i*.05,e+r-t-i))}function d(s,l){if(t&&s.now<i)return;i=s.now,t?o(l):(t=s.now,a=l),n=l,r=s.now-l;let u=new Set(e);e=[];for(let t of[!1,!0])for(let n of(t?s.helicopters:s.ferries).tracks){if(!n.length||n.some((e,r)=>{if(!r)return!1;let i=n[r-1],a=e.at-i.at;return a<=0||a>c(t)||Math.hypot(e.x-i.x,e.z-i.z)>(t?100:22)*a+25}))continue;let r;for(let e of u){let i=e.trail.at(-1);if(t===e.air&&n.some(e=>e.at===i.at&&e.x===i.x&&e.z===i.z&&e.h===i.h)){r=e,u.delete(e);break}}e.push({trail:n,air:t,pose:r?.pose,stern:r?.stern??[]})}}function f(n){let r=[];if(!t)return r;o(n);let i=n-a;a=n;for(let a of e){let{air:e,trail:o,pose:c}=a,d=l(o,t,e);if(!d){a.pose=void 0,a.stern.length=0;continue}if(c&&i<1){let t=d.x-c.x,n=d.z-c.z,o=d.h-c.h,l=Math.hypot(t,n,o),u=e?100:22;if(l>u*2){c.alpha=Math.max(0,c.alpha-i*2),c.alpha?r.push(c):a.pose=void 0;continue}let f=!e&&!d.speed&&l<4,p=f?0:Math.min(1-Math.exp(-i*4),u*i/Math.max(.001,l));d.x=c.x+p*t,d.z=c.z+p*n,d.h=c.h+p*o;let m=s(d.yaw-c.yaw),h=e?1.5:.45;d.yaw=c.yaw+(f?0:Math.sign(m)*Math.min(Math.abs(m),i*h)),d.speed=c.speed+(l*p/Math.max(.001,i)-c.speed)*(1-Math.exp(-i*2))}d.alpha=Math.min(d.alpha,(c?.alpha??0)+Math.min(.1,i)*2),e||((!c||i>=1||d.speed<.3)&&(a.stern.length=0),d.wake=u(d,a.stern,n)),a.pose=d,r.push(d)}return r}return{ingest:d,frame:f}}function f(){let e=d(),t=0,n,r=e=>{let t=document.querySelector(`.traffic-status`);t&&(t.textContent=e)};async function i(){let a=n=new AbortController,o=performance.now(),s=setTimeout(()=>a.abort(),6e3),c=5e3;try{let t=await fetch(`/api/pier-traffic`,{signal:a.signal,cache:`no-store`,priority:`low`});if(!t.ok)throw Error();let i=await t.json();if(!Number.isFinite(i.now)||![i.ferries,i.helicopters].every(e=>Array.isArray(e?.tracks)&&e.tracks.every(e=>Array.isArray(e)&&e.every(e=>e&&[e.at,e.x,e.z,e.h,e.speed].every(Number.isFinite)&&(e.course===null||Number.isFinite(e.course))))))throw Error();if(n!==a)return;let s=performance.now();i.now+=Math.min(.15,(s-o)/2e3),e.ingest(i,s/1e3);let c=[i.ferries.available&&`NYC Ferry`,i.helicopters.available&&`adsb.fi`].filter(Boolean);r(c.length?`Connected to `+c.join(` and `)+`.`:`Traffic feeds unavailable.`)}catch{if(n!==a)return;c=3e4,r(`Traffic feeds unavailable.`)}finally{clearTimeout(s),n===a&&(t=window.setTimeout(i,c))}}return{enable(a,o=!1){a?n||i():(clearTimeout(t),n?.abort(),n=void 0,e=d(),o&&r(``))},frame:()=>e.frame(performance.now()/1e3)}}var p={D22:1303,Q01:1534,R30:2e3,R31:2925};function m(e,t){let n=e.route===`B`||e.route===`D`;if(!n&&e.route!==`N`&&e.route!==`Q`)return;let r=e.origin.slice(0,-1),i=e.destination.slice(0,-1),a=e.origin.endsWith(`S`),o=n?`D22`:`Q01`;if(!e.origin.endsWith(a?`S`:`N`)||!e.destination.endsWith(a?`S`:`N`)||(a?r:i)!==o||![`R30`,`R31`].includes(a?i:r))return;let s=e.arrival-e.at;if(!Number.isFinite(s)||s<240||s>840||t<e.at||t>=e.arrival)return;let c=(p[r]+p[i])/s,l=a?1:-1,u=(c*(t-e.at)-p[r])*l,d=(n?10:-10)+l*2;return{route:e.route,track:d,direction:l,along:u,speed:c}}function h(){let e=[],t=0,n=0;function r(r,i){t=r.now-i;let a=[];for(let t of r.groups)if(!(!t||!Number.isFinite(t.timestamp)||r.now-t.timestamp>=60||t.timestamp>r.now+3))for(let n of t.reports){let i=m(n,r.now);if(!i||Math.abs(i.along)>950)continue;let o=[n.origin,n.destination,n.route,n.at].join(`/`),s=e.find(e=>e.key===o);s&&Math.abs(s.along-i.along)>150||a.push({key:o,report:n,stamp:t.timestamp,along:s?.along??i.along})}e=a,n||=i}function i(r){let i=r-n,a=r+t;n=r;let o=[];for(let t of e){if(a-t.stamp>=60)continue;let e=m(t.report,a);if(!e)continue;let n=(e.along-t.along)*e.direction;i>1?t.along=e.along:t.along+=e.direction*i*Math.max(0,Math.min(19,1.4*e.speed,e.speed+.26*n)),!(Math.abs(t.along)+92+e.speed*15>875)&&(o.some(n=>n.track===e.track&&Math.abs(n.along-t.along)<210)||o.push({...e,along:t.along}))}return o}return{ingest:r,frame:i}}function g(){let e=h(),t=0,n,r=[],i=!1,a=null;function o(e){a??=document.querySelector(`#rail-status`),a&&a.textContent!==e&&(a.textContent=e)}async function s(){let a=n=new AbortController,o=setTimeout(()=>a.abort(),6500);try{let t=await fetch(`/api/pier-traffic?trains=1`,{signal:a.signal,cache:`no-store`,priority:`low`});if(!t.ok)throw Error();let o=await t.json();if(a!==n)return;if(!Number.isFinite(o.now)||!Array.isArray(o.groups))throw Error();let s=performance.now()/1e3;e.ingest(o,s),i=!1,r=o.groups.flatMap(e=>e&&Number.isFinite(e.timestamp)?[s+e.timestamp-o.now]:[])}catch{n===a&&(i=!1,r=[],e=h())}finally{clearTimeout(o),n===a&&(t=window.setTimeout(s,12e3))}}return{enable(a){a?n||(i=!0,o(`Checking MTA updates…`),s()):n&&(n.abort(),clearTimeout(t),n=void 0,e=h(),r=[])},frame(){if(!n||i)return[];let t=performance.now()/1e3,a=e.frame(t),s=Array.from(new Set(a.map(e=>e.route))).sort().join(` · `);return o(s?s+` · Estimated from MTA updates`:r.some(e=>t-e<60)?`No crossing currently estimated`:`MTA updates unavailable`),a}}}function _(e){let t=matchMedia(`(prefers-reduced-motion: reduce), (forced-colors: active), (prefers-reduced-transparency: reduce)`),n=document.createElement(`canvas`);n.width=96,n.height=8;let r=n.getContext(`2d`,{willReadFrequently:!0}),i,a=[],o=[],s=[],c=0,l=!1,u=new ResizeObserver(_),d=new Set,f=new IntersectionObserver(e=>{for(let t of e){let e=t.target;t.isIntersecting&&s.includes(e)?d.add(e):d.delete(e)}_()}),p=new WeakMap,m=0;function h(){cancelAnimationFrame(m),!(a[2]===1||!s.length||!o.length)&&(m=requestAnimationFrame(()=>{m=requestAnimationFrame(g)}))}function g(){if(!r||!o.length||!s.length||e.hidden||t.matches)return;let n=e.height*(1-o[3]);r.drawImage(e,0,n*.79,e.width,n*.2,0,0,96,8),i=r.getImageData(0,0,96,8).data,_()}function _(){!c&&d.size&&!document.hidden&&!t.matches&&a.length&&(c=requestAnimationFrame(S))}function x(){f.disconnect(),u.disconnect(),window.removeEventListener(`scroll`,_),d.clear(),s=Array.from(document.querySelectorAll(`.work-group, .featured-project`)),l=!!s[0]?.classList.contains(`work-group`),s.length&&!t.matches&&window.addEventListener(`scroll`,_,{passive:!0});for(let e of s)f.observe(e),u.observe(e);h()}function S(){if(c=0,!d.size||t.matches||document.hidden||e.hidden)return;let n=e.clientWidth,r=e.clientHeight;if(!n||!r)return;let s=y(n,r,o,a),{sx:u,sy:f,day:m,twilight:h,warm:g,shore:_,fx:x}=s,S=Array.from(d,e=>({panel:e,rect:e.getBoundingClientRect()}));for(let{panel:e,rect:t}of S){if(t.bottom<0||t.top>r)continue;let a=e.querySelector(`.reflections canvas`);if(!a){a=document.createElement(`canvas`);let t=document.createElement(`span`);if(t.className=`reflections`,l){let e=document.createElement(`span`);e.className=`work-bevel`,e.append(a),t.append(e)}else t.append(a);a.setAttribute(`aria-hidden`,`true`),e.append(t)}if(!l){let r=t.left+t.width/2,a=(t.top+t.height/2-_)/s.fy,o=(r-n/2)/x,c=Math.exp(-3*((o-u)**2+(a+f)**2)),l=Math.exp(-18*a*a),d=Math.min(95,Math.max(0,Math.floor(96*r/n))),p=Math.min(7,Math.max(0,4+a*12)),y=Math.min(6,Math.floor(p)),b=4*(y*96+d),S=(1-m)*l,C=g*(m+h)*(.35+.65*c),w=v.map((e,t)=>{let n=[144,201,255][t],r=[255,183,108][t],a=i?.[b+t]??0,o=i?.[b+384+t]??0,s=S*(a+(o-a)*(p-y));return Math.min(255,Math.round(n+(r-n)*C+s*.65+m*c*30))}),T=.022+.04*l+.026*m*c,E=w.join(` `);e.style.getPropertyValue(`--reflection`)!==E&&e.style.setProperty(`--reflection`,E);let D=T.toFixed(3);e.style.getPropertyValue(`--wash`)!==D&&e.style.setProperty(`--wash`,D)}let o=Math.ceil(t.width/5),c=Math.ceil(t.height/5);a.width!==o&&(a.width=o),a.height!==c&&(a.height=c);let d=a.getContext(`2d`);if(!d)continue;let y=p.get(a);(!y||y.width!==o||y.height!==c)&&(y=d.createImageData(o,c),p.set(a,y)),b(y,t,s,i,l?a.closest(`.reflections`):null),d.putImageData(y,0,0)}}return t.addEventListener(`change`,x),document.addEventListener(`visibilitychange`,_),{mount:x,update(e,t){a=e,o=t,h(),_()}}}var v=[650,530,460];function y(e,t,n,r){let[i,a,o,s]=r,c=i*Math.PI/180,l=a-n[0],u=Math.sin(l)*Math.cos(c),d=-Math.sin(c),f=Math.cos(l)*Math.cos(c),p=t*(1-n[3]),m=e*n[1],h=t*n[2];return{width:e,sx:u,sy:d,sz:f,day:o,twilight:s,warm:Math.exp(-Math.abs(i-3)*.09),shore:p,fx:m,fy:h}}function b(e,t,n,r,i){let{width:a,height:o,data:s}=e,{width:c,sx:l,sy:u,sz:d,day:f,twilight:p,shore:m,fx:h,fy:g}=n,_=n.warm*(f+p);if(i){let e=c/2-t.left+h*l*(.64*f+.32*p),n=m-t.top+g*u*(.8*f+.4*p),r=[151+104*_,207-27*_,255-144*_].map(Math.round).join(` `),a=.022+.032*f+.02*_;i.style.background=`radial-gradient(${Math.round(g*.78)}px at ${e.toFixed(1)}px ${n.toFixed(1)}px,rgb(${r} / ${a.toFixed(3)}),transparent)`}for(let e=0;e<o;e++){let n=(e+.5)*t.height/o,y=(t.top+n-m)/g,b=(1-f)*Math.exp(-6*y*y),x=Math.max(0,Math.min(7,3.5+y*6)),S=Math.min(6,Math.floor(x));if(!i&&e>=2&&e<o-2)continue;let C=e<8||e>=o-8?8:2;for(let i=0;i<a;i++){e>=2&&e<o-2&&i===C&&(i=Math.max(i,a-C));let m=(i+.5)*t.width/a,g=t.left+m,w=(g-c/2)/h,T=.18*Math.cos(m*.018+n*.011),E=.16*Math.sin(n*.021-m*.009),D=1/Math.hypot(1,w,y),O=1+T*T+E*E,k=(1-w*T-y*E)*D,A=k/Math.sqrt(O),j=2*k/O*(l*T+u*E+d)+D*(w*l+y*u-d),M=Math.max(0,j)**8*(f+.45*p),N=4*Math.PI*780*Math.sqrt(1.46**2-1+A**2),P=f*(.5+.5*j),F=Math.max(0,Math.min(95,95*g/c+T*5)),I=Math.min(94,Math.floor(F)),L=4*(e*a+i);for(let e=0;e<3;e++){let t=0;if(r&&b>0){let n=4*(S*96+I)+e,i=n+384,a=r[n]+(r[n+4]-r[n])*(F-I);t=b*(a+(r[i]+(r[i+4]-r[i])*(F-I)-a)*(x-S))}let n=.925-.09*Math.cos(N/v[e]),i=132+36*e+35*(1-A)+P*34;s[L+e]=n*(i+M*(104-e*58*_)+t*.82)}s[L+3]=118+46*(1-A)+32*P+35*M+20*b}}}function x(){if(!window.location.hash)return null;let e;try{e=decodeURIComponent(window.location.hash.slice(1))}catch{return null}let t=document.getElementById(e);return t?.classList.contains(`project`)?t:null}function S(){let e=x();if(!e){location.hash||document.querySelector(`details[data-project-details][open]`)?.closest(`article`)?.scrollIntoView();return}let t=e.querySelector(`details[data-project-details]`);t&&T(t,!0,!1),e.scrollIntoView({block:`start`,behavior:`auto`})}var C=matchMedia(`(prefers-reduced-motion: reduce)`),w=new Map;function T(e,t,n=!0){let r=e.querySelector(`.project-detail-body`),i=e.open?r.getBoundingClientRect().height:0,a=e.open?getComputedStyle(r).opacity:`0`;if(w.get(e)?.cancel(),w.delete(e),e.classList.remove(`closing`),!n||C.matches||!r.animate){e.open=t;return}e.open=!0,e.classList.toggle(`closing`,!t);let o=r.animate([{height:i+`px`,opacity:a},{height:(t?r.scrollHeight:0)+`px`,opacity:Number(t)}],{duration:t?260:190,easing:`cubic-bezier(.22,.7,.25,1)`});w.set(e,o),o.onfinish=()=>{w.get(e)===o&&(w.delete(e),e.open=t,e.classList.remove(`closing`))}}function E(){for(let e of document.querySelectorAll(`details[data-project-details]`))e.querySelector(`summary`).addEventListener(`click`,t=>{t.preventDefault(),T(e,!e.open||e.classList.contains(`closing`))});let e=matchMedia(`(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)`);for(let t of document.querySelectorAll(`.work-group`)){let n=0,r=0,i=0;function a(){cancelAnimationFrame(n),n=0,t.classList.remove(`is-lit`)}t.addEventListener(`pointermove`,a=>{!e.matches||a.pointerType===`touch`||(r=a.clientX,i=a.clientY,!n&&(n=requestAnimationFrame(()=>{n=0;let e=t.getBoundingClientRect();t.style.setProperty(`--light-x`,r-e.left+`px`),t.style.setProperty(`--light-y`,i-e.top+`px`),t.classList.add(`is-lit`)})))}),t.addEventListener(`pointerleave`,a),t.addEventListener(`pointercancel`,a),e.addEventListener(`change`,a)}}function D(){for(let e of document.querySelectorAll(`[data-copy-link], [data-copy-address]`)){let t=e instanceof HTMLAnchorElement,n=t?`copy link`:`copy`,r=t?e.href:e.dataset.copyAddress,i=e.closest(`article, section`)?.querySelector(`h2,h3`)?.textContent.trim()||``;e.hidden=!1,e.textContent=n,e.setAttribute(`aria-label`,n+` for `+i);let a=document.createElement(`span`);a.className=`visually-hidden`,a.setAttribute(`role`,`status`),e.after(a);let o,s;e.addEventListener(`click`,async c=>{if(!(t&&(c.ctrlKey||c.metaKey||c.shiftKey||c.altKey))&&(c.preventDefault(),!e.hasAttribute(`aria-busy`))){e.setAttribute(`aria-busy`,`true`),clearTimeout(o),s?.remove(),a.textContent=``;try{await navigator.clipboard.writeText(r),e.textContent=`copied ✓`,a.textContent=i+(t?` link copied`:` address copied`),o=window.setTimeout(()=>{e.textContent=n},2200)}catch{e.textContent=n;let t=document.createElement(`input`);s=t,t.className=`manual-copy`,t.readOnly=!0,t.value=r,t.setAttribute(`aria-label`,`Copy manually`),e.parentElement.after(t),a.textContent=`Automatic copy unavailable. Copy the selected text manually.`,t.focus(),t.select(),t.addEventListener(`keydown`,n=>{n.key===`Escape`&&(t.remove(),e.focus())})}finally{e.removeAttribute(`aria-busy`)}}})}}var O=`title, link[rel=canonical], meta[name=description], meta[name=robots], meta[property^="og:"], meta[name^="twitter:"], script[type="application/ld+json"]`;function k(e){let t=e.querySelector(`main#main`),n=e.querySelector(`footer.base`);if(!t||!n||!e.querySelector(`#shell > #flight`))throw Error(`Unknown page layout`);return{main:t,footer:n,note:e.querySelector(`.scene-note`),current:e.querySelector(`.primary-nav [aria-current]`)?.getAttribute(`href`),head:[...e.head.querySelectorAll(O)],initialized:!1}}function A(e,t){let n=document.getElementById(`shell`),r=matchMedia(`(prefers-reduced-motion: reduce)`),i=k(document),a=new Map([[location.pathname,i]]),o,s=0,c=0,l=new Map;history.replaceState({...history.state,entry:c},``),history.scrollRestoration=`manual`;function u(){i.initialized||(E(),D(),i.initialized=!0),e()}u(),S(),window.addEventListener(`hashchange`,S);async function d(e,t){o?.abort();let d=o=new AbortController;try{let o=a.get(e.pathname);if(!o){let t=await fetch(e,{signal:d.signal});if(!t.ok||t.redirected||!t.headers.get(`content-type`)?.includes(`text/html`))throw Error(`Expected a static page`);let n=new DOMParser().parseFromString(await t.text(),`text/html`);if(d.signal.aborted)return;if(n.querySelector(`script[type=module]`)?.src!==document.querySelector(`script[type=module]`)?.src)throw Error(`Site version changed`);o=k(n),a.set(e.pathname,o)}if(l.set(c,scrollY),t||history.pushState({entry:++s},``,e),c=history.state?.entry??++s,o!==i){i.note?.remove(),i.main.replaceWith(o.main),i.footer.replaceWith(o.footer),n.classList.toggle(`landing`,!!o.note),o.note&&n.after(o.note);for(let e of i.head)e.remove();document.head.append(...o.head);for(let e of document.querySelectorAll(`.primary-nav a`))e.getAttribute(`href`)===o.current?e.setAttribute(`aria-current`,`page`):e.removeAttribute(`aria-current`);if(i=o,u(),!r.matches&&typeof i.main.animate==`function`)for(let e of i.main.querySelectorAll(`.hero, .featured, .subpage, .work-page .subpage-header, .work-group`))e.animate([{opacity:0},{opacity:1}],{duration:180,easing:`ease-out`})}i.main.focus({preventScroll:!0}),window.scrollTo(0,t?l.get(c)??0:0),(!t||!l.has(c))&&(e.hash===`#main`?i.main.scrollIntoView():S())}catch{d.signal.aborted||location.assign(e.href)}}document.addEventListener(`click`,e=>{if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||!(e.target instanceof Element))return;let t=e.target.closest(`a[href]`);if(!t||t.target||t.hasAttribute(`download`)||t.hasAttribute(`data-copy-link`))return;let n=new URL(t.href);if(!(n.origin!==location.origin||!/^\/(?:work\/(?:[\w-]+\/)?|contact\/|socials\/|crypto\/)?$/.test(n.pathname))){if(n.hash&&n.hash!==`#main`&&n.pathname===location.pathname){o?.abort();return}if(e.preventDefault(),n.href===location.href&&i===a.get(n.pathname)){o?.abort(),i.main.focus({preventScroll:!0}),window.scrollTo(0,0);return}d(n,!1)}}),window.addEventListener(`popstate`,()=>{if(!t()){if(i===a.get(location.pathname)&&location.hash&&location.hash!==`#main`){o?.abort();return}d(new URL(location.href),!0)}})}function j(e,t,n,r,i,a){let{scale:o,width:s,height:c,offsetLeft:l,offsetTop:u}=t;if(o<1.15||n<=0||e.width<=0)return;let d=Math.max(0,l-e.left),f=Math.max(0,u-e.top),p=Math.min(e.width,l+s-e.left)-d,m=Math.min(n,u+c-e.top)-f;if(p<1||m<1)return;let h=e.width<=760?3e6:5e6,g=Math.min(o*a,r/p,i/m,Math.sqrt(h/(p*m)));if(!(g<=1.05*r/e.width))return{x:d,y:f,w:p,h:m,W:Math.floor(p*g),H:Math.floor(m*g),region:[d/e.width,1-(f+m)/n,p/e.width,m/n]}}function M(e,t){let[n,r,i]=e.region,[a,o,s,c]=t,l=Math.cos(a),u=Math.sin(a);for(let[e,t,a,d]of[[-981,192,54,219],[-868,255,34,170],[-807,306,44,107],[-721,365,37,133]]){let f=e+216,p=t+94,m=p*u-f*l,h=.5+(f*u+p*l)*o/m,g=(o+Math.abs(h-.5))*a/(m-a);if(n<h+g&&n+i>h-g&&r<d*s/((m-a)*(1-c)))return!0}return!1}function N(e,t,n){let r=window.visualViewport,i,a=0,o=``;function s(){n(),clearTimeout(a),o=``,i&&=(i.remove(),i.width=i.height=0,void 0)}function c(){let n=t();if(!r||!n||document.hidden)return s();let a=e.getBoundingClientRect(),c=j(a,r,a.height*(1-n.view[3]),e.width,e.height,devicePixelRatio);if(!c)return s();let l=[...c.region,c.W,c.H].join();if(o===l)return;let{W:u,H:d,x:f,y:p,w:m,h}=c;if(!u||!d)return s();try{let t=i??document.createElement(`canvas`),r=t.getContext(`2d`,{alpha:!1});if(!r)return s();t.width!==u&&(t.width=u),t.height!==d&&(t.height=d),n.paint(c,r),t.setAttribute(`aria-hidden`,`true`),t.className=`skyline-detail`,Object.assign(t.style,{position:getComputedStyle(e).position,pointerEvents:`none`,zIndex:`-2`,left:e.offsetLeft+f+`px`,top:e.offsetTop+p+`px`,width:m+`px`,height:h+`px`}),i||e.after(t),i=t,o=l}catch(e){s(),console.warn(`Skyline detail unavailable`,e)}}function l(){if(clearTimeout(a),!r||r.scale<1.15||document.hidden){i&&s();return}a=window.setTimeout(c,150)}return r?.addEventListener(`resize`,l),r?.addEventListener(`scroll`,l),window.addEventListener(`scroll`,l,{passive:!0}),document.addEventListener(`visibilitychange`,l),()=>{o=``,t()?l():s()}}var{PI:P,sin:F,cos:I,tan:L,asin:R,atan2:z,acos:B,sqrt:ee,abs:te,round:ne,floor:re}=Math,V=P/180,ie=1e3*60*60*24,ae=2440588,oe=2451545;function se(e){return e.valueOf()/ie-.5+ae-oe}function ce(e){let t=2e3+e/365.2425,n;return t<1920?(n=t-1900,-2.79+n*(1.494119+n*(-.0598939+n*(.0061966-n*197e-6)))):t<1941?(n=t-1920,21.2+n*(.84493+n*(-.0761+n*.0020936))):t<1961?(n=t-1950,29.07+n*(.407+n*(-1/233+n/2547))):t<1986?(n=t-1975,45.45+n*(1.067+n*(-1/260-n/718))):t<2005?(n=t-2e3,63.86+n*(.3345+n*(-.060374+n*(.0017275+n*(651814e-9+n*2373599e-11))))):t<2050?(n=t-2e3,62.92+n*(.32217+n*.005589)):(n=(t-1820)/100,-20+32*n*n-.5628*(2150-t))}function le(e){return e+ce(e)/86400}function ue(e,t,n){return(z(F(e),I(e)*F(t)-L(n)*I(t))/V+540)%360}function de(e,t,n){return R(F(t)*F(n)+I(t)*I(n)*I(e))}function fe(e,t){return V*(280.46061837+360.98564736629*e)-t}function pe(e){return e<0&&(e=0),2967e-7/L(e+.00312536/(e+.08901179))}function me(e){let t=e/36525,n=V*(280.46646+t*(36000.76983+t*3032e-7)),r=V*(357.52911+t*(35999.05029-t*1537e-7)),i=F(r),a=I(r),o=V*((1.914602-t*(.004817+t*14e-6))*i+(.019993-101e-6*t)*2*i*a+289e-6*i*(3-4*i*i)),s=V*(125.04-1934.136*t),c=n+o-V*(.00569+.00478*F(s)),l=V*(23.439291-t*(.0130042+t*(16e-8-t*504e-9)))+V*.00256*I(s);return{ra:z(I(l)*F(c),I(c)),dec:R(F(l)*F(c)),lon:c}}function he(e,t,n){let r=V*-n,i=V*t,a=se(e),o=me(le(a)),s=fe(a,r)-o.ra,c=de(s,i,o.dec);return{azimuth:ue(s,i,o.dec),altitude:(c+pe(c))/V}}new Int32Array([0,0,1,0,6288774,-20905355,2,0,-1,0,1274027,-3699111,2,0,0,0,658314,-2955968,0,0,2,0,213618,-569925,0,1,0,0,-185116,48888,0,0,0,2,-114332,-3149,2,0,-2,0,58793,246158,2,-1,-1,0,57066,-152138,2,0,1,0,53322,-170733,2,-1,0,0,45758,-204586,0,1,-1,0,-40923,-129620,1,0,0,0,-34720,108743,0,1,1,0,-30383,104755,2,0,0,-2,15327,10321,0,0,1,2,-12528,0,0,0,1,-2,10980,79661,4,0,-1,0,10675,-34782,0,0,3,0,10034,-23210,4,0,-2,0,8548,-21636,2,1,-1,0,-7888,24208,2,1,0,0,-6766,30824,1,0,-1,0,-5163,-8379,1,1,0,0,4987,-16675,2,-1,1,0,4036,-12831,2,0,2,0,3994,-10445,4,0,0,0,3861,-11650,2,0,-3,0,3665,14403,0,1,-2,0,-2689,-7003,2,0,-1,2,-2602,0,2,-1,-2,0,2390,10056,1,0,1,0,-2348,6322,2,-2,0,0,2236,-9884,0,1,2,0,-2120,5751,0,2,0,0,-2069,0,2,-2,-1,0,2048,-4950,2,0,1,-2,-1773,4130,2,0,0,2,-1595,0,4,-1,-1,0,1215,-3958,0,0,2,2,-1110,0,3,0,-1,0,-892,3258,2,1,1,0,-810,2616,4,-1,-2,0,759,-1897,0,2,-1,0,-713,-2117,2,2,-1,0,-700,2354,2,1,-2,0,691,0,2,-1,0,-2,596,0,4,0,1,0,549,-1423,0,0,4,0,537,-1117,4,-1,0,0,520,-1571,1,0,-2,0,-487,-1739,2,1,0,-2,-399,0,0,0,2,-2,-381,-4421,1,1,1,0,351,0,3,0,-2,0,-340,0,4,0,-3,0,330,0,2,-1,2,0,327,0,0,2,1,0,-323,1165,1,1,-1,0,299,0,2,0,3,0,294,0,2,0,-1,-2,0,8752]),new Int32Array([0,0,0,1,5128122,0,0,1,1,280602,0,0,1,-1,277693,2,0,0,-1,173237,2,0,-1,1,55413,2,0,-1,-1,46271,2,0,0,1,32573,0,0,2,1,17198,2,0,1,-1,9266,0,0,2,-1,8822,2,-1,0,-1,8216,2,0,-2,-1,4324,2,0,1,1,4200,2,1,0,-1,-3359,2,-1,-1,1,2463,2,-1,0,1,2211,2,-1,-1,-1,2065,0,1,-1,-1,-1870,4,0,-1,-1,1828,0,1,0,1,-1794,0,0,0,3,-1749,0,1,-1,1,-1565,1,0,0,1,-1491,0,1,1,1,-1475,0,1,1,-1,-1410,0,1,0,-1,-1344,1,0,0,-1,-1335,0,0,3,1,1107,4,0,0,-1,1021,4,0,-1,1,833,0,0,1,-3,777,4,0,-2,1,671,2,0,0,-3,607,2,0,2,-1,596,2,-1,1,-1,491,2,0,-2,1,-451,0,0,3,-1,439,2,0,2,1,422,2,0,-3,-1,421,2,1,-1,1,-366,2,1,0,1,-351,4,0,0,1,331,2,-1,1,1,315,2,-2,0,-1,302,0,0,1,3,-283,2,1,1,-1,-229,1,1,0,-1,223,1,1,0,1,223,0,1,-2,-1,-220,2,1,-1,-1,-220,1,0,1,1,-185,2,-1,-2,-1,181,0,1,2,1,-177,4,0,-2,-1,176,4,-1,-1,-1,166,1,0,1,-1,-164,4,0,1,-1,132,1,0,-1,-1,-119,4,-1,0,-1,115,2,-2,0,1,107]);function ge(e){let t=he(e,40.7015,-73.99744),{altitude:n}=t,r=document.documentElement;return r.dataset.scene=n>2?`light`:`dark`,r.dataset.phase=n>2?`day`:n<-9?`night`:`blue`,t}function _e(){let e=[];function t(t,n,r,i){let[a,o,s]=n.map((e,n)=>e-t[n]),[c,l,u]=r.map((e,n)=>e-t[n]),d=[o*u-s*l,s*c-a*u,a*l-o*c],f=Math.hypot(...d);if(!(f<1e-8))for(let a of[t,n,r])e.push(...a,...d.map(e=>e/f),i)}function n(e,n,r,i,a){t(e,n,r,a),t(e,r,i,a)}function r(e,r,...i){let a=i.map(([t,n,r,i,a])=>Array.from({length:36},(o,s)=>{let c=Math.floor(s/9),l=(c+s%9/8)*Math.PI/2;return[e+([1,2].includes(c)?-1:1)*(n-a)+a*Math.cos(l),t,(c<2?i-a:r+a)+a*Math.sin(l)]}));for(let e=1;e<a.length;e++){let i=a[e-1],o=a[e];o.forEach((s,c)=>{let l=(c+1)%o.length;n(i[c],i[l],o[l],s,r),e===a.length-1&&t(o[0],s,o[l],r),e===1&&t(i[0],i[l],i[c],r)})}}function i(t,n,r,i,a,o,s,c=12){let l=(l,u)=>{let d=l*Math.PI/c,f=(u/c-.5)*Math.PI,p=Math.cos(d)*Math.cos(f),m=Math.sin(f),h=Math.sin(d)*Math.cos(f);e.push(t+i*p,n+a*m,r+o*h,p/i,m/a,h/o,s)};for(let e=0;e<c*2;e++)for(let t=0;t<c;t++)l(e,t),l(e+1,t),l(e+1,t+1),l(e,t),l(e+1,t+1),l(e,t+1)}function a(e,t,r,i=3,a=r){let[o,s,c]=t.map((t,n)=>t-e[n]),l=Math.hypot(o,s,c),u=Math.hypot(o,c),d=u?[c/u,0,-o/u]:[1,0,0],f=[s*d[2]/l,(c*d[0]-o*d[2])/l,-s*d[0]/l];function p(e,t,n){let r=t*Math.PI/5;return e.map((e,t)=>e+n*(d[t]*Math.sin(r)+f[t]*Math.cos(r)))}for(let o=0;o<10;o++)n(p(e,o,r),p(e,o+1,r),p(t,o+1,a),p(t,o,a),i)}for(let e of[-1,1]){let t=e*3.05;r(t,1,[-.3,.77,-12,11,.68],[1.18,1.08,-12.7,13.2,1.07]),r(t,10,[1.15,1.1,-12.7,13.2,1.08],[1.68,1.11,-12.75,13.3,1.09]),a([e*3.95,2,-11],[e*3.95,2,10],.12,1);for(let e of[2,5.12]){let n=e===2?11:4.5;a([t*1.2,e+1,-11.5],[t*1.2,e+1,n],.055,0);for(let r=-11.5;r<n;r+=1.6)a([t*1.2,e,r],[t*1.2,e+1,r],.046,0)}for(let e=-9;e<9;e+=1.52)a([t*1.16,2.64,e],[t*1.16,4.59,e-.36],.09,0);i(e*3.25,5.54,7,.23,.18,.2,e<0?4:5,6)}r(0,0,[1.58,4.05,-12.6,12.5,2.6],[2.75,3.95,-12.4,12.1,2.5]),r(0,2,[2.71,3.55,-9.8,10.4,1.1],[4.62,3.55,-10,9.3,1.2]),r(0,0,[4.57,3.91,-11.8,10.5,1.3],[5.13,3.86,-11.8,10,1.3]),r(0,10,[5.13,3.78,-11.6,9.9,1.25],[5.37,3.78,-11.6,9.9,1.25]),r(0,0,[5.26,2.82,1,8,.8],[6.07,2.77,1,8,.8]),r(0,2,[6.06,2.77,1,8,.8],[7.29,2.79,1,8.57,.8]),r(0,0,[7.28,2.92,.8,8.85,1],[7.61,2.92,.8,8.8,1]),a([0,7.6,3],[0,10.43,3],.1),a([-1.5,9.2,3],[1.5,9.2,3],.13,0),i(0,10.48,3,.2,.18,.2,6,6);for(let e of[-1,1]){let t=e*2.4;r(t,3,[5.37,.49,-3.5,-1.4,.22],[5.86,.46,-3.45,-1.45,.22]);for(let e=0;e<4;e++){let n=-5.5-e*1.19;a([t-.78,5.92,n],[t+.78,5.92,n],.115,0),a([t-.78,5.72,n+.22],[t+.78,5.72,n+.22],.16,10)}for(let t of[-8.5,.3]){let n=n=>[e*3.98,5.72+.31*Math.cos(n*Math.PI/6),t+.31*Math.sin(n*Math.PI/6)];for(let e=0;e<12;e++)a(n(e),n(e+1),.079,e%3?11:0)}}a([-.93,8.27,5],[.93,8.27,5],.18,0),a([0,7.6,5],[0,8.28,5],.12,3);let o=e.length/7;n([-27,0,-70],[27,0,-70],[27,0,16],[-27,0,16],9);let s=e.length/7;i(0,0,.82,1.13,1.16,2.78,7,24),i(0,1.03,-.21,.76,.53,1.64,3,14),a([0,.31,-1],[0,.85,-7.05],.46,0,.11),a([0,.83,-6.78],[0,2.08,-7.21],.26,1,.12),a([0,1.18,0],[0,1.91,0],.094);for(let e of[-1,1]){let t=.97*e;a([t,-1.48,-1.4],[t,-1.48,2.56],.056),a([t,-1.48,2.56],[t,-1.3,2.89],.056);for(let e of[-.6,1.85])a([t*.57,-.65,e],[t,-1.48,e],.057);a([0,.68,-5.22],[e*1.33,.68,-5.22],.12,3),i(e*1.33,.68,-5.22,.1,.11,.14,e<0?4:5,6)}return i(0,2.15,-7.21,.21,.19,.21,4,6),i(0,-.54,3.2,.24,.2,.24,6,6),n([-5.6,1.91,-5.6],[5.6,1.91,-5.6],[5.6,1.91,5.6],[-5.6,1.91,5.6],8),n([.24,-.03,-8],[.24,1.93,-8],[.24,1.93,-6.04],[.24,-.03,-6.04],8),{data:new Float32Array(e),split:s,hullCount:o}}var ve=`
float joint(float p,float width){
  float fw=max(.0001,fwidth(p));
  return (1.-smoothstep(width,width+.5*fw,abs(fract(p+.5)-.5)))*min(1.,width*3./fw);
}
// Five columns per letter, bottom row in the least significant bit.
float terminalSign(vec2 p){
  const int letters[35]=int[35](127,72,72,72,48, 0,65,127,65,0,
    127,73,73,73,65, 127,72,76,74,49, 0,0,0,0,0,
    0,33,127,1,0, 0,33,127,1,0);
  vec2 g=vec2((p.x+3.)*2.6,(p.y-6.65)*3.);
  if(g.x<0.||g.x>=41.||g.y<0.||g.y>=7.)return 0.;
  int col=int(g.x),x=col%6;
  if(x==5)return 0.;
  return float((letters[(col/6)*5+x]>>int(g.y))&1);
}
vec3 waterfront(float k,vec3 ambient,vec3 beam,float direct,float alt,float face){
  float day=sun.z,night=1.-day,y=world.y;
  vec2 p=wallUV;
  float weather=.76+.17*noise(world.xz*.37)+.10*noise(world.xz*3.7);
  float lit=visibility(world,1.)*max(0.,sin(alt));
  vec3 sky=ambient+vec3(.13,.16,.19)*day;
  vec3 top=sky+beam*lit*.68,side=sky*(.54+.28*face)+beam*direct*.57;
  vec3 warm=vec3(1.,.73,.41)*night;
  if(k>=36.){
    // Exposed rolled sections: seams, two rows of fasteners and a brighter
    // flange along each web. Integrate features under a pixel at distance.
    vec2 fw=max(fwidth(p),vec2(.0001));
    float grain=noise(p*vec2(2.,13.));
    if(k==41.){
      float row=floor(y/.58);
      vec2 masonry=vec2(p.x/1.36+.5*mod(row,2.),y/.58);
      float mortar=max(joint(masonry.x,.014),joint(masonry.y,.02));
      vec3 stone=mix(vec3(.53,.48,.43),vec3(.77,.72,.62),hash(floor(masonry)));
      return stone*side*(weather-.26*mortar)*(.46+.54*smoothstep(0.,5.,y))+warm*.05;
    }
    if(k==38.)return top*vec3(.25,.23,.22)*(.91-.36*joint(p.x/.52,.24));
    vec3 paint=mix(vec3(.109,.248,.337),vec3(.36,.535,.653),step(.5,mod(k,2.)));
    if(k==42.){
      float rib=joint(p.x/.74,.056);
      float lamp=exp(-.13*abs(y-16.))+exp(-.12*abs(95.-y));
      paint*=.82+.44*rib-.17*joint((p.x+.13)/.74,.08);
      paint+=vec3(.15,.23,.29)*lamp;
    }
    float edge=joint(p.y/.8,.055),plate=joint(p.x/3.,.008);
    float bolt=length((fract(p/vec2(.26,.8))-.5)*vec2(.26,.8));
    float rivet=(1.-smoothstep(.021,.032+.3*fw.x,bolt))*min(1.,.047/max(fw.x,fw.y));
    if(k==40.)paint=vec3(.545,.624,.665)*(.78+.23*joint(p.x/.34,.2));
    float wallLight=abs(dot(vec2(sin(facade.x),-cos(facade.x)),vec2(-cos(sun.y),sin(sun.y))));
    vec3 steel=paint*(ambient*(.92+.21*face)+beam*(.23*lit+wallLight*.57));
    float spot=exp(-abs(y-47.)*.29)+.72*exp(-abs(y-99.)*.28)+.47*exp(-abs(y-15.)*.18);
    return steel*(.73+.34*weather+.12*grain+.19*edge-.18*plate+.29*rivet)
      +warm*spot*(.18+.075*grain)+vec3(.044,.079,.119)*night;
  }
  if(k==22.)return vec3(.24,.25,.28)*weather*top;
  if(k==23.){
    float lane=joint((p.y+1.)/3.,.016)*smoothstep(.2,.24,fract(p.x/9.));
    return vec3(.225,.244,.262)*top*(weather+.58*lane);
  }
  if(k==24.)return vec3(.57,.55,.49)*weather*side;
  if(k==25.){
    float pools=pow(.5+.5*cos(p.x*.56),4.);
    return vec3(.42,.42,.39)*top*weather*(.92-.25*joint(p.x/.32,.04))+
      warm*(.05+.25*pools);
  }
  if(k==26.){
    float run=dot(world.xz,vec2(cos(facade.x),sin(facade.x)));
    float pane=hash(vec2(floor(run/1.45),17.));
    float bar=max(joint(run/1.45,.036),joint((y-2.5)/2.88,.022));
    vec3 glass=mix(vec3(.075,.14,.17),vec3(.32,.51,.61),smoothstep(2.,8.,y))*day;
    glass+=warm*(.56+.44*pane)*(.55+.45*smoothstep(2.6,5.,y));
    return mix(glass*(.68+.47*pane),.79*side,bar);
  }
  if(k==27.){
    float rib=joint(p.x/.71,.03),seam=joint(p.y/3.6,.016);
    return vec3(.71,.77,.8)*top*weather*(1.-.24*rib-.19*seam)+warm*.055;
  }
  if(k==28.){
    vec3 enamel=vec3(.99,.72,.19)*(.45+.46*day+.12*direct)*(.8+.2*weather);
    return mix(enamel,vec3(.035,.06,.09),terminalSign(vec2(p.x,y)));
  }
  if(k==29.)return .89*side+warm*.21;
  if(k==30.)return vec3(.185,.175,.165)*side*weather*(.45+.55*smoothstep(.4,1.2,y));
  if(k==31.)return vec3(.96,.61,.12)*sky+warm*.39;
  if(k==35.){
    vec3 leaf=vec3(world.xz,y);
    float clump=noise(leaf.xy*1.6+y);
    float fleck=hash(floor(leaf.xy*5.7)+floor(y*6.));
    vec3 green=mix(vec3(.105,.181,.092),vec3(.35,.446,.17),.58*clump+.42*fleck);
    return green*(sky+beam*lit)*(.33+.71*smoothstep(3.,9.,y))+warm*.047*clump;
  }
  float lamp=pow(.5+.5*cos(p.x*.2618),4.);
  if(k==32.){
    float wet=smoothstep(.45,1.66,y+.23*noise(vec2(p.x*2.,y)));
    float jointing=joint(p.x/3.6,.018);
    return mix(vec3(.08,.12,.1),vec3(.54,.5,.43),wet)*side*weather*(1.-.45*jointing)+warm*.12*lamp;
  }
  if(k==33.){
    float tile=max(joint(p.x/2.4,.015),joint(p.y/1.4,.027));
    float shade=smoothstep(-1.5,1.,p.y);
    return top*vec3(.54,.51,.46)*weather*(1.-.19*tile)*(.48+.52*shade)
      +warm*lamp*.43*exp(-.075*(p.y-6.)*(p.y-6.));
  }
  float rib=joint(p.x/2.6,.04);
  float edge=smoothstep(10.7,10.96,y);
  return side*mix(vec3(.18,.23,.24),vec3(.64,.62,.57),edge)*weather*(1.+rib*.24)
    +warm*(.04+.19*lamp);
}
`,ye=`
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
`,be=`#version 300 es
out vec2 uv;
void main(){
  uv=vec2((gl_VertexID<<1)&2, gl_VertexID&2);
  gl_Position=vec4(uv*2.-1.,0.,1.);
}`,xe=`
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
}`,Se=`#version 300 es
layout(location=0) in vec3 pos;
layout(location=1) in vec2 texcoord;
layout(location=2) in vec4 wall;
layout(location=3) in float accessToSky;
layout(location=4) in vec2 architecture;
invariant gl_Position;
out vec2 bays;
uniform vec4 region;
${xe}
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
}`,Ce=`#version 300 es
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
`,we=Ce+`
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
}`,Te=`
vec3 solar(vec3 pos){
  vec3 p=pos-vec3(-900,100,920);
  vec2 axis=vec2(-cos(sun.y),sin(sun.y));
  float horizontal=dot(p.xz,axis);
  float a=radians(sun.x);
  return vec3(dot(p.xz,vec2(axis.y,-axis.x))/1680.,
    (p.y*cos(a)-horizontal*sin(a))/1450.,
    -(horizontal*cos(a)+p.y*sin(a))/2400.);
}`,Ee=`#version 300 es
layout(location=0) in vec3 pos;
uniform vec4 sun;
`+Te+`
void main(){gl_Position=vec4(solar(pos),1.);}`,De=Ce+Te+`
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
${ye}
${ve}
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
}`,Oe=Ce+Te+`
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
}`,ke=`#version 300 es
layout(location=0) in vec3 pos;
layout(location=1) in vec3 normal;
layout(location=2) in float material;
${xe}
uniform vec4 tile, pose;
uniform bool mirrored;
out vec3 local, surface, projection;
flat out int part;
void main(){
  float s=sin(pose.w),c=cos(pose.w);
  mat2 turn=mat2(c,-s,s,c);
  vec2 offset=turn*pos.xz;
  projection=projectPoint(pose.xyz+vec3(offset.x,mirrored?-pos.y:pos.y,offset.y));
  float depth=projection.z;
  gl_Position=vec4((projection.xy-tile.xy*depth)*2./tile.zw-depth,depth-100.,depth);
  part=int(material);
  surface=normal;
  surface.xz=turn*normal.xz;
  local=pos;
}`,Ae=`#version 300 es
precision highp float;
uniform highp sampler2D cityDepth;
uniform vec4 camera,sun;
uniform float time, speed, cityBase;
uniform vec4 wake;
in vec3 local, surface, projection;
flat in int part;
out vec4 color;
void main(){
  vec2 uv=projection.xy/projection.z;
  uv.y=(uv.y-cityBase)/(1.-cityBase);
  if(uv.y>0. && texture(cityDepth,uv).r<gl_FragCoord.z)discard;
  float day=sun.z;
  if(part==9){
    // The two hulls throw bow waves before the propeller wash begins.
    // Bend the wake along the observed stern path and advect foam aft.
    float aft=-local.z-11.,edge=abs(local.x);
    vec3 bend=clamp(vec3(aft/15.)-vec3(0.,1.,2.),0.,1.);
    float lateral=local.x-dot(bend,wake.xyz-vec3(0.,wake.xy));
    float wash=abs(lateral),drive=smoothstep(.4,6.,speed);
    float travel=aft-time*3.8;
    float chop=sin(2.1*travel+sin(lateral*1.7))+.6*sin(4.1*lateral+.8*travel);
    float bow=13.-local.z;
    float crest=abs(edge-(3.2+.21*max(0.,bow)+.14*chop));
    float spray=exp(-crest*crest*2.4)*smoothstep(-1.,2.,bow)*(1.-smoothstep(4.,26.,bow));
    float reach=min(wake.w,12.+51.*drive);
    float trail=smoothstep(-3.,2.,aft)*(1.-smoothstep(.12*reach,max(1.,reach),aft));
    float spread=max(aft,0.);
    float ridge=abs(wash-(3.4+.29*spread+.28*chop));
    float jets=abs(wash-3.05-.44*chop)/(1.1+.064*spread);
    float churn=.5+.25*chop+.23*sin(5.*travel+cos(lateral*3.8));
    float bubbles=exp(-jets*jets)*(.46+.54*churn);
    float waves=exp(-ridge*ridge*.72)*(.57+.39*churn);
    float foam=sqrt(drive)*(.7*spray+trail*(waves+bubbles));
    float shade=(1.-smoothstep(3.,7.,edge+.36*chop))*(1.-smoothstep(11.,15.,abs(local.z)));
    vec3 tint=mix(vec3(.24,.37,.49)+sun.w*.12,vec3(.83,.93,.99),day);
    float alpha=clamp(.51*shade+foam,0.,.96);
    color=vec4((vec3(.013,.029,.045)*shade+min(foam,.96)*tint),alpha);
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
  if(part==11)paint=vec3(1.,.29,.05);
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
    float sky=clamp(.43+N.y+.18*sin((local.x+local.z)*1.8),.0,1.);
    vec3 glass=vec3(.036,.091,.147)+vec3(.18,.26,.34)*sky;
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
}`,je=`#version 300 es
precision highp float;
uniform sampler2D model;
uniform vec2 size;
uniform vec2 offset;
uniform float opacity;
uniform vec4 river; // projected metre in patch coordinates, night, wave time
in vec2 uv;
out vec4 color;
void main(){
  vec2 margin=.5/vec2(textureSize(model,0));
  vec2 p=clamp(uv*size,margin,size-margin);
  vec2 d=offset;
  vec4 paint=.25*(texture(model,p+d)+texture(model,p-d)+
    texture(model,p+vec2(d.x,-d.y))+texture(model,p+vec2(-d.x,d.y)));
  if(river.y>0.){
    // The upper tile contains the same lit ferry mirrored across y=0.
    // Break the image in narrow, irregular bands at the scale of the hull.
    vec2 m=uv/river.xy;
    float phase=m.y*6.7+sin(m.x*1.3+river.w);
    float chop=sin(phase+river.w*2.9)+.53*sin(phase*2.24-river.w*2.);
    vec2 q=uv+vec2(chop*.52,sin(phase*.66)+chop*1.34)*river.xy;
    if(all(greaterThan(q,vec2(.0)))&&all(lessThan(q,vec2(1.)))){
      vec4 reflected=texture(model,clamp(q*size,margin,size-margin)+vec2(0.,size.y));
      float strength=(1.-paint.a)*(.35+.27*river.z)*(.85+.12*chop);
      paint+=reflected*strength;
    }
  }
  color=paint*opacity;
}`,Me=[0,0,1,1],Ne=1024,Pe=512;function Fe(e,t,n,r,i,a){let[o,s,c,l]=t,[u,d,f,p]=r,m=Math.sin(o-e.yaw),h=Math.cos(o-e.yaw),g=e.x-n[0],_=e.z-n[2],v=e.h-n[1],y=Math.sin(n[3]),b=Math.cos(n[3]),x=_*Math.sin(o)-g*Math.cos(o),S=x*b+v*y;if(S<65)return;let C=g*Math.sin(o)+_*Math.cos(o),w=i,T=0,E=a,D=0;function O(e,t,n,r,o){for(let g of[-e,e])for(let e of[t,n])for(let t of[r,o]){let n=x-g*h+e*m,r=Math.max(50,n*b+(v+t)*y),o=(.5+s*(C+g*m+e*h)/r-u)*i/f,_=(l+c*((v+t)*b-n*y)/r-d)*a/p;w=Math.min(w,Math.floor(o)-1),T=Math.max(T,Math.ceil(o)+1),E=Math.min(E,Math.floor(_)-1),D=Math.max(D,Math.ceil(_)+1)}}if(e.air)O(6,-8,6,-2,3);else{O(7,-16,16,-15,11);let t=e.wake?.[3]??0;O(Math.min(27,14+.29*t),-Math.max(16,11+t),16,0,0)}if(w=Math.max(w,0),T=Math.min(i,T),E=Math.max(E,0),D=Math.min(a,D),!(w>=T||E>=D))return{rect:[w,E,T-w,D-E],depth:S,v:e}}function Ie(e,t){let n=_e(),r=e.createVertexArray(),i=e.createFramebuffer();e.bindVertexArray(r),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,n.data,e.STATIC_DRAW);for(let[t,n,r]of[[0,3,0],[1,3,3],[2,1,6]])e.enableVertexAttribArray(t),e.vertexAttribPointer(t,n,e.FLOAT,!1,28,r*4);e.bindVertexArray(null);let a=e.TEXTURE_2D;e.activeTexture(e.TEXTURE7);let o=e.createTexture();e.bindTexture(a,o),e.texStorage2D(a,1,e.RGBA8,Ne,Pe),e.texParameteri(a,e.TEXTURE_MIN_FILTER,e.LINEAR),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,i),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,a,o,0);let s=e.createRenderbuffer();e.bindRenderbuffer(e.RENDERBUFFER,s),e.renderbufferStorage(e.RENDERBUFFER,e.DEPTH_COMPONENT24,Ne,Pe),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.RENDERBUFFER,s),e.bindFramebuffer(e.FRAMEBUFFER,null);let c=t(ke,Ae),l=t(be,je),u=t=>e.getUniformLocation(c,t),d=u(`tile`),f=u(`pose`),p=u(`speed`),m=u(`time`),h=u(`camera`),g=u(`sun`),_=u(`observer`),v=u(`cityBase`),y=u(`wake`),b=u(`mirrored`),x=e.getUniformLocation(l,`size`),S=e.getUniformLocation(l,`opacity`),C=e.getUniformLocation(l,`offset`),w=e.getUniformLocation(l,`river`);return e.useProgram(c),e.uniform1i(u(`cityDepth`),6),e.useProgram(l),e.uniform1i(e.getUniformLocation(l,`model`),7),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA),(t,a,o,s,u,T,E,D,O=Me)=>{let k=t.map(e=>Fe(e,a,o,O,E,D)).filter(e=>e!==void 0).sort((e,t)=>t.depth-e.depth);for(let{rect:t,v:A,depth:j}of k){let[k,M,N,P]=t,F=A.air?1:2,I=Math.min(Ne,4*N),L=Math.min(Pe/F,4*P);e.bindFramebuffer(e.FRAMEBUFFER,i),e.viewport(0,0,I,L),e.enable(e.SCISSOR_TEST),e.scissor(0,0,I,F*L),e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT),e.disable(e.SCISSOR_TEST),e.enable(e.DEPTH_TEST),e.enable(e.BLEND),e.useProgram(c),e.uniform4fv(h,a),e.uniform4fv(_,o),e.uniform1f(v,s),e.uniform4fv(g,u),e.uniform4f(d,O[0]+k/E*O[2],O[1]+M/D*O[3],N/E*O[2],P/D*O[3]),e.uniform4f(f,A.x,A.h,A.z,A.yaw),e.uniform1f(p,A.speed),A.wake&&e.uniform4fv(y,A.wake),e.uniform1f(m,T),e.bindVertexArray(r),A.air||(e.viewport(0,L,I,L),e.uniform1i(b,1),e.drawArrays(e.TRIANGLES,0,n.hullCount),e.viewport(0,0,I,L)),e.uniform1i(b,0);let R=A.air?n.split:0;e.drawArrays(e.TRIANGLES,R,A.air?n.data.length/7-R:n.split),e.bindVertexArray(null),e.disable(e.DEPTH_TEST),e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(k,M,N,P),e.useProgram(l),e.uniform2f(x,I/Ne,L/Pe),e.uniform1f(S,A.alpha),e.uniform4f(w,a[1]*E/(j*O[2]*N),A.air?0:a[2]*D/(j*O[3]*P),1-u[2],T),e.uniform2f(C,I>2*N?I/(4*N*Ne):0,L>2*P?L/(4*P*Pe):0),e.drawArrays(e.TRIANGLES,0,3),e.disable(e.BLEND)}return e.viewport(0,0,E,D),k.map(e=>e.rect)}}var Le={1000005:0,1000006:44,1083346:37,1000867:48,1000868:39,1000830:49,1000871:30,1000874:52,1001007:51,1001004:50,1001018:5,1090257:55,1088795:15,1088797:35,1001162:40,1090562:57,1087485:58,1001677:19,1001389:41,1087763:18,1090115:16,1089428:15,1001021:19,1001137:56,1001394:11,1083349:61,1083350:61,1001674:26},Re={0:{2:43},37:{0:38},41:{3:62},44:{0:45},60:{0:59}};function ze(e){let t=[],n=45,r=()=>(n=Math.imul(n,1664525)+1013904223>>>0)/4294967296,i=0,a=0,o=e.map(([e,t,n,r,i,a])=>({bin:e,x:t,z:n,h:r,r:Math.sqrt(i*a)*.5})),s=[];function c(e,t,n,r,i){let a=0;for(let o of s){let s=o.h-n;if(s<=0)continue;let c=o.x-e,l=o.z-t,u=c*r+l*i;if(u<=0)continue;let d=Math.sqrt(c*c+l*l),f=Math.max(1,d-o.r),p=s/Math.sqrt(s*s+f*f);a+=u/d*Math.min(1,o.r/d)*p}return .36+.64*Math.exp(-.54*a)}function l(e,t,n){let r=e===39?4.25/3:e===0||e===43?3.05:e===44||e===45?2.82:e===47?1.52:e===48?1.43:e===61?3.18:e===60||e===59?2.25:[5,6,8,11,20,25,26,30,36,40,49,51,56,62].includes(e)?2.4+n%1*.86:1.33+n%1*.58;return Math.max(1,Math.round(t/r))}function u(e,t){let n=e===39?3.88:e===0||e===43?4.06:e===44||e===45?3.93:e===47||e===48?4.12:e===55||e===61?3.36:e===60||e===59?5.1:3.45+t%1*.66;return Math.max(1,Math.round(a/n))/Math.max(1,a)}function d(e,n,r,o,s,d,f,p,m=d,h=-1){let g=Math.hypot(o-e,s-n),_=Math.atan2(s-n,o-e),v=Re[i]?.[h]??i,y=v>=37?1:Math.min(1,g/(i<3?64:40)),b=v>=37?1:Math.min(1,Math.max(a,1)/(i<3?138:88)),x=(s-n)/g,S=(e-o)/g,C=f<=3?l(v,g,p):0,w=f<=3?u(v,p):0,T=f<=3?[c(e,n,r,x,S),c(o,s,r,x,S),c(o,s,m,x,S),c(e,n,d,x,S)]:null;for(let i of[0,1,2,0,2,3]){let c=i===1||i===2,l=i<2?r:c?m:d,u=.5+(c?.5:-.5)*y,h=f===9?1-l/16:(a-l)*b/Math.max(1,a);t.push(c?o:e,l,c?s:n,u,h,_,f,p,v,T?.[i]??1,c?C:0,l*w)}}function f(e,n,r,i,a,o,s,c,l){let u=Math.cos(s),f=Math.sin(s),p=[-1,1,1,-1].map((t,n)=>e+(t*i*u-(n<2?-1:1)*a*f)/2),m=[-1,1,1,-1].map((e,t)=>n+(e*i*f+(t<2?-1:1)*a*u)/2);for(let e=0;e<4;e++)d(p[e],m[e],r,p[(e+1)%4],m[(e+1)%4],o,c,l,o,e);for(let e of[0,1,2,0,2,3])t.push(p[e],o,m[e],0,0,0,4,l,0,1,0,0)}for(let n of e){let[e,c,l,u,p,m,h,g,_]=n,v=r()*100,y=h*.001,b=u+_;if(e===1087760)continue;s=o.filter(t=>t.bin!==e&&(t.x-c)**2+(t.z-l)**2<190**2);let x=g<1950,S=x?[5,8,11,6,20,25,30]:g<1980?[9,1,3,7,8,19,26,29,36]:[15,4,7,12,3,16,17,18,35];i=Le[e]??S[e%S.length],x&&b<38&&!Le[e]&&(i=e%2?11:5),a=b;let C=(e,t,n,r)=>f(c,l,e,p*n,m*n,t,y,r,v),w=(e,t,n,r,i,a,o)=>f(c+e*Math.cos(y)-t*Math.sin(y),l+e*Math.sin(y)+t*Math.cos(y),n,r,i,a,y,o,v),T=(e,t,n=b)=>{for(let i=0;i<8;i++){let a=(r()-.5)*e,o=(r()-.5)*t,s=n+1+r()*3;w(a,o,n,1+r()*3,2+r()*2,s,4),i%3==0&&w(a,o,s,.32,.32,s+2+i,6)}};function E(e,n,r,i,a){let o=Math.cos(y),s=Math.sin(y),u=(e,t)=>c+o*e-s*t,f=(e,t)=>l+s*e+o*t,p=Math.max(2,Math.round((a?i:r)/(a?2.35:2.96))),m=Math.max(1,Math.round((n-e)/(a?3.76:3.55)));for(let o=0;o<4;o++){let s=o%2?i:r,c=(e,t)=>[e,r/2+t,-e,-r/2-t][o],l=(e,t)=>[-i/2-t,e,i/2+t,-e][o],h=(e,t)=>[u(c(e,t),l(e,t)),f(c(e,t),l(e,t))],g=s/2;if(!(a?o===1:o===2||o===3)){let[t,r]=h(-g,0),[i,a]=h(g,0);d(t,r,e,i,a,n,0,v);continue}let _=o===(a?1:2)?p:Math.max(2,Math.round(s/2.9)),b=(s-1.1)/_,x=(n-e)/m,S=a?.34:.27;function C(n,r,i,o,s,c,l){let[u,d]=h(n,r),[f,p]=h(i,o),m=Math.atan2(p-d,f-u);for(let r of[0,1,2,0,2,3]){let o=r===1||r===2,h=r<2?s:c;t.push(o?f:u,h,o?p:d,((o?i:n)+g-.55)/b,(h-e)/x,m,l,v+e,a?51:30,1,0,0)}}C(-g,-S,g,-S,e,n,14);for(let t=0;t<=_;t++){let r=-g+.55+t*b,i=b*(a?.18:.239),o=t?r-i:-g,s=t===_?g:r+i,c=t%3==0?.16:.045;C(o,-S,o,c,e,n,16),C(o,c,s,c,e,n,15),C(s,c,s,-S,e,n,16)}for(let r=0;r<=m;r++){let i=e+r*x,o=r?i-x*.18:e,s=r===m?n:i+x*.24;C(-g,0,g,0,o,s,a?17:15),!a&&r<m&&(C(-g,.075,g,.075,s-.105,s,15),C(-g,.076,g,.076,s-.14,s-.105,16));for(let r of[o,s])if(!(r===e||r===n))for(let e of[0,1,2,0,2,3]){let[n,i]=h(e===1||e===2?g:-g,e<2?0:-S);t.push(n,r,i,0,0,y,r===o?16:15,v,30,1,0,0)}}}for(let e of[0,1,2,0,2,3]){let a=(e===1||e===2?1:-1)*r/2,o=(e<2?-1:1)*i/2;t.push(u(a,o),n,f(a,o),0,0,0,4,v,0,1,0,0)}for(let[e,t,a,o]of[[-1.06,-.79,.44,17],[-.79,-.2,.74,15],[-.2,.14,1.08,12]])w(0,0,n+e,r+a,i+a,n+t,o)}function D(e,t,n){w(e,t,n,4.5,3.4,n+.38,4),w(e,t,n+.38,4,3,n+2.3,13),w(e,t,n+2.3,4.25,3.23,n+2.55,15);for(let r of[-1,1])w(e+r,t,n+2.55,1.45,1.45,n+3.1,17),w(e+r,t,n+3.1,1.58,1.58,n+3.25,4)}if(e===1085792||e===1000003){i=42;let t=e===1085792?124:78;f(c,l,0,72,t,5,0,4,v),f(c,l,5,57,t,16,0,11,v),f(c,l,16,61,t+3,18,0,10,v),f(c,l,18,49,t-19,22,0,4,v);for(let e=-t/2;e<=t/2;e+=13)f(c+29,l+e,3,3,2,17,0,10,v);continue}if(e===1090548||e===1090738){i=60,C(0,b,.99,2),C(b*.37,b*.4,1.015,4),C(b-.8,b,1.012,12);for(let e of[-1,1])for(let t=0;t<=9;t++)w(e*p*.498,m*(t/9-.5),1,.8,.8,b,12);w(p*.51,0,3,5,m+5,4.3,4),w(p*.53,0,5.5,.25,m+5,5.8,12);for(let e=-m/2;e<=m/2;e+=3.2)w(p*.527,e,-1,1.2,1.2,4,10),w(p*.53,e,4,.26,.26,5.7,4);w(0,0,b,p*.62,m*.58,b+1.1,4);for(let e=-3;e<4;e++)w(e*6,4,b,5,6,b+2+e%2,4);T(p*.76,m*.62);continue}if(e===1088469){C(0,57,1,4);let e=(e,t,n)=>[c+t*Math.cos(y+e*Math.PI/4),n,l+t*Math.sin(y+e*Math.PI/4)];for(let n=0;n<8;n++)for(let r of[n,n+1,n+2]){let i=r%2;t.push(...i?e(r,45,57):e(r,32,417),(r-n)*.5,i,y+(n+1)*Math.PI/4+Math.PI/2,3,v,34,1,(r-n)*20,i?0:87)}C(416,420,.66,4),C(420,429,.36,4);function n(e,n,r,i,a,o=24){let s=(e,t,n)=>{let r=e*2*Math.PI/o;return[c+n*Math.cos(r),t,l+n*Math.sin(r)]};for(let c=0;c<o;c++){let l=(c+.5)*2*Math.PI/o+Math.PI/2,u=[s(c,e,r),s(c+1,e,r),s(c+1,n,i),s(c,n,i)];for(let e of[0,1,2,0,2,3])t.push(...u[e],0,0,l,a,v,0,1,0,0)}}for(let e of[420,424,429])n(e,e+.87,15.9,15.9,4,40),n(e+.87,e+1.19,16,16,5,40),n(e+1.19,e+1.21,16,9,4,40);for(let[e,t,r,i,a]of[[429,437,3.4,2.45,4],[437,458,2.45,1.75,4],[458,492,1.75,1.14,6],[492,526,1.14,.86,5],[526,540,.86,.52,6],[540,542,.72,.72,7],[542,543,.72,0,7]])n(e,t,r,i,a);for(let e=444;e<535;e+=14){let t=2.7-(e-444)*.017;n(e,e+1.1,t,t,4,16)}for(let e of[-1,1])for(let n of[0,1,2,0,2,3])t.push(c+(n<2?e*14:0)+(n===1||n===2?.42:0),n<2?430:479,l,0,0,0,4,v,0,1,0,0);continue}if(e===1083346){f(c,l,0,86,61,b,y,1,v),i=2,w(0,-30.6,0,86,.3,58,1);for(let e=0;e<=7;e++)w(-43,-30.5+e*61/7,1,1.55,.94,b,21),w(-43.78,-30.5+e*61/7,1,.1,.71,b-.4,21);for(let e=0;e<=10;e++)w(-43+e*8.6,-30.7,1,.94,1.42,b,21),w(-43+e*8.6,-31.44,1,.71,.11,b-.4,21);for(let[e,t,n,r]of[[10.92,.32,.48,17],[9.02,.25,.6,21],[3.16,.38,.54,21],[1.3,.32,.82,17]])w(0,0,b-e,86+n,61+n,b-e+t,r);w(0,0,b-1,87,62,b+.5,12),w(0,0,b+.5,87.34,62.34,b+.72,21),w(-2,2,b,48,31,b+4,4),w(-7,6,b+4,17,23,b+7,4);for(let e=-3;e<=3;e++)D(e*6,-9,b+4);for(let e=0;e<40;e++)r();i=46,a=54;let e=t.length;w(-4,-58,0,38,49,54,1);for(let n=e;n<t.length;n+=12){let e=9*(t[n+1]/54-1);t[n]+=e*Math.cos(y),t[n+2]+=e*Math.sin(y)}w(-4,-57,54,35,47,55,12),w(-4,-57,55,20,24,58,4);continue}if(e===1000005){C(0,78,1.05,1),C(78,85,1.06,4),C(85,b-6,.9,1),C(b-6,b,.98,1),C(b,b+6,.48,4);for(let e=-4;e<=4;e++)f(c+e*3,l-4,b+6,1.4,5,b+8,y,4,v);T(38,26,b+6);continue}if(e===1000867){for(let e=0;e<8;e++){let n=y+(e-.5)*Math.PI/4,r=n+Math.PI/4,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),u=Math.sin(r);i=48,d(c+a*30,l+o*30,0,c+s*30,l+u*30,b,2,v);for(let[e,n]of[[c,l],[c+a*30,l+o*30],[c+s*30,l+u*30]])t.push(e,b,n,0,0,0,4,v,0,1,0,0);let p=(n+r)/2,m=(e,t,n,r,i,a)=>f(c+Math.cos(p)*i-Math.sin(p)*e,l+Math.sin(p)*i+Math.cos(p)*e,t,.55,n,r,p,a,v);if(m(0,b-.68,23,b+.26,27.84,12),e%2){for(let e of[-1,1])m(e*10.95,0,.48,b,27.85,4);continue}i=47;let h=(n+r)/2;for(let e=0;e<4;e++){let t=e===0?0:b-68+e*16,n=15-e*3,r=28.4+(3-e)*.32,i=c+Math.cos(h)*r,a=l+Math.sin(h)*r,o=b-52+e*16;f(i,a,t,2,n*2,o,h,1,v),m(0,o-.46,n*2+.36,o+.18,r+1.08,12);for(let e of[-1,1])m(e*(n-.38),t,.66,o,r+1,12)}}C(b,b+1,.54,4),C(b+1,b+3.5,.39,13);for(let e=-1;e<=1;e++)D(e*5,0,b+3.5);continue}if(e===1000830||e===1001007){let n=e===1001007,r=n?b-15:b,i=n?[.53,.66,.79,.89,.95,.98,1]:[.4,.53,.86,.94,.98,1],a=0;for(let[e,t]of i.entries()){let i=(n?[64,44,33,27,19,13,8]:[58,43,31,28,24,21])[e],o=r*t;n?E(a,o,i,Math.min(m,i),!0):(f(c,l,a,i,Math.min(m,i),o,y,0,v),C(o-.7,o,i/p+.015,12)),a=o}if(n){let e=[[0,3.7],[4,3.7],[6,2.75],[10,1.9],[15,.72]];for(let n=0;n<8;n++){let i=y+n*Math.PI/4;for(let n=1;n<e.length;n++)for(let a of[0,1,2,0,2,3]){let[o,s]=e[a<2?n-1:n],u=i+(a===1||a===2?Math.PI/4:0);t.push(c+Math.cos(u)*s,r+o,l+Math.sin(u)*s,0,0,i+5*Math.PI/8,n===1?18:15,v,51,1,0,0)}w(3.7*Math.cos(i),3.7*Math.sin(i),r,.38,.38,r+4.4,12)}for(let[e,t,n]of[[15,19,1.5],[19,24,.86],[24,35,.46]])w(0,0,r+e,n,n,r+t,4);continue}for(let e=0;e<4;e++)C(r+1.4*e,r+1.4*(e+1),.11-e*.011,4);C(r,r+10,.009,6);continue}if(e===1001004){C(0,b-20,.94,19);for(let e of[-9,-7,-5,-3,3,5,7,9])w(e*p*.046,m*.47,0,.79,.96,b-20,15),w(-p*.47,e*m*.046,0,.96,.79,b-20,15);for(let e of[-.45,.45])for(let t of[-.45,.45])w(e*p,t*m,0,3,3,b-18,12);C(b-21,b-18,.99,12);for(let e=0;e<4;e++){let n=(e,t)=>{let n=(e===1||e===2?1:-1)*p*t/2,r=(e<2?-1:1)*m*t/2;return[c+n*Math.cos(y)-r*Math.sin(y),l+n*Math.sin(y)+r*Math.cos(y)]};for(let r of[0,1,2,0,2,3]){let i=r===1||r===2,[a,o]=n(i?(e+1)%4:e,r<2?.97:.41);t.push(a,r<2?b-18:b,o,+!!i,r<2?0:1,y+e*Math.PI/2,20,v,50,1,0,0)}}C(b,b+2,.42,13);for(let e of[-6,6])D(e,0,b+2);C(b+2,b+9,.033,8);continue}if(e===1000871){let e=[0,.46,.55,.63,.7,.77,.85,.94,1];for(let t=1;t<e.length;t++){let n=b*e[t-1],r=b*e[t],i=1.11-.105*t;E(n,r,p*i,m*i,!1);for(let e of[-1,1])for(let t of[-1,1])w(e*(p*i/2-.46),t*(m*i/2-.46),n,1.26,1.26,r-.8,12)}w(0,0,b,11,6,b+3,13),w(0,0,b+3,11.4,6.4,b+3.36,15);for(let e of[-1,1])D(e*2.55,0,b+3.36);continue}if(e===1000874){let e=25.823,t=16.488;for(let n=0;n<4;n++){let r=.015+n*Math.PI/2,a=Math.cos(r),o=Math.sin(r),s=c+a*e,u=l+o*e;i=n%2?54:52,d(s+o*t,u-a*t,0,s-o*t,u+a*t,b,2,v),i=53,d(s-o*t,u+a*t,0,c+a*t-o*e,l+o*t+a*e,b,2,v);for(let e of[-1,1])f(s+e*o*t,u-e*a*t,0,.18,.18,b+.18,r,13,v)}C(b-.5,b+.22,.63,4),C(b,b+10.7,.47,13),C(b+10.7,b+11.1,.475,4);for(let e=-4;e<=4;e++)w(e*3,0,b,.21,m*.47+.22,b+11.1,4),w(0,e*3,b,p*.47+.2,.25,b+11.1,4);for(let e=-2;e<=2;e++)D(e*5,1,b+11.1);for(let e of[-1,1])for(let t=1;t<=3;t++)w(0,e*m*.235,b+t*2.8,p*.47,.45,b+t*2.8+.18,4);for(let e=0;e<40;e++)r();continue}if(e===1090257){C(0,b-8,1,2);for(let e=48;e<b-9;e+=3.36)w(p*.43,-m*.45,e,8.7,5.4,e+.45,12);for(let e of[-1,1])w(6,e*(m*.5+.45),0,1.4,1.1,b-2,12);C(b-8,b,.8,2),C(b,b+4,.44,4);for(let e=-2;e<=2;e++)f(c+e*2,l,b+4,.75,1.8,b+6+(e+2)%3,y,4,v);continue}if(e===1001162){for(let e of[-1,0,1]){let t=b-7*Math.abs(e);w(e*23,Math.abs(e)*4,0,22,m,t,1),w(e*23,Math.abs(e)*4,t-.9,22.7,m+1,t,12),w(e*23,Math.abs(e)*4,t,14,18,t+4,4)}i=3,w(0,6,0,54,m,b-9,2),T(17,19);continue}if(e===1090562||e===1001389){C(0,b,1,2),C(b,b+9,.79,4);for(let e=-3;e<=3;e++)w(e*5,3,b+8,3,8,b+10+e*e%4,4);e===1001389&&w(18,-20,b-3,19,7,b+12,12);continue}if(e===1001394){C(0,b-57,1,0),C(b-58,b-55,1.03,12);for(let e=0;e<5;e++){let t=b-55+10*e;f(c,l,t,41-e*7,41-e*7,t+10,y,0,v),f(c,l,t+9,43-e*7,43-e*7,t+10.5,y,12,v)}C(b-5,b+5,.05,10),C(b+5,b+10,.02,5);continue}if(e===1087485){for(let e=0;e<4;e++){let n=y+e*Math.PI/2,r=Math.cos(n),i=Math.sin(n),a=(t,n)=>{let a=2.1*Math.sin(Math.PI*t)*Math.sin(27*t+2*Math.sin(14*n)+e),o=1-.12*n,s=(t-.5)*(e%2?m:p)*o,u=-(e%2?p:m)*o/2-a;return[c+r*s-i*u,b*n,l+i*s+r*u]};for(let n=0;n<16;n++)for(let r=0;r<22;r++){let i=n/16,o=r/22,s=(n+1)/16,c=(r+1)/22,l=[a(i,o),a(s,o),a(s,c),a(i,c)],u=Math.atan2(l[1][2]-l[0][2],l[1][0]-l[0][0]);for(let n of[0,1,2,0,2,3])t.push(...l[n],n===1||n===2?s:i,1-(n<2?o:c),u,2,v,58,.65+.35*o,(n===1||n===2?s:i)*Math.round((e%2?m:p)/1.6),(n<2?o:c)*Math.round(b/3.35))}}C(b,b+.8,.88,12),C(b,b+4,.38,4),T(42,34);continue}let[O,k,A,j]=[n[9]/20,n[10]/20,n[11]/20,n[12]/20],M=n[13],N=14+M;if(!M)throw Error(`Missing footprint for `+e);let P=e=>c+n[N+2*e]/20,F=e=>l+n[N+2*e+1]/20,I=x&&b>75,L=I?b*.54:b,R=x?0:g<1980?1:2,z=0;for(let t=0;t<M;t++){let r=z+n[14+t];for(let t=z;t<r;t++){let n=t+1<r?t+1:z,i=P(t),a=F(t),o=P(n)-i,s=F(n)-a;if(d(i,a,0,P(n),F(n),L,R,v),e===1000868){let e=Math.hypot(o,s),t=Math.atan2(s,o),n=Math.max(1,Math.round(e/4.25)),r=(n,r,c,l,u)=>f(i+n*o+.13*s/e,a+n*s-.13*o/e,r,c,.5,l,t,u,v);for(let e=0;e<n;e++)r(e/n,6,.24,L,12);r(.5,5.55,e,6.1,12),r(.5,L-3.4,e,L-2.9,4),r(.5,L-.7,e,L+.38,12)}}z=r}for(let e=N+z*2;e<n.length;e++){let r=n[e];t.push(P(r),L,F(r),0,0,0,4,v,0,1,0,0)}let B=(e,t,n,r)=>w(O,k,e,A*n,j*n,t,r);if(I){if(B(L,b*.73,.81,0),B(b*.73,b*.92,.58,0),B(b*.92,b*.97,.46,0),B(b*.97,b,.32,4),b>180){let t=e===1001018,n=t?2.3:1.6;for(let e=0;e<10;e++)B(b+e*n,b+(e+1)*n,.31-e*.028,t?8:12);B(b+n*10,b+n*10+11,.019,6)}}else b>80&&B(b,b+2,.68,4);if(b>22&&(!x||b<75)){let e=3+r()*6;if(B(b,b+e,.46,4),b>60){for(let e=0;e<4;e++)w(O+(r()-.5)*A*.58,k+(r()-.5)*j*.58,b,Math.min(3+r()*5,A*.4),Math.min(5,j*.4),b+r()*8,4);if(r()>.53){let t=b+e+r()*11;B(b,t,.015,4),B(t,t+1.2,.022,7)}}}}s=[];for(let e=0;e<700;e++){let t=-7800+r()*900,n=e*11-5990;a=15+r()**3*38+12*Math.sin(e*.4),i=8;let o=16+r()*10;d(t+19,n-o,-12,t+19,n+o,a,0,e)}function p(e,n,r,i,a){let o=[e,n,r,i],s=Math.atan2(n[2]-e[2],n[0]-e[0]);for(let e of[0,1,2,0,2,3]){let[n,r,i,c,l]=o[e];t.push(n,r,i,c,l,s,a,0,0,1,0,0)}}let m=e.find(e=>e[0]===1087760),h=m[6]*.001,g=Math.cos(h),_=Math.sin(h),v=(e,t,n)=>[m[1]+g*e-_*t,n,m[2]+_*e+g*t,e,t];function y(e,t,n,r,i,a,o=4){f(m[1]+g*e-_*t,m[2]+_*e+g*t,n,r,i,a,h,o,3)}function b(e,t,n,r,i,a,o){p(v(e,n,i),v(t,n,i),v(t,r,a),v(e,r,a),o)}y(3,0,1.78,93,16,2.5,24),b(-43.5,49.5,-8,8,2.52,2.52,25),y(5,0,2.5,32,10,7.34,26),b(-13,23,-7,7,9.5,7.54,27),b(-12,22,-6.8,-6.8,6.1,9.5,28);for(let e of[-1,1]){let t=e*7,n=e===1?7.54:9.5;y(5,t,n-.24,36,.3,n+.1,29);for(let t=-42;t<=48;t+=5)y(t,e*6.8,-1,.82,.82,1.8,30),t<-12||t>22?y(t,e*2.8,2.52,.21,.21,6.38,29):y(t,e*6,2.52,.25,.25,n-.12,29),y(t,e*7.65,2.5,.094,.094,3.52,29);y(3,e*7.65,3.48,92,.09,3.57,29);for(let t of[-24,10]){y(t,e*13,.08,30,5.8,1.22,30),b(t-15,t+15,e*10.1,e*15.9,1.23,1.23,25),y(t,e*15.65,1.22,30,.22,1.36,31),b(t-2,t+2,e*7.6,e*11.8,2.56,1.28,24);for(let n of[-1,1])b(t+n*1.95,t+n*2.04,e*7.6,e*11.8,3.5,2.24,29),y(t+n*2,e*10,1.8,.09,.09,2.8,29);b(t-10,t+10,e*9,e*13,5.24,4.8,27);for(let n=-1;n<=1;n++)y(t+n*9,e*10.6,1.23,.24,.24,5.15,29),y(t+n*9,e*11.4,4.77,.2,3.9,4.96,29);for(let n of[-1,1])y(t+n*12,e*14,-1,1.1,1.1,5.2,30),y(t+n*12,e*14,4.7,1.15,1.15,5.24,29),y(t+n*12,e*14,5.24,.42,.42,5.52,5);for(let n=-14;n<=14;n+=4)y(t+n,e*16,-.3,.52,.57,1.54,30)}}for(let[e,t]of[[-43,-11],[21,48]]){b(e,t,-4,4,6.65,6.16,27);for(let n of[-3.9,3.9])y((e+t)/2,n,n<0?6.43:5.94,t-e,.15,n<0?6.7:6.2,29);for(let n=e+1;n<t;n+=4)y(n,0,6.02,.23,7.9,6.18,29),y(n,0,5.94,.14,4.9,6.02,5)}function x(e,t,n){f(e,t,2.8,6.3,2.2,3.38,n,24,2),f(e,t,3.38,5.9,1.96,3.96,n,35,2);let i=6.2+r()*3.25;f(e,t,3.4,.36,.34,i,n,30,2);let a=(n,r,i)=>[e+r*Math.cos(n),i,t+r*Math.sin(n),r,i],o=a(0,0,i+2.42),s=a(0,2.04,i);for(let e=1;e<=7;e++){let t=e===7?a(0,2.04,i):a(e*2*Math.PI/7,1.8+r()*1.14,i+r()*1.4-.72);p(s,o,t,a(0,0,i-1.84),35),s=t}}let S=[[-1320,-98],[-1130,-38],[-994,61],[-780,243],[-610,382],[-466,531],[-330,705],[-187,995],[120,1550]],C=0;for(let e=1;e<S.length;e++){let[n,i]=S[e-1],[a,o]=S[e],s=Math.hypot(a-n,o-i),c=(e,t,r)=>[n+(a-n)*e+t,r,i+(o-i)*e-t,C+s*e,t];function l(e,t,n,r,i){p(c(0,e,t),c(1,e,t),c(1,n,r),c(0,n,r),i)}for(let[e,n,r,i,a]of[c(0,-20,2),c(1,-20,2),[-2090,2,1490,0,0]])t.push(e,n,r,i,a,0,22,0,0,1,0,0);l(9,-2,9,2.8,32),l(9,2.8,-20,2.8,33),l(9.12,2.45,9.12,2.86,24),l(8.7,3.91,8.7,4,29),l(8.7,3.34,8.7,3.4,29),d(n-19,i+19,2.6,a-19,o+19,10,9,0),l(-1,9.35,-1,11.4,34),l(-1,9.35,-19,9.35,30),l(-1,11.4,-19,11.4,23);for(let e of[-1,-10,-19])l(e,11.4,e,12.28,24);let u=Math.ceil(s/24),h=Math.atan2(o-i,a-n);for(let t=0;t<u;t++){let n=(t+.5)/u,[i,,a]=c(n,-3,0);f(i,a,2.8,1.65,2.25,9.35,h,24,2);let[o,,s]=c(n,6,0);if(f(o,s,2.8,.16,.16,8.1,h,17,2),f(o,s,8.1,1.36,.49,8.42,h,5,2),e>=2&&e<=6&&Math.abs(o-m[1])>51){let[e,,t]=c(n+.24/u,2.6,0);r()>.28?x(e,t,h):f(e,t,2.8,4.8,1,3.44,h,24,2)}for(let e=0;e<6;e++){let n=(t+e/6)/u;p(c(n,8.7,2.8),c(n+.001,8.7,2.8),c(n+.001,8.7,4),c(n,8.7,4),29)}}C+=s}let w=(e,t=0)=>[-383+.77*e+.638*t,754-.638*e+.77*t];function T(e,t,n,r,i,a,o=4){let[s,c]=w(e,t);f(s,c,n,r,i,a,-.692,o,3)}function E(e,n,r,i,a,o,s=4){let[c,l]=w(e,n),[u,d]=w(i,n);for(let e of[0,1,2,0,2,3]){let n=e===1||e===2;t.push(n?u:c,(n?a:r)+(e<2?0:o),n?d:l,0,0,-.692,s,3,0,1,0,0)}}for(let e of[0,486]){T(e,0,-6,26,47,15,10);for(let t of[-16,0,16])T(e,t,15,14,6,82,10);for(let n of[-8,8])for(let r of[-1,1]){let i=(t,i,a)=>{let o=t/28,[s,c]=w(e+i*7,n+r*5*(1-o*o));return[s,a?71:58+13*o,c]};for(let e=0;e<28;e++){for(let n of[-1,1]){let r=[i(e,n,!1),i(e+1,n,!1),i(e+1,n,!0),i(e,n,!0)];for(let e of[0,1,2,0,2,3])t.push(...r[e],0,0,-.692+n*Math.PI/2,10,3,0,1,0,0)}let n=[i(e,-1,!1),i(e,1,!1),i(e+1,1,!1),i(e+1,-1,!1)];for(let e of[0,1,2,0,2,3])t.push(...n[e],0,0,-.692,17,3,0,1,0,0)}}T(e,0,71,14,38,81,10);for(let t of[-19,19])for(let n of[-6,0,6])T(e+n,t,14,1.7,1.5,80,10);for(let t of[15,31,70,80])T(e,0,t,16,40,t+1.4,10);T(e,0,81,15,38,82,10);for(let t of[-16,0,16])T(e,t,82,12,6,83.2,10),T(e,t,83.2,8,5,83.6,5);T(e,0,82,.5,.5,94),T(e+2,0,90,4,.25,93,7)}let D=e=>e<0?36+43*((e+345)/345)**2:42+37*((e-243)/243)**2;for(let e=-345;e<510;e+=5){T(e,0,32,5.02,26,35);for(let t of[-12,12])T(e,t,34.6,5.02,.5,34.97,12),T(e,t,35,.29,.29,D(e)),E(e,t,D(e),e+5,D(e+5),.74),E(e,t,37,e+5,37,.35),E(e,t,35,e+2.5,37,.3),E(e+2.5,t,37,e+5,35,.3),e%15==0&&T(e,t,D(e)+.74,1.2,1.2,D(e)+1.94,5);e%10==0&&T(e,-13,37,1.6,1,38,5)}for(let e of[0,486])for(let t of[-1,1])for(let n=1;n<17;n++)for(let r of[-12,12])E(e,r,76,e+t*n*9,37,.29);return new Float32Array(t)}var Be=JSON.parse(`[[-274,-962,37,22,98,-332,2020],[-229,-1010,37,22,50,-1924,2019],[-229,-888,107,98,61,1220,1928],[-211,1759,57,19,44,2632,1991],[-210,2001,26,33,57,2564,1930],[-205,2035,57,29,109,-578,1914],[-199,1935,33,18,55,970,1900],[-198,2185,60,14,53,-563,1903],[-180,1347,25,18,81,-1297,1965],[-177,1091,42,43,50,893,1950],[-167,1513,25,19,22,-321,1915],[-163,1525,26,11,53,2820,1915],[-159,1388,25,17,27,93,1948],[-150,959,41,38,49,-3027,1950],[-142,1172,24,23,14,1783,1905],[-140,1501,29,27,30,1666,1915],[-137,1458,19,24,45,-1469,1915],[-134,2032,22,15,44,-2123,2002],[-127,1192,32,18,25,905,1905],[-120,2023,22,15,53,1018,1911],[-112,1109,44,44,49,-2156,1950],[-110,2351,28,14,59,2584,1901],[-103,1028,43,43,49,-682,1950],[-96,1232,24,17,23,892,1900],[-96,1700,28,14,52,-2004,1991],[-92,1373,28,19,57,-1172,1977],[-89,2355,58,21,53,-507,1903],[-88,1192,36,29,23,-3003,1837],[-88,1384,40,19,22,-1175,1913],[-87,909,43,43,48,2557,1950],[-65,1395,38,13,45,1966,1920],[-65,2253,56,25,57,2565,2004],[-56,1419,23,22,30,1996,1920],[-45,1118,34,48,49,-2943,1950],[-42,2075,99,25,63,-2017,1909],[-39,1029,58,58,24,-2920,1950],[-37,2322,28,29,56,996,1908],[-24,-662,24,17,67,-351,1927],[-23,1490,18,23,28,2874,1915],[-22,1276,36,24,26,-2929,1900],[-18,966,42,23,15,204,1967],[-8,925,43,43,47,-2153,1950],[-7,1347,18,14,52,169,1900],[-3,1229,57,27,32,109,1900],[0,1299,16,26,69,-3019,1991],[5,1478,31,15,28,2874,1910],[12,1127,31,54,56,126,1950],[14,2171,52,28,55,1277,1913],[35,996,48,57,18,-2937,1965],[36,-634,31,26,66,2795,1949],[36,-603,22,12,67,1223,1948],[41,1290,18,28,28,1777,1900],[41,2278,32,23,72,-1861,1926],[46,-424,17,24,42,-1921,1929],[52,1611,58,22,84,2702,2017],[64,2345,26,14,58,-269,1911],[65,-357,21,34,54,-1921,1939],[69,1775,28,16,51,-2010,1920],[70,1164,32,13,28,109,1900],[73,1452,85,43,66,1066,1978],[77,1121,29,20,30,-3032,1924],[78,-457,21,26,70,1221,1903],[89,-1311,53,31,68,1221,2021],[90,-115,85,41,20,-1861,2016],[92,1037,45,21,41,1783,1935],[92,1078,31,39,41,1769,1935],[107,999,37,32,41,-2928,1935],[113,-232,58,28,65,-1916,1948],[124,-334,29,26,43,1218,1907],[130,1466,36,63,133,-1999,2016],[133,1083,27,39,41,-1406,1935],[135,-306,28,29,41,1218,1969],[139,-742,55,22,76,1222,1909],[146,1007,36,31,41,-2976,1935],[146,1047,43,21,41,1736,1935],[146,1466,99,79,25,-3041,1978],[154,-346,29,26,46,-354,1904],[162,1247,29,21,47,-1462,1991],[174,-4,24,19,27,1231,2018],[175,-193,22,24,61,1245,1987],[176,-238,57,29,57,-347,1959],[183,-167,14,24,38,-1917,1916],[189,-153,26,14,39,-347,1916],[193,1728,31,14,62,2755,2009],[196,-11,25,24,26,1225,2018],[199,906,135,42,26,202,1927],[199,1054,22,38,42,150,1935],[200,1091,39,29,42,-2991,1935],[202,-606,25,39,75,-406,1928],[202,-346,29,58,83,-349,1928],[204,1135,21,20,55,-3040,2010],[207,51,97,43,51,1231,2018],[210,1687,29,15,62,2767,2006],[211,1019,39,31,42,-2922,1935],[224,-376,20,29,43,-1918,1922],[226,1236,39,53,52,109,1989],[226,1299,23,19,29,109,1900],[229,133,27,11,26,1135,1861],[241,1094,39,30,42,114,1935],[249,1028,37,34,42,-2940,1935],[251,-208,14,25,37,-1919,1924],[255,1063,31,17,42,1683,1935],[268,1925,31,14,59,-376,2023],[277,103,22,9,20,-400,1925],[278,-228,29,26,40,-344,1923],[279,1956,33,26,70,-386,2023],[283,-371,43,49,119,-350,1929],[285,1180,25,14,53,-3030,2004],[286,1320,62,34,20,-1172,2000],[287,1161,21,25,34,1682,1990],[295,174,19,18,17,-2207,1835],[298,-300,14,24,40,1222,1929],[300,-398,34,30,60,2792,1888],[302,50,96,25,52,2800,1924],[308,1529,36,21,40,-369,2012],[315,-239,29,17,38,1226,1913],[316,186,36,23,26,2503,1899],[317,-323,14,28,52,2787,1883],[320,86,37,50,42,1206,1894],[324,1325,50,22,36,1972,1910],[325,160,31,7,17,934,1839],[326,-978,27,14,64,-1780,1927],[330,-221,28,14,32,-346,1913],[330,153,26,7,18,-2207,1839],[331,-376,46,28,51,-350,1888],[332,-984,40,23,71,-1929,1925],[332,-291,21,19,41,-347,1961],[334,147,23,7,18,934,1839],[336,-333,27,25,42,2787,1926],[337,2121,23,29,80,2762,2018],[338,2149,29,7,71,-373,1900],[343,-398,66,58,81,2792,1888],[345,73,32,16,21,1050,1925],[347,2155,41,6,51,2768,1900],[348,-162,15,25,35,-1941,1914],[349,1173,35,35,19,-1167,1936],[353,126,16,15,20,-1166,1869],[353,2172,32,43,54,1280,2000],[354,1448,32,18,31,1199,1900],[355,-303,26,27,41,2795,1912],[355,1399,38,21,67,-1457,2019],[364,132,19,8,18,1975,1834],[366,163,70,62,14,-46,1938],[368,1472,16,7,52,-373,2008],[369,-243,24,56,39,2795,1849],[378,240,56,53,12,-1591,1900],[381,1332,50,14,38,-1457,2011],[385,-312,20,25,41,-347,1937],[386,1184,41,21,48,1683,2002],[388,2317,31,21,62,-373,2006],[389,2151,33,19,65,2768,2021],[391,-178,44,22,41,1230,1831],[391,-85,50,39,32,1225,1929],[400,-821,26,15,68,-1919,1891],[408,-30,46,27,35,-353,1880],[412,-283,21,16,35,2794,2019],[420,-244,32,25,60,-337,1930],[424,-845,53,14,66,1219,1910],[427,326,20,21,11,-2,1950],[429,2248,27,14,62,-370,2025],[435,1455,27,24,46,-3056,1950],[437,1684,44,27,57,-1936,1973],[442,-697,23,30,73,2781,1906],[443,-1196,54,26,78,1202,1999],[443,-837,24,14,88,-1919,2015],[444,1475,21,19,60,-1948,1913],[447,-429,93,52,115,-336,1971],[449,-90,30,24,34,-358,1912],[450,2305,28,15,57,-372,2022],[452,163,67,58,57,-52,2016],[455,-173,18,22,34,-356,2014],[456,-328,64,44,112,-1917,1967],[457,-873,28,20,78,-1923,2017],[464,1181,43,13,62,1681,1963],[465,-845,28,24,124,2784,1999],[469,-133,28,18,43,1214,2012],[470,1411,22,36,28,-3034,1900],[473,-52,65,31,37,2788,1910],[474,-795,14,23,84,-345,1930],[475,-1058,34,7,104,-1917,1987],[475,1101,48,13,59,1678,1963],[477,-1007,19,29,64,-190,1922],[479,-964,18,18,70,-195,1925],[482,-1233,23,14,59,-360,2016],[487,236,132,59,21,3094,1900],[490,-1069,25,25,136,-1917,1928],[490,2060,42,35,73,1209,1950],[491,-1292,80,51,60,-417,2005],[491,-784,53,22,87,-1907,2017],[493,178,23,7,20,-1615,1855],[496,1507,22,29,32,2767,1941],[497,1414,36,14,59,1678,1950],[498,-640,69,48,151,-1344,2020],[498,1272,100,47,22,109,1957],[500,-706,69,71,147,-1344,1987],[502,-855,23,14,69,-1923,1924],[503,-1016,42,36,65,-192,1913],[504,992,61,32,247,-845,1950],[506,170,37,33,22,1526,1850],[519,-966,45,30,80,2945,1901],[520,-795,52,36,87,-1915,1960],[520,-127,29,68,94,2793,1967],[521,139,32,20,28,3097,1899],[521,1568,25,7,57,2767,1979],[522,-863,28,24,87,2809,2022],[522,1493,23,22,27,-374,1900],[533,-1249,22,20,59,1173,2006],[534,-946,28,14,109,2792,1918],[543,-903,39,26,131,2788,1926],[543,171,37,33,52,3097,1908],[543,212,25,15,14,3094,1905],[545,-1082,34,36,86,2772,1963],[545,1201,70,28,61,-3031,1963],[549,1000,18,86,46,126,2018],[550,135,23,13,41,3097,2002],[553,-1218,38,21,58,-399,2019],[555,-877,27,35,157,-1923,1927],[561,83,106,50,114,2360,2023],[568,1497,61,25,36,1197,1927],[575,-339,29,16,34,3105,1951],[576,-1260,65,37,87,2743,2003],[583,-1096,43,29,68,-330,1964],[583,1365,28,36,32,-1467,2001],[584,-1042,84,52,89,-217,1926],[589,1339,28,20,45,-3037,1910],[595,141,34,30,49,-45,1906],[599,171,37,27,58,3097,1906],[600,979,34,57,64,1693,1995],[609,-1246,30,24,76,-2054,1928],[609,1197,44,13,60,-1451,1963],[610,229,59,43,84,1538,1914],[610,1035,43,27,32,1746,1987],[618,1118,44,13,58,-1451,1963],[620,1596,25,13,48,-1945,1940],[627,-1186,58,49,87,-2058,1926],[631,65,33,79,66,3098,1911],[633,154,35,57,50,3097,1906],[639,251,34,12,22,3109,1891],[641,-1106,40,46,108,1218,1969],[642,221,45,24,30,1538,1888],[651,-1062,48,49,73,1337,1968],[658,1301,28,20,26,-1464,1940],[667,2063,21,14,59,-363,2018],[668,2298,53,26,57,1195,1970],[669,-659,95,67,76,-1611,1891],[669,1374,29,16,52,-1458,1912],[676,-496,114,66,99,-1617,1961],[676,90,14,28,42,-46,2000],[679,1206,36,33,49,-2244,1954],[682,44,30,42,32,3096,1914],[683,211,28,17,47,-1619,1894],[685,-271,52,31,39,-45,1955],[687,1128,33,36,48,-671,1954],[689,1043,60,17,74,-1444,1979],[699,89,30,28,42,-46,2006],[699,240,46,29,28,3109,1902],[704,1832,36,24,59,-378,2018],[706,151,65,57,43,3097,1904],[706,1969,33,24,77,-1933,2007],[707,209,27,28,47,-1613,1894],[707,1369,40,13,35,1698,2007],[715,-1308,61,58,57,-2049,1930],[717,2186,16,7,52,-343,2009],[721,61,80,32,42,-1620,2021],[729,-1155,31,27,79,2666,2018],[729,-1102,66,32,92,-2383,2021],[732,-1232,85,47,66,-477,1989],[744,1139,15,46,47,135,1965],[751,1440,33,15,29,-1456,1909],[753,2288,31,22,79,2774,2005],[756,1052,60,17,74,1698,1979],[760,-974,75,29,78,-1613,1960],[762,-921,29,25,101,3087,2005],[767,1763,41,16,72,-375,1972],[768,1387,35,25,35,108,1900],[768,1571,89,37,67,-2291,1960],[771,-544,17,42,65,-58,1950],[771,70,59,29,100,1525,2024],[775,1361,42,25,39,108,1950],[777,-433,42,16,67,1525,1950],[777,29,43,21,96,-46,2006],[778,-113,58,28,59,3100,1926],[780,-67,58,29,60,-42,1967],[781,-324,42,16,68,1525,1950],[788,2032,29,16,77,1201,2003],[789,-1181,42,36,76,2675,1959],[791,-217,26,15,35,-45,1900],[792,-1348,59,52,76,-474,2017],[793,125,36,49,15,-1162,2000],[793,1825,71,48,105,1207,2018],[795,-850,92,87,148,-38,1997],[797,294,57,59,31,1527,1900],[800,2246,37,51,96,1195,2015],[801,1691,47,20,49,-1939,1982],[804,231,40,36,16,-44,1910],[807,1145,32,40,52,-689,1954],[810,1476,90,36,66,-2281,1960],[811,347,37,21,52,3091,2016],[811,1300,52,96,59,1687,1970],[811,1732,27,18,65,-1937,2022],[812,201,23,21,29,-44,2000],[813,-489,16,41,75,-44,1950],[817,-381,42,16,76,1525,1950],[818,-964,102,53,74,-1609,1970],[819,2311,41,35,58,-370,2017],[821,-764,59,57,155,1534,2002],[821,-666,92,67,68,-1615,1920],[823,1033,67,17,55,137,1978],[829,1718,57,56,123,-372,2023],[836,-211,59,29,49,1529,1918],[842,-67,28,33,50,3099,1909],[843,-281,70,43,54,-46,1971],[844,1932,25,19,63,-381,2005],[845,-1359,39,25,56,-489,2007],[846,83,22,28,32,-45,1888],[850,-549,42,17,62,1523,1950],[850,-116,48,28,73,3099,1962],[853,-428,42,17,66,-1610,1950],[853,1225,35,32,50,-2259,1954],[854,210,26,13,22,-45,1880],[855,238,26,20,21,-45,1880],[856,1788,58,56,58,-379,2019],[857,-376,23,14,31,3084,1950],[863,-212,51,21,132,-1613,1992],[863,2260,22,19,74,1213,2007],[865,1154,44,33,48,-2252,1954],[868,144,59,58,43,3097,1914],[871,202,28,7,19,1526,1880],[875,290,60,59,53,3097,1909],[876,347,56,26,42,3097,1898],[877,55,33,78,107,3096,2006],[877,2287,27,36,90,-353,2006],[883,-17,18,26,42,-56,1900],[888,239,29,14,41,-45,1913],[890,220,25,22,25,3097,1913],[892,-1011,30,19,149,-33,2024],[898,1659,63,37,67,1208,2018],[905,-919,61,94,126,-33,1990],[905,1456,31,13,50,-1458,1931],[918,-667,90,64,57,1498,1908],[918,-367,43,42,131,1523,2017],[919,1458,31,14,102,1684,2021],[927,-1330,39,49,96,2686,1900],[927,1760,57,57,87,1202,2019],[931,137,25,7,18,-47,1910],[931,1234,35,32,51,889,1955],[934,1530,89,36,70,-2502,1960],[935,149,31,14,27,-47,1991],[936,164,31,15,32,-47,1896],[937,-707,35,16,71,-48,2002],[940,1160,35,33,50,-2245,1955],[945,214,57,44,24,1524,1905],[947,278,43,40,50,3094,2024],[949,301,43,26,25,-47,1892],[949,1038,46,44,75,135,1975],[951,957,33,17,12,148,1963],[952,1627,50,41,83,-377,1972],[959,1319,122,57,24,-3032,1966],[960,157,26,16,23,1524,1898],[964,-1240,91,86,100,2657,2016],[967,119,61,20,48,3108,2014],[969,-972,44,29,173,-1599,2009],[977,284,54,13,23,1524,1900],[978,-451,78,28,64,3089,1915],[978,212,33,57,38,-47,2010],[982,-1095,38,62,194,-1625,2012],[985,154,30,29,25,-47,1951],[989,-913,61,75,70,-49,1989],[989,49,141,78,89,3094,2019],[993,-498,80,27,87,-47,2022],[1002,-991,68,32,58,-1599,1950],[1012,298,37,25,13,-47,1900],[1013,267,26,15,28,1524,1910],[1033,209,70,57,37,-47,1904],[1034,-29,48,34,39,3099,1909],[1034,136,63,57,29,3094,1900],[1042,224,29,7,28,1524,1892],[1046,296,25,8,21,1524,1910],[1053,-1299,80,65,203,2669,1940],[1053,-990,72,28,117,1528,1930],[1055,193,28,28,37,3094,1904],[1058,275,30,15,15,-47,1910],[1059,232,24,14,27,3094,1882],[1061,259,23,15,22,-47,1910],[1062,289,23,12,26,-47,1910],[1063,302,23,13,20,-47,1910],[1065,-1086,68,57,213,1534,2015],[1071,-916,56,69,60,3099,1990],[1078,-1112,27,29,98,1532,2007],[1079,-1089,29,17,98,-48,2007],[1079,-1021,23,17,141,-43,2025],[1094,-372,57,39,85,-52,2006],[1096,-832,93,43,105,3130,2002],[1100,49,34,26,35,3094,1920],[1101,-364,43,23,52,-43,2013],[1104,188,28,21,33,-48,2016],[1104,206,28,14,22,-47,1950],[1105,148,36,29,39,-47,1906],[1105,226,28,22,32,3094,1950],[1112,118,28,9,29,1524,1856],[1120,-80,39,36,63,-3010,1950],[1123,-1173,25,23,77,-49,2017],[1126,-1141,28,13,82,3104,2009],[1129,-145,58,23,43,-1610,1902],[1130,117,28,14,38,1524,1900],[1133,74,20,23,37,-1617,2006],[1133,147,29,16,35,-1608,1900],[1135,190,28,31,32,-1618,1900],[1138,-646,27,14,52,1525,2013],[1141,-1151,41,58,183,-1607,2020],[1148,-961,57,136,128,3103,1990],[1149,-411,28,15,26,1519,1920],[1152,146,28,20,26,-1608,2023],[1153,-1189,33,29,108,-36,2017],[1153,-644,22,14,82,1525,1900],[1157,41,79,71,35,1525,2024],[1167,-715,31,39,136,-1617,2005],[1173,193,36,12,19,-1618,1925],[1178,8,15,15,36,3128,1950],[1178,151,29,17,27,3094,2002],[1181,-147,39,37,52,1374,1950],[1185,188,28,10,20,1524,1925],[1187,-48,39,37,54,1431,1950],[1189,-417,22,17,20,1519,1973],[1212,192,42,41,21,-109,1950],[1213,47,21,7,24,-47,2009],[1213,128,53,29,27,1478,2022],[1214,-1008,57,36,104,1529,2023],[1215,222,43,19,18,-47,1974],[1216,16,36,16,24,1524,1972],[1219,-1081,48,50,241,-1221,1950],[1230,-1164,135,75,155,1519,2011],[1232,-720,49,29,128,-39,2013],[1232,-497,90,27,53,1527,2009],[1236,-823,68,21,140,-1612,2008],[1237,-931,77,37,139,-1588,2007],[1239,-311,36,17,17,-1621,1950],[1241,-552,26,48,56,-1621,1909],[1252,19,17,14,22,3081,1915],[1259,54,48,28,40,1527,1919]]`),Ve=[.389,-Math.sqrt(1-.389**2)],He=[574,648],[Ue,We]=Ve,Ge=Math.atan2(We,Ue),Ke=e=>44-19e-6*e*e,H=(e,t,n)=>[He[0]+e*Ue-t*We,n,He[1]+e*We+t*Ue];function qe(){let e=[];function t(t,n,r,i,a,o=0,s=0){let c=Math.atan2(n[2]-t[2],n[0]-t[0]),l=Math.hypot(n[0]-t[0],n[1]-t[1],n[2]-t[2]),u=Math.hypot(i[0]-t[0],i[1]-t[1],i[2]-t[2]),d=a<4;for(let f of[t,n,r,t,r,i]){let t=+(f===n||f===r),p=+(f===i||f===r);e.push(...f,d?t:l*t,d?1-p:u*p,c,a,o,s,.87,t*Math.round(l/1.8),f[1]/3.45)}}function n(e,n,r,i,a,o,s,c,l=0,u=0){let d=Math.cos(s),f=Math.sin(s),p=t=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([r,o])=>[e+(r*i*d-o*a*f)/2,t,n+(r*i*f+o*a*d)/2]),m=p(r),h=p(o);for(let e=0;e<4;e++)t(m[e],m[(e+1)%4],h[(e+1)%4],h[e],c,l,u);t(h[0],h[1],h[2],h[3],c<4?4:c,l,u)}function r(e,t,r,i,a,o,s){let[c,,l]=H(e,t,r);n(c,l,r,i,a,o,Ge,s)}function i(e,r,i){for(let a=1;a<e.length;a++){let[o,s]=e[a-1],[c,l]=e[a];t([o,-4,s],[c,-4,l],[c,3,l],[o,3,s],32),t([o,3,s],[c,3,l],[c+r,3,l+i],[o+r,3,s+i],22);let u=Math.hypot(c-o,l-s);for(let e=0;e<u;e+=26){let t=o+(c-o)*e/u,r=s+(l-s)*e/u;n(t,r,3,.18,.18,8,0,17),n(t,r,8,1.3,.6,8.4,0,5)}}}i([[-330,705],[-102,875],[75,955],[305,990],[545,1012],[902,977],[1680,926],[2400,900]],0,2400),i([[-2400,-1660],[-476,-1100],[-147,-572],[92,-90],[226,130],[400,280],[600,319],[810,350],[1200,385],[1900,523]],0,-2600);for(let[e,t,r,i,a,o,s]of Be){let c=Math.abs(e*17+t*23)%97,l=s<1950?[5,6,8,11,25][c%5]:[3,4,7,9,15,17,19][c%7];n(e,t,2,r,i,a,o/1e3,0,c,l),r>18&&i>13&&a>32&&n(e,t,a,r*.38,i*.48,a+3+c%5,o/1e3,4,c)}let a=(e,t,n)=>[-383+.77*e+.638*t,n,754-.638*e+.77*t],o=e=>35-.043*(e-510),s=e=>28+51*((850-e)/364)**2;for(let e=510;e<976;e+=10){let r=o(e),i=o(e+10);t(a(e,-13,r),a(e+10,-13,i),a(e+10,13,i),a(e,13,r),4);for(let o of[-12,12]){let c=(e,t)=>a(e,o,t);if(t(c(e,r-3),c(e+10,i-3),c(e+10,i),c(e,r),4),t(c(e,r+1),c(e+10,i+1),c(e+10,i+1.5),c(e,r+1.5),17),e<850){let i=s(e),a=s(e+10);if(t(c(e,i),c(e+10,a),c(e+10,a+.8),c(e,i+.8),4),t(c(e,r),c(e+.24,r),c(e+.24,i),c(e,i),4),e%20==0){let[t,,r]=c(e,i);n(t,r,i+.4,1,1,i+1.5,-.692,5)}}}if(e>=820&&e%60==0){let[t,,i]=a(e,0,0);n(t,i,0,14,27,r,-.692,10)}}function c(e,n,r,i,a,o,s=36){let c=Math.hypot(n-e,a-i),l=(a-i)*o/c*.5,u=(n-e)*o/c*.5;t(H(e+l,r,i-u),H(n+l,r,a-u),H(n-l,r,a+u),H(e-l,r,i+u),s),o>.28&&t(H(e-l,r-o*.32,i+u),H(n-l,r-o*.32,a+u),H(n-l,r+o*.32,a+u),H(e-l,r+o*.32,i+u),37)}function l(e,n,r,i,a,o,s=36){let c=Math.hypot(r-n,a-i),l=(a-i)*o/c*.5,u=(r-n)*o/c*.5;t(H(e,n+l,i-u),H(e,r+l,a-u),H(e,r-l,a+u),H(e,n-l,i+u),s)}function u(e,n,r,i,a,o){t(H(e,r,Ke(e)+a),H(n,r,Ke(n)+a),H(n,i,Ke(n)+a),H(e,i,Ke(e)+a),o)}let d=e=>Math.abs(e)<=224?54+46*(e/224)**2:47+53*((448-Math.abs(e))/224)**2;for(let e=-55;e<55;e++){let t=e*16,n=t+16,i=Ke(t),a=Ke(n);u(t,n,-18.2,18.2,-.34,38),u(t,n,-18.2,18.2,-2.1,39);for(let o of[-1,1]){u(t,n,o*5.8,o*14.6,6,23),u(t,n,o*14.6,o*18.2,-.05,37);for(let e of[7.25,8.75,11.25,12.75])c(t,n,o*e,i,a,.21,37);for(let e of[5.8,14.6]){let s=o*e;if(c(t,n,s,i-1,a-1,1.62),c(t,n,s,i+5.6,a+5.6,1.09),c(t,t,s,i-1,i+5.9,.52),c(t,t+8,s,i-.8,(i+a)/2+5.6,.43),c(t+8,n,s,(i+a)/2+5.6,a-.8,.43),c(t,n,s,i+6.6,a+6.6,.56,37),t>=-448&&n<=448){c(t,n,s,d(t),d(n),.92,40);for(let n of[t,t+8])c(n,n,s,Ke(n)+6,d(n),.28,40),e>10&&n===t&&r(n,s,d(n)+.25,.64,.68,d(n)+.92,5)}}c(t,n,o*18,i-.4,a-.4,.78),c(t,n,o*18,i+1.4,a+1.4,.13,37);for(let e=0;e<4;e++)c(t+e*4,t+e*4,o*18,i,i+1.4,.11);e%2==0&&(c(t,t,o*14.6,i+6,i+11,.24),r(t,o*14.6,i+10.9,1,.57,i+11.52,5))}e%3==0&&Math.abs(t)>445&&r(t,0,-3,5,29,i-1,41)}for(let e of[-1,1]){let t=e*224;r(e*458,0,-5,45,42,47,41),r(e*458,0,46,47,44,48,37),r(t,0,-5,26,48,9,41),r(t,0,8,23,45,12,41),r(t,0,11.5,24,46,13,37);for(let e of[-1,1]){let n=e*16.6;r(t,n,13,16,8,16,41),r(t,n,16,10.6,4.6,97,42);for(let e of[-1,1]){let i=n+e*2.55;for(let e of[-5.75,5.75])r(t+e,i,16,1.42,.96,97,37);for(let e of[-4.35,4.35])r(t+e,i,16,.39,.76,97,36);for(let e of[-5.8,5.8])r(t+e,i,16,2.1,1.34,23,36),r(t+e,i,22.8,2.26,1.55,23.3,37);for(let n=16;n<96;n+=8){c(t-5,t+5,i+e*.21,n,n+8,.62,37),c(t-5,t+5,i+e*.21,n+8,n,.62,37),r(t,i,n,12,.72,n+.82,36);for(let a of[-4.5,4.5])r(t+a,i+e*.37,n,.81,.21,n+.82,37)}}for(let[e,i,a,o]of[[95,13,7,97],[97,15,8,98.3],[98.3,12,6,101],[101,13,7,101.8]])r(t,n,e,i,a,o,37);for(let e of[-4.7,4.7]){r(t+e,n,101.8,2.34,3,104,36),r(t+e,n,104,2.92,3.4,104.55,37);for(let i=0;i<8;i++){let a=2.1*Math.sqrt(1-((i-3.5)/4)**2);r(t+e,n,104.55+i*.27,a,a,104.82+i*.27,37)}r(t+e,n,106.7,.68,.68,107.3,5)}}for(let e of[-6,6]){let n=t+e;for(let e of[20,31,52,84,95,97])l(n,-16,16,e,e,1.14);for(let e of[20,31,84])for(let t of[-15,0])l(n,t,t+15,e,e+11,.75,37),l(n,t,t+15,e+11,e,.75,37);let r=e=>83-17*(1-Math.sqrt(Math.max(0,1-(e/16)**2)));for(let e=-16;e<16;e++)l(n,e,e+1,r(e),r(e+1),1.75,37),l(n,e,e,r(e),85,.38)}for(let e of[19,30,83.5,95])r(t,0,e,12,32,e+1.03,36)}return new Float32Array(e)}var Je=`#version 300 es
layout(location=0) in vec3 local;
layout(location=1) in float material;
${xe}
uniform vec2 rail,origin;
uniform vec3 run;
flat out int car,part;
out vec3 p;
void main(){
  car=gl_InstanceID;
  part=int(material);
  p=local;
  float center=run.x+(4.5-float(car))*18.55*run.z;
  float t=center+p.x*run.z;
  float height=44.-.000019*t*t+p.y;
  vec2 q=origin+rail*t+vec2(-rail.y,rail.x)*(run.y+p.z);
  vec3 clip=projectPoint(vec3(q.x,height,q.y));
  gl_Position=vec4(clip.xy*2.-clip.z,clip.z-100.,clip.z);
}`,Ye=`#version 300 es
precision highp float;
uniform highp sampler2D cityDepth;
uniform vec2 pixels;
uniform vec4 sun;
in vec3 p;
flat in int car,part;
out vec4 color;
float band(float x,float a,float b,float fw){
  return smoothstep(a-fw,a+fw,x)*(1.-smoothstep(b-fw,b+fw,x));
}
void main(){
  // Test against the actual tower, road and truss depths, including on zoom.
  if(textureLod(cityDepth,gl_FragCoord.xy/pixels,0.).r<gl_FragCoord.z)discard;
  float day=sun.z,y=p.y;
  vec2 fw=max(fwidth(p.xy)*.48,vec2(.001));
  vec3 light=mix(vec3(.14,.19,.29)+sun.w*.19,vec3(.94,.97,1.),day);
  vec3 metal=vec3(.82,.845,.87)*light;
  vec3 col=metal;
  if(part==0){
    float bay=mod(p.x+8.76,4.38);
    float door=band(bay,.18,1.57,fw.x);
    float seam=band(bay,.83,.91,fw.x);
    float rib=cos(y*72.)*(1.-smoothstep(.01,.09,fw.y));
    col*=.77+rib*.09+.14*door-.39*seam+.12*sin(2.9*y);
    float pane=max(band(bay,1.91,4.02,fw.x)-.7*band(bay,2.92,3.01,fw.x),
      max(band(bay,.31,.72,fw.x),band(bay,1.03,1.43,fw.x)));
    float window=pane*band(y,1.64,2.84,fw.y);
    float lit=.86+.13*cos(float(car)*23.+floor((p.x+8.76)/4.38)*14.);
    float seed=fract(sin(floor(p.x/.63)+float(car)*17.)*188.73);
    float seat=abs(fract(p.x/.63)-.5);
    float rider=band(y,1.43,2.12+.5*seed,fw.y)*(1.-smoothstep(.18,.4+fw.x,seat));
    vec3 glass=mix(vec3(1.,.86,.61)*lit,vec3(.082,.157,.222)+.086*sin(p.x*.9),day);
    glass*=1.-rider*.57*step(.46,seed);
    glass+=vec3(.24,.32,.4)*day*band(y,2.52,2.82,fw.y);
    float gasket=band(y,1.55,2.92,fw.y)*band(bay,1.82,4.11,fw.x);
    col=mix(col*(1.-.64*gasket),glass,window);
    col*=1.-.36*band(y,3.01,3.13,fw.y)-.2*band(y,.7,.94,fw.y);
    col+=metal*.18*band(y,3.3,3.46,fw.y);
  }else if(part==1){
    col*=.81+.125*cos(p.z*2.);
  }else if(part==2){
    col=light*vec3(.105,.127,.147);
  }else if(part==3){
    col*=.52;
    col=mix(col,vec3(.018,.049,.073),band(y,1.7,3.,fw.y));
    if((car==0&&p.x>0.)||(car==9&&p.x<0.)){
      float r=length(vec2(abs(p.z)-1.06,y-1.28));
      vec3 lamp=car==0?vec3(1.,.98,.79):vec3(1.,.063,.017);
      col+=lamp*(1.-smoothstep(.13,.29+fw.y,r)+.32*exp(-3.8*r));
    }
  }
  color=vec4(col,1.);
}`;function Xe(e,t){let n=[];function r(e,t,r,i,a,o){let s=n=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,a])=>[e+i*t/2,n,a*r/2]),c=s(i),l=s(a);function u(e,t,r,i,a,o){for(let s of[e,t,r,e,r,i])n.push(...a[s],o)}for(let e=0;e<4;e++){let t=(e+1)%4;u(0,1,2,3,[c[e],c[t],l[t],l[e]],o===0&&e%2?3:o)}u(0,1,2,3,l,o===2?2:1),u(0,1,2,3,c,2)}r(0,18,3.03,.7,3.47,0),r(0,17.96,2.78,3.46,3.69,1),r(0,18.55,1.85,.45,.72,2);for(let e of[-6,6])r(e,3.05,2.61,.02,.73,2),r(e,3.4,2.04,3.69,3.91,1);let i=e.createVertexArray();e.bindVertexArray(i),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array(n),e.STATIC_DRAW);for(let t of[0,1])e.enableVertexAttribArray(t),e.vertexAttribPointer(t,t?1:3,e.FLOAT,!1,16,t*12);e.bindVertexArray(null);let a=t(Je,Ye),o=t=>e.getUniformLocation(a,t),s=o(`observer`),c=o(`camera`),l=o(`sun`),u=o(`run`),d=o(`pixels`);return e.useProgram(a),e.uniform1i(o(`cityDepth`),6),e.uniform2fv(o(`rail`),Ve),e.uniform2fv(o(`origin`),He),(t,r,o,f)=>{e.useProgram(a),e.uniform4fv(s,r),e.uniform4fv(c,o),e.uniform4fv(l,f),e.uniform2f(d,e.canvas.width,e.canvas.height),e.bindVertexArray(i),e.clear(e.DEPTH_BUFFER_BIT),e.enable(e.DEPTH_TEST);for(let r of t)e.uniform3f(u,r.along,r.track,r.direction),e.drawArraysInstanced(e.TRIANGLES,0,n.length/4,10);e.disable(e.DEPTH_TEST),e.bindVertexArray(null)}}function Ze(e,t){let r=[0,0,1,1],i=[0,0,1,1],a=n,o=0,s=0,c=0,l=0;function u(t,n){let r=e.createProgram();for(let[i,a]of[[e.VERTEX_SHADER,t],[e.FRAGMENT_SHADER,n]]){let t=e.createShader(i);e.shaderSource(t,a),e.compileShader(t),e.attachShader(r,t),e.deleteShader(t)}if(e.linkProgram(r),!e.getProgramParameter(r,e.LINK_STATUS))throw Error(e.getProgramInfoLog(r)+` `+e.getAttachedShaders(r)?.map(t=>e.getShaderInfoLog(t)));return r}function d(t,n){let d=u(t,n),f=e.getUniformLocation(d,`camera`),p=e.getUniformLocation(d,`sun`),m=e.getUniformLocation(d,`observer`),h=e.getUniformLocation(d,`cityBase`),g=e.getUniformLocation(d,`useDetail`),_=e.getUniformLocation(d,`mirror`),v=e.getUniformLocation(d,`riverScale`),y=e.getUniformLocation(d,`waveTime`),b=e.getUniformLocation(d,`roomTime`),x=e.getUniformLocation(d,`region`),S=e.getUniformLocation(d,`skySize`);return e.useProgram(d),e.uniform1i(e.getUniformLocation(d,`occluders`),1),e.uniform1i(e.getUniformLocation(d,`cityDepth`),6),e.uniform1i(e.getUniformLocation(d,`mirroredCity`),8),e.uniform1i(e.getUniformLocation(d,`stone`),2),e.uniform1i(e.getUniformLocation(d,`office`),3),e.uniform1i(e.getUniformLocation(d,`clouds`),4),e.uniform1i(e.getUniformLocation(d,`detailMap`),5),(t,n,u=0,C=r)=>{e.useProgram(d);let w=C===i;g&&e.uniform1i(g,+(!w&&k)),_&&e.uniform1i(_,+w),v&&e.uniform2f(v,i[3],e.canvas.height),x&&e.uniform4fv(x,C),S&&e.uniform2f(S,s,c),m&&e.uniform4fv(m,a),h&&e.uniform1f(h,w?0:o),e.uniform4fv(f,t),e.uniform4fv(p,n),y&&e.uniform1f(y,u),b&&e.uniform1f(b,l)}}let f=d(be,we),p=d(Se,De),m=d(be,Oe),h=`#version 300 es
    precision highp float;
    void main(){}`,g=d(Ee,h),_=d(Se,h),v=ze(t),y=qe(),b=v.length/12,x=b+y.length/12,S=b;e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,v.byteLength+y.byteLength,e.STATIC_DRAW),e.bufferSubData(e.ARRAY_BUFFER,0,v),e.bufferSubData(e.ARRAY_BUFFER,v.byteLength,y);for(let[t,n,r]of[[0,3,0],[1,2,3],[2,4,5],[3,1,9],[4,2,10]])e.enableVertexAttribArray(t),e.vertexAttribPointer(t,n,e.FLOAT,!1,48,r*4);let C=Math.min(e.getParameter(e.MAX_TEXTURE_SIZE),e.getParameter(e.MAX_RENDERBUFFER_SIZE)),w=e.getExtension(`EXT_texture_filter_anisotropic`),T=w?e.getParameter(w.MAX_TEXTURE_MAX_ANISOTROPY_EXT):1,E=e.TEXTURE_2D;function D(t){e.activeTexture(e.TEXTURE0+t);let n=e.createTexture();e.bindTexture(E,n);for(let t of[e.TEXTURE_WRAP_S,e.TEXTURE_WRAP_T])e.texParameteri(E,t,e.CLAMP_TO_EDGE);return n}let O=new Map,k=!1;function A(t,n){t===5&&(k=!!n);let r=O.get(t);if(r&&e.deleteTexture(r),O.set(t,D(t)),n){let r=t===4?e.RGBA8:e.SRGB8_ALPHA8;e.texStorage2D(E,Math.floor(Math.log2(n.width))+1,r,n.width,n.height),e.texSubImage2D(E,0,0,0,e.RGBA,e.UNSIGNED_BYTE,n),e.texParameteri(E,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),w&&e.texParameterf(E,w.TEXTURE_MAX_ANISOTROPY_EXT,T),e.generateMipmap(E)}else e.texStorage2D(E,1,e.RGBA8,1,1);e.activeTexture(e.TEXTURE0)}A(2),A(3),A(5);function j(){let t=e.createFramebuffer();return e.bindFramebuffer(e.FRAMEBUFFER,t),t}function M(){if(e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE)throw Error(`Incomplete skyline framebuffer`)}let N=j(),P=innerWidth>760?4096:2048,F=D(1);e.texStorage2D(E,1,e.DEPTH_COMPONENT24,P,P),e.texParameteri(E,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(E,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,E,F,0),e.drawBuffers([e.NONE]),e.readBuffer(e.NONE),M();let I=j(),L=D(8),R=e.createRenderbuffer();e.bindRenderbuffer(e.RENDERBUFFER,R),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,E,L,0),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.RENDERBUFFER,R);let z=0,B=0;function ee(t,n,r,o){let{width:s,height:c}=e.canvas;i[3]=Math.min(1,t[3]-t[2]*Math.tan(a[3])+.04);let l=Math.min(.54*(o||1),Math.sqrt(51e4/(s*c)),C/Math.max(s,c)),u=Math.max(1,Math.round(s*l)),d=Math.max(1,Math.round(c*l*.68));e.activeTexture(e.TEXTURE8),e.bindFramebuffer(e.FRAMEBUFFER,I),(z!==u||B!==d)&&(z=u,B=d,e.texImage2D(E,0,e.RGBA,u,d,0,e.RGBA,e.UNSIGNED_BYTE,null),e.bindRenderbuffer(e.RENDERBUFFER,R),e.renderbufferStorage(e.RENDERBUFFER,e.DEPTH_COMPONENT24,u,d),M()),e.viewport(0,0,z,B),f(t,n,r,i),e.drawArrays(e.TRIANGLES,0,3),de(t,n,r,i),e.invalidateFramebuffer(e.FRAMEBUFFER,[e.DEPTH_ATTACHMENT]),e.bindFramebuffer(e.FRAMEBUFFER,null),e.generateMipmap(E),e.activeTexture(e.TEXTURE0)}let te=j(),ne=D(6);e.texParameteri(E,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(E,e.TEXTURE_MAG_FILTER,e.NEAREST),e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,E,ne,0);let re=D(0);e.texParameteri(E,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,E,re,0),e.bindFramebuffer(e.FRAMEBUFFER,null);let V,ie,ae,oe=[],se=[],ce=[];function le(t=!1){ie??=Ie(e,u),t&&(ae??=Xe(e,u))}function ue(t,n,r){S===x&&oe.length&&ae?.(oe,a,t,n),ce.length&&le(),se=ie?.(ce,t,a,o,n,r,e.canvas.width,e.canvas.height)??[]}function de(t,n,i,a=r){e.enable(e.DEPTH_TEST),e.clear(e.DEPTH_BUFFER_BIT),e.colorMask(!1,!1,!1,!1),_(t,n,i,a),e.drawArrays(e.TRIANGLES,0,S),e.colorMask(!0,!0,!0,!0),e.depthFunc(e.EQUAL),p(t,n,i,a),e.drawArrays(e.TRIANGLES,0,S),e.depthFunc(e.LESS),e.disable(e.DEPTH_TEST)}function fe(t,r,i,u,d=n,p=0,h=[]){ce=u,oe=h,a=d;let _=a[0]>n[0]?x:b;_!==S&&(S=_,V=void 0),o=a===n?t[3]:0;let{width:v,height:y}=e.canvas,w=Math.round(y*o);r[0]>0&&V!==r&&(e.bindFramebuffer(e.FRAMEBUFFER,N),e.viewport(0,0,P,P),e.enable(e.DEPTH_TEST),e.clear(e.DEPTH_BUFFER_BIT),g(t,r),e.drawArrays(e.TRIANGLES,0,S),e.disable(e.DEPTH_TEST)),V=r,l=Math.floor(Date.now()/15e3)*15%86400;let T=Math.min(p||2,Math.sqrt((P===4096?155e5:72e5)/(v*(y-w))),C/Math.max(v,y-w)),D=Math.floor(v*T),O=Math.floor((y-w)*T);e.bindFramebuffer(e.FRAMEBUFFER,te),(s!==D||c!==O)&&(s=D,c=O,e.texImage2D(E,0,e.RGBA,s,c,0,e.RGBA,e.UNSIGNED_BYTE,null),e.activeTexture(e.TEXTURE6),e.texImage2D(E,0,e.DEPTH_COMPONENT24,s,c,0,e.DEPTH_COMPONENT,e.UNSIGNED_INT,null),e.activeTexture(e.TEXTURE0),M()),e.viewport(0,0,s,c),f(t,r),e.drawArrays(e.TRIANGLES,0,3),de(t,r,i),e.bindFramebuffer(e.FRAMEBUFFER,null),e.generateMipmap(E),ee(t,r,i,p),e.viewport(0,0,v,y),m(t,r,i),e.drawArrays(e.TRIANGLES,0,3),ue(t,r,i)}function pe(t,n,r,i,o=[]){ce=i,oe=o;let{width:s,height:c}=e.canvas;e.enable(e.SCISSOR_TEST);let l=Math.ceil(c*(t[3]-t[2]*Math.tan(a[3])));e.scissor(0,0,s,l),m(t,n,r),e.drawArrays(e.TRIANGLES,0,3);for(let[t,n,r,i]of se){let a=Math.max(n,l);n+i<=a||(e.scissor(t,a,r,n+i-a),e.drawArrays(e.TRIANGLES,0,3))}e.disable(e.SCISSOR_TEST),ue(t,n,r)}function me(t,n,r,{W:i,H:a,region:o}){let s=()=>{f(t,n,r,o),e.drawArrays(e.TRIANGLES,0,3),de(t,n,r,o)};if(e.getParameter(e.MAX_SAMPLES)>=4){let t=j(),n=e.createRenderbuffer(),r=j(),o=e.createRenderbuffer(),c=e.createRenderbuffer(),l=Math.min(i,innerWidth>760?1024:768),u=Math.min(a,innerWidth>760?672:448);try{e.bindFramebuffer(e.FRAMEBUFFER,t),e.bindRenderbuffer(e.RENDERBUFFER,n),e.renderbufferStorage(e.RENDERBUFFER,e.RGBA8,l,u),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,n);let d=e.checkFramebufferStatus(e.FRAMEBUFFER)===e.FRAMEBUFFER_COMPLETE;if(e.bindFramebuffer(e.FRAMEBUFFER,r),e.bindRenderbuffer(e.RENDERBUFFER,o),e.renderbufferStorageMultisample(e.RENDERBUFFER,4,e.RGBA8,l,u),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,o),e.bindRenderbuffer(e.RENDERBUFFER,c),e.renderbufferStorageMultisample(e.RENDERBUFFER,4,e.DEPTH_COMPONENT24,l,u),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.RENDERBUFFER,c),d&&e.checkFramebufferStatus(e.FRAMEBUFFER)===e.FRAMEBUFFER_COMPLETE){for(let n=0;n<a;n+=u)for(let o=0;o<i;o+=l){e.bindFramebuffer(e.FRAMEBUFFER,r),e.viewport(-o,-n,i,a),s();let c=Math.min(i-o,l),d=Math.min(a-n,u);e.bindFramebuffer(e.DRAW_FRAMEBUFFER,t),e.blitFramebuffer(0,0,c,d,0,0,c,d,e.COLOR_BUFFER_BIT,e.NEAREST),e.bindFramebuffer(e.READ_FRAMEBUFFER,t),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.blitFramebuffer(0,0,c,d,o,n,o+c,n+d,e.COLOR_BUFFER_BIT,e.NEAREST)}return}}finally{e.bindFramebuffer(e.FRAMEBUFFER,null),e.deleteFramebuffer(t),e.deleteRenderbuffer(n),e.deleteFramebuffer(r),e.deleteRenderbuffer(o),e.deleteRenderbuffer(c)}}e.viewport(0,0,i,a),s()}function he(t,n,r,i,s){let{W:c,H:l,region:u}=i,d=e.canvas;if(e.isContextLost()||!e.getContextAttributes()?.depth)throw Error(`No depth buffer`);try{me(t,n,r,i),ce.length&&ie?.(ce,t,a,o,n,r,c,l,[u[0],t[3]+u[1]*(1-t[3]),u[2],u[3]*(1-t[3])]),s.drawImage(d,0,d.height-l,c,l,0,0,c,l)}finally{e.disable(e.DEPTH_TEST),e.viewport(0,0,d.width,d.height),m(t,n,r),e.drawArrays(e.TRIANGLES,0,3),ue(t,n,r)}}return{draw:fe,upload:A,waves:pe,detail:he,prepareTraffic:le}}function Qe(e){let t=e?.querySelector(`label`),n=e?.querySelector(`progress`),r=e?.querySelector(`output`),i=new Map,a=!1,o=!1;function s(e){!n||!r||n.value===e||(t&&(t.textContent=e===100?`Skyline ready`:e>=90?`Rendering skyline`:`Loading skyline`),n.value=e,r.textContent=e+`%`)}function c(t){if(!(!e||a)){a=!0;for(let e of t)i.set(e,{received:0,total:0,uploaded:!1});e.hidden=!1}}function l(){if(o||!i.size)return;let e=0,t=0,n=0;for(let r of i.values()){if(!r.total)return;e+=r.received,t+=r.total,r.uploaded&&n++}s(Math.min(99,Math.floor(90*e/t+9*n/i.size)))}async function u(e,t){let a=i.get(e);if(!a||o||!t.body||typeof TransformStream>`u`)return t.blob();a.total=Number(t.headers.get(`Content-Length`)),!a.total&&n&&r&&(n.removeAttribute(`value`),r.textContent=`…`);let s=t.body.pipeThrough(new TransformStream({transform(e,t){a.received+=e.byteLength,l(),t.enqueue(e)}})),c=await new Response(s,{headers:{"Content-Type":t.headers.get(`Content-Type`)||``}}).blob();return a.total=a.received=c.size,l(),c}function d(e){let t=i.get(e);t&&(t.uploaded=!0,l())}function f(t){if(!(!e||!a||o)){if(o=!0,i.clear(),!t){e.hidden=!0;return}s(100),e.classList.add(`complete`),window.setTimeout(()=>{e.hidden=!0},480)}}return{begin:c,read:u,uploaded:d,finish:f}}function $e(e){let t=document.querySelector(`.scene-fallback`);if(!t)return;let n=document.createElement(`dialog`);if(typeof n.showModal!=`function`){t.addEventListener(`toggle`,()=>{t.open&&t.scrollIntoView({block:`start`})});return}let r=document.createElement(`button`);r.type=`button`,r.id=`scene-open`,r.textContent=t.querySelector(`summary`).textContent,r.setAttribute(`aria-haspopup`,`dialog`),n.id=`scene-dialog`,n.setAttribute(`aria-labelledby`,`scene-title`);let i=t.querySelector(`.scene-body`),a=i.querySelector(`.scene-credits`);n.append(t.querySelector(`header`),i),t.replaceWith(r,n),r.addEventListener(`click`,()=>{a.open=!1,n.showModal(),i.scrollTop=0}),n.querySelector(`#scene-close`).addEventListener(`click`,()=>n.close());let o=!1;return n.addEventListener(`pointerdown`,e=>{o=e.target===n}),n.addEventListener(`click`,e=>{o&&e.target===n&&n.close(),o=!1}),n.addEventListener(`close`,()=>{r.focus({preventScroll:!0}),e()}),a.addEventListener(`toggle`,()=>{a.open&&a.scrollIntoView({block:`start`})}),n}var U=document.querySelector(`#flight`),et=_(U),tt=document.querySelector(`#ny-time`),nt=new Intl.DateTimeFormat(`en-US`,{timeZone:`America/New_York`,hour:`numeric`,minute:`2-digit`}),rt=matchMedia(`(prefers-reduced-motion: reduce)`),it=navigator.connection?.saveData,W=rt.matches||!!it,G=Qe(document.querySelector(`.sky-load`)),K=null,at=[],q,J=!1,ot=``,st=[],ct=!1,lt=0,ut=0,dt=0,ft=0,pt,mt;function ht(){pt?.abort(),pt=void 0,mt&&mt===q&&mt.upload(5),mt=void 0}async function gt(e,t){if(innerWidth>760||at[2]<=0||t&&(t.region[2]>.36||!M(t,st))){ht();return}if(pt||mt===e)return;let n=pt=new AbortController;try{let t=await fetch(`/assets/scenes/detail.webp`,{signal:n.signal,priority:`low`});if(!t.ok)throw Error(`Detail atlas unavailable`);let r=await createImageBitmap(await t.blob());try{if(n.signal.aborted||e!==q||!J||W)return;e.upload(5,r),mt=e,X?.open?!X.moving&&!X.paused&&Et():_t()}finally{r.close()}}catch(e){n.signal.aborted||console.warn(String(e))}}var _t=N(U,()=>{let e=q;if(!(!e||!J||W||U.hidden||X?.open))return{view:st,paint:(t,n)=>{e.detail(st,at,dt,t,n),gt(e,t)}}},()=>{(!X?.open||!X.zoomed)&&ht()}),vt=f(),yt=g(),Y=!1,X,bt=[],xt=1,St=1,Ct=0;function wt(){return X?.open?X.paused:ct}function Tt(){ft=Ct=0,X?.open&&q&&X.zoomed&&gt(q),X?.open||(St=1),Q(),At()}function Et(){if(!q)return;let e=X?.open?i(bt,xt,X.shot,X.zoom):void 0;st=e?.view??bt;let t=X?.open&&X.moving?Math.min(St,X.bridge&&innerWidth<=760?.86:1):0;q.draw(st,at,dt,Y?vt.frame():[],e?.eye,t,yt.frame())}function Dt(){yt.enable(!!(Y&&J&&X?.open&&X.bridge&&!wt()&&!document.hidden&&!W)),vt.enable(Y&&J&&!wt()&&!Ot?.open&&!document.hidden&&!W,!Y||!J||document.hidden||W)}var Ot,Z=null;function kt(e){if(lt=0,!(!q||!J||wt()||Ot?.open||document.hidden||W)){if(e<ft)ut=0;else{let t=ut?e-ut:0,n=Math.min(t,X?.open?50:100)/1e3;dt+=n,ut=e,X?.open&&X.advance(n)?(Ct=Math.max(0,Ct+(t>20?2:-1)),Ct>=10&&St>.55&&(St=Math.max(.55,St*.8),Ct=0),Et(),X.moving||(X.zoomed||ht(),Dt())):q.waves(st,at,dt,Y?vt.frame():[],yt.frame())}lt=requestAnimationFrame(kt)}}function At(){Dt(),!lt&&J&&!wt()&&!Ot?.open&&!document.hidden&&!W&&(ut=0,lt=requestAnimationFrame(kt))}var jt=0;function Mt(){clearTimeout(jt);let e=ft-performance.now();!W&&X?.open&&X.paused||(J&&!W&&e>0?jt=window.setTimeout(Mt,Math.ceil(e)):document.hidden||It())}window.addEventListener(`scroll`,()=>{X?.open||(ft=performance.now()+380)},{passive:!0});function Nt(){if(et.mount(),Y=!!document.querySelector(`.landing`),Y){if(!K){X=o(Tt),Ot=$e(At),Ot?.addEventListener(`toggle`,Dt),Z=document.querySelector(`.scene-time`),Z&&tt.dateTime&&(Z.textContent=nt.format(new Date(tt.dateTime)),Z.dateTime=tt.dateTime,Z.hidden=!1);let e=K=document.querySelector(`#water-toggle`);K.addEventListener(`click`,()=>{ct=!ct,e.textContent=ct?`Resume water`:`Pause water`,At()})}}else Ot?.open&&Ot.close(),J&&q&&q.waves(st,at,dt,[]);Dt(),K&&(K.hidden=!J),X?.enable(J&&Y)}function Pt(e,t,n){let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)}function Ft(e){tt.textContent=`NYC · `+nt.format(e),tt.dateTime=e.toISOString(),tt.hidden=!1,Z&&(Z.textContent=nt.format(e),Z.dateTime=tt.dateTime,Z.hidden=!1)}function It(){let e=new Date,{altitude:t,azimuth:n}=ge(e),r=Pt(-5,10,t),i=[t,(n-270)*Math.PI/180,r,Pt(-14,-4,t)*(1-r)];Ft(e),Ht(i)}function Q(){if(J||Dt(),U.hidden=!J,K&&(K.hidden=!J),X?.enable(J&&Y),!J||!q||document.hidden){_t();return}let e=U.clientWidth,t=U.clientHeight;if(!e||!t)return;let n=X?.open?e<=760?72e4:16e5:e<=760?42e5:126e5,r=Math.min(devicePixelRatio,3,Math.sqrt(n/(e*t))),i=Math.round(e*r),a=Math.round(t*r),o=Math.round(t*Number(getComputedStyle(U).getPropertyValue(`--shore-ratio`))),s=o*1.26,c=[41*Math.PI/180,Math.max(s/e,.41),s/t,1-o/t],l=[i,a,...c,...at,X?.open].join();if(l===ot){At();return}(U.width!==i||U.height!==a)&&(U.width=i,U.height=a);try{X?.open&&q.prepareTraffic(!0),bt=c,xt=e/t,Et(),_t(),At(),ot=l,G.finish(!0),X?.open||et.update(at,c)}catch(e){J=!1,Dt(),U.hidden=!0,_t(),K&&(K.hidden=!0),X?.enable(!1),G.finish(!1),console.warn(String(e))}}var Lt=0,$,Rt=0,zt=new Set,Bt=new Map;function Vt(e,t,n){if(zt.has(e))return;let r=Bt.get(e);if(r)return r;let i=(async()=>{let r=await fetch(`/assets/scenes/`+t,{priority:`low`});if(!r.ok)throw Error(`Material unavailable: `+t);let i=await createImageBitmap(await G.read(e,r));try{let t=await n;t===q&&!W&&(t.upload(e,i),zt.add(e),G.uploaded(e))}finally{i.close()}})().finally(()=>{Bt.get(e)===i&&Bt.delete(e)});return Bt.set(e,i),i}async function Ht(e){let t=++Rt;if(W){J=!1,G.finish(!1),ot=``,Q();return}let n=U.getContext(`webgl2`,{alpha:!1,antialias:!1,preserveDrawingBuffer:!0});if(!n||n.isContextLost()){Q();return}if(Lt||=n.getParameter(n.MAX_TEXTURE_SIZE),Lt<4096){Q();return}if(!$){let e=fetch(`/assets/scenes/pier.json`,{priority:`low`}).then(e=>{if(!e.ok)throw Error(`Skyline model unavailable`);return e.json()}).then(t=>{if(n.isContextLost())throw Error(`Lost skyline context`);let r=Ze(n,t);return $===e&&(q=r),r}).catch(t=>{throw $===e&&($=void 0),t});$=e}let[r,,i]=e,a=innerWidth>760&&Lt>=8192,o=a?`walls.webp`:`walls-phone.webp`,s=a?`windows.webp`:`windows-phone.webp`;G.begin([4,...i>0?[2]:[],...i<1?[3]:[]]),J||Q();try{if(await Promise.all([$,Vt(4,`clouds.webp`,$),i>0&&Vt(2,o,$),i<1&&Vt(3,s,$)]),t!==Rt)return;at=e,J=!0,i===1&&r<13&&Vt(3,s,$)?.catch(console.warn),i===0&&r>-8&&Vt(2,o,$)?.catch(console.warn)}catch(e){if(t!==Rt)return;G.finish(!1),console.warn(String(e))}X?.open&&X.moving&&!wt()&&lt||Q()}U.addEventListener(`webglcontextlost`,e=>{e.preventDefault(),G.finish(!1),Rt++,Lt=0,ot=``,$=void 0,q=void 0,Bt.clear(),zt.clear(),J=!1,Q()});var Ut=0;function Wt(){if(clearTimeout(Ut),document.hidden){ut=0,Dt();return}Mt(),Ut=window.setTimeout(Wt,15e3-Date.now()%15e3)}U.addEventListener(`webglcontextrestored`,Wt),rt.addEventListener(`change`,e=>{W=e.matches||!!it,Wt()}),document.addEventListener(`visibilitychange`,Wt),new ResizeObserver(Q).observe(U),window.addEventListener(`resize`,Q),A(Nt,()=>X?.historyChange()??!1),W?Wt():(Ft(new Date),requestAnimationFrame(()=>requestAnimationFrame(Wt)));