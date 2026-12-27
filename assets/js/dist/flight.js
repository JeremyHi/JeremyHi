var e=[[-216,5,-94],[-216.4167,7.2389,-93.6506],[-216.8063,9.4855,-93.3201],[-217.1758,11.7374,-93.0036],[-217.533,13.9926,-92.6958],[-217.8858,16.2488,-92.391],[-218.2423,18.5042,-92.0836],[-218.6103,20.7565,-91.7682],[-218.9976,23.0038,-91.4393],[-219.4114,25.2435,-91.0919],[-219.8581,27.4731,-90.7217],[-220.3432,29.6899,-90.3246],[-220.8716,31.8915,-89.8975],[-221.4466,34.0744,-89.4379],[-222.0711,36.2365,-88.9441],[-222.7423,38.3774,-88.4225],[-223.4531,40.5009,-87.88],[-224.197,42.608,-87.3192],[-224.9693,44.701,-86.7421],[-225.7657,46.7802,-86.1506],[-226.5829,48.8476,-85.5458],[-227.4183,50.9043,-84.9286],[-228.2692,52.9512,-84.3001],[-229.1333,54.989,-83.6608],[-230.0089,57.0188,-83.0113],[-230.894,59.0412,-82.3519],[-231.787,61.0571,-81.683],[-232.6862,63.0669,-81.0048],[-233.59,65.0715,-80.3174],[-234.497,67.0718,-79.6205],[-235.4053,69.0681,-78.9144],[-236.3131,71.0608,-78.1987],[-237.2186,73.0515,-77.473],[-238.1192,75.0402,-76.7368],[-239.0201,77.045,-75.983],[-239.9061,79.0084,-75.2235],[-240.8089,80.9755,-74.4336],[-241.7202,82.9292,-73.6213],[-242.6392,84.871,-72.7885],[-243.565,86.8015,-71.9377],[-244.4964,88.7225,-71.0715],[-245.4324,90.6357,-70.1931],[-246.3716,92.5432,-69.3057],[-247.3127,94.4473,-68.4131],[-248.2544,96.3504,-67.5188],[-249.1953,98.2548,-66.6268],[-250.1341,100.1631,-65.7407],[-251.0694,102.0775,-64.8639],[-252,104,-64]],t=Math.PI/180,n=e[0].concat(0),r={pier:{rise:0,landing:0,bridge:0},rise:{rise:1,landing:0,bridge:0},landing:{rise:0,landing:1,bridge:0},bridge:{rise:0,landing:0,bridge:1}};function i(r,i,{rise:a,landing:o,bridge:s},c=1){if(!a&&!o&&!s&&c===1)return;let l=Math.min(1,a/Math.max(1-o-s,1e-8))*(e.length-1),u=Math.min(Math.floor(l),e.length-2),d=[-532,48,181],f=[1065,86,657],p=e[u].map((t,n)=>{let r=t+(e[u+1][n]-t)*(l-u);return r+(d[n]-r)*o+(f[n]-r)*s}),m=s*(1-s);p[1]+=485*m,p[2]+=104*o*(1-o)-180*m,p.push((-6*a-10*o-4.8*s-32*m)*t);let h=Math.min(1.55,2.05*i),g=[35*t,1.08/i,1.08,.5],_=[8*t,h/i,h,.5],v=Math.max(0,Math.min(1,(1.15-i)/.7)),y=1.47-.47*v,b=[(-1+(-3+14*v)/c**2)*t,y/i,y,.5],x=r.map((e,t)=>e+(g[t]-e)*a+(_[t]-e)*o+(b[t]-e)*s);return x[1]*=c,x[2]*=c,{eye:a||o||s?p:n,view:x}}function a(e){let t=.28;if(e>.5)return 1-a(1-e);let n=e/t;return(e<t?t*n*n*n*(1-.5*n):e-.5*t)/(1-t)}function o(e){let t=document.querySelector(`#river-rise`),n=document.querySelector(`#river-view`),i=document.querySelector(`#river-pause`),o=n.querySelectorAll(`[data-view]`),s=n.querySelectorAll(`[data-zoom]`),c=n.querySelector(`#rail-status`),l=0,u=0,d=0,f=1,p=r.pier,m=p,h=p,g=p,_=0,v=0,y=0,b=!1,x=!1;function S(){c.hidden=g!==r.bridge&&p.bridge<.6;for(let e of s)e.disabled=+e.dataset.zoom>0?u===3:u===0;i.title=b?`Resume scene`:`Pause scene`,i.setAttribute(`aria-label`,i.title),i.querySelector(`path`).setAttribute(`d`,b?`M6 4l13 8-13 8Z`:`M8 5v14M16 5v14`);for(let e of o)e.setAttribute(`aria-pressed`,String(r[e.dataset.view]===g))}function C(){p=m=h=g=r.pier,_=v=y=l=u=d=0,f=1,b=!1,S(),n.showModal(),e()}function w(){x=!1,n.close(),t.focus({preventScroll:!0}),e()}function T(){x||(x=!0,history.state?.riverRise?history.back():w())}function E(){m=p,h=g,_=y=0;let e=Math.max(Math.abs(h.rise-m.rise),Math.abs(h.landing-m.landing),Math.abs(h.bridge-m.bridge));v=(h.bridge||m.bridge?20:h.landing||m.landing?18:14)*Math.sqrt(e)}function D(e){u=Math.max(0,Math.min(3,e)),d=l,f=+(d===u)}for(let t of s)t.addEventListener(`click`,()=>{D(u+Number(t.dataset.zoom)),b=!1,S(),e()});for(let t of o)t.addEventListener(`click`,()=>{let n=r[t.dataset.view];n!==g&&(g=n,D(0),_<v&&!b?y||=.48:E(),b=!1,S(),e())});return t.addEventListener(`click`,()=>{history.pushState({...history.state,riverRise:!0},``),C()}),n.addEventListener(`cancel`,e=>{e.preventDefault(),T()}),n.querySelector(`#river-close`).addEventListener(`click`,T),i.addEventListener(`click`,()=>{b=!b,S(),e()}),{get open(){return n.open},get paused(){return b},get shot(){return p},get bridge(){return g===r.bridge||p.bridge>.01},get zoom(){return 1.5**l},get zoomed(){return u>0},get moving(){return _<v||f<1},enable(e){t.hidden=!e||typeof n.showModal!=`function`,n.open&&t.hidden&&T()},historyChange(){return n.open?(w(),location.pathname===`/`):history.state?.riverRise&&!t.hidden&&t.isConnected?(C(),!0):!1},advance(e){let t=f<1;if(t&&(f=Math.min(1,f+e/(.65+.22*Math.abs(u-d))),l=f===1?u:d+(u-d)*a(f)),_>=v)return t;_=Math.min(v,_+e*(y?.5-.5*Math.cos(Math.PI*y/.48):1));let n=a(_/v);return p=_===v?h:{rise:m.rise+(h.rise-m.rise)*n,landing:m.landing+(h.landing-m.landing)*n,bridge:m.bridge+(h.bridge-m.bridge)*n},y&&((y-=e)<=0||_===v)&&E(),g!==r.bridge&&p.bridge<.6&&!c.hidden&&(c.hidden=!0),!0}}}var s=e=>Math.atan2(Math.sin(e),Math.cos(e)),c=e=>e?20:40,l=(e,t)=>t?300:e?100:22;function u(e,t,n){let r=e.at(-1);if(!r)return;let i=t-r.at,a=c(n);if(i>=a||i<-3)return;let o=t-(n?12:20);if(o<e[0].at&&e[0].speed>=.5)return;let l=e.findIndex(e=>e.at>=o),u=l<0?r:e[l],d=l>0?e[l-1]:u,f=d===u?0:(o-d.at)/(u.at-d.at),p=(e,t)=>e+(t-e)*f,m=u.x-d.x,h=u.z-d.z,g=Math.hypot(m,h),_=g>4?Math.atan2(m,h):void 0,v=d.course===null?_:d.course*Math.PI/180,y=u.course===null?_:u.course*Math.PI/180;if(v===void 0&&y===void 0)return;let b=!n&&d.speed<.5&&u.speed<.5&&g<4,x=v===void 0?y:v+(b||y===void 0?0:f*s(y-v)),S=(b?0:Math.min(n?1:2,Math.max(0,o-r.at)))*r.speed,C=b?d.x:p(d.x,u.x)+Math.sin(x)*S,w=b?d.z:p(d.z,u.z)+Math.cos(x)*S,T=p(d.h,u.h),E=b?0:p(d.speed,u.speed)||(g>4?g/(u.at-d.at):0);if(![C,w,T,x,E].every(Number.isFinite)||!n&&w-C>1200)return;let D=E>=.5?1-Math.max(0,o-r.at-(n?1:2))/4:1;if(D<=0)return;let O={x:C,z:w,h:T,yaw:x,speed:E,air:n,alpha:Math.min(D,(a-i)/4)};return r.size&&(O.size=r.size,O.climb=g>4?Math.atan2(u.h-d.h,g):0),O}function d(e,t,n){let r=Math.sin(e.yaw),i=Math.cos(e.yaw),a=e.x-11*r,o=e.z-11*i;for(;t.length&&n-t.at(-1)[2]>14;)t.pop();(!t.length||Math.hypot(a-t[0][0],o-t[0][1])>=2)&&(t.unshift([a,o,n]),t.length>37&&t.pop());let s=[],c=0,l=0;for(let[e,n]of t){let t=(a-e)*r+(o-n)*i,u=(e-a)*i-(n-o)*r;if(t<c)break;for(;s.length<3&&t>=15*(s.length+1);){let e=(15*(s.length+1)-c)/(t-c);s.push(Math.max(-8,Math.min(8,l+e*(u-l))))}c=t,l=u}for(;s.length<3;)s.push(Math.max(-8,Math.min(8,l)));return s.push(Math.min(62,c)),s}function f(){let e=[],t=0,n=0,r=0,i=0,a=0;function o(e){let i=Math.max(0,e-n);n=e,t+=i+Math.max(-i*.05,Math.min(i*.05,e+r-t-i))}function f(s,u){if(t&&s.now<i)return;i=s.now,t?o(u):(t=s.now,a=u),n=u,r=s.now-u;let d=new Set(e);e=[];for(let[t,n]of[[!1,s.ferries],[!0,s.helicopters],[!0,s.airplanes]])for(let r of n?.tracks??[]){if(!r.length||r.some((e,n)=>{if(!n)return!1;let i=r[n-1],a=e.at-i.at;return a<=0||a>c(t)||Math.hypot(e.x-i.x,e.z-i.z)>l(t,e.size)*a+25}))continue;let n;for(let e of d){let i=e.trail.at(-1);if(t===e.air&&r.some(e=>e.at===i.at&&e.x===i.x&&e.z===i.z&&e.h===i.h)){n=e,d.delete(e);break}}e.push({trail:r,air:t,pose:n?.pose,stern:n?.stern??[]})}}function p(n){let r=[];if(!t)return r;o(n);let i=n-a;a=n;for(let a of e){let{air:e,trail:o,pose:c}=a,f=u(o,t,e);if(!f){a.pose=void 0,a.stern.length=0;continue}if(c&&i<1){let t=f.x-c.x,n=f.z-c.z,o=f.h-c.h,u=Math.hypot(t,n,o),d=l(e,f.size);if(u>d*2){c.alpha=Math.max(0,c.alpha-i*2),c.alpha?r.push(c):a.pose=void 0;continue}let p=!e&&!f.speed&&u<4,m=p?0:Math.min(1-Math.exp(-i*4),d*i/Math.max(.001,u));f.x=c.x+m*t,f.z=c.z+m*n,f.h=c.h+m*o;let h=s(f.yaw-c.yaw),g=e?1.5:.45;f.yaw=c.yaw+(p?0:Math.sign(h)*Math.min(Math.abs(h),i*g)),f.climb!==void 0&&(f.climb=(c.climb??0)+(f.climb-(c.climb??0))*(1-Math.exp(-i))),f.speed=c.speed+(u*m/Math.max(.001,i)-c.speed)*(1-Math.exp(-i*2))}f.alpha=Math.min(f.alpha,(c?.alpha??0)+Math.min(.1,i)*2),e||((!c||i>=1||f.speed<.3)&&(a.stern.length=0),f.wake=d(f,a.stern,n)),a.pose=f,r.push(f)}return r}return{ingest:f,frame:p}}function p(){let e=f(),t=0,n,r=e=>{let t=document.querySelector(`.traffic-status`);t&&(t.textContent=e)};async function i(){let a=n=new AbortController,o=performance.now(),s=setTimeout(()=>a.abort(),6e3),c=5e3;try{let t=await fetch(`/api/pier-traffic`,{signal:a.signal,cache:`no-store`,priority:`low`});if(!t.ok)throw Error();let i=await t.json();if(!Number.isFinite(i.now)||![i.ferries,i.helicopters,...i.airplanes?[i.airplanes]:[]].every(e=>Array.isArray(e?.tracks)&&e.tracks.every(e=>Array.isArray(e)&&e.every(e=>e&&[e.at,e.x,e.z,e.h,e.speed].every(Number.isFinite)&&(e.course===null||Number.isFinite(e.course))&&(e.size===void 0||e.size>=5&&e.size<=80)))))throw Error();if(n!==a)return;let s=performance.now();i.now+=Math.min(.15,(s-o)/2e3),e.ingest(i,s/1e3);let c=[i.ferries.available&&`NYC Ferry`,i.helicopters.available&&`adsb.fi`].filter(Boolean);r(c.length?`Connected to `+c.join(` and `)+`.`:`Traffic feeds unavailable.`)}catch{if(n!==a)return;c=3e4,r(`Traffic feeds unavailable.`)}finally{clearTimeout(s),n===a&&(t=window.setTimeout(i,c))}}return{enable(a,o=!1){a?n||i():(clearTimeout(t),n?.abort(),n=void 0,e=f(),o&&r(``))},frame:()=>e.frame(performance.now()/1e3)}}var m={D22:1303,Q01:1534,R30:2e3,R31:2925};function h(e,t){let n=e.route===`B`||e.route===`D`;if(!n&&e.route!==`N`&&e.route!==`Q`)return;let r=e.origin.slice(0,-1),i=e.destination.slice(0,-1),a=e.origin.endsWith(`S`),o=n?`D22`:`Q01`;if(!e.origin.endsWith(a?`S`:`N`)||!e.destination.endsWith(a?`S`:`N`)||(a?r:i)!==o||![`R30`,`R31`].includes(a?i:r))return;let s=e.arrival-e.at;if(!Number.isFinite(s)||s<240||s>840||t<e.at||t>=e.arrival)return;let c=(m[r]+m[i])/s,l=a?1:-1,u=(c*(t-e.at)-m[r])*l,d=(n?10:-10)+l*2;return{route:e.route,track:d,direction:l,along:u,speed:c}}function g(){let e=[],t=0,n=0;function r(r,i){t=r.now-i;let a=[];for(let t of r.groups)if(!(!t||!Number.isFinite(t.timestamp)||r.now-t.timestamp>=60||t.timestamp>r.now+3))for(let n of t.reports){let i=h(n,r.now);if(!i||Math.abs(i.along)>950)continue;let o=[n.origin,n.destination,n.route,n.at].join(`/`),s=e.find(e=>e.key===o);s&&Math.abs(s.along-i.along)>150||a.push({key:o,report:n,stamp:t.timestamp,along:s?.along??i.along})}e=a,n||=i}function i(r){let i=r-n,a=r+t;n=r;let o=[];for(let t of e){if(a-t.stamp>=60)continue;let e=h(t.report,a);if(!e)continue;let n=(e.along-t.along)*e.direction;i>1?t.along=e.along:t.along+=e.direction*i*Math.max(0,Math.min(19,1.4*e.speed,e.speed+.26*n)),!(Math.abs(t.along)+92+e.speed*15>875)&&(o.some(n=>n.track===e.track&&Math.abs(n.along-t.along)<210)||o.push({...e,along:t.along}))}return o}return{ingest:r,frame:i}}function _(){let e=g(),t=0,n,r=[],i=!1,a=null;function o(e){a??=document.querySelector(`#rail-status`),a&&a.textContent!==e&&(a.textContent=e)}async function s(){let a=n=new AbortController,o=setTimeout(()=>a.abort(),6500);try{let t=await fetch(`/api/pier-traffic?trains=1`,{signal:a.signal,cache:`no-store`,priority:`low`});if(!t.ok)throw Error();let o=await t.json();if(a!==n)return;if(!Number.isFinite(o.now)||!Array.isArray(o.groups))throw Error();let s=performance.now()/1e3;e.ingest(o,s),i=!1,r=o.groups.flatMap(e=>e&&Number.isFinite(e.timestamp)?[s+e.timestamp-o.now]:[])}catch{n===a&&(i=!1,r=[],e=g())}finally{clearTimeout(o),n===a&&(t=window.setTimeout(s,12e3))}}return{enable(a){a?n||(i=!0,o(`Checking MTA updates…`),s()):n&&(n.abort(),clearTimeout(t),n=void 0,e=g(),r=[])},frame(){if(!n||i)return[];let t=performance.now()/1e3,a=e.frame(t),s=Array.from(new Set(a.map(e=>e.route))).sort().join(` · `);return o(s?s+` · Estimated from MTA updates`:r.some(e=>t-e<60)?`No crossing currently estimated`:`MTA updates unavailable`),a}}}function v(e){let t=matchMedia(`(prefers-reduced-motion: reduce), (forced-colors: active), (prefers-reduced-transparency: reduce)`),n=document.createElement(`canvas`);n.width=96,n.height=8;let r=n.getContext(`2d`,{willReadFrequently:!0}),i,a=[],o=[],s=[],c=0,l=!1,u=new ResizeObserver(_),d=new Set,f=new IntersectionObserver(e=>{for(let t of e){let e=t.target;t.isIntersecting&&s.includes(e)?d.add(e):d.delete(e)}_()}),p=new WeakMap,m=0;function h(){cancelAnimationFrame(m),!(a[2]===1||!s.length||!o.length)&&(m=requestAnimationFrame(()=>{m=requestAnimationFrame(g)}))}function g(){if(!r||!o.length||!s.length||e.hidden||t.matches)return;let n=e.height*(1-o[3]);r.drawImage(e,0,n*.79,e.width,n*.2,0,0,96,8),i=r.getImageData(0,0,96,8).data,_()}function _(){!c&&d.size&&!document.hidden&&!t.matches&&a.length&&(c=requestAnimationFrame(S))}function v(){f.disconnect(),u.disconnect(),window.removeEventListener(`scroll`,_),d.clear(),s=Array.from(document.querySelectorAll(`.work-group, .featured-project`)),l=!!s[0]?.classList.contains(`work-group`),s.length&&!t.matches&&window.addEventListener(`scroll`,_,{passive:!0});for(let e of s)f.observe(e),u.observe(e);h()}function S(){if(c=0,!d.size||t.matches||document.hidden||e.hidden)return;let n=e.clientWidth,r=e.clientHeight;if(!n||!r)return;let s=b(n,r,o,a),{sx:u,sy:f,day:m,twilight:h,warm:g,shore:_,fx:v}=s,S=Array.from(d,e=>({panel:e,rect:e.getBoundingClientRect()}));for(let{panel:e,rect:t}of S){if(t.bottom<0||t.top>r)continue;let a=e.querySelector(`.reflections canvas`);if(!a){a=document.createElement(`canvas`);let t=document.createElement(`span`);if(t.className=`reflections`,l){let e=document.createElement(`span`);e.className=`work-bevel`,e.append(a),t.append(e)}else t.append(a);a.setAttribute(`aria-hidden`,`true`),e.append(t)}if(!l){let r=t.left+t.width/2,a=(t.top+t.height/2-_)/s.fy,o=(r-n/2)/v,c=Math.exp(-3*((o-u)**2+(a+f)**2)),l=Math.exp(-18*a*a),d=Math.min(95,Math.max(0,Math.floor(96*r/n))),p=Math.min(7,Math.max(0,4+a*12)),b=Math.min(6,Math.floor(p)),x=4*(b*96+d),S=(1-m)*l,C=g*(m+h)*(.35+.65*c),w=y.map((e,t)=>{let n=[144,201,255][t],r=[255,183,108][t],a=i?.[x+t]??0,o=i?.[x+384+t]??0,s=S*(a+(o-a)*(p-b));return Math.min(255,Math.round(n+(r-n)*C+s*.65+m*c*30))}),T=.022+.04*l+.026*m*c,E=w.join(` `);e.style.getPropertyValue(`--reflection`)!==E&&e.style.setProperty(`--reflection`,E);let D=T.toFixed(3);e.style.getPropertyValue(`--wash`)!==D&&e.style.setProperty(`--wash`,D)}let o=Math.ceil(t.width/5),c=Math.ceil(t.height/5);a.width!==o&&(a.width=o),a.height!==c&&(a.height=c);let d=a.getContext(`2d`);if(!d)continue;let b=p.get(a);(!b||b.width!==o||b.height!==c)&&(b=d.createImageData(o,c),p.set(a,b)),x(b,t,s,i,l?a.closest(`.reflections`):null),d.putImageData(b,0,0)}}return t.addEventListener(`change`,v),document.addEventListener(`visibilitychange`,_),{mount:v,update(e,t){a=e,o=t,h(),_()}}}var y=[650,530,460];function b(e,t,n,r){let[i,a,o,s]=r,c=i*Math.PI/180,l=a-n[0],u=Math.sin(l)*Math.cos(c),d=-Math.sin(c),f=Math.cos(l)*Math.cos(c),p=t*(1-n[3]),m=e*n[1],h=t*n[2];return{width:e,sx:u,sy:d,sz:f,day:o,twilight:s,warm:Math.exp(-Math.abs(i-3)*.09),shore:p,fx:m,fy:h}}function x(e,t,n,r,i){let{width:a,height:o,data:s}=e,{width:c,sx:l,sy:u,sz:d,day:f,twilight:p,shore:m,fx:h,fy:g}=n,_=n.warm*(f+p);if(i){let e=c/2-t.left+h*l*(.64*f+.32*p),n=m-t.top+g*u*(.8*f+.4*p),r=[151+104*_,207-27*_,255-144*_].map(Math.round).join(` `),a=.022+.032*f+.02*_;i.style.background=`radial-gradient(${Math.round(g*.78)}px at ${e.toFixed(1)}px ${n.toFixed(1)}px,rgb(${r} / ${a.toFixed(3)}),transparent)`}for(let e=0;e<o;e++){let n=(e+.5)*t.height/o,v=(t.top+n-m)/g,b=(1-f)*Math.exp(-6*v*v),x=Math.max(0,Math.min(7,3.5+v*6)),S=Math.min(6,Math.floor(x));if(!i&&e>=2&&e<o-2)continue;let C=e<8||e>=o-8?8:2;for(let i=0;i<a;i++){e>=2&&e<o-2&&i===C&&(i=Math.max(i,a-C));let m=(i+.5)*t.width/a,g=t.left+m,w=(g-c/2)/h,T=.18*Math.cos(m*.018+n*.011),E=.16*Math.sin(n*.021-m*.009),D=1/Math.hypot(1,w,v),O=1+T*T+E*E,k=(1-w*T-v*E)*D,A=k/Math.sqrt(O),j=2*k/O*(l*T+u*E+d)+D*(w*l+v*u-d),M=Math.max(0,j)**8*(f+.45*p),ee=4*Math.PI*780*Math.sqrt(1.46**2-1+A**2),N=f*(.5+.5*j),P=Math.max(0,Math.min(95,95*g/c+T*5)),F=Math.min(94,Math.floor(P)),I=4*(e*a+i);for(let e=0;e<3;e++){let t=0;if(r&&b>0){let n=4*(S*96+F)+e,i=n+384,a=r[n]+(r[n+4]-r[n])*(P-F);t=b*(a+(r[i]+(r[i+4]-r[i])*(P-F)-a)*(x-S))}let n=.925-.09*Math.cos(ee/y[e]),i=132+36*e+35*(1-A)+N*34;s[I+e]=n*(i+M*(104-e*58*_)+t*.82)}s[I+3]=118+46*(1-A)+32*N+35*M+20*b}}}function S(){if(!window.location.hash)return null;let e;try{e=decodeURIComponent(window.location.hash.slice(1))}catch{return null}let t=document.getElementById(e);return t?.classList.contains(`project`)?t:null}function C(){let e=S();if(!e){location.hash||document.querySelector(`details[data-project-details][open]`)?.closest(`article`)?.scrollIntoView();return}let t=e.querySelector(`details[data-project-details]`);t&&E(t,!0,!1),e.scrollIntoView({block:`start`,behavior:`auto`})}var w=matchMedia(`(prefers-reduced-motion: reduce)`),T=new Map;function E(e,t,n=!0){let r=e.querySelector(`.project-detail-body`),i=e.open?r.getBoundingClientRect().height:0,a=e.open?getComputedStyle(r).opacity:`0`;if(T.get(e)?.cancel(),T.delete(e),e.classList.remove(`closing`),!n||w.matches||!r.animate){e.open=t;return}e.open=!0,e.classList.toggle(`closing`,!t);let o=r.animate([{height:i+`px`,opacity:a},{height:(t?r.scrollHeight:0)+`px`,opacity:Number(t)}],{duration:t?260:190,easing:`cubic-bezier(.22,.7,.25,1)`});T.set(e,o),o.onfinish=()=>{T.get(e)===o&&(T.delete(e),e.open=t,e.classList.remove(`closing`))}}function D(){for(let e of document.querySelectorAll(`details[data-project-details]`))e.querySelector(`summary`).addEventListener(`click`,t=>{t.preventDefault(),E(e,!e.open||e.classList.contains(`closing`))});let e=matchMedia(`(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)`);for(let t of document.querySelectorAll(`.work-group`)){let n=0,r=0,i=0;function a(){cancelAnimationFrame(n),n=0,t.classList.remove(`is-lit`)}t.addEventListener(`pointermove`,a=>{!e.matches||a.pointerType===`touch`||(r=a.clientX,i=a.clientY,!n&&(n=requestAnimationFrame(()=>{n=0;let e=t.getBoundingClientRect();t.style.setProperty(`--light-x`,r-e.left+`px`),t.style.setProperty(`--light-y`,i-e.top+`px`),t.classList.add(`is-lit`)})))}),t.addEventListener(`pointerleave`,a),t.addEventListener(`pointercancel`,a),e.addEventListener(`change`,a)}}function O(){for(let e of document.querySelectorAll(`[data-copy-link], [data-copy-address]`)){let t=e instanceof HTMLAnchorElement,n=t?`copy link`:`copy`,r=t?e.href:e.dataset.copyAddress,i=e.closest(`article, section`)?.querySelector(`h2,h3`)?.textContent.trim()||``;e.hidden=!1,e.textContent=n,e.setAttribute(`aria-label`,n+` for `+i);let a=document.createElement(`span`);a.className=`visually-hidden`,a.setAttribute(`role`,`status`),e.after(a);let o,s;e.addEventListener(`click`,async c=>{if(!(t&&(c.ctrlKey||c.metaKey||c.shiftKey||c.altKey))&&(c.preventDefault(),!e.hasAttribute(`aria-busy`))){e.setAttribute(`aria-busy`,`true`),clearTimeout(o),s?.remove(),a.textContent=``;try{await navigator.clipboard.writeText(r),e.textContent=`copied ✓`,a.textContent=i+(t?` link copied`:` address copied`),o=window.setTimeout(()=>{e.textContent=n},2200)}catch{e.textContent=n;let t=document.createElement(`input`);s=t,t.className=`manual-copy`,t.readOnly=!0,t.value=r,t.setAttribute(`aria-label`,`Copy manually`),e.parentElement.after(t),a.textContent=`Automatic copy unavailable. Copy the selected text manually.`,t.focus(),t.select(),t.addEventListener(`keydown`,n=>{n.key===`Escape`&&(t.remove(),e.focus())})}finally{e.removeAttribute(`aria-busy`)}}})}}var k=`title, link[rel=canonical], meta[name=description], meta[name=robots], meta[property^="og:"], meta[name^="twitter:"], script[type="application/ld+json"]`;function A(e){let t=e.querySelector(`main#main`),n=e.querySelector(`footer.base`);if(!t||!n||!e.querySelector(`#shell > #flight`))throw Error(`Unknown page layout`);return{main:t,footer:n,note:e.querySelector(`.scene-note`),current:e.querySelector(`.primary-nav [aria-current]`)?.getAttribute(`href`),head:[...e.head.querySelectorAll(k)],initialized:!1}}function j(e,t){let n=document.getElementById(`shell`),r=matchMedia(`(prefers-reduced-motion: reduce)`),i=A(document),a=new Map([[location.pathname,i]]),o,s=0,c=0,l=new Map;history.replaceState({...history.state,entry:c},``),history.scrollRestoration=`manual`;function u(){i.initialized||(D(),O(),i.initialized=!0),e()}u(),C(),window.addEventListener(`hashchange`,C);async function d(e,t){o?.abort();let d=o=new AbortController;try{let o=a.get(e.pathname);if(!o){let t=await fetch(e,{signal:d.signal});if(!t.ok||t.redirected||!t.headers.get(`content-type`)?.includes(`text/html`))throw Error(`Expected a static page`);let n=new DOMParser().parseFromString(await t.text(),`text/html`);if(d.signal.aborted)return;if(n.querySelector(`script[type=module]`)?.src!==document.querySelector(`script[type=module]`)?.src)throw Error(`Site version changed`);o=A(n),a.set(e.pathname,o)}if(l.set(c,scrollY),t||history.pushState({entry:++s},``,e),c=history.state?.entry??++s,o!==i){i.note?.remove(),i.main.replaceWith(o.main),i.footer.replaceWith(o.footer),n.classList.toggle(`landing`,!!o.note),o.note&&n.after(o.note);for(let e of i.head)e.remove();document.head.append(...o.head);for(let e of document.querySelectorAll(`.primary-nav a`))e.getAttribute(`href`)===o.current?e.setAttribute(`aria-current`,`page`):e.removeAttribute(`aria-current`);if(i=o,u(),!r.matches&&typeof i.main.animate==`function`)for(let e of i.main.querySelectorAll(`.hero, .featured, .subpage, .work-page .subpage-header, .work-group`))e.animate([{opacity:0},{opacity:1}],{duration:180,easing:`ease-out`})}i.main.focus({preventScroll:!0}),window.scrollTo(0,t?l.get(c)??0:0),(!t||!l.has(c))&&(e.hash===`#main`?i.main.scrollIntoView():C())}catch{d.signal.aborted||location.assign(e.href)}}document.addEventListener(`click`,e=>{if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||!(e.target instanceof Element))return;let t=e.target.closest(`a[href]`);if(!t||t.target||t.hasAttribute(`download`)||t.hasAttribute(`data-copy-link`))return;let n=new URL(t.href);if(!(n.origin!==location.origin||!/^\/(?:work\/(?:[\w-]+\/)?|contact\/|socials\/|crypto\/)?$/.test(n.pathname))){if(n.hash&&n.hash!==`#main`&&n.pathname===location.pathname){o?.abort();return}if(e.preventDefault(),n.href===location.href&&i===a.get(n.pathname)){o?.abort(),i.main.focus({preventScroll:!0}),window.scrollTo(0,0);return}d(n,!1)}}),window.addEventListener(`popstate`,()=>{if(!t()){if(i===a.get(location.pathname)&&location.hash&&location.hash!==`#main`){o?.abort();return}d(new URL(location.href),!0)}})}function M(e,t,n,r,i,a){let{scale:o,width:s,height:c,offsetLeft:l,offsetTop:u}=t;if(o<1.15||n<=0||e.width<=0)return;let d=Math.max(0,l-e.left),f=Math.max(0,u-e.top),p=Math.min(e.width,l+s-e.left)-d,m=Math.min(n,u+c-e.top)-f;if(p<1||m<1)return;let h=e.width<=760?3e6:126e5,g=Math.min(o*a,r/p,i/m,Math.sqrt(h/(p*m)));if(!(g<=1.05*r/e.width))return{x:d,y:f,w:p,h:m,W:Math.floor(p*g),H:Math.floor(m*g),region:[d/e.width,1-(f+m)/n,p/e.width,m/n]}}function ee(e,t){let n=window.visualViewport,r,i=0,a=``;function o(){clearTimeout(i),a=``,r&&=(r.remove(),r.width=r.height=0,void 0)}function s(){let i=t();if(!n||!i||document.hidden)return o();let s=e.getBoundingClientRect(),c=M(s,n,s.height*(1-i.view[3]),e.width,e.height,devicePixelRatio);if(!c)return o();let l=[...c.region,c.W,c.H].join();if(a===l)return;let{W:u,H:d,x:f,y:p,w:m,h}=c;if(!u||!d)return o();try{let t=r??document.createElement(`canvas`),n=t.getContext(`2d`,{alpha:!1});if(!n)return o();t.width!==u&&(t.width=u),t.height!==d&&(t.height=d),i.paint(c,n),t.setAttribute(`aria-hidden`,`true`),t.className=`skyline-detail`,Object.assign(t.style,{position:getComputedStyle(e).position,pointerEvents:`none`,zIndex:`-2`,left:e.offsetLeft+f+`px`,top:e.offsetTop+p+`px`,width:m+`px`,height:h+`px`}),r||e.after(t),r=t,a=l}catch(e){o(),console.warn(`Skyline detail unavailable`,e)}}function c(){if(clearTimeout(i),!n||n.scale<1.15||document.hidden){r&&o();return}i=window.setTimeout(s,150)}return n?.addEventListener(`resize`,c),n?.addEventListener(`scroll`,c),window.addEventListener(`scroll`,c,{passive:!0}),document.addEventListener(`visibilitychange`,c),()=>{a=``,t()?c():o()}}var{PI:N,sin:P,cos:F,tan:I,asin:L,atan2:te,acos:ne,sqrt:R,abs:re,round:ie,floor:ae}=Math,z=N/180,oe=1e3*60*60*24,se=2440588,ce=2451545;function le(e){return e.valueOf()/oe-.5+se-ce}function ue(e){let t=2e3+e/365.2425,n;return t<1920?(n=t-1900,-2.79+n*(1.494119+n*(-.0598939+n*(.0061966-n*197e-6)))):t<1941?(n=t-1920,21.2+n*(.84493+n*(-.0761+n*.0020936))):t<1961?(n=t-1950,29.07+n*(.407+n*(-1/233+n/2547))):t<1986?(n=t-1975,45.45+n*(1.067+n*(-1/260-n/718))):t<2005?(n=t-2e3,63.86+n*(.3345+n*(-.060374+n*(.0017275+n*(651814e-9+n*2373599e-11))))):t<2050?(n=t-2e3,62.92+n*(.32217+n*.005589)):(n=(t-1820)/100,-20+32*n*n-.5628*(2150-t))}function de(e){return e+ue(e)/86400}function fe(e,t,n){return(te(P(e),F(e)*P(t)-I(n)*F(t))/z+540)%360}function pe(e,t,n){return L(P(t)*P(n)+F(t)*F(n)*F(e))}function me(e,t){return z*(280.46061837+360.98564736629*e)-t}function he(e){return e<0&&(e=0),2967e-7/I(e+.00312536/(e+.08901179))}function ge(e){let t=e/36525,n=z*(280.46646+t*(36000.76983+t*3032e-7)),r=z*(357.52911+t*(35999.05029-t*1537e-7)),i=P(r),a=F(r),o=z*((1.914602-t*(.004817+t*14e-6))*i+(.019993-101e-6*t)*2*i*a+289e-6*i*(3-4*i*i)),s=z*(125.04-1934.136*t),c=n+o-z*(.00569+.00478*P(s)),l=z*(23.439291-t*(.0130042+t*(16e-8-t*504e-9)))+z*.00256*F(s);return{ra:te(F(l)*P(c),F(c)),dec:L(P(l)*P(c)),lon:c}}function _e(e,t,n){let r=z*-n,i=z*t,a=le(e),o=ge(de(a)),s=me(a,r)-o.ra,c=pe(s,i,o.dec);return{azimuth:fe(s,i,o.dec),altitude:(c+he(c))/z}}new Int32Array([0,0,1,0,6288774,-20905355,2,0,-1,0,1274027,-3699111,2,0,0,0,658314,-2955968,0,0,2,0,213618,-569925,0,1,0,0,-185116,48888,0,0,0,2,-114332,-3149,2,0,-2,0,58793,246158,2,-1,-1,0,57066,-152138,2,0,1,0,53322,-170733,2,-1,0,0,45758,-204586,0,1,-1,0,-40923,-129620,1,0,0,0,-34720,108743,0,1,1,0,-30383,104755,2,0,0,-2,15327,10321,0,0,1,2,-12528,0,0,0,1,-2,10980,79661,4,0,-1,0,10675,-34782,0,0,3,0,10034,-23210,4,0,-2,0,8548,-21636,2,1,-1,0,-7888,24208,2,1,0,0,-6766,30824,1,0,-1,0,-5163,-8379,1,1,0,0,4987,-16675,2,-1,1,0,4036,-12831,2,0,2,0,3994,-10445,4,0,0,0,3861,-11650,2,0,-3,0,3665,14403,0,1,-2,0,-2689,-7003,2,0,-1,2,-2602,0,2,-1,-2,0,2390,10056,1,0,1,0,-2348,6322,2,-2,0,0,2236,-9884,0,1,2,0,-2120,5751,0,2,0,0,-2069,0,2,-2,-1,0,2048,-4950,2,0,1,-2,-1773,4130,2,0,0,2,-1595,0,4,-1,-1,0,1215,-3958,0,0,2,2,-1110,0,3,0,-1,0,-892,3258,2,1,1,0,-810,2616,4,-1,-2,0,759,-1897,0,2,-1,0,-713,-2117,2,2,-1,0,-700,2354,2,1,-2,0,691,0,2,-1,0,-2,596,0,4,0,1,0,549,-1423,0,0,4,0,537,-1117,4,-1,0,0,520,-1571,1,0,-2,0,-487,-1739,2,1,0,-2,-399,0,0,0,2,-2,-381,-4421,1,1,1,0,351,0,3,0,-2,0,-340,0,4,0,-3,0,330,0,2,-1,2,0,327,0,0,2,1,0,-323,1165,1,1,-1,0,299,0,2,0,3,0,294,0,2,0,-1,-2,0,8752]),new Int32Array([0,0,0,1,5128122,0,0,1,1,280602,0,0,1,-1,277693,2,0,0,-1,173237,2,0,-1,1,55413,2,0,-1,-1,46271,2,0,0,1,32573,0,0,2,1,17198,2,0,1,-1,9266,0,0,2,-1,8822,2,-1,0,-1,8216,2,0,-2,-1,4324,2,0,1,1,4200,2,1,0,-1,-3359,2,-1,-1,1,2463,2,-1,0,1,2211,2,-1,-1,-1,2065,0,1,-1,-1,-1870,4,0,-1,-1,1828,0,1,0,1,-1794,0,0,0,3,-1749,0,1,-1,1,-1565,1,0,0,1,-1491,0,1,1,1,-1475,0,1,1,-1,-1410,0,1,0,-1,-1344,1,0,0,-1,-1335,0,0,3,1,1107,4,0,0,-1,1021,4,0,-1,1,833,0,0,1,-3,777,4,0,-2,1,671,2,0,0,-3,607,2,0,2,-1,596,2,-1,1,-1,491,2,0,-2,1,-451,0,0,3,-1,439,2,0,2,1,422,2,0,-3,-1,421,2,1,-1,1,-366,2,1,0,1,-351,4,0,0,1,331,2,-1,1,1,315,2,-2,0,-1,302,0,0,1,3,-283,2,1,1,-1,-229,1,1,0,-1,223,1,1,0,1,223,0,1,-2,-1,-220,2,1,-1,-1,-220,1,0,1,1,-185,2,-1,-2,-1,181,0,1,2,1,-177,4,0,-2,-1,176,4,-1,-1,-1,166,1,0,1,-1,-164,4,0,1,-1,132,1,0,-1,-1,-119,4,-1,0,-1,115,2,-2,0,1,107]);function ve(e){let t=_e(e,40.7015,-73.99744),{altitude:n}=t,r=document.documentElement;return r.dataset.scene=n>2?`light`:`dark`,r.dataset.phase=n>2?`day`:n<-9?`night`:`blue`,t}function B(){let e=[];function t(t,n,r,i){let[a,o,s]=n.map((e,n)=>e-t[n]),[c,l,u]=r.map((e,n)=>e-t[n]),d=[o*u-s*l,s*c-a*u,a*l-o*c],f=Math.hypot(...d);if(!(f<1e-8))for(let a of[t,n,r])e.push(...a,...d.map(e=>e/f),i)}function n(e,n,r,i,a){t(e,n,r,a),t(e,r,i,a)}function r(e,r,...i){let a=i.map(([t,n,r,i,a])=>Array.from({length:36},(o,s)=>{let c=Math.floor(s/9),l=(c+s%9/8)*Math.PI/2;return[e+([1,2].includes(c)?-1:1)*(n-a)+a*Math.cos(l),t,(c<2?i-a:r+a)+a*Math.sin(l)]}));for(let e=1;e<a.length;e++){let i=a[e-1],o=a[e];o.forEach((s,c)=>{let l=(c+1)%o.length;n(i[c],i[l],o[l],s,r),e===a.length-1&&t(o[0],s,o[l],r),e===1&&t(i[0],i[l],i[c],r)})}}function i(t,n,r,i,a,o,s,c=12){let l=(l,u)=>{let d=l*Math.PI/c,f=(u/c-.5)*Math.PI,p=Math.cos(d)*Math.cos(f),m=Math.sin(f),h=Math.sin(d)*Math.cos(f);e.push(t+i*p,n+a*m,r+o*h,p/i,m/a,h/o,s)};for(let e=0;e<c*2;e++)for(let t=0;t<c;t++)l(e,t),l(e+1,t),l(e+1,t+1),l(e,t),l(e+1,t+1),l(e,t+1)}function a(e,t,r,i=3,a=r){let[o,s,c]=t.map((t,n)=>t-e[n]),l=Math.hypot(o,s,c),u=Math.hypot(o,c),d=u?[c/u,0,-o/u]:[1,0,0],f=[s*d[2]/l,(c*d[0]-o*d[2])/l,-s*d[0]/l];function p(e,t,n){let r=t*Math.PI/5;return e.map((e,t)=>e+n*(d[t]*Math.sin(r)+f[t]*Math.cos(r)))}for(let o=0;o<10;o++)n(p(e,o,r),p(e,o+1,r),p(t,o+1,a),p(t,o,a),i)}for(let e of[-1,1]){let t=e*3.05;r(t,1,[-.3,.77,-12,11,.68],[1.18,1.08,-12.7,13.2,1.07]),r(t,10,[1.15,1.1,-12.7,13.2,1.08],[1.68,1.11,-12.75,13.3,1.09]),a([e*3.95,2,-11],[e*3.95,2,10],.12,1);for(let e of[2,5.12]){let n=e===2?11:4.5;a([t*1.2,e+1,-11.5],[t*1.2,e+1,n],.055,0);for(let r=-11.5;r<n;r+=1.6)a([t*1.2,e,r],[t*1.2,e+1,r],.046,0)}for(let e=-9;e<9;e+=1.52)a([t*1.16,2.64,e],[t*1.16,4.59,e-.36],.09,0);i(e*3.25,5.54,7,.23,.18,.2,e<0?4:5,6)}r(0,0,[1.58,4.05,-12.6,12.5,2.6],[2.75,3.95,-12.4,12.1,2.5]),r(0,2,[2.71,3.55,-9.8,10.4,1.1],[4.62,3.55,-10,9.3,1.2]),r(0,0,[4.57,3.91,-11.8,10.5,1.3],[5.13,3.86,-11.8,10,1.3]),r(0,10,[5.13,3.78,-11.6,9.9,1.25],[5.37,3.78,-11.6,9.9,1.25]),r(0,0,[5.26,2.82,1,8,.8],[6.07,2.77,1,8,.8]),r(0,2,[6.06,2.77,1,8,.8],[7.29,2.79,1,8.57,.8]),r(0,0,[7.28,2.92,.8,8.85,1],[7.61,2.92,.8,8.8,1]),a([0,7.6,3],[0,10.43,3],.1),a([-1.5,9.2,3],[1.5,9.2,3],.13,0),i(0,10.48,3,.2,.18,.2,6,6);for(let e of[-1,1]){let t=e*2.4;r(t,3,[5.37,.49,-3.5,-1.4,.22],[5.86,.46,-3.45,-1.45,.22]);for(let e=0;e<4;e++){let n=-5.5-e*1.19;a([t-.78,5.92,n],[t+.78,5.92,n],.115,0),a([t-.78,5.72,n+.22],[t+.78,5.72,n+.22],.16,10)}for(let t of[-8.5,.3]){let n=n=>[e*3.98,5.72+.31*Math.cos(n*Math.PI/6),t+.31*Math.sin(n*Math.PI/6)];for(let e=0;e<12;e++)a(n(e),n(e+1),.079,e%3?11:0)}}a([-.93,8.27,5],[.93,8.27,5],.18,0),a([0,7.6,5],[0,8.28,5],.12,3);let o=e.length/7;n([-27,0,-70],[27,0,-70],[27,0,16],[-27,0,16],9);let s=e.length/7;i(0,0,.82,1.13,1.16,2.78,7,24),i(0,1.03,-.21,.76,.53,1.64,3,14),a([0,.31,-1],[0,.85,-7.05],.46,0,.11),a([0,.83,-6.78],[0,2.08,-7.21],.26,1,.12),a([0,1.18,0],[0,1.91,0],.094);for(let e of[-1,1]){let t=.97*e;a([t,-1.48,-1.4],[t,-1.48,2.56],.056),a([t,-1.48,2.56],[t,-1.3,2.89],.056);for(let e of[-.6,1.85])a([t*.57,-.65,e],[t,-1.48,e],.057);a([0,.68,-5.22],[e*1.33,.68,-5.22],.12,3),i(e*1.33,.68,-5.22,.1,.11,.14,e<0?4:5,6)}i(0,2.15,-7.21,.21,.19,.21,4,6),i(0,-.54,3.2,.24,.2,.24,6,6),n([-5.6,1.91,-5.6],[5.6,1.91,-5.6],[5.6,1.91,5.6],[-5.6,1.91,5.6],8),n([.24,-.03,-8],[.24,1.93,-8],[.24,1.93,-6.04],[.24,-.03,-6.04],8);let c=e.length/7,l=(e,t,n,r=20)=>Array.from({length:r},(i,a)=>[t*Math.cos(a*2*Math.PI/r),n+t*Math.sin(a*2*Math.PI/r),e]),u=[[.5,.002,-.012],[.487,.016,-.009],[.462,.03,-.004],[.425,.042,0],[.37,.049,0],[-.17,.049,0],[-.28,.042,.006],[-.38,.027,.018],[-.46,.012,.03],[-.5,.004,.034]];for(let e=1;e<u.length;e++){let[t,r]=[u[e-1],u[e]].map(([e,t,n])=>l(e,t,n));t.forEach((e,i)=>{let a=(i+1)%t.length;n(e,t[a],r[a],r[i],12)})}function d(e,t,r,i,a=!1){let o=([e,t,n,i],o,s)=>{let c=n+(i-n)*o,l=s*r*(1-Math.abs(o-.35)*1.35);return a?[l,e,c]:[e,t+l,c]};for(let r of[-1,1])for(let[a,s]of[[0,.35],[.35,1]])n(o(e,a,r),o(t,a,r),o(t,s,r),o(e,s,r),i)}for(let e of[-1,1])d([e*.03,-.026,.135,-.075],[e*.19,-.008,.03,-.075],.011,13),d([e*.19,-.008,.03,-.075],[e*.455,.02,-.115,-.155],.006,13),d([e*.455,.02,-.115,-.155],[e*.47,.072,-.155,-.18],.003,13),d([e*.012,.03,-.39,-.47],[e*.175,.042,-.465,-.505],.004,13),a([e*.165,-.047,.02],[e*.165,-.047,.115],.024,14,.029),a([e*.165,-.047,-.02],[e*.165,-.047,.02],.014,3,.024),i(e*.468,.03,-.135,.004,.004,.006,e<0?4:5,5),i(e*.055,-.018,.13,.005,.005,.005,6,5);return d([.03,0,-.335,-.475],[.185,0,-.462,-.512],.0055,13,!0),i(0,.054,.02,.004,.004,.007,4,5),i(0,.036,-.503,.004,.004,.004,6,5),{data:new Float32Array(e),split:s,hullCount:o,plane:c}}var ye=`
uniform highp sampler2D styles;
struct Style{
  vec3 wall,glass,frame;
  vec2 aperture;
  float layer,size;   // scan and the metres it covers
  float recess,coat;  // metres behind the wall, reflectance at normal incidence
  float fin;          // projecting mullion in metres
  float home;         // 1 residential, 0 offices
  float curtain;      // 1 when the spandrels are glass too
  float flood;        // 1 for crowns lit from below after dark
};
Style style(float tile,float id){
  Style s;
  s.flood=0.;
  // Surveyed buildings carry their own finish, baked by city_model.py.
  if(tile>=100.){
    int row=int(tile)-100;
    vec4 a=texelFetch(styles,ivec2(0,row),0),b=texelFetch(styles,ivec2(1,row),0),c=texelFetch(styles,ivec2(2,row),0),
      e=texelFetch(styles,ivec2(3,row),0),f=texelFetch(styles,ivec2(4,row),0);
    s.wall=a.rgb;s.glass=b.rgb;s.coat=b.a;s.frame=c.rgb;s.recess=c.a;
    s.aperture=e.xy;s.fin=e.z;s.home=e.w;s.curtain=f.x;s.layer=f.y;s.size=f.z;s.flood=f.w;
    return s;
  }
  float h=hash(vec2(id,61.)),g=hash(vec2(id,17.)),j=hash(vec2(id,5.3));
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
}`,be=`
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
  vec3 street=vec3(.46,.33,.205)*exp(-max(0.,y-4.)/9.)*.40+vec3(.075,.048,.030)*exp(-y/75.)*.36;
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
  if(s.layer==0.&&s.curtain<.5&&s.fin==0.&&tile!=58.&&tile!=0.&&tile!=43.){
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
  // After dark small tilts only break up points of light, so relax them.
  vec2 tilt=((vec2(unique,hash(index+seed+2.))-.5)*vec2(.011,.008)+bow)*(.4+.6*d);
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
  // Lamplight crosses the coating once and keeps most of its own colour.
  // Daylight crosses it twice and takes on the full tint.
  vec3 through=mix(vec3(dot(s.glass,vec3(.3,.5,.2))),s.glass,mix(.22,1.,d));
  vec3 window=mirror*F+glint+inner*through*(1.-F)*.86;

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
`;function xe(e,t,n){let r=977,i=()=>(r=Math.imul(r,1664525)+1013904223>>>0)/4294967296;function a(t,n,r,i=0,a=1,o=[0,0,1,0,1,1,0,1]){let[s,c]=t,l=Math.atan2(c[2]-s[2],c[0]-s[0]);for(let s of[0,1,2,0,2,3])e.push(...t[s],o[2*s],o[2*s+1],l,n,r,i,a,0,0)}function o([t,n],r,i,a=1){for(let o of n){let n=t[2*o]/10,s=t[2*o+1]/10;e.push(n,r,s,n,s,0,i,2,0,a,0,0)}}function s(e,t,n,r,i=0,o=1){for(let s of e){let e=0;for(let c=2;c<s.length;c+=2){let[l,u,d,f]=[s[c-2]/10,s[c-1]/10,s[c]/10,s[c+1]/10],p=Math.hypot(d-l,f-u);if(!(p<.05)){if(i){let e=(d-l)/p*i,t=(f-u)/p*i;l-=t,d-=t,u+=e,f+=e}a([[l,t,u],[d,t,f],[d,n,f],[l,n,u]],r,2,0,o,[e,t,e+p,t,e+p,n,e,n]),e+=p}}}}o(n.land,2.4,22),o(n.green,2.5,49),o(n.roads,2.46,23),o(n.deck,2.3,25),s(n.quay,-3,2.4,32),s(n.quay,2.4,2.75,24),s(n.berths,-1.5,2.3,30);for(let[e,t]of[[3.44,3.5],[2.98,3.02]])s(n.quay,e,t,4,.5),s(n.berths,e-.1,t-.1,4,.35);o(n.raised,9.9,23),o(n.raised,8.3,17,.35),s(n.parapet,8.1,9.75,46),s(n.parapet,9.75,11,43),s(n.parapet,9.75,11,43,.35);let c=[[],[],[],[]];n.bents.forEach(([e,n,r,i],a)=>{let o=e/10,s=n/10,l=Math.min(13,r/20),u=i/1e3,d=-Math.sin(u),f=Math.cos(u),p=e=>[o+d*e,s+f*e];for(let e of[-l*.72,l*.72]){let[n,r]=p(e);t(n,r,2.3,1.05,1.05,7.3,u,46,2)}t(o,s,7.2,1.15,2*l-1.2,8.3,u,46,2);let[m,h]=p(l*.35);if(t(m,h,7.95,2.6,.5,8.1,u,5,2),a%2==0)for(let e of[-1,1]){let[n,r]=p(e*(l-.2)),[i,a]=p(e*(l-1.6));t(n,r,11,.16,.16,18.4,u,4,2),t((n+i)/2,(r+a)/2,18.35,.16,1.6,18.5,u,4,2),t(i,a,18.2,.4,.95,18.36,u,5,2)}r<320&&[-.64,-.3,.3,.64].forEach((e,t)=>c[t].push(p(e*l)))});for(let e of c)for(let n=1;n<e.length;n++){let[r,a]=e[n-1],[o,s]=e[n];if(Math.hypot(o-r,s-a)>40||i()>.62)continue;let c=i(),l=r+(o-r)*c,u=a+(s-a)*c,d=Math.atan2(s-a,o-r),f=[0,3,7,0,3,7,1,3,0,7,3,7,0,2,3,7,1,0,6,3][Math.floor(i()*20)];if(i()>.92){t(l,u,10.4,6.4,2.4,13.1,d,45,2,i()>.4?0:7),t(l+4.2*Math.cos(d),u+4.2*Math.sin(d),10.3,1.9,2.2,12.3,d,48,2,0);continue}let p=i()>.72?.45:0;t(l,u,10.25,4.6,1.84,10.98+p*.5,d,48,2,f),t(l,u,10.98+p*.5,2.5+p*2,1.62,11.48+p,d,48,2,f)}for(let e of[...n.quay,...n.berths]){let n=12;for(let r=2;r<e.length;r+=2){let[i,a,o,s]=[e[r-2]/10,e[r-1]/10,e[r]/10,e[r+1]/10],c=Math.hypot(o-i,s-a);for(;n<c;n+=24){let e=(o-i)/c,r=(s-a)/c,l=i+e*n-r*2.4,u=a+r*n+e*2.4;l<-1450||l>1300||u>1300||u<-900||(t(l,u,2.3,.14,.14,7.1,0,4,2),t(l,u,7.1,.5,.5,7.65,0,5,2))}n-=c}}n.trees.forEach(([r,a,o,s],c)=>{let l=r/10,u=a/10,d=i()*100,f=c<n.shore,p=Math.min(21,4.6+o*.46),m=Math.min(6.4,1.5+o*.17),h=s===2;t(l,u,2.3,.16+o*.02,.16+o*.02,p-m*.7,i(),47,d,0);let g=Array.from({length:f?7:3},(e,t)=>{let n=i()*6.283,r=h?0:m*.5*Math.sqrt(i());return[l+r*Math.cos(n),h?3+t*p*.14:p-m*(.1+.95*i()),u+r*Math.sin(n),h?m*(.7-.08*t):m*(f?.42+.26*i():.62+.2*i())]}),_=f?170:26,v=f?1:2.7;for(let t=0;t<_;t++){let[n,r,a,o]=g[t%g.length],c=i()*6.283,l=i()*2-1,u=Math.sqrt(1-l*l)*o*(.62+.36*i()),f=[n+u*Math.cos(c),Math.max(3.2,r+l*o*.82),a+u*Math.sin(c)],p=(.24+.28*i())*v,m=i()*6.283,h=i()*1.4-.7,_=[Math.cos(m)*p,h*p*.6,Math.sin(m)*p],y=[-Math.sin(m)*p*h,p*.85,Math.cos(m)*p*h],b=Math.max(.3,Math.min(1,.62+.42*l));for(let[t,n]of[[-1,-.45],[.9,-.7],[.05,1.05]])e.push(f[0]+t*_[0]+n*y[0],f[1]+t*_[1]+n*y[1],f[2]+t*_[2]+n*y[2],t,n,m,44,d,s,b,0,0)}}),t(-990,0,2.3,17,12,6.8,-1.05,1,2,60),t(-990,0,6.8,18,13,7.1,-1.05,12,2),t(-950,-58,2.3,.16,.16,10,0,4,2),t(-949.2,-58,9.5,1.8,.4,9.95,0,45,2,5);function l(e,n,r,i,o,s,c,l=2){let u=Math.cos(r),f=Math.sin(r),p=(t,r,a,s)=>{let c=t/14,l=(c-.5)*i,d=.5*o*Math.min(1,(Math.max(0,1-c)*3.1)**.62)*Math.min(1,.72+c*1.6)*s;return[e+l*u-r*d*f,a,n+l*f+r*d*u]};for(let e=0;e<14;e++){let t=e=>s+1.5*(e/14)**3+.5*(1-e/14)**4;for(let n of[-1,1])a([p(e,n,.3,.84),p(e+1,n,.3,.84),p(e+1,n,t(e+1),1),p(e,n,t(e),1)],45,d(),c),a([p(e,n,t(e),1),p(e+1,n,t(e+1),1),p(e+1,n,t(e+1)+.7,1),p(e,n,t(e)+.7,1)],45,d(),l);a([p(e,-1,t(e),1),p(e+1,-1,t(e+1),1),p(e+1,1,t(e+1),1),p(e,1,t(e),1)],47,2)}return(i,a,o,s,c,l,d,p=0)=>t(e+i*u-a*f,n+i*f+a*u,o,s,c,l,r,d,2,p)}let u=200,d=()=>u++%90+4;function f(e,t,n,r,i=0){let o=[t[0]-e[0],t[1]-e[1],t[2]-e[2]],s=Math.hypot(...o),c=Math.hypot(o[0],o[2]),l=c>.001?[-o[2]/c,0,o[0]/c]:[1,0,0],u=[(o[1]*l[2]-o[2]*l[1])/s,(o[2]*l[0]-o[0]*l[2])/s,(o[0]*l[1]-o[1]*l[0])/s],d=(e,t,n)=>{let r=t*2.0944;return[0,1,2].map(t=>e[t]+n*(Math.cos(r)*l[t]+Math.sin(r)*u[t]))};for(let o=0;o<3;o++)a([d(e,o,n),d(e,o+1,n),d(t,o+1,n*.7),d(t,o,n*.7)],r,2,i)}function p(e,t,n,r,i,a){let o=l(e,t,n,r,r*.15,5.6,a,8);o(-r*.33,0,5.6,r*.14,r*.09,7.6,45,0),o(r*.05,0,5.6,r*.08,r*.07,7.3,45,0);let s=Math.cos(n),c=Math.sin(n),u=(n,r,i)=>[e+n*s-r*c,i,t+n*c+r*s];for(let[e,t,n]of i){f(u(e,0,4),u(e-.6,0,t),.34,47);for(let i=0;i<n;i++){let a=12+i*(t-16)/Math.max(1,n-1),o=r*.13*(1-.13*i);f(u(e,-o,a),u(e,o,a),.17,47)}for(let n of[-1,1])for(let i of[-3,-1,1.5])f(u(e+i,n*r*.072,6),u(e-.3,0,t*.72),.045,45,3);f(u(e,0,t*.95),u(e+r*.17,0,Math.max(8,t*.3)),.05,45,3)}f(u(r*.46,0,7),u(r*.62,0,10.5),.24,47)}p(-468,398,-.89,84,[[24,39,5],[0,41,5],[-23,34,4]],3),p(-398,404,-.89,40,[[9,24,1],[-8,21,1]],2),p(-487,374,-.89,30,[[5,25,1],[-6,23,1]],1)}var Se=`
float seam(float p,float width){
  float fw=max(.0001,fwidth(p));
  return clamp((floor(p+.5*fw+width)-floor(p-.5*fw-width))*min(1.,2.*width/fw)*step(2.*width,fw)
    +(1.-smoothstep(width,width+.5*fw,abs(fract(p+.5)-.5)))*step(fw,2.*width),0.,1.);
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
vec4 structure(float k,vec2 p){
  float y=world.y;
  if(k==26.)return vec4(.03,.05,.06,.2);
  if(k==27.)return vec4(vec3(.50,.54,.56)*(1.-.24*seam(p.x/.71,.03)-.19*seam(p.y/3.6,.016)),.42);
  if(k==28.)return vec4(mix(vec3(.78,.45,.03),vec3(.012,.02,.035),terminalSign(vec2(p.x,y))),.45);
  if(k==29.)return vec4(vec3(.62,.63,.62),.4);
  if(k==31.)return vec4(.72,.38,.03,.5);
  if(k==38.)return vec4(vec3(.075,.068,.062)*(1.-.4*seam(p.x/.6,.22)),.9);
  if(k==39.)return vec4(.035,.05,.06,.8);
  if(k==40.)return vec4(vec3(.24,.30,.34)*(.80+.2*seam(p.x/.34,.2)),.5);
  if(k==41.){
    float row=floor(y/.58);
    vec2 block=vec2(p.x/1.36+.5*mod(row,2.),y/.58);
    vec3 stone=mix(vec3(.25,.215,.175),vec3(.40,.355,.285),hash(floor(block)));
    return vec4(stone*(1.-.4*max(seam(block.x,.014),seam(block.y,.02))),.9);
  }
  // Rolled sections in the bridge's blue: plate seams, flanges and rivets.
  vec2 fw=max(fwidth(p),vec2(.0001));
  vec3 paint=mix(vec3(.030,.085,.135),vec3(.062,.150,.215),step(.5,mod(k,2.)));
  if(k==42.)paint=vec3(.045,.115,.17)*(.85+.4*seam(p.x/.74,.056));
  float bolt=length((fract(p/vec2(.26,.8))-.5)*vec2(.26,.8));
  float rivet=(1.-smoothstep(.021,.032+.3*fw.x,bolt))*min(1.,.047/max(fw.x,fw.y));
  return vec4(paint*(1.+.35*rivet+.22*seam(p.y/.8,.055)-.25*seam(p.x/3.,.008)),.52);
}
`,Ce=`#version 300 es
out vec2 uv;
void main(){
  uv=vec2((gl_VertexID<<1)&2, gl_VertexID&2);
  gl_Position=vec4(uv*2.-1.,0.,1.);
}`,we=`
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
}`,Te=`#version 300 es
layout(location=0) in vec3 pos;
layout(location=1) in vec2 texcoord;
layout(location=2) in float turn;
layout(location=3) in vec2 finishSky;
layout(location=4) in vec4 indexGrid;
vec4 wallData(){return vec4(turn*3.14159265,finishSky.x,indexGrid.x/512.,indexGrid.y);}
`,Ee=Te+`invariant gl_Position;
out vec2 bays;
uniform vec4 region;
${we}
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
  facade=wallData();
  bays=indexGrid.zw/256.;
  wallUV=texcoord;
  world=pos;
  skylight=finishSky.y/255.;
}`,De=`#version 300 es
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
`,Oe=`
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
  float turn=mod(x-radians(41.)+3.141593,6.283185)-3.141593;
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
`,ke=De+Oe+`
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
  float d=sun.z,t=sun.w,cloud;
  if(u<0.&&!mirror){
    // The river replaces everything below the horizon. Matching its colour
    // here keeps filtered quays, masts and railings free of a bright fringe.
    float range=observer.y*length(vec2(ray.x,f))/-u;
    vec3 mist=mix(vec3(.095,.121,.175)+t*vec3(.656,.338,.223),vec3(.848,.904,.933),d);
    vec3 water=mix(vec3(.045,.065,.115)+t*vec3(.12,.12,.17),vec3(.27,.44,.55),d);
    color=vec4(mix(water,mist,1.-exp(-.00065*max(0.,range-850.))),1.);
    return;
  }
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
}`,Ae=`
uniform vec3 wideFocus,nearFocus;
vec3 solarBox(vec3 pos,vec3 center,vec2 extent){
  vec3 p=pos-center;
  vec2 axis=vec2(-cos(sun.y),sin(sun.y));
  float horizontal=dot(p.xz,axis);
  float a=radians(sun.x);
  return vec3(dot(p.xz,vec2(axis.y,-axis.x))/extent.x,
    (p.y*cos(a)-horizontal*sin(a))/extent.y,
    -(horizontal*cos(a)+p.y*sin(a))/2400.);
}
vec3 solar(vec3 pos){return solarBox(pos,wideFocus,vec2(1680.,1450.));}
vec3 solarNear(vec3 pos){return solarBox(pos,nearFocus,vec2(640.,470.));}
`,je=`#version 300 es
layout(location=0) in vec3 pos;
uniform vec4 sun;
uniform bool near;
`+Ae+`
void main(){gl_Position=vec4(near?solarNear(pos):solar(pos),1.);}`,Me=Te+`flat out vec4 facade;
const vec4 planBox=vec4(-1750.,-750.,3100.,3200.);const float planTop=560.;

void main(){
  facade=wallData();
  gl_Position=vec4((pos.xz-planBox.xy)/planBox.zw*2.-1.,1.-2.*clamp(pos.y/planTop,0.,1.),1.);
}`,Ne=De+ye+`
flat in vec4 facade;
void main(){
  Style s=style(facade.w,facade.z);
  // Average of wall and glass, the way a defocused neighbour reads.
  color=vec4(sqrt(mix(s.wall,s.glass*.10,s.aperture.x*s.aperture.y*.8)),s.curtain);
}`,Pe=`#version 300 es
#define MIRROR
`+De.replace(`#version 300 es
`,``)+Ae+Oe+`const vec4 planBox=vec4(-1750.,-750.,3100.,3200.);const float planTop=560.;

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
uniform bool mirror;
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
  if(any(lessThan(q.xy,vec2(.002)))||any(greaterThan(q.xy,vec2(.998))))return 1.;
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
  float behind=smoothstep(.2,-.3,cos(x-radians(41.)));
  float towers=noise(vec2(x*41.,3.)),blocks=noise(vec2(x*173.,7.));
  float shore=(.022+.016*blocks+.085*smoothstep(.62,.95,towers)*step(.35,blocks))*behind+.004;
  float roof=smoothstep(shore,shore-.004,level)*step(0.,level);
  vec3 town=mix(vec3(.008,.010,.017)+t*vec3(.022,.025,.05),vec3(.17,.165,.155)*(.75+.5*blocks),d);
  town+=(1.-d)*vec3(.35,.22,.10)*(.06+.5*smoothstep(.5,.95,noise(vec2(x*310.,level*310.))));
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
    float brush=smoothstep(mix(.045,.010,sun.z),0.,clear);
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
  // A bent pane smears its neighbour's windows into one soft glow. Only
  // the closest facade keeps a trace of separate offices.
  float glowing=mix(window*smoothstep(.45,.95,hash(office)),.17,.68+.32*far);
  col+=(1.-d)*glowing*mix(vec3(.8,.46,.2),vec3(.70,.62,.50),.35+.3*hash(office+3.))*.30*exp(-t*.0016);
  float haze=1.-exp(-t*mix(.0011,.0004,d));
  return mix(col,environment(normalize(vec3(R.x,abs(R.y)+.04,R.z))),haze);
}
`+ye+be+Se+`
// Paint for hulls, cars and street furniture, selected by the tile channel.
vec3 paint(float i){
  return i<.5?vec3(.68,.69,.68):i<1.5?vec3(.025,.045,.10):i<2.5?vec3(.42,.045,.03):i<3.5?vec3(.022,.022,.024):
    i<4.5?vec3(.045,.18,.20):i<5.5?vec3(.55,.17,.03):i<6.5?vec3(.66,.42,.03):i<7.5?vec3(.30,.31,.32):vec3(.26,.20,.13);
}
void main(){
  float y=world.y,id=facade.z,k=facade.y,d=sun.z,t=sun.w,tile=facade.w;
  vec3 V=normalize(world-observer.xyz*vec3(1.,mirror?-1.:1.,1.));
  float dist=length(world.xz-observer.xz);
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
    // Floodlit crowns of 70 Pine and the Woolworth Building.
    if(s.flood>.5)glow=s.wall*vec3(1.,.66,.33)*(1.-d)*(.02+.20*smoothstep(-.6,.8,dot(n.xz,vec2(.7,-.7))))*smoothstep(188.,236.,y);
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
    }else if(k==22.||k==33.){
      // Sidewalk flags and promenade pavers.
      vec2 flag=uv/(k==33.?vec2(.61,.31):vec2(1.52));
      float joint=max(seam(flag.x,.012),seam(flag.y,.012));
      albedo=(k==33.?vec3(.27,.26,.245):vec3(.235,.23,.22))*(1.-.35*joint);
      layer=2.;size=2.7;strength=.5;
    }else if(k==23.){
      albedo=vec3(.066,.067,.070)*(.85+.3*noise(uv*.21));layer=6.;size=9.;strength=.5;
    }else if(k==24.||k==34.||k==43.){
      albedo=vec3(.29,.283,.265)*(1.-.4*seam(uv.x/3.05,.006));layer=2.;size=2.7;
    }else if(k==25.){
      // Ipe boards on the public piers.
      albedo=mix(vec3(.185,.150,.112),vec3(.27,.235,.19),hash(vec2(floor(uv.x/.14),floor(uv.y/3.6))));
      albedo*=1.-.6*seam(uv.x/.14,.05);size=3.;strength=.35;
    }else if(k==30.){
      albedo=vec3(.105,.105,.10)*(.8+.4*noise(uv*vec2(.6,1.4)));layer=2.;size=3.4;
    }else if(k==32.){
      // Granite bulkhead with a wet, weedy band at the tide line.
      vec2 block=vec2(wallUV.x/1.8+.5*mod(floor(y/.62),2.),y/.62);
      albedo=vec3(.245,.23,.20)*(.75+.45*hash(floor(block)))*(1.-.45*max(seam(block.x,.012),seam(block.y,.025)));
      float wet=1.-smoothstep(.35,1.25,y+.5*noise(uv*vec2(.8,2.)));
      albedo=mix(albedo,vec3(.030,.042,.022),wet);rough=mix(.85,.35,wet);
      layer=5.;size=6.;
    }else if(k==35.||k==49.){
      albedo=mix(vec3(.045,.078,.020),vec3(.095,.125,.040),noise(uv*.35))*(.8+.4*noise(uv*3.1));
      size=2.3;strength=.4;
    }else if(k==44.){
      // Leaf clusters. Light leaks through thin leaves toward the camera.
      // Cards wear a lobed outline of darker leaves so no edge reads flat.
      float leaf=hash(floor(wallUV*7.)+id),shape=noise(wallUV*9.+id);
      vec3 low=tile>1.5?vec3(.020,.045,.022):vec3(.040,.070,.018),high=tile>1.5?vec3(.050,.085,.040):vec3(.105,.140,.040);
      albedo=mix(low,high,leaf*.6+shape*.4)*(.45+.55*skylight)*(.72+.42*shape);
      if(tile>.5&&tile<1.5)albedo*=vec3(1.35,1.12,.75);
      vec3 N=normalize(Ng*.55+vec3(.35*(leaf-.5),.62,.35*(shape-.5)));
      col=albedo*(ambient(N,light.access,y)*1.15+light.sun*visibility(world,vec3(0.))*(.30+.55*max(0.,dot(N,light.L))+.35*pow(max(0.,dot(V,light.L)),3.)));
      layer=-1.;
    }else if(k==45.||k==48.){
      albedo=paint(tile);rough=k==48.?.22:.42;strength=.15;
      if(k==48.&&y>11.05&&Ng.y<.7)albedo=vec3(.02,.024,.028);
      size=7.;
    }else if(k==46.){
      // Riveted plate girders of the elevated highway.
      albedo=vec3(.165,.205,.205)*(1.-.40*seam(uv.x/1.5,.025));
      layer=5.;size=8.;rough=.6;
    }else if(k==47.){
      albedo=vec3(.165,.128,.092);size=3.;
    }else if(k==50.){
      // Gilded pyramid of the Thurgood Marshall Courthouse.
      albedo=vec3(.83,.56,.18)*(.85+.2*noise(uv*.7));rough=.38;metal=.85;layer=7.;size=3.;strength=.3;
    }else if(k>=26.&&k<=42.){
      vec4 part=structure(k,wallUV);
      albedo=part.rgb;rough=part.a;layer=k==41.?5.:4.;size=k==41.?7.:3.;strength=k==41.?.9:.35;
      metal=k==27.||k==40.?.4:0.;
      if(k==26.)glow=vec3(.80,.62,.40)*(1.-d)*(.22+.38*hash(floor(wallUV/vec2(1.5,2.6))))*(1.-.8*max(seam(wallUV.x/1.5,.03),seam(wallUV.y/2.6,.02)));
      if(k==28.)glow=albedo*(1.-d)*.34;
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
}`,Fe=De+Ae+`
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
  vec3 gradient=cos(phase)*vec3(.055,.023,.012)*visible*mix(1.,.38,smoothstep(12.,70.,observer.y));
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
  // From above, long swells would otherwise read as a printed pattern.
  currents+=1.6*(vec2(noise(point*.013+5.),noise(point.yx*.017+31.))-.5);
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
  float calm=mix(1.,.45,smoothstep(9.,40.,observer.y));
  vec2 slope=drift+vec2(swell*.066,chop*.115*detail*calm+fine*.88)*broad;
  vec2 axis=vec2(-cos(camera.x),sin(camera.x));
  float angle=down/forward,bearing=camera.x+atan(dot(direction,vec2(axis.y,-axis.x)),forward);
  float scatter=.14+.86*smoothstep(.0,.14,angle);
  vec2 offset=vec2(dot(slope,vec2(axis.y,-axis.x)),dot(slope,axis));
  vec2 ray=uv+vec2(.13,.44)*camera.yz*offset*scatter;
  ray.y/=riverScale.x;
  vec3 crisp=textureLod(mirroredCity,ray,.35).rgb;
  vec3 soft=textureLod(mirroredCity,ray,2.4+scatter).rgb;
  float diffuse=clamp(.46+abs(chop)*.79+abs(fine),.38,.86);
  // Looking down, wave facets are small. Blur them before they fold bright
  // windows into rings.
  diffuse=mix(diffuse,.88,.75*smoothstep(9.,40.,observer.y));
  crisp=mix(crisp,soft,.55*smoothstep(9.,40.,observer.y));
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
  // Taken before the river returns: implicit gradients are undefined in a
  // quad whose neighbour has left, which drew dark lines along every quay.
  vec2 across=dFdx(pos)*.73,upward=dFdy(pos)*.73;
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
  vec3 col=textureGrad(scene,pos,across,upward).rgb;
  vec3 nearLight=textureLod(scene,pos,2.3).rgb;
  vec3 halo=textureLod(scene,pos,4.).rgb;
  float dusk=1.-sun.z;
  col+=dusk*(.28*max(nearLight-.22,vec3(0))+.19*max(halo-.2,vec3(0)));
  color=vec4(col,1.);
}`,Ie=`#version 300 es
layout(location=0) in vec3 pos;
layout(location=1) in vec3 normal;
layout(location=2) in float material;
${we}
uniform vec4 tile, pose;
uniform bool mirrored;
uniform vec2 plane; // length in metres and climb angle, or zero
uniform vec4 sun;
out vec3 local, surface, projection;
flat out int part;
void main(){
  float s=sin(pose.w),c=cos(pose.w);
  mat2 turn=mat2(c,-s,s,c);
  vec3 body=pos;
  vec3 facing=normal;
  if(plane.x>0.){
    float a=sin(plane.y),b=cos(plane.y);
    mat2 pitch=mat2(b,-a,a,b);
    body.yz=pitch*(pos.yz*plane.x);
    facing.yz=pitch*normal.yz;
    // A landing light carries for miles. Keep each lamp about a pixel wide
    // after dark however far away the airplane is.
    if(material>3.5&&material<6.5)body+=normalize(facing)*distance(pose.xyz,observer.xyz)*.0007*(1.-.95*sun.z);
  }
  vec2 offset=turn*body.xz;
  projection=projectPoint(pose.xyz+vec3(offset.x,mirrored?-body.y:body.y,offset.y));
  float depth=projection.z;
  gl_Position=vec4((projection.xy-tile.xy*depth)*2./tile.zw-depth,depth-100.,depth);
  part=int(material);
  surface=facing;
  surface.xz=turn*facing.xz;
  local=pos;
}`,Le=`#version 300 es
precision highp float;
uniform highp sampler2D cityDepth;
uniform vec4 camera,sun;
uniform vec2 plane;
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
  if(part==12){
    // White over a grey belly, with the window line and cockpit glass.
    paint=mix(vec3(.50,.53,.57),vec3(.90,.91,.92),smoothstep(-.024,-.012,local.y));
    float row=step(.0,local.y-.006)*step(local.y,.0135)*step(-.33,local.z)*step(local.z,.40);
    float ports=row*step(.45,fract(local.z*92.));
    paint=mix(paint,vec3(.09,.11,.14),ports*.8);
    if(local.z>.447&&local.z<.474&&local.y>.008)paint=vec3(.05,.07,.09);
  }
  if(part==13)paint=local.y>.075?vec3(.16,.27,.45):vec3(.66,.69,.72);
  if(part==14)paint=vec3(.72,.74,.77);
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
  if(plane.x>0.&&part==12&&day<1.){
    float row=step(.006,local.y)*step(local.y,.0135)*step(-.33,local.z)*step(local.z,.40);
    col+=(1.-day)*row*vec3(.75,.58,.36);
  }
  if(part>=4&&part<=6){
    col=part==4?vec3(1.,.09,.03):part==5?vec3(.06,1.,.47):vec3(1.,.93,.68);
    if(part==4&&local.z<0.&&plane.x==0.)col*=.29+.71*step(.82,fract(time*1.1));
    // Anti-collision beacon and the double flash of the tail strobe.
    if(plane.x>0.&&part==4&&abs(local.x)<.01)col*=step(.86,fract(time*.93));
    if(plane.x>0.&&part==6&&local.z<-.4)col*=.35+3.*(step(.94,fract(time*.8))+step(.94,fract(time*.8+.12)));
  }
  vec3 haze=mix(vec3(.1,.155,.24)+sun.w*.25,vec3(.73,.82,.92),day);
  color=vec4(mix(col,haze,1.-exp(-projection.z*(plane.x>0.?.000085:.00016))),1.);
}`,Re=`#version 300 es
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
}`,ze=[0,0,1,1],Be=1024,Ve=512;function He(e,t,n,r,i,a){let[o,s,c,l]=t,[u,d,f,p]=r,m=Math.sin(o-e.yaw),h=Math.cos(o-e.yaw),g=e.x-n[0],_=e.z-n[2],v=e.h-n[1],y=Math.sin(n[3]),b=Math.cos(n[3]),x=_*Math.sin(o)-g*Math.cos(o),S=x*b+v*y;if(S<(e.size?400:65))return;let C=g*Math.sin(o)+_*Math.cos(o),w=i,T=0,E=a,D=0;function O(e,t,n,r,o){for(let g of[-e,e])for(let e of[t,n])for(let t of[r,o]){let n=x-g*h+e*m,r=Math.max(50,n*b+(v+t)*y),o=(.5+s*(C+g*m+e*h)/r-u)*i/f,_=(l+c*((v+t)*b-n*y)/r-d)*a/p;w=Math.min(w,Math.floor(o)-1),T=Math.max(T,Math.ceil(o)+1),E=Math.min(E,Math.floor(_)-1),D=Math.max(D,Math.ceil(_)+1)}}if(e.size)O(.48*e.size,-.52*e.size,.51*e.size,-.17*e.size,.26*e.size);else if(e.air)O(6,-8,6,-2,3);else{O(7,-16,16,-15,11);let t=e.wake?.[3]??0;O(Math.min(27,14+.29*t),-Math.max(16,11+t),16,0,0)}if(w=Math.max(w,0),T=Math.min(i,T),E=Math.max(E,0),D=Math.min(a,D),!(w>=T||E>=D))return{rect:[w,E,T-w,D-E],depth:S,v:e}}function Ue(e,t){let n=B(),r=e.createVertexArray(),i=e.createFramebuffer();e.bindVertexArray(r),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,n.data,e.STATIC_DRAW);for(let[t,n,r]of[[0,3,0],[1,3,3],[2,1,6]])e.enableVertexAttribArray(t),e.vertexAttribPointer(t,n,e.FLOAT,!1,28,r*4);e.bindVertexArray(null);let a=e.TEXTURE_2D;e.activeTexture(e.TEXTURE7);let o=e.createTexture();e.bindTexture(a,o),e.texStorage2D(a,1,e.RGBA8,Be,Ve),e.texParameteri(a,e.TEXTURE_MIN_FILTER,e.LINEAR),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,i),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,a,o,0);let s=e.createRenderbuffer();e.bindRenderbuffer(e.RENDERBUFFER,s),e.renderbufferStorage(e.RENDERBUFFER,e.DEPTH_COMPONENT24,Be,Ve),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.RENDERBUFFER,s),e.bindFramebuffer(e.FRAMEBUFFER,null);let c=t(Ie,Le),l=t(Ce,Re),u=t=>e.getUniformLocation(c,t),d=u(`tile`),f=u(`pose`),p=u(`speed`),m=u(`time`),h=u(`camera`),g=u(`sun`),_=u(`observer`),v=u(`cityBase`),y=u(`wake`),b=u(`mirrored`),x=u(`plane`),S=e.getUniformLocation(l,`size`),C=e.getUniformLocation(l,`opacity`),w=e.getUniformLocation(l,`offset`),T=e.getUniformLocation(l,`river`);return e.useProgram(c),e.uniform1i(u(`cityDepth`),6),e.useProgram(l),e.uniform1i(e.getUniformLocation(l,`model`),7),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA),(t,a,o,s,u,E,D,O,k=ze)=>{let A=t.map(e=>He(e,a,o,k,D,O)).filter(e=>e!==void 0).sort((e,t)=>t.depth-e.depth);for(let{rect:t,v:j,depth:M}of A){let[A,ee,N,P]=t,F=j.air?1:2,I=Math.min(Be,4*N),L=Math.min(Ve/F,4*P);e.bindFramebuffer(e.FRAMEBUFFER,i),e.viewport(0,0,I,L),e.enable(e.SCISSOR_TEST),e.scissor(0,0,I,F*L),e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT),e.disable(e.SCISSOR_TEST),e.enable(e.DEPTH_TEST),e.enable(e.BLEND),e.useProgram(c),e.uniform4fv(h,a),e.uniform4fv(_,o),e.uniform1f(v,s),e.uniform4fv(g,u),e.uniform4f(d,k[0]+A/D*k[2],k[1]+ee/O*k[3],N/D*k[2],P/O*k[3]),e.uniform4f(f,j.x,j.h,j.z,j.yaw),e.uniform1f(p,j.speed),e.uniform2f(x,j.size??0,j.climb??0),j.wake&&e.uniform4fv(y,j.wake),e.uniform1f(m,E),e.bindVertexArray(r),j.air||(e.viewport(0,L,I,L),e.uniform1i(b,1),e.drawArrays(e.TRIANGLES,0,n.hullCount),e.viewport(0,0,I,L)),e.uniform1i(b,0);let te=n.data.length/7,[ne,R]=j.size?[n.plane,te]:j.air?[n.split,n.plane]:[0,n.split];e.drawArrays(e.TRIANGLES,ne,R-ne),e.bindVertexArray(null),e.disable(e.DEPTH_TEST),e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(A,ee,N,P),e.useProgram(l),e.uniform2f(S,I/Be,L/Ve),e.uniform1f(C,j.alpha),e.uniform4f(T,a[1]*D/(M*k[2]*N),j.air?0:a[2]*O/(M*k[3]*P),1-u[2],E),e.uniform2f(w,I>2*N?I/(4*N*Be):0,L>2*P?L/(4*P*Ve):0),e.drawArrays(e.TRIANGLES,0,3),e.disable(e.BLEND)}return e.viewport(0,0,D,O),A.map(e=>e.rect)}}function We(e){let t=e.reduce((e,t)=>e+t.length/12,0),n=new ArrayBuffer(t*32),r=new Float32Array(n),i=new Int16Array(n),a=new Uint16Array(n),o=new Uint8Array(n),s=0;for(let t of e)for(let e=0;e<t.length;e+=12,s++){let n=s*8,c=s*16;r[n]=t[e],r[n+1]=t[e+1],r[n+2]=t[e+2],r[n+3]=t[e+3],r[n+4]=t[e+4];let l=t[e+5]/(2*Math.PI);i[c+10]=Math.round((l-Math.round(l))*65534),o[s*32+22]=t[e+6],o[s*32+23]=Math.max(0,Math.min(255,Math.round(t[e+9]*255))),a[c+12]=Math.round(Math.max(0,t[e+7])*512),a[c+13]=t[e+8],a[c+14]=Math.max(0,Math.min(65535,Math.round(t[e+10]*256))),a[c+15]=Math.max(0,Math.min(65535,Math.round(t[e+11]*256)))}return n}var Ge=[4,8,50,20,15];function Ke(e,t){let n=e.shells.map((e,t)=>({shell:e,i:t})).filter(({shell:e})=>e[6]===t),r=0;for(let{shell:e}of n)for(let t of[e[8],e[9]])for(let e of t)r+=e.length;let i=new Float32Array(r*12),a=new Map,o=(e,t)=>Math.floor(e/150)*4096+Math.floor(t/150);for(let t of e.shells){let e=0;for(let n=0;n<t[7].length;n+=3)e=Math.max(e,Math.hypot(t[7][n],t[7][n+2]));let n=o(t[1]/10,t[2]/10);a.has(n)||a.set(n,[]),a.get(n).push([t[1]/10,t[2]/10,t[3]/10,e*.062,t[0]])}function s(e,t,n,r,i,s){let c=0;for(let l=-1;l<2;l++)for(let u=-1;u<2;u++)for(let[d,f,p,m,h]of a.get(o(e+l*150,t+u*150))??[]){if(p<=n||h===s)continue;let a=d-e,o=f-t,l=a*r+o*i;if(l<=0)continue;let u=Math.sqrt(a*a+o*o),g=Math.max(1,u-m);c+=l/u*Math.min(1,m/u)*(p-n)/Math.sqrt((p-n)**2+g*g)}return .36+.64*Math.exp(-.54*c)}let c=0;function l(e,t,n,r,a,o,s,l,u,d){i[c]=e,i[c+1]=t,i[c+2]=n,i[c+5]=r,i[c+6]=a,i[c+7]=o,i[c+8]=s,i[c+9]=l,i[c+10]=u,i[c+11]=d,c+=12}for(let{shell:t,i:r}of n){let[n,i,a,o,c,u,,d,f,p]=t,m=e.styles[r],h=100+r,g=n*7.31%100,_=e=>(i+d[3*e])/10,v=e=>d[3*e+1]/10,y=e=>(a+d[3*e+2])/10,b=u/1e3,x=1-c/10/b,S=e=>{let t=e/b+x,n=Math.round(t);return Math.abs(t-n)<(m[6]<.7?.3:0)?n:t},C=m[16]||m[17]?2:4,w=0;for(let e of[f,p])for(let t of e)for(let e=0;e<t.length;e+=3){let[n,r,i]=[t[e]*3,t[e+1]*3,t[e+2]*3];w+=d[n]*(d[r+1]*d[i+2]-d[r+2]*d[i+1])+d[n+1]*(d[r+2]*d[i]-d[r]*d[i+2])+d[n+2]*(d[r]*d[i+1]-d[r+1]*d[i])}let T=w<0?-1:1;for(let e of f){let[t,r,i]=e,a=(v(r)-v(t))*(y(i)-y(t))-(y(r)-y(t))*(v(i)-v(t)),c=(_(r)-_(t))*(v(i)-v(t))-(v(r)-v(t))*(_(i)-_(t)),u=(Math.hypot(a,c)||1)*T;a/=u,c/=u;let d=1/0,f=-1/0,p=1/0,b=-1/0;for(let t of e){let e=-_(t)*c+y(t)*a;d=Math.min(d,e),f=Math.max(f,e),p=Math.min(p,v(t)),b=Math.max(b,v(t))}let x=f-d,w=p>o/10-.6,E=w?C:2,D=E===4||x<m[15]*.62||b-p<1.7||w&&b-p<5?0:Math.max(1,Math.round(x/m[15])),O=(_(t)+_(i))/2+a,k=(y(t)+y(i))/2+c,A=s(O,k,b-1,a,c,n),j=s(O,k,Math.max(3,p),a,c,n),M=Math.atan2(a,-c);for(let t of e){let e=(-_(t)*c+y(t)*a-d)/Math.max(x,.01),n=v(t);l(_(t),n,y(t),M,E,g,h,j+(A-j)*(n-p)/Math.max(.1,b-p),D?e*D:0,S(n))}}for(let e of p){let[t,n,r]=e,i=_(n)-_(t),a=v(n)-v(t),o=y(n)-y(t),s=_(r)-_(t),c=v(r)-v(t),u=y(r)-y(t),d=a*u-o*c,f=o*s-i*u,p=i*c-a*s,b=Math.abs(f)<.985*Math.hypot(d,f,p)&&Ge[m[16]]!==4?Ge[m[16]]:4;for(let t of e)l(_(t),v(t),y(t),Math.atan2(d,-p),b,g,h,1,0,0)}}return i}function qe(e){let t=new Float32Array(e.styles.length*20);return e.styles.forEach((n,r)=>{let i=e.shells[r][0]*.618%1<.5,a=n[12]?i?.06:.36:i?.05:.3;t.set([n[0],n[1],n[2],n[16],n[3],n[4],n[5],n[9],a,a*1.02,a*1.05,n[8],n[6],n[7],n[10],n[11],n[12],n[13],n[14],n[17]],r*20)}),t}var Je=[[1000003,-1205,-49,22,89,57,291,1900,0],[1085792,-1337,-40,28,126,172,923,1900,1],[1083346,-981,192,217,98,106,2292,1973,2],[1087485,-687,1044,262,55,50,2246,2010,8],[1088469,-1328,1279,429,57,57,2629,2014,2],[1090548,-348,447,21,94,54,-871,2018,4],[1090738,-404,518,18,60,30,-2509,2022,2]],Ye={1083346:37,1087485:58},Xe={37:{0:38},60:{0:59}},Ze={origin:[-74.8,639.8],axis:[.6896,-.7242],span:486};function Qe(e){let t=[],n=45,r=()=>(n=Math.imul(n,1664525)+1013904223>>>0)/4294967296,i=0,a=0,o=e.shells.map(([e,t,n,r,,,,i])=>{let a=0;for(let e=0;e<i.length;e+=3)a=Math.max(a,Math.hypot(i[e],i[e+2]));return{bin:e,x:t/10,z:n/10,h:r/10,r:a*.062}}),s=[];function c(e,t,n,r,i){let a=0;for(let o of s){let s=o.h-n;if(s<=0)continue;let c=o.x-e,l=o.z-t,u=c*r+l*i;if(u<=0)continue;let d=Math.sqrt(c*c+l*l),f=Math.max(1,d-o.r),p=s/Math.sqrt(s*s+f*f);a+=u/d*Math.min(1,o.r/d)*p}return .36+.64*Math.exp(-.54*a)}function l(e,t){return Math.max(1,Math.round(t/(e===60||e===59?2.25:1.5)))}function u(e){return Math.max(1,Math.round(a/(e===60||e===59?5.1:3.9)))/Math.max(1,a)}function d(e,n,r,o,s,d,f,p,m=d,h=-1){let g=Math.hypot(o-e,s-n),_=Math.atan2(s-n,o-e),v=Xe[i]?.[h]??i,y=v>=37?1:Math.min(1,g/(i<3?64:40)),b=v>=37?1:Math.min(1,Math.max(a,1)/(i<3?138:88)),x=(s-n)/g,S=(e-o)/g,C=f<=3?l(v,g):0,w=f<=3?u(v):0,T=f<=3?[c(e,n,r,x,S),c(o,s,r,x,S),c(o,s,m,x,S),c(e,n,d,x,S)]:null;for(let i of[0,1,2,0,2,3]){let c=i===1||i===2,l=i<2?r:c?m:d,u=.5+(c?.5:-.5)*y,h=(a-l)*b/Math.max(1,a);t.push(c?o:e,l,c?s:n,u,h,_,f,p,v,T?.[i]??1,c?C:0,l*w)}}function f(e,n,r,a,o,s,c,l,u,f){let p=i;f!==void 0&&(i=f);let m=Math.cos(c),h=Math.sin(c),g=[-1,1,1,-1].map((t,n)=>e+(t*a*m-(n<2?-1:1)*o*h)/2),_=[-1,1,1,-1].map((e,t)=>n+(e*a*h+(t<2?-1:1)*o*m)/2);for(let e=0;e<4;e++)d(g[e],_[e],r,g[(e+1)%4],_[(e+1)%4],s,l,u,s,e);let v=l>=8&&l!==11&&l!==13?l:4;for(let e of[0,1,2,0,2,3])t.push(g[e],s,_[e],0,0,0,v,u,i,1,0,0);if(r>5&&Math.min(a,o)>.6)for(let e of[0,2,1,0,3,2])t.push(g[e],r,_[e],0,0,0,17,u,i,.45,0,0);i=p}for(let e of Je){let[n,c,l,u,d,p,m,,h]=e,g=r()*100,_=m*.001,v=u+h;s=o.filter(e=>e.bin!==n&&(e.x-c)**2+(e.z-l)**2<190**2),i=Ye[n]??0,a=v;let y=(e,t,n,r)=>f(c,l,e,d*n,p*n,t,_,r,g),b=(e,t,n,r,i,a,o)=>f(c+e*Math.cos(_)-t*Math.sin(_),l+e*Math.sin(_)+t*Math.cos(_),n,r,i,a,_,o,g),x=(e,t,n=v)=>{for(let i=0;i<8;i++){let a=(r()-.5)*e,o=(r()-.5)*t,s=n+1+r()*3;b(a,o,n,1+r()*3,2+r()*2,s,4),i%3==0&&b(a,o,s,.32,.32,s+2+i,6)}};function S(e,t,n){b(e,t,n,4.5,3.4,n+.38,4),b(e,t,n+.38,4,3,n+2.3,13),b(e,t,n+2.3,4.25,3.23,n+2.55,15);for(let r of[-1,1])b(e+r,t,n+2.55,1.45,1.45,n+3.1,17),b(e+r,t,n+3.1,1.58,1.58,n+3.25,4)}if(n===1085792||n===1000003){i=42;let e=n===1085792?124:78;f(c,l,0,72,e,5,0,4,g),f(c,l,5,57,e,16,0,11,g),f(c,l,16,61,e+3,18,0,10,g),f(c,l,18,49,e-19,22,0,4,g);for(let t=-e/2;t<=e/2;t+=13)f(c+29,l+t,3,3,2,17,0,10,g);continue}if(n===1090548||n===1090738){i=60,y(0,v,.99,2),y(v*.37,v*.4,1.015,4),y(v-.8,v,1.012,12);for(let e of[-1,1])for(let t=0;t<=9;t++)b(e*d*.498,p*(t/9-.5),1,.8,.8,v,12);b(d*.51,0,3,5,p+5,4.3,4),b(d*.53,0,5.5,.25,p+5,5.8,12);for(let e=-p/2;e<=p/2;e+=3.2)b(d*.527,e,-1,1.2,1.2,4,10),b(d*.53,e,4,.26,.26,5.7,4);b(0,0,v,d*.62,p*.58,v+1.1,4);for(let e=-3;e<4;e++)b(e*6,4,v,5,6,v+2+e%2,4);x(d*.76,p*.62);continue}if(n===1088469){y(0,57,1,4);let e=(e,t,n)=>[c+t*Math.cos(_+e*Math.PI/4),n,l+t*Math.sin(_+e*Math.PI/4)];for(let n=0;n<8;n++)for(let r of[n,n+1,n+2]){let i=r%2;t.push(...i?e(r,45,57):e(r,32,417),(r-n)*.5,i,_+(n+1)*Math.PI/4+Math.PI/2,3,g,34,1,(r-n)*20,i?0:87)}y(416,420,.5,4),y(420,429,.36,4);function n(e,n,r,i,a,o=24){let s=(e,t,n)=>{let r=e*2*Math.PI/o;return[c+n*Math.cos(r),t,l+n*Math.sin(r)]};for(let c=0;c<o;c++){let l=(c+.5)*2*Math.PI/o+Math.PI/2,u=[s(c,e,r),s(c+1,e,r),s(c+1,n,i),s(c,n,i)];for(let e of[0,1,2,0,2,3])t.push(...u[e],0,0,l,a,g,0,1,0,0)}}for(let e of[420,424,429])n(e,e+.87,15.9,15.9,4,40),n(e+.87,e+1.19,16,16,5,40),n(e+1.19,e+1.21,16,9,4,40);for(let[e,t,r,i,a]of[[429,437,3.4,2.45,4],[437,458,2.45,1.75,4],[458,492,1.75,1.14,6],[492,526,1.14,.86,5],[526,540,.86,.52,6],[540,542,.72,.72,7],[542,543,.72,0,7]])n(e,t,r,i,a);for(let e=444;e<535;e+=14){let t=2.7-(e-444)*.017;n(e,e+1.1,t,t,4,16)}for(let e of[-1,1])for(let n of[0,1,2,0,2,3])t.push(c+(n<2?e*14:0)+(n===1||n===2?.42:0),n<2?430:479,l,0,0,0,4,g,0,1,0,0);continue}if(n===1083346){f(c,l,0,86,61,v,_,1,g),i=2,b(0,-30.6,0,86,.3,58,1);for(let e=0;e<=7;e++)b(-43,-30.5+e*61/7,1,1.55,.94,v,21),b(-43.78,-30.5+e*61/7,1,.1,.71,v-.4,21);for(let e=0;e<=10;e++)b(-43+e*8.6,-30.7,1,.94,1.42,v,21),b(-43+e*8.6,-31.44,1,.71,.11,v-.4,21);for(let[e,t,n,r]of[[10.92,.32,.48,17],[9.02,.25,.6,21],[3.16,.38,.54,21],[1.3,.32,.82,17]])b(0,0,v-e,86+n,61+n,v-e+t,r);b(0,0,v-1,87,62,v+.5,12),b(0,0,v+.5,87.34,62.34,v+.72,21),b(-2,2,v,48,31,v+4,4),b(-7,6,v+4,17,23,v+7,4);for(let e=-3;e<=3;e++)S(e*6,-9,v+4);for(let e=0;e<40;e++)r();i=46,a=54;let e=t.length;b(-4,-58,0,38,49,54,1);for(let n=e;n<t.length;n+=12){let e=9*(t[n+1]/54-1);t[n]+=e*Math.cos(_),t[n+2]+=e*Math.sin(_)}b(-4,-57,54,35,47,55,12),b(-4,-57,55,20,24,58,4);continue}for(let e=0;e<4;e++){let n=_+e*Math.PI/2,r=Math.cos(n),i=Math.sin(n),a=(t,n)=>{let a=2.1*Math.sin(Math.PI*t)*Math.sin(27*t+2*Math.sin(14*n)+e),o=1-.12*n,s=(t-.5)*(e%2?p:d)*o,u=-(e%2?d:p)*o/2-a;return[c+r*s-i*u,v*n,l+i*s+r*u]};for(let n=0;n<44;n++)for(let r=0;r<30;r++){let i=n/44,o=r/30,s=(n+1)/44,c=(r+1)/30,l=[a(i,o),a(s,o),a(s,c),a(i,c)],u=Math.atan2(l[1][2]-l[0][2],l[1][0]-l[0][0]);for(let n of[0,1,2,0,2,3])t.push(...l[n],n===1||n===2?s:i,1-(n<2?o:c),u,2,g,58,.65+.35*o,(n===1||n===2?s:i)*Math.round((e%2?p:d)/1.6),(n<2?o:c)*Math.round(v/3.35))}}y(v,v+.8,.88,12),y(v,v+4,.38,4),x(42,34)}s=[];for(let e=0;e<700;e++){let t=-7800+r()*900,n=e*11-5990;a=15+r()**3*38+12*Math.sin(e*.4),i=8;let o=16+r()*10;d(t+19,n-o,-12,t+19,n+o,a,0,e%100)}i=0,xe(t,f,e.ground);function p(e,n,r,i,a){let o=[e,n,r,i],s=Math.atan2(n[2]-e[2],n[0]-e[0]);for(let e of[0,1,2,0,2,3]){let[n,r,i,c,l]=o[e];t.push(n,r,i,c,l,s,a,0,0,1,0,0)}}let m=[1087760,-752,210,8,74,14,2285],h=m[6]*.001,g=Math.cos(h),_=Math.sin(h),v=(e,t,n)=>[m[1]+g*e-_*t,n,m[2]+_*e+g*t,e,t];function y(e,t,n,r,i,a,o=4){f(m[1]+g*e-_*t,m[2]+_*e+g*t,n,r,i,a,h,o,3)}function b(e,t,n,r,i,a,o){p(v(e,n,i),v(t,n,i),v(t,r,a),v(e,r,a),o)}y(3,0,1.78,93,16,2.5,24),b(-43.5,49.5,-8,8,2.52,2.52,25),y(5,0,2.5,32,10,7.34,26),b(-13,23,-7,7,9.5,7.54,27),b(-12,22,-6.8,-6.8,6.1,9.5,28);for(let e of[-1,1]){let t=e*7,n=e===1?7.54:9.5;y(5,t,n-.24,36,.3,n+.1,29);for(let t=-42;t<=48;t+=5)y(t,e*6.8,-1,.82,.82,1.8,30),t<-12||t>22?y(t,e*2.8,2.52,.21,.21,6.38,29):y(t,e*6,2.52,.25,.25,n-.12,29),y(t,e*7.65,2.5,.094,.094,3.52,29);y(3,e*7.65,3.48,92,.09,3.57,29);for(let t of[-24,10]){y(t,e*13,.08,30,5.8,1.22,30),b(t-15,t+15,e*10.1,e*15.9,1.23,1.23,25),y(t,e*15.65,1.22,30,.22,1.36,31),b(t-2,t+2,e*7.6,e*11.8,2.56,1.28,24);for(let n of[-1,1])b(t+n*1.95,t+n*2.04,e*7.6,e*11.8,3.5,2.24,29),y(t+n*2,e*10,1.8,.09,.09,2.8,29);b(t-10,t+10,e*9,e*13,5.24,4.8,27);for(let n=-1;n<=1;n++)y(t+n*9,e*10.6,1.23,.24,.24,5.15,29),y(t+n*9,e*11.4,4.77,.2,3.9,4.96,29);for(let n of[-1,1])y(t+n*12,e*14,-1,1.1,1.1,5.2,30),y(t+n*12,e*14,4.7,1.15,1.15,5.24,29),y(t+n*12,e*14,5.24,.42,.42,5.52,5);for(let n=-14;n<=14;n+=4)y(t+n,e*16,-.3,.52,.57,1.54,30)}}for(let[e,t]of[[-43,-11],[21,48]]){b(e,t,-4,4,6.65,6.16,27);for(let n of[-3.9,3.9])y((e+t)/2,n,n<0?6.43:5.94,t-e,.15,n<0?6.7:6.2,29);for(let n=e+1;n<t;n+=4)y(n,0,6.02,.23,7.9,6.18,29),y(n,0,5.94,.14,4.9,6.02,5)}let{origin:x,axis:S,span:C}=Ze,w=Math.atan2(S[1],S[0]),T=(e,t=0)=>[x[0]+S[0]*e-S[1]*t,x[1]+S[1]*e+S[0]*t];function E(e,t,n,r,i,a,o=4){let[s,c]=T(e,t);f(s,c,n,r,i,a,w,o,3)}function D(e,n,r,i,a,o,s=4){let[c,l]=T(e,n),[u,d]=T(i,n);for(let e of[0,1,2,0,2,3]){let n=e===1||e===2;t.push(n?u:c,(n?a:r)+(e<2?0:o),n?d:l,0,0,w,s,3,0,1,0,0)}}for(let e of[0,C]){E(e,0,-6,26,47,15,10);for(let t of[-16,0,16])E(e,t,15,14,6,82,10);for(let n of[-8,8])for(let r of[-1,1]){let i=(t,i,a)=>{let o=t/28,[s,c]=T(e+i*7,n+r*5*(1-o*o));return[s,a?71:58+13*o,c]};for(let e=0;e<28;e++){for(let n of[-1,1]){let r=[i(e,n,!1),i(e+1,n,!1),i(e+1,n,!0),i(e,n,!0)];for(let e of[0,1,2,0,2,3])t.push(...r[e],0,0,w+n*Math.PI/2,10,3,0,1,0,0)}let n=[i(e,-1,!1),i(e,1,!1),i(e+1,1,!1),i(e+1,-1,!1)];for(let e of[0,1,2,0,2,3])t.push(...n[e],0,0,w,17,3,0,1,0,0)}}E(e,0,71,14,38,81,10);for(let t of[-19,19])for(let n of[-6,0,6])E(e+n,t,14,1.7,1.5,80,10);for(let t of[15,31,70,80])E(e,0,t,16,40,t+1.4,10);E(e,0,81,15,38,82,10);for(let t of[-16,0,16])E(e,t,82,12,6,83.2,10),E(e,t,83.2,8,5,83.6,5);E(e,0,82,.5,.5,94),E(e+1.6,0,91.6,3,.12,93.6,45)}let O=[-800,1180],k=e=>e<0?36+Math.max(-1,e/283)*5+Math.min(0,(e+283)/(O[0]+283)*-1)*18.5:e>C?36-Math.min(1,(e-C)/283)*5-Math.max(0,(e-C-283)/(O[1]-C-283))*18.5:36+7*(1-((e-C/2)/(C/2))**2),A=e=>e<0?31+49.6*((e+283)/283)**1.75:e>C?31+49.6*((C+283-e)/283)**1.75:45.5+35.1*((e-C/2)/(C/2))**2;function j(e,n,r,i,a,o,s){let[c,l]=[T(e,r),T(n,r)],[u,d]=[T(n,i),T(e,i)],f=[[c[0],a,c[1]],[l[0],o,l[1]],[u[0],o,u[1]],[d[0],a,d[1]]];for(let a of[0,1,2,0,2,3])t.push(...f[a],a===1||a===2?n:e,a<2?r:i,w,s,3,0,1,0,0)}for(let e=O[0];e<O[1];e+=9){let t=Math.min(O[1],e+9),n=k(e),r=k(t),i=e>=-283&&t<=C+283+4;for(let a of[-1,1])j(e,t,a*2.9,a*13,n,r,23),D(e,a*13,n-(i?.9:3.2),t,r-(i?.9:3.2),i?.95:3.2,i?4:10),D(e,a*13,n,t,r,1.05,i?4:10);if(j(e,t,-13,13,n-.9,r-.9,17),j(e,t,-2.4,2.4,n+4.6,r+4.6,47),!i){Math.round((e-O[0])/9)%2==0&&n>9&&E(e,0,0,4.2,25.4,n-3.1,10),D(e,-13,n-3.2,t,r-3.2,3.2,10);continue}for(let i of[-12.9,-3.1,3.1,12.9]){let a=Math.abs(i)>10,o=a?3.6:5.2;D(e,i,n+o,t,r+o,.42);for(let[n,r]of[[e,(e+t)/2],[(e+t)/2,t]]){let t=k(n),a=k(r);E(n,i,t,.24,.24,A(n)),D(n,i,A(n),r,A(r),.46),D(n,i,n===e?t:t+o,r,n===e?a+o:a,.22)}a&&Math.round((e+283)/9)%3==0&&E(e,i,A(e)+.4,.5,.5,A(e)+.95,5)}if(Math.round((e+283)/9)%2==0)for(let t of[-1,1])E(e,t*13,n,.16,.16,n+7.4),E(e,t*12,n+7.3,.4,.9,n+7.6,5)}for(let e of[-301,C+283+18])E(e,0,0,38,36,30,10);for(let e of[0,C])for(let t of[-1,1])for(let n=1;n<15;n++){let r=e+t*n*9;for(let t of[-12.9,-3.1,3.1,12.9])D(e,t,79,r,k(r)+.6,.2)}return new Float32Array(t)}var $e=e=>Ke(e,0),et=e=>Ke(e,1),tt=[.3912,-Math.sqrt(1-.3912**2)],nt=[589.8,605],[rt,it]=tt,at=Math.atan2(it,rt),ot=e=>44-19e-6*e*e,V=(e,t,n)=>[nt[0]+e*rt-t*it,n,nt[1]+e*it+t*rt];function st(){let e=[];function t(t,n,r,i,a,o=0,s=0){let c=Math.atan2(n[2]-t[2],n[0]-t[0]),l=Math.hypot(n[0]-t[0],n[1]-t[1],n[2]-t[2]),u=Math.hypot(i[0]-t[0],i[1]-t[1],i[2]-t[2]),d=a<4;for(let f of[t,n,r,t,r,i]){let t=+(f===n||f===r),p=+(f===i||f===r);e.push(...f,d?t:l*t,d?1-p:u*p,c,a,o,s,.87,t*Math.round(l/1.8),f[1]/3.45)}}function n(e,n,r,i,a,o,s,c,l=0,u=0){let d=Math.cos(s),f=Math.sin(s),p=t=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([r,o])=>[e+(r*i*d-o*a*f)/2,t,n+(r*i*f+o*a*d)/2]),m=p(r),h=p(o);for(let e=0;e<4;e++)t(m[e],m[(e+1)%4],h[(e+1)%4],h[e],c,l,u);t(h[0],h[1],h[2],h[3],c<4?4:c,l,u)}function r(e,t,r,i,a,o,s){let[c,,l]=V(e,t,r);n(c,l,r,i,a,o,at,s)}function i(e,n,r,i,a,o,s=36){let c=Math.hypot(n-e,a-i),l=(a-i)*o/c*.5,u=(n-e)*o/c*.5;t(V(e+l,r,i-u),V(n+l,r,a-u),V(n-l,r,a+u),V(e-l,r,i+u),s),o>.28&&t(V(e-l,r-o*.32,i+u),V(n-l,r-o*.32,a+u),V(n-l,r+o*.32,a+u),V(e-l,r+o*.32,i+u),37)}function a(e,n,r,i,a,o,s=36){let c=Math.hypot(r-n,a-i),l=(a-i)*o/c*.5,u=(r-n)*o/c*.5;t(V(e,n+l,i-u),V(e,r+l,a-u),V(e,r-l,a+u),V(e,n-l,i+u),s)}function o(e,n,r,i,a,o){t(V(e,r,ot(e)+a),V(n,r,ot(n)+a),V(n,i,ot(n)+a),V(e,i,ot(e)+a),o)}let s=e=>Math.abs(e)<=224?54+46*(e/224)**2:47+53*((448-Math.abs(e))/224)**2;for(let e=-55;e<55;e++){let t=e*16,n=t+16,a=ot(t),c=ot(n);o(t,n,-18.2,18.2,-.34,38),o(t,n,-18.2,18.2,-2.1,39);for(let l of[-1,1]){o(t,n,l*5.8,l*14.6,6,23),o(t,n,l*14.6,l*18.2,-.05,37);for(let e of[7.25,8.75,11.25,12.75])i(t,n,l*e,a,c,.21,37);for(let e of[5.8,14.6]){let o=l*e;if(i(t,n,o,a-1,c-1,1.62),i(t,n,o,a+5.6,c+5.6,1.09),i(t,t,o,a-1,a+5.9,.52),i(t,t+8,o,a-.8,(a+c)/2+5.6,.43),i(t+8,n,o,(a+c)/2+5.6,c-.8,.43),i(t,n,o,a+6.6,c+6.6,.56,37),t>=-448&&n<=448){i(t,n,o,s(t),s(n),.92,40);for(let n of[t,t+8])i(n,n,o,ot(n)+6,s(n),.28,40),e>10&&n===t&&r(n,o,s(n)+.25,.64,.68,s(n)+.92,5)}}i(t,n,l*18,a-.4,c-.4,.78),i(t,n,l*18,a+1.4,c+1.4,.13,37);for(let e=0;e<4;e++)i(t+e*4,t+e*4,l*18,a,a+1.4,.11);e%2==0&&(i(t,t,l*14.6,a+6,a+11,.24),r(t,l*14.6,a+10.9,1,.57,a+11.52,5))}e%3==0&&Math.abs(t)>445&&r(t,0,-3,5,29,a-1,41)}for(let e of[-1,1]){let t=e*224;r(e*458,0,-5,45,42,47,41),r(e*458,0,46,47,44,48,37),r(t,0,-5,26,48,9,41),r(t,0,8,23,45,12,41),r(t,0,11.5,24,46,13,37);for(let e of[-1,1]){let n=e*16.6;r(t,n,13,16,8,16,41),r(t,n,16,10.6,4.6,97,42);for(let e of[-1,1]){let a=n+e*2.55;for(let e of[-5.75,5.75])r(t+e,a,16,1.42,.96,97,37);for(let e of[-4.35,4.35])r(t+e,a,16,.39,.76,97,36);for(let e of[-5.8,5.8])r(t+e,a,16,2.1,1.34,23,36),r(t+e,a,22.8,2.26,1.55,23.3,37);for(let n=16;n<96;n+=8){i(t-5,t+5,a+e*.21,n,n+8,.62,37),i(t-5,t+5,a+e*.21,n+8,n,.62,37),r(t,a,n,12,.72,n+.82,36);for(let i of[-4.5,4.5])r(t+i,a+e*.37,n,.81,.21,n+.82,37)}}for(let[e,i,a,o]of[[95,13,7,97],[97,15,8,98.3],[98.3,12,6,101],[101,13,7,101.8]])r(t,n,e,i,a,o,37);for(let e of[-4.7,4.7]){r(t+e,n,101.8,2.34,3,104,36),r(t+e,n,104,2.92,3.4,104.55,37);for(let i=0;i<8;i++){let a=2.1*Math.sqrt(1-((i-3.5)/4)**2);r(t+e,n,104.55+i*.27,a,a,104.82+i*.27,37)}r(t+e,n,106.7,.68,.68,107.3,5)}}for(let e of[-6,6]){let n=t+e;for(let e of[20,31,52,84,95,97])a(n,-16,16,e,e,1.14);for(let e of[20,31,84])for(let t of[-15,0])a(n,t,t+15,e,e+11,.75,37),a(n,t,t+15,e+11,e,.75,37);let r=e=>83-17*(1-Math.sqrt(Math.max(0,1-(e/16)**2)));for(let e=-16;e<16;e++)a(n,e,e+1,r(e),r(e+1),1.75,37),a(n,e,e,r(e),85,.38)}for(let e of[19,30,83.5,95])r(t,0,e,12,32,e+1.03,36)}return new Float32Array(e)}var ct=`#version 300 es
layout(location=0) in vec3 local;
layout(location=1) in float material;
${we}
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
}`,lt=`#version 300 es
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
}`;function ut(e,t){let n=[];function r(e,t,r,i,a,o){let s=n=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,a])=>[e+i*t/2,n,a*r/2]),c=s(i),l=s(a);function u(e,t,r,i,a,o){for(let s of[e,t,r,e,r,i])n.push(...a[s],o)}for(let e=0;e<4;e++){let t=(e+1)%4;u(0,1,2,3,[c[e],c[t],l[t],l[e]],o===0&&e%2?3:o)}u(0,1,2,3,l,o===2?2:1),u(0,1,2,3,c,2)}r(0,18,3.03,.7,3.47,0),r(0,17.96,2.78,3.46,3.69,1),r(0,18.55,1.85,.45,.72,2);for(let e of[-6,6])r(e,3.05,2.61,.02,.73,2),r(e,3.4,2.04,3.69,3.91,1);let i=e.createVertexArray();e.bindVertexArray(i),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array(n),e.STATIC_DRAW);for(let t of[0,1])e.enableVertexAttribArray(t),e.vertexAttribPointer(t,t?1:3,e.FLOAT,!1,16,t*12);e.bindVertexArray(null);let a=t(ct,lt),o=t=>e.getUniformLocation(a,t),s=o(`observer`),c=o(`camera`),l=o(`sun`),u=o(`run`),d=o(`pixels`);return e.useProgram(a),e.uniform1i(o(`cityDepth`),6),e.uniform2fv(o(`rail`),tt),e.uniform2fv(o(`origin`),nt),(t,r,o,f)=>{e.useProgram(a),e.uniform4fv(s,r),e.uniform4fv(c,o),e.uniform4fv(l,f),e.uniform2f(d,e.canvas.width,e.canvas.height),e.bindVertexArray(i),e.clear(e.DEPTH_BUFFER_BIT),e.enable(e.DEPTH_TEST);for(let r of t)e.uniform3f(u,r.along,r.track,r.direction),e.drawArraysInstanced(e.TRIANGLES,0,n.length/4,10);e.disable(e.DEPTH_TEST),e.bindVertexArray(null)}}function dt(e,t){let r=[0,0,1,1],i=[0,0,1,1],a=n,o=0,s=[[-900,100,920],[-760,95,430]],c=[[-300,100,700],[560,60,620]],l=s,u=30,d=0,f=0,p=0,m=new Map;function h(t,n){let r=e.createProgram();for(let[i,a]of[[e.VERTEX_SHADER,t],[e.FRAGMENT_SHADER,n]]){let t=e.createShader(i);e.shaderSource(t,a),e.compileShader(t),e.attachShader(r,t),e.deleteShader(t)}return e.linkProgram(r),m.set(t+n,r),r}function g(t,n){let r=m.get(t+n)??h(t,n);if(m.delete(t+n),!e.getProgramParameter(r,e.LINK_STATUS))throw Error(e.getProgramInfoLog(r)+` `+e.getAttachedShaders(r)?.map(t=>e.getShaderInfoLog(t)));return r}function _(t,n){let s=g(t,n),c=e.getUniformLocation(s,`camera`),m=e.getUniformLocation(s,`sun`),h=e.getUniformLocation(s,`observer`),_=e.getUniformLocation(s,`cityBase`),v=e.getUniformLocation(s,`marches`),y=e.getUniformLocation(s,`wideFocus`),b=e.getUniformLocation(s,`nearFocus`),x=e.getUniformLocation(s,`mirror`),S=e.getUniformLocation(s,`riverScale`),C=e.getUniformLocation(s,`waveTime`),w=e.getUniformLocation(s,`roomTime`),T=e.getUniformLocation(s,`region`),E=e.getUniformLocation(s,`skySize`);e.useProgram(s);let D={occluders:1,scan:2,bump:3,clouds:4,sharp:5,cityDepth:6,plan:8,planColor:9,mirroredCity:10,styles:11};for(let t in D)e.uniform1i(e.getUniformLocation(s,t),D[t]);return Object.assign((t,n,g=0,D=r)=>{e.useProgram(s);let O=D===i;v&&e.uniform1i(v,O?7:u),y&&e.uniform3fv(y,l[0]),b&&e.uniform3fv(b,l[1]),x&&e.uniform1i(x,+O),S&&e.uniform2f(S,i[3],e.canvas.height),T&&e.uniform4fv(T,D),E&&e.uniform2f(E,d,f),h&&e.uniform4fv(h,a),_&&e.uniform1f(_,O?0:o),e.uniform4fv(c,t),e.uniform4fv(m,n),C&&e.uniform1f(C,g),w&&e.uniform1f(w,p)},{program:s})}let v=`#version 300 es
    precision highp float;
    void main(){}`;for(let[e,t]of[[Ee,Pe],[Ce,ke],[Ce,Fe],[je,v],[Ee,v],[Me,Ne]])h(e,t);let y=_(Ce,ke),b=_(Ee,Pe),x=_(Ce,Fe),S=_(je,v),C=_(Ee,v),w=g(Me,Ne),T=e.getUniformLocation(S.program,`near`),E=We([Qe(t),$e(t)]),D=st(),O=We([D,et(t)]),k=E.byteLength/32,A=k+O.byteLength/32,j=D.length/12,M=k;e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,E.byteLength+O.byteLength,e.STATIC_DRAW),e.bufferSubData(e.ARRAY_BUFFER,0,E),e.bufferSubData(e.ARRAY_BUFFER,E.byteLength,O);for(let[t,n,r,i,a]of[[0,3,e.FLOAT,0,0],[1,2,e.FLOAT,0,12],[2,1,e.SHORT,1,20],[3,2,e.UNSIGNED_BYTE,0,22],[4,4,e.UNSIGNED_SHORT,0,24]])e.enableVertexAttribArray(t),e.vertexAttribPointer(t,n,r,!!i,32,a);let ee=Math.min(e.getParameter(e.MAX_TEXTURE_SIZE),e.getParameter(e.MAX_RENDERBUFFER_SIZE)),N=e.getExtension(`EXT_texture_filter_anisotropic`),P=N?e.getParameter(N.MAX_TEXTURE_MAX_ANISOTROPY_EXT):1,F=e.TEXTURE_2D;function I(t){e.activeTexture(e.TEXTURE0+t);let n=e.createTexture();e.bindTexture(F,n);for(let t of[e.TEXTURE_WRAP_S,e.TEXTURE_WRAP_T])e.texParameteri(F,t,e.CLAMP_TO_EDGE);return n}let L=e.TEXTURE_2D_ARRAY,te=new Map;async function ne(t,n){if(t===4){let r=te.get(t);r&&e.deleteTexture(r),te.set(t,I(t)),e.texStorage2D(F,Math.floor(Math.log2(n.width))+1,e.RGBA8,n.width,n.height),e.texSubImage2D(F,0,0,0,e.RGBA,e.UNSIGNED_BYTE,n),e.texParameteri(F,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),N&&e.texParameterf(F,N.TEXTURE_MAX_ANISOTROPY_EXT,P),e.generateMipmap(F),e.activeTexture(e.TEXTURE0);return}let r=n.height/512,i=await Promise.all([0,1].map(e=>createImageBitmap(n,e*512,0,512,n.height)));for(let[t,n]of i.entries())e.activeTexture(e.TEXTURE2+t),e.bindTexture(L,e.createTexture()),e.texStorage3D(L,10,e.RGBA8,512,512,r),e.texSubImage3D(L,0,0,0,0,512,512,r,e.RGBA,e.UNSIGNED_BYTE,n),e.texParameteri(L,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),N&&e.texParameterf(L,N.TEXTURE_MAX_ANISOTROPY_EXT,P),e.generateMipmap(L),n.close();e.activeTexture(e.TEXTURE0)}I(11),e.texStorage2D(F,1,e.RGBA32F,5,t.styles.length),e.texSubImage2D(F,0,0,0,5,t.styles.length,e.RGBA,e.FLOAT,qe(t));for(let t of[e.TEXTURE_MIN_FILTER,e.TEXTURE_MAG_FILTER])e.texParameteri(F,t,e.NEAREST);function R(){let t=e.createFramebuffer();return e.bindFramebuffer(e.FRAMEBUFFER,t),t}function re(){if(e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE)throw Error(`Incomplete skyline framebuffer`)}let ie=innerWidth>760,ae=[[1,ie?2048:1024],[5,ie?4096:2048]].map(([t,n])=>{let r=R(),i=I(t);return e.texStorage2D(F,1,e.DEPTH_COMPONENT24,n,n),e.texParameteri(F,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(F,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,F,i,0),e.drawBuffers([e.NONE]),e.readBuffer(e.NONE),re(),{frame:r,size:n}});{let t=R(),n=ie?1792:1152,r=n,i=I(8);e.texStorage2D(F,1,e.DEPTH_COMPONENT24,n,r),e.texParameteri(F,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(F,e.TEXTURE_MAG_FILTER,e.NEAREST),e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,F,i,0);let a=I(9);e.texStorage2D(F,1,e.RGBA8,n,r),e.texParameteri(F,e.TEXTURE_MIN_FILTER,e.NEAREST),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,F,a,0),re(),e.viewport(0,0,n,r),e.enable(e.DEPTH_TEST),e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT),e.useProgram(w),e.drawArrays(e.TRIANGLES,0,k),e.drawArrays(e.TRIANGLES,k+j,A-k-j),e.disable(e.DEPTH_TEST),e.bindFramebuffer(e.FRAMEBUFFER,null),e.deleteFramebuffer(t),e.activeTexture(e.TEXTURE0)}let z=R(),oe=I(10),se=e.createRenderbuffer();e.bindRenderbuffer(e.RENDERBUFFER,se),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,F,oe,0),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.RENDERBUFFER,se);let ce=0,le=0;function ue(t,n,r,o){let{width:s,height:c}=e.canvas;i[3]=Math.min(1,t[3]-t[2]*Math.tan(a[3])+.04);let l=Math.min(.54*(o||1),Math.sqrt(51e4/(s*c)),ee/Math.max(s,c)),u=Math.max(1,Math.round(s*l)),d=Math.max(1,Math.round(c*l*.68));e.activeTexture(e.TEXTURE10),e.bindFramebuffer(e.FRAMEBUFFER,z),(ce!==u||le!==d)&&(ce=u,le=d,e.texImage2D(F,0,e.RGBA,u,d,0,e.RGBA,e.UNSIGNED_BYTE,null),e.bindRenderbuffer(e.RENDERBUFFER,se),e.renderbufferStorage(e.RENDERBUFFER,e.DEPTH_COMPONENT24,u,d),re()),e.viewport(0,0,ce,le),y(t,n,r,i),e.drawArrays(e.TRIANGLES,0,3),xe(t,n,r,i),e.invalidateFramebuffer(e.FRAMEBUFFER,[e.DEPTH_ATTACHMENT]),e.bindFramebuffer(e.FRAMEBUFFER,null),e.generateMipmap(F),e.activeTexture(e.TEXTURE0)}let de=R(),fe=I(6);e.texParameteri(F,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(F,e.TEXTURE_MAG_FILTER,e.NEAREST),e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,F,fe,0);let pe=I(0);e.texParameteri(F,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,F,pe,0),e.bindFramebuffer(e.FRAMEBUFFER,null);let me,he,ge,_e=[],ve=[],B=[];function ye(t=!1){he??=Ue(e,g),t&&(ge??=ut(e,g))}function be(t,n,r){M===A&&_e.length&&ge?.(_e,a,t,n),B.length&&ye(),ve=he?.(B,t,a,o,n,r,e.canvas.width,e.canvas.height)??[]}function xe(t,n,i,a=r){e.enable(e.DEPTH_TEST),e.clear(e.DEPTH_BUFFER_BIT),e.colorMask(!1,!1,!1,!1),C(t,n,i,a),e.drawArrays(e.TRIANGLES,0,M),e.colorMask(!0,!0,!0,!0),e.depthFunc(e.EQUAL),b(t,n,i,a),e.drawArrays(e.TRIANGLES,0,M),e.depthFunc(e.LESS),e.disable(e.DEPTH_TEST)}function Se(t,r,i,m,h=n,g=0,_=[]){B=m,_e=_,a=h;let v=a[0]>n[0]?A:k;v!==M&&(M=v,l=M===A?c:s,me=void 0),u=ie?g&&g<1.5?16:30:g&&g<1.5?12:18,o=a===n?t[3]:0;let{width:b,height:C}=e.canvas,w=Math.round(C*o);if(r[0]>0&&me!==r){e.enable(e.DEPTH_TEST),S(t,r);for(let[t,{frame:n,size:r}]of ae.entries())e.bindFramebuffer(e.FRAMEBUFFER,n),e.viewport(0,0,r,r),e.clear(e.DEPTH_BUFFER_BIT),e.uniform1i(T,t),e.drawArrays(e.TRIANGLES,0,M);e.disable(e.DEPTH_TEST)}me=r,p=Math.floor(Date.now()/15e3)*15%86400;let E=Math.min(g||2,Math.sqrt((ie?155e5:72e5)/(b*(C-w))),ee/Math.max(b,C-w)),D=Math.floor(b*E),O=Math.floor((C-w)*E);e.bindFramebuffer(e.FRAMEBUFFER,de),(d!==D||f!==O)&&(d=D,f=O,e.texImage2D(F,0,e.RGBA,d,f,0,e.RGBA,e.UNSIGNED_BYTE,null),e.activeTexture(e.TEXTURE6),e.texImage2D(F,0,e.DEPTH_COMPONENT24,d,f,0,e.DEPTH_COMPONENT,e.UNSIGNED_INT,null),e.activeTexture(e.TEXTURE0),re()),e.viewport(0,0,d,f),y(t,r),e.drawArrays(e.TRIANGLES,0,3),xe(t,r,i),e.bindFramebuffer(e.FRAMEBUFFER,null),e.generateMipmap(F),ue(t,r,i,g),e.viewport(0,0,b,C),x(t,r,i),e.drawArrays(e.TRIANGLES,0,3),be(t,r,i)}function we(t,n,r,i,o=[]){B=i,_e=o;let{width:s,height:c}=e.canvas;e.enable(e.SCISSOR_TEST);let l=Math.ceil(c*(t[3]-t[2]*Math.tan(a[3])));e.scissor(0,0,s,l),x(t,n,r),e.drawArrays(e.TRIANGLES,0,3);for(let[t,n,r,i]of ve){let a=Math.max(n,l);n+i<=a||(e.scissor(t,a,r,n+i-a),e.drawArrays(e.TRIANGLES,0,3))}e.disable(e.SCISSOR_TEST),be(t,n,r)}function Te(t,n,r,{W:i,H:a,region:o}){let s=()=>{y(t,n,r,o),e.drawArrays(e.TRIANGLES,0,3),xe(t,n,r,o)};if(e.getParameter(e.MAX_SAMPLES)>=4){let t=R(),n=e.createRenderbuffer(),r=R(),o=e.createRenderbuffer(),c=e.createRenderbuffer(),l=Math.min(i,innerWidth>760?1024:768),u=Math.min(a,innerWidth>760?672:448);try{e.bindFramebuffer(e.FRAMEBUFFER,t),e.bindRenderbuffer(e.RENDERBUFFER,n),e.renderbufferStorage(e.RENDERBUFFER,e.RGBA8,l,u),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,n);let d=e.checkFramebufferStatus(e.FRAMEBUFFER)===e.FRAMEBUFFER_COMPLETE;if(e.bindFramebuffer(e.FRAMEBUFFER,r),e.bindRenderbuffer(e.RENDERBUFFER,o),e.renderbufferStorageMultisample(e.RENDERBUFFER,4,e.RGBA8,l,u),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,o),e.bindRenderbuffer(e.RENDERBUFFER,c),e.renderbufferStorageMultisample(e.RENDERBUFFER,4,e.DEPTH_COMPONENT24,l,u),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.RENDERBUFFER,c),d&&e.checkFramebufferStatus(e.FRAMEBUFFER)===e.FRAMEBUFFER_COMPLETE){for(let n=0;n<a;n+=u)for(let o=0;o<i;o+=l){e.bindFramebuffer(e.FRAMEBUFFER,r),e.viewport(-o,-n,i,a),s();let c=Math.min(i-o,l),d=Math.min(a-n,u);e.bindFramebuffer(e.DRAW_FRAMEBUFFER,t),e.blitFramebuffer(0,0,c,d,0,0,c,d,e.COLOR_BUFFER_BIT,e.NEAREST),e.bindFramebuffer(e.READ_FRAMEBUFFER,t),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.blitFramebuffer(0,0,c,d,o,n,o+c,n+d,e.COLOR_BUFFER_BIT,e.NEAREST)}return}}finally{e.bindFramebuffer(e.FRAMEBUFFER,null),e.deleteFramebuffer(t),e.deleteRenderbuffer(n),e.deleteFramebuffer(r),e.deleteRenderbuffer(o),e.deleteRenderbuffer(c)}}e.viewport(0,0,i,a),s()}function De(t,n,r,i,s){let{W:c,H:l,region:u}=i,d=e.canvas;if(e.isContextLost()||!e.getContextAttributes()?.depth)throw Error(`No depth buffer`);try{Te(t,n,r,i),B.length&&he?.(B,t,a,o,n,r,c,l,[u[0],t[3]+u[1]*(1-t[3]),u[2],u[3]*(1-t[3])]),s.drawImage(d,0,d.height-l,c,l,0,0,c,l)}finally{e.disable(e.DEPTH_TEST),e.viewport(0,0,d.width,d.height),x(t,n,r),e.drawArrays(e.TRIANGLES,0,3),be(t,n,r)}}return{draw:Se,upload:ne,waves:we,detail:De,prepareTraffic:ye}}function ft(e){let t=e?.querySelector(`label`),n=e?.querySelector(`progress`),r=e?.querySelector(`output`),i=new Map,a=!1,o=!1;function s(e){!n||!r||n.value===e||(t&&(t.textContent=e===100?`Skyline ready`:e>=90?`Rendering skyline`:`Loading skyline`),n.value=e,r.textContent=e+`%`)}function c(t){if(!(!e||a)){a=!0;for(let e of t)i.set(e,{received:0,total:0,uploaded:!1});e.hidden=!1}}function l(){if(o||!i.size)return;let e=0,t=0,n=0;for(let r of i.values()){if(!r.total)return;e+=r.received,t+=r.total,r.uploaded&&n++}s(Math.min(99,Math.floor(90*e/t+9*n/i.size)))}async function u(e,t){let a=i.get(e);if(!a||o||!t.body||typeof TransformStream>`u`)return t.blob();a.total=Number(t.headers.get(`Content-Length`)),!a.total&&n&&r&&(n.removeAttribute(`value`),r.textContent=`…`);let s=t.body.pipeThrough(new TransformStream({transform(e,t){a.received+=e.byteLength,l(),t.enqueue(e)}})),c=await new Response(s,{headers:{"Content-Type":t.headers.get(`Content-Type`)||``}}).blob();return a.total=a.received=c.size,l(),c}function d(e){let t=i.get(e);t&&(t.uploaded=!0,l())}function f(t){if(!(!e||!a||o)){if(o=!0,i.clear(),!t){e.hidden=!0;return}s(100),e.classList.add(`complete`),window.setTimeout(()=>{e.hidden=!0},480)}}return{begin:c,read:u,uploaded:d,finish:f}}function pt(e){let t=document.querySelector(`.scene-fallback`);if(!t)return;let n=document.createElement(`dialog`);if(typeof n.showModal!=`function`){t.addEventListener(`toggle`,()=>{t.open&&t.scrollIntoView({block:`start`})});return}let r=document.createElement(`button`);r.type=`button`,r.id=`scene-open`,r.textContent=t.querySelector(`summary`).textContent,r.setAttribute(`aria-haspopup`,`dialog`),n.id=`scene-dialog`,n.setAttribute(`aria-labelledby`,`scene-title`);let i=t.querySelector(`.scene-body`),a=i.querySelector(`.scene-credits`);n.append(t.querySelector(`header`),i),t.replaceWith(r,n),r.addEventListener(`click`,()=>{a.open=!1,n.showModal(),i.scrollTop=0}),n.querySelector(`#scene-close`).addEventListener(`click`,()=>n.close());let o=!1;return n.addEventListener(`pointerdown`,e=>{o=e.target===n}),n.addEventListener(`click`,e=>{o&&e.target===n&&n.close(),o=!1}),n.addEventListener(`close`,()=>{r.focus({preventScroll:!0}),e()}),a.addEventListener(`toggle`,()=>{a.open&&a.scrollIntoView({block:`start`})}),n}var H=document.querySelector(`#flight`),mt=v(H),ht=document.querySelector(`#ny-time`),gt=new Intl.DateTimeFormat(`en-US`,{timeZone:`America/New_York`,hour:`numeric`,minute:`2-digit`}),_t=matchMedia(`(prefers-reduced-motion: reduce)`),vt=navigator.connection?.saveData,U=_t.matches||!!vt,W=ft(document.querySelector(`.sky-load`)),G=null,yt=[],K,q=!1,bt=``,xt=[],St=!1,Ct=0,wt=0,Tt=0,Et=0,Dt=ee(H,()=>{let e=K;if(!(!e||!q||U||H.hidden||Y?.open))return{view:xt,paint:(t,n)=>e.detail(xt,yt,Tt,t,n)}}),Ot=p(),kt=_(),J=!1,Y,At=[],jt=1,Mt=1,X=0,Nt=!0;function Pt(){return Y?.open?Y.paused:St}function Ft(){Et=X=0,Y?.open||(Mt=1,Nt=!0),Q(),Bt()}function It(){if(!K)return;let e=Y?.open?i(At,jt,Y.shot,Y.zoom):void 0;xt=e?.view??At;let t=Y?.open&&Y.moving?Math.min(Mt,Y.bridge&&innerWidth<=760?.86:1):0;K.draw(xt,yt,Tt,J?Ot.frame():[],e?.eye,t,kt.frame())}function Lt(){kt.enable(!!(J&&q&&Y?.open&&Y.bridge&&!Pt()&&!document.hidden&&!U)),Ot.enable(J&&q&&!Pt()&&!Rt?.open&&!document.hidden&&!U,!J||!q||document.hidden||U)}var Rt,Z=null;function zt(e){if(Ct=0,!(!K||!q||Pt()||Rt?.open||document.hidden||U)){if(e<Et)wt=0;else{let t=wt?e-wt:0,n=Math.min(t,Y?.open?50:100)/1e3;Tt+=n,wt=e,Y?.open&&Y.advance(n)?(X=Math.max(0,X+(t>20?2:-1)),X>=10&&Mt>.55&&(Mt=Math.max(.55,Mt*.8),X=0),It(),Y.moving||(Lt(),X=0,Q())):(Y?.open&&Nt&&(X=Math.max(0,X+(t>28?2:-1)),X>=24&&(Nt=!1,X=0,Q())),K.waves(xt,yt,Tt,J?Ot.frame():[],kt.frame()))}Ct=requestAnimationFrame(zt)}}function Bt(){Lt(),!Ct&&q&&!Pt()&&!Rt?.open&&!document.hidden&&!U&&(wt=0,Ct=requestAnimationFrame(zt))}var Vt=0;function Ht(){clearTimeout(Vt);let e=Et-performance.now();!U&&Y?.open&&Y.paused||(q&&!U&&e>0?Vt=window.setTimeout(Ht,Math.ceil(e)):document.hidden||Kt())}window.addEventListener(`scroll`,()=>{Y?.open||(Et=performance.now()+380)},{passive:!0});function Ut(){if(mt.mount(),J=!!document.querySelector(`.landing`),J){if(!G){Y=o(Ft),Rt=pt(Bt),Rt?.addEventListener(`toggle`,Lt),Z=document.querySelector(`.scene-time`),Z&&ht.dateTime&&(Z.textContent=gt.format(new Date(ht.dateTime)),Z.dateTime=ht.dateTime,Z.hidden=!1);let e=G=document.querySelector(`#water-toggle`);G.addEventListener(`click`,()=>{St=!St,e.textContent=St?`Resume water`:`Pause water`,Bt()})}}else Rt?.open&&Rt.close(),q&&K&&K.waves(xt,yt,Tt,[]);Lt(),G&&(G.hidden=!q),Y?.enable(q&&J)}function Wt(e,t,n){let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)}function Gt(e){ht.textContent=`NYC · `+gt.format(e),ht.dateTime=e.toISOString(),ht.hidden=!1,Z&&(Z.textContent=gt.format(e),Z.dateTime=ht.dateTime,Z.hidden=!1)}function Kt(){let e=new Date,{altitude:t,azimuth:n}=ve(e),r=Wt(-5,10,t),i=[t,(n-270)*Math.PI/180,r,Wt(-14,-4,t)*(1-r)];Gt(e),Qt(i)}function Q(){if(q||Lt(),H.hidden=!q,G&&(G.hidden=!q),Y?.enable(q&&J),!q||!K||document.hidden){Dt();return}let e=H.clientWidth,t=H.clientHeight;if(!e||!t)return;let n=Y?.open?Nt&&(!Y.moving||Y.paused)?e<=760?24e5:52e5:e<=760?72e4:16e5:e<=760?42e5:126e5,r=Math.min(devicePixelRatio,3,Math.sqrt(n/(e*t))),i=Math.round(e*r),a=Math.round(t*r),o=Math.round(t*Number(getComputedStyle(H).getPropertyValue(`--shore-ratio`))),s=o*1.26,c=[41*Math.PI/180,Math.max(s/e,.41),s/t,1-o/t],l=[i,a,...c,...yt,Y?.open].join();if(l===bt){Bt();return}(H.width!==i||H.height!==a)&&(H.width=i,H.height=a);try{Y?.open&&K.prepareTraffic(!0),At=c,jt=e/t,It(),Dt(),Bt(),bt=l,W.finish(!0),Y?.open||mt.update(yt,c)}catch(e){q=!1,Lt(),H.hidden=!0,Dt(),G&&(G.hidden=!0),Y?.enable(!1),W.finish(!1),console.warn(String(e))}}var qt=0,$,Jt=0,Yt=new Set,Xt=new Map;function Zt(e,t,n){if(Yt.has(e))return;let r=Xt.get(e);if(r)return r;let i=(async()=>{let r=await fetch(`/assets/scenes/`+t,{priority:`low`});if(!r.ok)throw Error(`Material unavailable: `+t);let i=await createImageBitmap(await W.read(e,r),{colorSpaceConversion:`none`,premultiplyAlpha:`none`});try{let t=await n;t===K&&!U&&(await t.upload(e,i),Yt.add(e),W.uploaded(e))}finally{i.close()}})().finally(()=>{Xt.get(e)===i&&Xt.delete(e)});return Xt.set(e,i),i}async function Qt(e){let t=++Jt;if(U){q=!1,W.finish(!1),bt=``,Q();return}let n=H.getContext(`webgl2`,{alpha:!1,antialias:!1,preserveDrawingBuffer:!0});if(!n||n.isContextLost()){Q();return}if(qt||=n.getParameter(n.MAX_TEXTURE_SIZE),qt<4096){Q();return}if(!$){let e=fetch(`/assets/scenes/city.json`,{priority:`low`}).then(e=>{if(!e.ok)throw Error(`Skyline model unavailable`);return e.json()}).then(t=>{if(n.isContextLost())throw Error(`Lost skyline context`);let r=dt(n,t);return $===e&&(K=r),r}).catch(t=>{throw $===e&&($=void 0),t});$=e}W.begin([4,2]),q||Q();try{if(await Promise.all([$,Zt(4,`clouds.webp`,$),Zt(2,`materials.webp`,$)]),t!==Jt)return;yt=e,q=!0}catch(e){if(t!==Jt)return;W.finish(!1),console.warn(String(e))}Y?.open&&Y.moving&&!Pt()&&Ct||Q()}H.addEventListener(`webglcontextlost`,e=>{e.preventDefault(),W.finish(!1),Jt++,qt=0,bt=``,$=void 0,K=void 0,Xt.clear(),Yt.clear(),q=!1,Q()});var $t=0;function en(){if(clearTimeout($t),document.hidden){wt=0,Lt();return}Ht(),$t=window.setTimeout(en,15e3-Date.now()%15e3)}H.addEventListener(`webglcontextrestored`,en),_t.addEventListener(`change`,e=>{U=e.matches||!!vt,en()}),document.addEventListener(`visibilitychange`,en),new ResizeObserver(Q).observe(H),window.addEventListener(`resize`,Q),j(Ut,()=>Y?.historyChange()??!1),U?en():(Gt(new Date),requestAnimationFrame(()=>requestAnimationFrame(en)));