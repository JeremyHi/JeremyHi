function e(){return navigator.maxTouchPoints>0&&Math.min(innerWidth,innerHeight)<=540}function t(){let e=`pier-trace-v1`,t=new URL(import.meta.url).searchParams.get(`v`),n=Date.now(),r=[],i=[];try{let t=JSON.parse(localStorage.getItem(e)||`[]`);Array.isArray(t)&&(i=t.filter(e=>e?.run>n-864e5).slice(-3))}catch{}let a=!0;function o(o,s={}){if(a)try{r.push({ms:Math.round(performance.now()),step:o,...s}),r.length>100&&r.splice(12,1),localStorage.setItem(e,JSON.stringify([...i,{run:n,utc:new Date(n).toISOString(),bundle:t,events:r}]))}catch{a=!1}}addEventListener(`storage`,t=>{(t.key===e||t.key===null)&&(a=!1)}),addEventListener(`pagehide`,e=>o(`pagehide`,{cached:e.persisted})),addEventListener(`pageshow`,e=>{e.persisted&&o(`restored page`)}),document.addEventListener(`visibilitychange`,()=>o(document.visibilityState)),addEventListener(`error`,e=>o(`JS error`,{line:e.lineno,column:e.colno})),addEventListener(`unhandledrejection`,()=>o(`unhandled rejection`)),o(`start`,{width:innerWidth,height:innerHeight,dpr:devicePixelRatio,offsetMinutes:new Date().getTimezoneOffset()});let s=window.visualViewport;function c(e){let t=document.querySelector(`#flight`);o(e,{scale:s?.scale,width:s?.width,height:s?.height,bufferWidth:t?.width,bufferHeight:t?.height,hidden:t?.hidden})}if(addEventListener(`touchstart`,e=>{e.touches.length===2&&c(`two fingers down`)},{passive:!0,capture:!0}),s){let e=s.scale>1.01,t=-1/0,n=0;s.addEventListener(`resize`,()=>{let r=s.scale>1.01;if(!e&&!r)return;let i=performance.now();(r!==e||i-t>=250)&&(c(r?e?`zoom sample`:`zoom started`:`zoom reset`),t=i),e=r,clearTimeout(n),r&&(n=window.setTimeout(()=>c(`zoom settled`),200))})}let l=0;function u(e,t){let n=performance.now();l&&n-l<3e3||(o(`frame submitted`,{moving:t,glError:e.getError(),contextLost:e.isContextLost()}),l=n)}return{mark:o,frame:u}}var n=typeof location<`u`&&new URLSearchParams(location.search).get(`skyline-trace`)===`1`?t():void 0;function r(e,t,n){return e<=760||n&&t<=760}function i(e){return e?{canvas:85e4,city:15e5,moving:5e5,mesh:32*2**20,shops:12*2**20,loads:1}:{canvas:12e5,city:24e5,moving:72e4,mesh:32*2**20,shops:24*2**20,loads:2}}function a(){if(!e()&&!r(innerWidth,innerHeight,matchMedia(`(pointer:coarse)`).matches))return;let t=navigator.deviceMemory;return i((t??8)<=4)}function o(e){let t=e,n=[];return async function(e){t?t--:await new Promise(e=>n.push(e));try{await e()}finally{let e=n.shift();e?e():t++}}}function s(e,t){let n=`pier-start-v692`,r=0;try{let[i,a]=(e.getItem(n)??``).split(`,`).map(Number);i<=t()&&t()-i<12e4&&a>0&&(r=a)}catch{}return{get blocked(){return r>=2},get retry(){return r>0},arm(){try{e.setItem(n,t()+`,`+(r+1))}catch{}},fail(){r++;try{e.setItem(n,t()+`,`+r)}catch{}},clear(){r=0;try{e.removeItem(n)}catch{}}}}function c(e,t,n,r,i,a){let o=a&&n<=1?Math.min(e*t,36e4):0,s=i?Math.min(r,Math.max(r*.2,o)):r,c=Math.min(n,3,Math.sqrt(s/(e*t))),l=Math.max(1,Math.floor(Math.min(e,t)*c)),u=Math.max(e,t)/Math.min(e,t),d=Math.min(Math.floor(s/l),Math.round(l*u));for(let e=0;e<4&&l>1&&Math.abs(d/l-u)>=.002;e++)l--,d=Math.round(l*u);return e>t?[d,l]:[l,d]}function l(){let e=[1,.85,.72,.61,.55],t=0,n=0,r=0;function i(){n=r=0}return{reset(){t=0,i()},rest:i,get scale(){return e[t]},sample(a){a<=0||(n=Math.max(0,n+(a>18.5?2:-1)),r=a<=17.6?r+1:0,n>=8?(t=Math.min(t+1,e.length-1),i()):r>=90&&t&&(t--,i()))}}}var u=[[-216,5,-94],[-216.4167,7.2389,-93.6506],[-216.8063,9.4855,-93.3201],[-217.1758,11.7374,-93.0036],[-217.533,13.9926,-92.6958],[-217.8858,16.2488,-92.391],[-218.2423,18.5042,-92.0836],[-218.6103,20.7565,-91.7682],[-218.9976,23.0038,-91.4393],[-219.4114,25.2435,-91.0919],[-219.8581,27.4731,-90.7217],[-220.3432,29.6899,-90.3246],[-220.8716,31.8915,-89.8975],[-221.4466,34.0744,-89.4379],[-222.0711,36.2365,-88.9441],[-222.7423,38.3774,-88.4225],[-223.4531,40.5009,-87.88],[-224.197,42.608,-87.3192],[-224.9693,44.701,-86.7421],[-225.7657,46.7802,-86.1506],[-226.5829,48.8476,-85.5458],[-227.4183,50.9043,-84.9286],[-228.2692,52.9512,-84.3001],[-229.1333,54.989,-83.6608],[-230.0089,57.0188,-83.0113],[-230.894,59.0412,-82.3519],[-231.787,61.0571,-81.683],[-232.6862,63.0669,-81.0048],[-233.59,65.0715,-80.3174],[-234.497,67.0718,-79.6205],[-235.4053,69.0681,-78.9144],[-236.3131,71.0608,-78.1987],[-237.2186,73.0515,-77.473],[-238.1192,75.0402,-76.7368],[-239.0201,77.045,-75.983],[-239.9061,79.0084,-75.2235],[-240.8089,80.9755,-74.4336],[-241.7202,82.9292,-73.6213],[-242.6392,84.871,-72.7885],[-243.565,86.8015,-71.9377],[-244.4964,88.7225,-71.0715],[-245.4324,90.6357,-70.1931],[-246.3716,92.5432,-69.3057],[-247.3127,94.4473,-68.4131],[-248.2544,96.3504,-67.5188],[-249.1953,98.2548,-66.6268],[-250.1341,100.1631,-65.7407],[-251.0694,102.0775,-64.8639],[-252,104,-64]],d=Math.PI/180,f=u[0].concat(0),p={wall:[[-806,5.8,374],[-1018,34,545]],seaport:[[-292,9,528],[-52,40,640]],chinatown:[[-106,185,1370],[122,13,1611]],soho:[[-435,217,2310],[-332,15,2630]],village:[[-338,185,3110],[15,6,3270]],east:[[842,211,2550],[1134,15,2833]],chelsea:[[-970,310,4570],[-554,22,5055]],flatiron:[[891,276,4690],[662,80,4400]],midtown:[[1620,465,4520],[988,182,5210]],central:[[2180,385,8180],[2620,18,9060]],west:[[1220,314,8900],[1556,40,9277]],upperEast:[[3200,330,7330],[2738,25,7610]],heights:[[3990,260,14850],[4342,24,15387]],harlem:[[3720,285,11990],[4270,15,12570]],inwood:[[5980,310,17970],[6350,20,18560]],overlook:[[-330,318,120],[-900,60,800]]},m={rise:0,landing:0,bridge:0},h={pier:{rise:0,landing:0,bridge:0},rise:{rise:1,landing:0,bridge:0},landing:{rise:0,landing:1,bridge:0},bridge:{rise:0,landing:0,bridge:1}},g=e=>{let t=Math.max(0,Math.min(1,(e-5)/11));return 5*(1-t*t*(3-2*t))},_=e=>1.08-.26*Math.max(0,Math.min(1,(1.15-e)/.7));function v([e,t],n){let[r,i,a]=t.map((t,n)=>t-e[n]),o=_(n);return[...e,Math.atan2(i,Math.hypot(r,a)),Math.atan2(a,-r),o/n,o,.5,0]}var y=(e,t,n)=>{let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)};function b(e,t,{rise:n,landing:r,bridge:i},a=1){if(!n&&!r&&!i&&a===1)return;let o=Math.min(1,n/Math.max(1-r-i,1e-8))*(u.length-1),s=Math.min(Math.floor(o),u.length-2),c=[-532,48,181],l=[1065,86,657],p=u[s].map((e,t)=>{let n=e+(u[s+1][t]-e)*(o-s);return n+(c[t]-n)*r+(l[t]-n)*i}),m=i*(1-i);p[1]+=485*m,p[2]+=104*r*(1-r)-180*m,p.push((-6*n-10*r-4.8*i-32*m)*d);let h=Math.min(1.55,2.05*t),g=[35*d,1.08/t,1.08,.5],_=[8*d,h/t,h,.5],v=Math.max(0,Math.min(1,(1.15-t)/.7)),y=1.47-.47*v,b=[(-1+(-3+14*v)/a**2)*d,y/t,y,.5],x=e.map((e,t)=>e+(g[t]-e)*n+(_[t]-e)*r+(b[t]-e)*i);return x[1]*=a,x[2]*=a,{eye:n||r||i?p:f,view:x}}function x(e){let t=.28;if(e>.5)return 1-x(1-e);let n=e/t;return(e<t?t*n*n*n*(1-.5*n):e-.5*t)/(1-t)}var S={KeyW:[2,1],ArrowUp:[2,1],KeyS:[2,-1],ArrowDown:[2,-1],KeyD:[0,1],ArrowRight:[0,1],KeyA:[0,-1],ArrowLeft:[0,-1],KeyE:[1,1],KeyQ:[1,-1]},C={forward:[2,1],back:[2,-1],right:[0,1],left:[0,-1],up:[1,1],down:[1,-1]},w=[[-1900,7420],[3.9,650],[-560,19650]];function T(e,t){let r=document.querySelector(`#river-rise`),i=document.querySelector(`#river-view`),a=document.querySelector(`#river-pause`),o=i.querySelectorAll(`[data-view]`),s=i.querySelectorAll(`[data-zoom]`),c=i.querySelector(`.river-pad`),l=i.querySelector(`#rail-status`),u=0,d=0,T=0,E=1,D=h.pier,O=D,k=D,A=`pier`,j=0,M=0,N=0,P=!1,F=!1,I=!1,L,R,z=[],B=1,V=new Set,H=[0,0,0],U=[0,0,0],W=[0,0],ee=!1,G=!1,K=0,te=50;function q(){n?.mark(`camera`,{selected:A,paused:P}),l.hidden=A!==`bridge`&&D.bridge<.6;for(let e of s)e.disabled=+e.dataset.zoom>0?d===3:d===0;a.title=P?`Resume scene`:`Pause scene`,a.setAttribute(`aria-label`,a.title),a.querySelector(`path`).setAttribute(`d`,P?`M6 4l13 8-13 8Z`:`M8 5v14M16 5v14`);for(let e of o)e.setAttribute(`aria-pressed`,String(e.dataset.view===A));c.hidden=A!==`free`,i.querySelector(`[aria-pressed=true]`)?.scrollIntoView({block:`nearest`,inline:`center`,behavior:`smooth`})}function J(){D=O=k=h.pier,A=`pier`,j=M=N=u=d=T=0,E=1,L=R=void 0,P=F=I=G=ee=!1,V.clear(),H.fill(0),U.fill(0),W.fill(0),i.removeAttribute(`data-leaving`),i.removeAttribute(`data-arriving`)}function ne(){i.open||(J(),i.showModal()),q(),e()}function re(){J(),i.close(),r.focus({preventScroll:!0}),e()}function ie(){if(I||F||A===`pier`&&!L&&j>=M&&u===0){re();return}F=!0,P=!1,V.clear(),A=`pier`,i.setAttribute(`data-leaving`,``),Y(se(),!0,()=>re()),q(),e()}let ae=!1;function oe(){ae||(!F&&history.state?.riverRise?(ae=!0,history.back()):ie())}function se(){return[...f,...z,g(f[1])]}function ce(){if(L){let e=[...L];return e[5]*=1.5**u,e[6]*=1.5**u,e}let e=b(z,B,D,1.5**u);return e?[...e.eye,...e.view,g(e.eye[1])]:se()}function le(e){let n=Math.min(e[1]-2.4,t()?.clearance(e[0],e[1],e[2])??40);return Math.max(.6,Math.min(50,n*.5))}function Y(e,n,r){let i=ce(),a=t();u=d=T=0,E=1;let o=Math.hypot(e[0]-i[0],e[1]-i[1],e[2]-i[2]);e=[...e],e[4]=i[4]+Math.atan2(Math.sin(e[4]-i[4]),Math.cos(e[4]-i[4]));let s=0;for(let t of o>1600?[660]:[0,25,60,110,180,270,370,480]){s=t;let n=!0;for(let t=2;t<79&&n;t++){let r=ue(i,e,s,t/80);n=!a?.hit(r[0],r[1],r[2])}if(n)break}let c=n?1.7+Math.min(2.1,(o+2*s)/620):3+Math.min(11,(o+2*s)/105);R={from:i,to:e,lift:s,time:0,duration:o<1&&Math.abs(e[4]-i[4])<.01?.5:c,arrive:r},L=i,j=M,D=O=k=m}function ue(e,t,n,r){let i=n>=660?y(.34,.66,r):n?y(.1,.9,r):r,a=n*y(0,.34,r)*(1-y(.66,1,r)),o=e.map((e,n)=>e+(t[n]-e)*(n===0||n===2?i:r));return o[1]+=a,o[3]-=Math.min(.42,a/620),o}function de(){O=D,k=h[A],j=N=0;let e=Math.max(Math.abs(k.rise-O.rise),Math.abs(k.landing-O.landing),Math.abs(k.bridge-O.bridge));M=(k.bridge||O.bridge?20:k.landing||O.landing?18:14)*Math.sqrt(e)}function X(e){d=Math.max(0,Math.min(3,e)),T=u,E=+(T===d)}function Z(){if(F)return!1;if(A!==`free`||R){L=ce();let e=Math.max(1,L[6]/_(B));u=d=T=Math.min(3,Math.log(e)/Math.log(1.5)),E=1,L[5]/=1.5**u,L[6]/=1.5**u,R=void 0,j=M,N=0,D=O=k=m,A=`free`,P=!1,q()}return fe(),!0}function fe(){K=0,!(G&&!P)&&(G=!0,P&&(P=!1,q()),e())}function pe(t){if(t===A&&!R)return;if(t===`free`){Z();return}let n=p[t],r=L||R;if(A=t,n||r){let e=h[t];Y(n?v(n,B):t===`pier`?se():(e=>[...e.eye,...e.view,g(e.eye[1])])(b(z,B,e)),!1,()=>{e&&(L=void 0,D=O=k=e,q())})}else X(0),j<M&&!P?N||=.48:de();P=!1,q(),e()}for(let t of s)t.addEventListener(`click`,()=>{X(d+Number(t.dataset.zoom)),P=!1,q(),e()});for(let e of o)e.addEventListener(`click`,()=>pe(e.dataset.view));for(let e of c.querySelectorAll(`[data-move]`)){let t=e.dataset.move;e.addEventListener(`pointerdown`,n=>{e.setPointerCapture(n.pointerId),Z()&&V.add(t)});for(let n of[`pointerup`,`pointercancel`,`lostpointercapture`])e.addEventListener(n,()=>V.delete(t));e.addEventListener(`contextmenu`,e=>e.preventDefault()),e.addEventListener(`click`,e=>{if(e.detail===0&&Z()){let[e,n]=C[t];U[e]=n*.45}})}i.addEventListener(`keydown`,e=>{e.metaKey||e.ctrlKey||e.altKey||(ee=e.shiftKey,S[e.code]&&(e.preventDefault(),!e.repeat&&Z()&&V.add(e.code)))}),i.addEventListener(`keyup`,e=>{ee=e.shiftKey,V.delete(e.code)}),window.addEventListener(`blur`,()=>V.clear());let me=new Map,Q=0,he=0,ge=e=>!e.target.closest(`button,.river-pad`);function _e(e,t){L&&(W[0]-=e/(innerWidth*L[5]*1.5**u),W[1]+=t/(innerHeight*L[6]*1.5**u))}let ve=()=>L?Math.max(14,Math.min(420,(L[1]-2)*1.7)):0;i.addEventListener(`pointerdown`,e=>{!ge(e)||e.button>0||(i.setPointerCapture(e.pointerId),me.set(e.pointerId,[e.clientX,e.clientY]),me.size===1?Q=0:Z())}),i.addEventListener(`pointermove`,e=>{let t=me.get(e.pointerId);if(!t)return;let n=e.clientX-t[0],r=e.clientY-t[1];if(Q+=Math.hypot(n,r),!(Q<6)){if(me.size===1)Z()&&_e(n,r);else if(me.size===2&&Z()){let i=[...me].find(([t])=>t!==e.pointerId)[1],a=Math.hypot(t[0]-i[0],t[1]-i[1]),o=Math.hypot(e.clientX-i[0],e.clientY-i[1]),s=ve();be(-n/innerWidth*s*.7,r/innerHeight*s*.7,Math.log(Math.max(20,o)/Math.max(20,a))*s)}t[0]=e.clientX,t[1]=e.clientY}});for(let t of[`pointerup`,`pointercancel`])i.addEventListener(t,n=>{let r=n;if(!me.delete(r.pointerId)||t===`pointercancel`||me.size||Q>=6||!Z()||!L)return;let i=r.clientX/innerWidth-.5,a=L[7]===void 0?0:1-r.clientY/innerHeight-L[7],o=performance.now();if(o-he<380){he=0;let t=$();t&&(Y(t,!1,()=>{}),e());return}he=o,W[0]+=Math.atan(i/(L[5]*1.5**u)),W[1]+=Math.atan(a/(L[6]*1.5**u))});i.addEventListener(`wheel`,e=>{ge(e)&&(e.preventDefault(),Z()&&(U[2]=Math.max(-1,Math.min(1,U[2]-e.deltaY*(e.deltaMode?.03:.0022)))))},{passive:!1}),i.addEventListener(`contextmenu`,e=>{ge(e)&&e.preventDefault()});function $(){if(!L)return;let[e,n,r]=L,i=L[3]+W[1],a=L[4]+W[0],o=[-Math.cos(a)*Math.cos(i),Math.sin(i),Math.sin(a)*Math.cos(i)],s=t(),c=6;for(;c<900&&n+o[1]*c>3.9&&!s?.hit(e+o[0]*c,n+o[1]*c,r+o[2]*c,2);)c+=3;if(c=Math.max(0,Math.min(c*.72,c-14)),c<4)return;let l=[...L];return[e,n,r].forEach((e,t)=>{l[t]=ye(e+o[t]*c,t)}),l[3]=i,l[4]=a,W.fill(0),l}let ye=(e,t)=>Math.max(w[t][0],Math.min(w[t][1],e));function be(e,n,r){if(!L)return;let[,,,i,a]=L,o=Math.cos(i),s=[Math.sin(a)*e-Math.cos(a)*o*r,n+Math.sin(i)*r,Math.cos(a)*e+Math.sin(a)*o*r],c=t(),l=Math.ceil(Math.hypot(...s)/1.8)||1,u=c?.hit(L[0],L[1],L[2]);for(let e=0;e<l;e++)for(let e of[0,2,1]){let t=L.slice(0,3);t[e]=ye(t[e]+s[e]/l,e),(u||!c?.hit(t[0],t[1],t[2]))&&(L[e]=t[e])}}function xe(e){if(!L)return!1;let t=[0,0,0];for(let e of V){let[n,r]=S[e]??C[e];t[n]+=r}for(let n=0;n<3;n++)t[n]=Math.max(-1,Math.min(1,t[n]+U[n]*2.2)),U[n]*=Math.exp(-e*6),Math.abs(U[n])<.01&&(U[n]=0);let n=Math.max(7,Math.min(95,4+L[1]*.34))*(ee?2.6:1),r=1-Math.exp(-e*(t.some(Boolean)?4.5:7));for(let e=0;e<3;e++)H[e]+=(t[e]*n*(e===1?.62:1)-H[e])*r;let i=Math.hypot(...H);i>.04?be(H[0]*e,H[1]*e,H[2]*e):H.fill(0);let a=1-Math.exp(-e*13);for(let[e,t]of[[0,4],[1,3]]){let n=Math.abs(W[e])<2e-4?W[e]:W[e]*a;L[t]+=n,W[e]-=n}L[3]=Math.max(-1.45,Math.min(.95,L[3]));let o=_(B),s=1-Math.exp(-e*3.2),c=0;for(let[e,t]of[[5,o/B],[6,o],[7,.5],[8,0]]){let n=t-L[e];c=Math.max(c,Math.abs(n)),L[e]=Math.abs(n)<.002?t:L[e]+n*s}return K=V.size>0||me.size>0&&Q>=6||i>.04||U.some(Boolean)||W.some(e=>Math.abs(e)>2e-4)||c>.002?0:K+e,K>.2&&(G=!1),!0}return r.addEventListener(`click`,()=>{r.hidden||(history.pushState({...history.state,riverRise:!0},``),ne())}),i.addEventListener(`cancel`,e=>{e.preventDefault(),oe()}),i.addEventListener(`close`,()=>{(F||A!==`pier`||L)&&(J(),r.focus({preventScroll:!0}),e())}),i.querySelector(`#river-close`).addEventListener(`click`,oe),a.addEventListener(`click`,()=>{P=!P,V.clear(),q(),e()}),{get open(){return i.open},get atPier(){return A===`pier`&&!L&&!R&&j>=M&&u===0&&E===1},get paused(){return P},get bridge(){return A===`bridge`||A===`free`||D.bridge>.01||!!R},get moving(){return j<M||E<1||!!R||G},enable(e){r.hidden=!e||typeof i.showModal!=`function`,!(!i.open||!r.hidden)&&(F?re():(I=!0,oe()))},historyChange(){if(ae=!1,i.open){if(history.state?.riverRise)return F&&(F=!1,i.removeAttribute(`data-leaving`),i.removeAttribute(`data-arriving`),R.arrive=()=>{L=void 0,D=O=k=h.pier,q()},q()),!0;let e=location.pathname===`/`;return e||(I=!0),ie(),e}return history.state?.riverRise&&!r.hidden&&r.isConnected?(ne(),!0):!1},camera(e,t){if(L&&!R&&A!==`free`&&t!==B&&p[A]&&(L=v(p[A],t)),z=e,B=t,!L){let n=b(e,t,D,1.5**u);return n&&{...n,near:[50,g(n.eye[1])],free:!1}}let n=L.slice(0,4),r=L.slice(4,8),i=1.5**u;r[1]*=i,r[2]*=i;let a=le(L);return te=Math.min(a,te*1.06),{eye:n,view:r,near:[te,L[8]],free:!0}},advance(e){let t=E<1;if(t&&(E=Math.min(1,E+e/(.65+.22*Math.abs(d-T))),u=E===1?d:T+(d-T)*x(E)),R){let t=R;return t.time=Math.min(t.duration,t.time+e),L=t.time===t.duration?[...t.to]:ue(t.from,t.to,t.lift,x(t.time/t.duration)),F&&t.duration-t.time<.55&&i.setAttribute(`data-arriving`,``),t.time===t.duration&&(R=void 0,t.arrive()),!0}if(G&&L)return xe(e)||t;if(j>=M)return t;j=Math.min(M,j+e*(N?.5-.5*Math.cos(Math.PI*N/.48):1));let n=x(j/M);return D=j===M?k:{rise:O.rise+(k.rise-O.rise)*n,landing:O.landing+(k.landing-O.landing)*n,bridge:O.bridge+(k.bridge-O.bridge)*n},N&&((N-=e)<=0||j===M)&&de(),A!==`bridge`&&D.bridge<.6&&!l.hidden&&(l.hidden=!0),!0}}}var E=3.3,D=2,O=1.25,k=2,A=[[4.7,.4],[4.8,.36],[5.6,.13],[8.4,.08],[12.2,.03]],j=[.34,.25,.2,.18,.21,.33,.55,.8,.95,.94,.9,.9,.92,.93,.95,.98,1,1,.96,.86,.75,.66,.56,.45];function M(e,t,n,r,i=1.5){let a=D+Math.max(0,e*O+e*r/(2*Math.sqrt(i*k))),o=1-(e/Math.max(.1,t))**4;return Math.max(-7.5,i*(o-(a/Math.max(.1,n))**2))}function N(e,t=620,n=20261){let r=()=>(n=Math.imul(n,1664525)+1013904223>>>0)/4294967296,i=new Set(e.signals),a=new Map,o=new Map,s=e.edges.map(([e,t,n,r,i,s,c],l)=>{let u=[],d=[0];for(let e=0;e<c.length;e+=3)u.push(c[e]/10,c[e+1]/100,c[e+2]/10),e&&d.push(d.at(-1)+Math.hypot(u[e]-u[e-3],u[e+2]-u[e-1]));for(let[n,r]of[[a,e],[o,t]])n.set(r,[...n.get(r)??[],l]);let f=u.length,p=((Math.atan2(u[f-1]-u[f-4],u[f-3]-u[f-6])*180/Math.PI-75)%180+180)%180<90?0:1;return{from:e,to:t,level:n,lanes:r,two:!!i,speed:s/100,length:d.at(-1),path:u,at:d,trimA:0,trimB:0,phase:p,major:s*r}}),c=(e,t)=>e.from===t.to&&e.to===t.from,l=e=>new Set([...(a.get(e)??[]).map(e=>s[e].to),...(o.get(e)??[]).map(e=>s[e].from)]).size;for(let e of s){let t=t=>l(t)>2?Math.min(9,e.length*.36):Math.min(3,e.length*.3);e.trimA=a.get(e.from)&&o.get(e.from)?t(e.from):0,e.trimB=a.get(e.to)&&o.get(e.to)?t(e.to):0}function u(e,t,n){let r=1;for(;r<t.length-1&&t[r]<n;)r++;let i=Math.max(0,Math.min(1,(n-t[r-1])/Math.max(.001,t[r]-t[r-1]))),a=3*r,o=e[a]-e[a-3],s=e[a+2]-e[a-1],c=Math.hypot(o,s)||1;return[e[a-3]+o*i,e[a-2]+(e[a+1]-e[a-2])*i,e[a-1]+s*i,o/c,s/c]}function d(e,t,n,r,i,a=[n,n]){let o=new Float32Array(e.length/3);for(let t=1;t<o.length;t++)o[t]=o[t-1]+Math.hypot(e[3*t]-e[3*t-3],e[3*t+2]-e[3*t-1]);return{path:new Float32Array(e),at:o,length:o.at(-1),limit:t,cars:[],edge:n,lane:r,to:i,joins:a}}let f=s.map((e,t)=>Array.from({length:e.lanes},(n,r)=>{let i=e.two?(e.lanes-r-.5)*E:((e.lanes-1)/2-r)*E,a=[],o=[e.trimA,...e.at.filter(t=>t>e.trimA+.5&&t<e.length-e.trimB-.5),e.length-e.trimB];for(let t of o){let[n,r,o]=u(e.path,e.at,t),s=u(e.path,e.at,t-1.5),c=u(e.path,e.at,t+1.5),l=s[3]+c[3],d=s[4]+c[4],f=Math.hypot(l,d)||1;a.push(n+d/f*i,r,o-l/f*i)}return d(a,e.speed,t,r,e.to)})),p=new Map;function m(e,t,n){let r=e.edge+`,`+e.lane+`,`+t+`,`+n,i=p.get(r);if(i)return i;let a=f[t][n],o=e.path.length,c=u(e.path,e.at,e.length),l=u(a.path,a.at,0),m=Math.hypot(l[0]-c[0],l[2]-c[2]),h=Math.max(-1,Math.min(1,c[3]*l[3]+c[4]*l[4])),g=m*(.36+.1*(1-h)),_=[],v=h>.995?2:10;for(let t=0;t<=v;t++){let n=t/v,r=1-n,i=[r*r*r,3*r*r*n,3*r*n*n,n*n*n];_.push(i[0]*c[0]+i[1]*(c[0]+c[3]*g)+i[2]*(l[0]-l[3]*g)+i[3]*l[0],e.path[o-2]+(l[1]-e.path[o-2])*n,i[0]*c[2]+i[1]*(c[2]+c[4]*g)+i[2]*(l[2]-l[4]*g)+i[3]*l[2])}let y=Math.acos(h),b=y>.06?Math.max(3.5,m/(2*Math.sin(y/2))):1e4,x=d(_,Math.min(s[t].speed,s[e.edge].speed,Math.sqrt(2.2*b)),-1,n,s[e.edge].to,[e.edge,t]);return p.set(r,x),x}function h(e){let t=s[e.edge],n=t.path.length,i=[t.path[n-3]-t.path[n-6],t.path[n-1]-t.path[n-4]],o=Math.hypot(...i)||1,l=0,u=(a.get(t.to)??[]).filter(e=>!c(t,s[e])).map(e=>{let n=s[e].path,r=[n[3]-n[0],n[5]-n[2]],a=Math.hypot(...r)||1,c=(i[0]*r[0]+i[1]*r[1])/(o*a),u=(i[0]*r[1]-i[1]*r[0])/(o*a),d=c<-.75?0:(c>.8?3:.8)*(s[e].level===t.level?1:.6)*Math.sqrt(s[e].lanes);return l+=d,{i:e,weight:d,straight:c,left:u}});if(!l)return;let d=r()*l,{i:p,straight:h,left:g}=u.find(e=>(d-=e.weight)<=0&&e.weight>0)??u.find(e=>e.weight>0),_=s[p].lanes,v=h>.8?Math.min(_-1,Math.round(e.lane*(_-1)/Math.max(1,t.lanes-1))):g>0?_-1:0;return[m(e,p,v),f[p][v]]}let g=f.flat().filter(e=>s[e.edge].level!==2&&e.length>12),_=e=>s[e.edge].level%2?1:.34,v=s.map(({path:e})=>{let t=[1/0,1/0,1/0,-1/0,-1/0,-1/0];return e.forEach((e,n)=>{t[n%3]=Math.min(t[n%3],e),t[n%3+3]=Math.max(t[n%3+3],e)}),[t[0]-45,t[1]-1,t[2]-45,t[3]+45,t[4]+4,t[5]+45]}),y=new Uint8Array(s.length).fill(1),b=e=>!!(y[e.joins[0]]||y[e.joins[1]]),x=e=>e.length*_(e),S=g.reduce((e,t)=>e+x(t),0),C=g,w=[],T=1,O=!1;function k(){w=C.filter(e=>!o.get(s[e.edge].from)?.some(t=>y[t]&&!c(s[t],s[e.edge])))}k();let N=[];function P(e,t){let n=r(),i=0;for(;i<A.length-1&&(n-=A[i][1])>0;)i++;i>2&&s[e.edge].level===1&&(i=1);let a=A[i][0];if(t<a+1&&(t=Math.min(a+1,e.length)),e.cars.some(e=>Math.abs(e.s-t)<Math.max(a,e.size)+5))return;let[o,c,l,d,f]=u(e.path,e.at,t),p={road:e,s:t,v:e.limit*.6,a:0,size:a,model:i,paint:r(),pitch:0,roll:0,turn:0,fade:0,leaving:!1,stuck:0,eager:.86+.26*r(),tail:[o-d*a*.6,c,l-f*a*.6]};e.cars.push(p),e.cars.sort((e,t)=>t.s-e.s),N.push(p)}function F(e){e.road.cars.splice(e.road.cars.indexOf(e),1),N.splice(N.indexOf(e),1);for(let[t,n]of I)n===e&&I.delete(t)}let I=new Map;function L(e,t){let n=!O,i=new Set;for(let t=0;t<s.length;t++){let r=+e(...v[t]);r!==y[t]&&(y[t]=r,n=!0,r&&i.add(t))}if(!n)return;C=g.filter(b),T=C.reduce((e,t)=>e+x(t),0)/S,k(),N.length=0;for(let e of f.flat())e.cars.length&&b(e)&&N.push(...e.cars);for(let e of p.values())e.cars.length&&b(e)&&N.push(...e.cars);for(let[e,t]of I)b(t.road)||I.delete(e);if(!O){G(t);return}let a=N.length,o=C.filter(e=>i.has(e.edge)&&!e.cars.length);for(let e=0;o.length&&N.length<U(t)&&e<o.length*6;e++){let e=o[Math.floor(r()*o.length)];r()<Math.min(1,e.length/120)*_(e)&&P(e,r()*e.length)}for(let e=a;e<N.length;e++)N[e].fade=1}let R=0;function z(e,t,n){let r=e.path.length,i=(e.path[r-3]*.5+e.path[r-1]*.85)/9,a=((R-i)%90+90)%90,o=e.phase?a-45:a;return o>=0&&o<39||o>=39&&o<42&&n*n/(2*Math.max(.5,t))>3}function B(e,t,n){let r=o.get(t.to)??[],a=t.to,u=e.after,d=b(u)?u.cars.at(-1):void 0;if(l(a)>2&&d&&d.s-d.size<e.size+2.5&&d.v<2.5)return!1;if(i.has(a))return z(t,n,e.v);let p=r.filter(e=>s[e]!==t&&!c(s[e],t));if(!p.length||l(a)<3)return!0;let m=Math.max(...p.map(e=>s[e].major));if(t.major>m*1.2)return!0;if(t.major<m){for(let e of p)if(y[e]&&s[e].major>t.major)for(let t of f[e]){let e=t.cars[0];if(e&&t.length-e.s<e.v*3.2+4&&e.v>1)return!1}if(b(u)&&u.cars.some(e=>e.s-e.size<9&&e.v>4))return!1}let h=I.get(a);return h&&h!==e&&h.road.edge!==e.road.edge&&!(h.road.edge>=0&&h.stuck>3)?!1:(n<14&&I.set(a,e),n<14)}function V(e){if(e.road.edge>=0&&!e.next){let t=h(e.road);t&&([e.next,e.after]=t)}}function H(e){R+=e;for(let t of N){V(t);let{road:n}=t,r=n.length-t.s,i=n.limit*t.eager,a=1e3,o=0,c=n.cars[n.cars.indexOf(t)-1];if(c)a=c.s-c.size-t.s,o=t.v-c.v;else{let e=r;for(let r of n.edge<0?[t.after]:[t.next,t.after]){if(!r||e>70||!b(r))break;let n=r.cars.at(-1);if(n){a=e+n.s-n.size,o=t.v-n.v;break}e+=r.length}}t.next&&(i=Math.min(i,Math.sqrt(t.next.limit**2+2*1.7*Math.max(0,r))));let l=M(t.v,i,a,o);if(n.edge>=0&&t.next&&r<75){let e=s[n.edge];t.v*t.v/(2*Math.max(.3,r-.6))<5.5&&!B(t,e,r)&&(l=Math.min(l,M(t.v,i,r+D-.8,t.v)))}t.a+=(l-t.a)*(1-Math.exp(-e*9))}for(let t of[...N]){if(t.v=Math.max(0,t.v+t.a*e),t.v===0&&t.a<0&&(t.a=0),t.s+=t.v*e,t.stuck=t.v<.15?t.stuck+e:0,t.s>=t.road.length){let e=t.road.edge>=0?t.next:t.after;if(!e||!b(e)){F(t);continue}let n=t.s-t.road.length;t.road.cars.splice(t.road.cars.indexOf(t),1),t.road.edge<0&&(I.get(t.road.to)===t&&I.delete(t.road.to),t.next=t.after=void 0),t.road=e,t.s=n,e.cars.push(t),e.cars.sort((e,t)=>t.s-e.s)}if((!t.next&&t.road.edge>=0&&!h(t.road)&&t.road.length-t.s<18||t.stuck>150)&&(t.leaving=!0),t.fade=Math.max(0,Math.min(1,t.fade+(t.leaving?-e:e)*1.2)),t.leaving&&t.fade===0){F(t);continue}let[n,r,i]=u(t.road.path,t.road.at,t.s),a=t.size*.62,o=n-t.tail[0],s=i-t.tail[2],c=Math.hypot(o,s)||1,l=t.turn;o/=c,s/=c,t.tail=[n-o*a,r,i-s*a],t.turn=Math.atan2(o,s);let d=t.turn-l;d-=2*Math.PI*Math.round(d/(2*Math.PI));let f=1-Math.exp(-e*5),p=l?d/Math.max(e,.001)*t.v:0;t.pitch+=(-t.a*.0085-t.pitch)*f,t.roll+=(Math.max(-4,Math.min(4,p))*.011-t.roll)*f}}function U(e){let n=(e%24+24)%24,r=Math.floor(n),i=n-r;return Math.round(t*T*(j[r]*(1-i)+j[(r+1)%24]*i))}function W(e,t=1){let n=U(e);for(let e=0;C.length&&N.length<n&&e<(t>1?4e3:3);e++){let e=t<=1&&r()<.8&&w.length?w:C,n=e[Math.floor(r()*e.length)];r()>(e===C?Math.min(1,n.length/120):1)*_(n)||P(n,e===w?1:r()*n.length)}}function ee(){let e=[];function t(t,n,r,i,a,o){let[s,c,l,d,f]=u(t.path,t.at,n),[p,m,h,g,_]=u(t.path,t.at,r),v=[[s+f*i,c,l-d*i],[p+_*i,m,h-g*i],[p+_*a,m,h-g*a],[s+f*a,c,l-d*a]];for(let t of[0,1,2,0,2,3])e.push(v[t][0],v[t][1]+.03,v[t][2],v[t][0],v[t][2],0,45,2,o,1,0,0)}for(let e of s){if(e.level===2)continue;let n=e.lanes*E/2,r=e.two?0:-n,i=e.two?2*n:n,a=e.trimA+(e.trimA>4?1.2:0),o=e.length-e.trimB-(e.trimB>4?1.2:0);for(let n=1;n<e.lanes;n++)for(let i=a;i+3.05<o;i+=12.2)t(e,i,i+3.05,r+n*E-.06,r+n*E+.06,0);if(e.two)for(let n=a;n<o-.5;n+=9)t(e,n,Math.min(o,n+9),.08,.19,6);if(!(e.level||e.speed>14)){if(e.trimB>5){t(e,e.length-e.trimB+.1,e.length-e.trimB+.6,r+.2,i-.2,0);for(let n=r-1.3;n<i+1.1;n+=1.05)t(e,e.length-e.trimB+1.7,e.length-e.trimB+4.7,n,n+.42,0)}if(e.trimA>5&&!e.two)for(let n=r-1.3;n<i+1.1;n+=1.05)t(e,e.trimA-4.7,e.trimA-1.7,n,n+.42,0)}}return e}function G(e){O=!0,W(e,9);for(let e=0;e<300;e++)H(.1);for(let e of N)e.fade=1}let K=new Float32Array(t*2*10);return{focus:L,warm:G,step(e,t){W(t),H(e)},get drivers(){return N},markings:ee,frame(){let e=0;for(let t of N){if(t.road.edge>=0&&s[t.road.edge].level===2||e>=K.length)continue;let[n,r,i]=u(t.road.path,t.road.at,t.s),a=t.size/2,o=Math.sin(t.turn),c=Math.cos(t.turn),l=(r-u(t.road.path,t.road.at,Math.max(0,t.s-4))[1])/4;K.set([n-o*a,r-l*a,i-c*a,t.turn,t.pitch+l,t.roll,t.model,t.paint,+(t.a<-.45||t.v<.3),t.fade],e),e+=10}return K.subarray(0,e)}}}var P=e=>Math.atan2(Math.sin(e),Math.cos(e)),F=e=>e?20:40,I=(e,t)=>t?300:e?100:22;function L(e,t,n){let r=e.at(-1);if(!r)return;let i=t-r.at,a=F(n);if(i>=a||i<-3)return;let o=t-(n?12:20);if(o<e[0].at&&e[0].speed>=.5)return;let s=e.findIndex(e=>e.at>=o),c=s<0?r:e[s],l=s>0?e[s-1]:c,u=l===c?0:(o-l.at)/(c.at-l.at),d=(e,t)=>e+(t-e)*u,f=c.x-l.x,p=c.z-l.z,m=Math.hypot(f,p),h=m>4?Math.atan2(f,p):void 0,g=l.course===null?h:l.course*Math.PI/180,_=c.course===null?h:c.course*Math.PI/180;if(g===void 0&&_===void 0)return;let v=!n&&l.speed<.5&&c.speed<.5&&m<4,y=g===void 0?_:g+(v||_===void 0?0:u*P(_-g)),b=(v?0:Math.min(n?1:2,Math.max(0,o-r.at)))*r.speed,x=v?l.x:d(l.x,c.x)+Math.sin(y)*b,S=v?l.z:d(l.z,c.z)+Math.cos(y)*b,C=d(l.h,c.h),w=v?0:d(l.speed,c.speed)||(m>4?m/(c.at-l.at):0);if(![x,S,C,y,w].every(Number.isFinite)||!n&&S-x>1200)return;let T=w>=.5?1-Math.max(0,o-r.at-(n?1:2))/4:1;if(T<=0)return;let E={x,z:S,h:C,yaw:y,speed:w,air:n,alpha:Math.min(T,(a-i)/4)};return r.size&&(E.size=r.size,E.climb=m>4?Math.atan2(c.h-l.h,m):0),E}function R(e,t,n){let r=Math.sin(e.yaw),i=Math.cos(e.yaw),a=e.x-11*r,o=e.z-11*i;for(;t.length&&n-t.at(-1)[2]>14;)t.pop();(!t.length||Math.hypot(a-t[0][0],o-t[0][1])>=2)&&(t.unshift([a,o,n]),t.length>37&&t.pop());let s=[],c=0,l=0;for(let[e,n]of t){let t=(a-e)*r+(o-n)*i,u=(e-a)*i-(n-o)*r;if(t<c)break;for(;s.length<3&&t>=15*(s.length+1);){let e=(15*(s.length+1)-c)/(t-c);s.push(Math.max(-8,Math.min(8,l+e*(u-l))))}c=t,l=u}for(;s.length<3;)s.push(Math.max(-8,Math.min(8,l)));return s.push(Math.min(62,c)),s}function z(){let e=[],t=0,n=0,r=0,i=0,a=0;function o(e){let i=Math.max(0,e-n);n=e,t+=i+Math.max(-i*.05,Math.min(i*.05,e+r-t-i))}function s(s,c){if(t&&s.now<i)return;i=s.now,t?o(c):(t=s.now,a=c),n=c,r=s.now-c;let l=new Set(e);e=[];for(let[t,n]of[[!1,s.ferries],[!0,s.helicopters],[!0,s.airplanes]])for(let r of n?.tracks??[]){if(!r.length||r.some((e,n)=>{if(!n)return!1;let i=r[n-1],a=e.at-i.at;return a<=0||a>F(t)||Math.hypot(e.x-i.x,e.z-i.z)>I(t,e.size)*a+25}))continue;let n;for(let e of l){let i=e.trail.at(-1);if(t===e.air&&r.some(e=>e.at===i.at&&e.x===i.x&&e.z===i.z&&e.h===i.h)){n=e,l.delete(e);break}}e.push({trail:r,air:t,pose:n?.pose,stern:n?.stern??[]})}}function c(n){let r=[];if(!t)return r;o(n);let i=n-a;a=n;for(let a of e){let{air:e,trail:o,pose:s}=a,c=L(o,t,e);if(!c){a.pose=void 0,a.stern.length=0;continue}if(s&&i<1){let t=c.x-s.x,n=c.z-s.z,o=c.h-s.h,l=Math.hypot(t,n,o),u=I(e,c.size);if(l>u*2){s.alpha=Math.max(0,s.alpha-i*2),s.alpha?r.push(s):a.pose=void 0;continue}let d=!e&&!c.speed&&l<4,f=d?0:Math.min(1-Math.exp(-i*4),u*i/Math.max(.001,l));c.x=s.x+f*t,c.z=s.z+f*n,c.h=s.h+f*o;let p=P(c.yaw-s.yaw),m=e?1.5:.45;c.yaw=s.yaw+(d?0:Math.sign(p)*Math.min(Math.abs(p),i*m)),c.climb!==void 0&&(c.climb=(s.climb??0)+(c.climb-(s.climb??0))*(1-Math.exp(-i))),c.speed=s.speed+(l*f/Math.max(.001,i)-s.speed)*(1-Math.exp(-i*2))}c.alpha=Math.min(c.alpha,(s?.alpha??0)+Math.min(.1,i)*2),e||((!s||i>=1||c.speed<.3)&&(a.stern.length=0),c.wake=R(c,a.stern,n)),a.pose=c,r.push(c)}return r}return{ingest:s,frame:c}}function B(){let e=z(),t=0,n,r=e=>{let t=document.querySelector(`.traffic-status`);t&&(t.textContent=e)};async function i(){let a=n=new AbortController,o=performance.now(),s=setTimeout(()=>a.abort(),6e3),c=5e3;try{let t=await fetch(`/api/pier-traffic`,{signal:a.signal,cache:`no-store`,priority:`low`});if(!t.ok)throw Error();let i=await t.json();if(!Number.isFinite(i.now)||![i.ferries,i.helicopters,...i.airplanes?[i.airplanes]:[]].every(e=>Array.isArray(e?.tracks)&&e.tracks.every(e=>Array.isArray(e)&&e.every(e=>e&&[e.at,e.x,e.z,e.h,e.speed].every(Number.isFinite)&&(e.course===null||Number.isFinite(e.course))&&(e.size===void 0||e.size>=5&&e.size<=80)))))throw Error();if(n!==a)return;let s=performance.now();i.now+=Math.min(.15,(s-o)/2e3),e.ingest(i,s/1e3);let c=[i.ferries.available&&`NYC Ferry`,i.helicopters.available&&`adsb.fi`].filter(Boolean);r(c.length?`Connected to `+c.join(` and `)+`.`:`Traffic feeds unavailable.`)}catch{if(n!==a)return;c=3e4,r(`Traffic feeds unavailable.`)}finally{clearTimeout(s),n===a&&(t=window.setTimeout(i,c))}}return{enable(a,o=!1){a?n||i():(clearTimeout(t),n?.abort(),n=void 0,e=z(),o&&r(``))},frame:()=>e.frame(performance.now()/1e3)}}var V={D22:1303,Q01:1534,R30:2e3,R31:2925};function H(e,t){let n=e.route===`B`||e.route===`D`;if(!n&&e.route!==`N`&&e.route!==`Q`)return;let r=e.origin.slice(0,-1),i=e.destination.slice(0,-1),a=e.origin.endsWith(`S`),o=n?`D22`:`Q01`;if(!e.origin.endsWith(a?`S`:`N`)||!e.destination.endsWith(a?`S`:`N`)||(a?r:i)!==o||![`R30`,`R31`].includes(a?i:r))return;let s=e.arrival-e.at;if(!Number.isFinite(s)||s<240||s>840||t<e.at||t>=e.arrival)return;let c=(V[r]+V[i])/s,l=a?1:-1,u=(c*(t-e.at)-V[r])*l,d=(n?10:-10)+l*2;return{route:e.route,track:d,direction:l,along:u,speed:c}}function U(){let e=[],t=0,n=0;function r(r,i){t=r.now-i;let a=[];for(let t of r.groups)if(!(!t||!Number.isFinite(t.timestamp)||r.now-t.timestamp>=60||t.timestamp>r.now+3))for(let n of t.reports){let i=H(n,r.now);if(!i||Math.abs(i.along)>950)continue;let o=[n.origin,n.destination,n.route,n.at].join(`/`),s=e.find(e=>e.key===o);s&&Math.abs(s.along-i.along)>150||a.push({key:o,report:n,stamp:t.timestamp,along:s?.along??i.along})}e=a,n||=i}function i(r){let i=r-n,a=r+t;n=r;let o=[];for(let t of e){if(a-t.stamp>=60)continue;let e=H(t.report,a);if(!e)continue;let n=(e.along-t.along)*e.direction;i>1?t.along=e.along:t.along+=e.direction*i*Math.max(0,Math.min(19,1.4*e.speed,e.speed+.26*n)),!(Math.abs(t.along)+92+e.speed*15>875)&&(o.some(n=>n.track===e.track&&Math.abs(n.along-t.along)<210)||o.push({...e,along:t.along}))}return o}return{ingest:r,frame:i}}function W(){let e=U(),t=0,n,r=[],i=!1,a=null;function o(e){a??=document.querySelector(`#rail-status`),a&&a.textContent!==e&&(a.textContent=e)}async function s(){let a=n=new AbortController,o=setTimeout(()=>a.abort(),6500);try{let t=await fetch(`/api/pier-traffic?trains=1`,{signal:a.signal,cache:`no-store`,priority:`low`});if(!t.ok)throw Error();let o=await t.json();if(a!==n)return;if(!Number.isFinite(o.now)||!Array.isArray(o.groups))throw Error();let s=performance.now()/1e3;e.ingest(o,s),i=!1,r=o.groups.flatMap(e=>e&&Number.isFinite(e.timestamp)?[s+e.timestamp-o.now]:[])}catch{n===a&&(i=!1,r=[],e=U())}finally{clearTimeout(o),n===a&&(t=window.setTimeout(s,12e3))}}return{enable(a){a?n||(i=!0,o(`Checking MTA updates…`),s()):n&&(n.abort(),clearTimeout(t),n=void 0,e=U(),r=[])},frame(){if(!n||i)return[];let t=performance.now()/1e3,a=e.frame(t),s=Array.from(new Set(a.map(e=>e.route))).sort().join(` · `);return o(s?s+` · Estimated from MTA updates`:r.some(e=>t-e<60)?`No crossing currently estimated`:`MTA updates unavailable`),a}}}function ee(e){let t=matchMedia(`(prefers-reduced-motion: reduce), (forced-colors: active), (prefers-reduced-transparency: reduce)`),n=document.createElement(`canvas`);n.width=96,n.height=8;let r=n.getContext(`2d`,{willReadFrequently:!0}),i,a=[],o=[],s=[],c=0,l=!1,u=new ResizeObserver(_),d=new Set,f=new IntersectionObserver(e=>{for(let t of e){let e=t.target;t.isIntersecting&&s.includes(e)?d.add(e):d.delete(e)}_()}),p=new WeakMap,m=0;function h(){cancelAnimationFrame(m),!(a[2]===1||!s.length||!o.length)&&(m=requestAnimationFrame(()=>{m=requestAnimationFrame(g)}))}function g(){if(!r||!o.length||!s.length||e.hidden||t.matches)return;let n=e.height*(1-o[3]);r.drawImage(e,0,n*.79,e.width,n*.2,0,0,96,8),i=r.getImageData(0,0,96,8).data,_()}function _(){!c&&d.size&&!document.hidden&&!t.matches&&a.length&&(c=requestAnimationFrame(y))}function v(){f.disconnect(),u.disconnect(),window.removeEventListener(`scroll`,_),d.clear(),s=Array.from(document.querySelectorAll(`.work-group, .featured-project`)),l=!!s[0]?.classList.contains(`work-group`),s.length&&!t.matches&&window.addEventListener(`scroll`,_,{passive:!0});for(let e of s)f.observe(e),u.observe(e);h()}function y(){if(c=0,!d.size||t.matches||document.hidden||e.hidden)return;let n=e.clientWidth,r=e.clientHeight;if(!n||!r)return;let s=K(n,r,o,a),{sx:u,sy:f,day:m,twilight:h,warm:g,shore:_,fx:v}=s,y=Array.from(d,e=>({panel:e,rect:e.getBoundingClientRect()}));for(let{panel:e,rect:t}of y){if(t.bottom<0||t.top>r)continue;let a=e.querySelector(`.reflections canvas`);if(!a){a=document.createElement(`canvas`);let t=document.createElement(`span`);if(t.className=`reflections`,l){let e=document.createElement(`span`);e.className=`work-bevel`,e.append(a),t.append(e)}else t.append(a);a.setAttribute(`aria-hidden`,`true`),e.append(t)}if(!l){let r=t.left+t.width/2,a=(t.top+t.height/2-_)/s.fy,o=(r-n/2)/v,c=Math.exp(-3*((o-u)**2+(a+f)**2)),l=Math.exp(-18*a*a),d=Math.min(95,Math.max(0,Math.floor(96*r/n))),p=Math.min(7,Math.max(0,4+a*12)),y=Math.min(6,Math.floor(p)),b=4*(y*96+d),x=(1-m)*l,S=g*(m+h)*(.35+.65*c),C=G.map((e,t)=>{let n=[144,201,255][t],r=[255,183,108][t],a=i?.[b+t]??0,o=i?.[b+384+t]??0,s=x*(a+(o-a)*(p-y));return Math.min(255,Math.round(n+(r-n)*S+s*.65+m*c*30))}),w=.022+.04*l+.026*m*c,T=C.join(` `);e.style.getPropertyValue(`--reflection`)!==T&&e.style.setProperty(`--reflection`,T);let E=w.toFixed(3);e.style.getPropertyValue(`--wash`)!==E&&e.style.setProperty(`--wash`,E)}let o=Math.ceil(t.width/5),c=Math.ceil(t.height/5);a.width!==o&&(a.width=o),a.height!==c&&(a.height=c);let d=a.getContext(`2d`);if(!d)continue;let y=p.get(a);(!y||y.width!==o||y.height!==c)&&(y=d.createImageData(o,c),p.set(a,y)),te(y,t,s,i,l?a.closest(`.reflections`):null),d.putImageData(y,0,0)}}return t.addEventListener(`change`,v),document.addEventListener(`visibilitychange`,_),{mount:v,update(e,t){a=e,o=t,h(),_()}}}var G=[650,530,460];function K(e,t,n,r){let[i,a,o,s]=r,c=i*Math.PI/180,l=a-n[0],u=Math.sin(l)*Math.cos(c),d=-Math.sin(c),f=Math.cos(l)*Math.cos(c),p=t*(1-n[3]),m=e*n[1],h=t*n[2];return{width:e,sx:u,sy:d,sz:f,day:o,twilight:s,warm:Math.exp(-Math.abs(i-3)*.09),shore:p,fx:m,fy:h}}function te(e,t,n,r,i){let{width:a,height:o,data:s}=e,{width:c,sx:l,sy:u,sz:d,day:f,twilight:p,shore:m,fx:h,fy:g}=n,_=n.warm*(f+p);if(i){let e=c/2-t.left+h*l*(.64*f+.32*p),n=m-t.top+g*u*(.8*f+.4*p),r=[151+104*_,207-27*_,255-144*_].map(Math.round).join(` `),a=.022+.032*f+.02*_;i.style.background=`radial-gradient(${Math.round(g*.78)}px at ${e.toFixed(1)}px ${n.toFixed(1)}px,rgb(${r} / ${a.toFixed(3)}),transparent)`}for(let e=0;e<o;e++){let n=(e+.5)*t.height/o,v=(t.top+n-m)/g,y=(1-f)*Math.exp(-6*v*v),b=Math.max(0,Math.min(7,3.5+v*6)),x=Math.min(6,Math.floor(b));if(!i&&e>=2&&e<o-2)continue;let S=e<8||e>=o-8?8:2;for(let i=0;i<a;i++){e>=2&&e<o-2&&i===S&&(i=Math.max(i,a-S));let m=(i+.5)*t.width/a,g=t.left+m,C=(g-c/2)/h,w=.18*Math.cos(m*.018+n*.011),T=.16*Math.sin(n*.021-m*.009),E=1/Math.hypot(1,C,v),D=1+w*w+T*T,O=(1-C*w-v*T)*E,k=O/Math.sqrt(D),A=2*O/D*(l*w+u*T+d)+E*(C*l+v*u-d),j=Math.max(0,A)**8*(f+.45*p),M=4*Math.PI*780*Math.sqrt(1.46**2-1+k**2),N=f*(.5+.5*A),P=Math.max(0,Math.min(95,95*g/c+w*5)),F=Math.min(94,Math.floor(P)),I=4*(e*a+i);for(let e=0;e<3;e++){let t=0;if(r&&y>0){let n=4*(x*96+F)+e,i=n+384,a=r[n]+(r[n+4]-r[n])*(P-F);t=y*(a+(r[i]+(r[i+4]-r[i])*(P-F)-a)*(b-x))}let n=.925-.09*Math.cos(M/G[e]),i=132+36*e+35*(1-k)+N*34;s[I+e]=n*(i+j*(104-e*58*_)+t*.82)}s[I+3]=118+46*(1-k)+32*N+35*j+20*y}}}function q(){if(!window.location.hash)return null;let e;try{e=decodeURIComponent(window.location.hash.slice(1))}catch{return null}let t=document.getElementById(e);return t?.classList.contains(`project`)?t:null}function J(){let e=q();if(!e){location.hash||document.querySelector(`details[data-project-details][open]`)?.closest(`article`)?.scrollIntoView();return}let t=e.querySelector(`details[data-project-details]`);t&&ie(t,!0,!1),e.scrollIntoView({block:`start`,behavior:`auto`})}var ne=matchMedia(`(prefers-reduced-motion: reduce)`),re=new Map;function ie(e,t,n=!0){let r=e.querySelector(`.project-detail-body`),i=e.open?r.getBoundingClientRect().height:0,a=e.open?getComputedStyle(r).opacity:`0`;if(re.get(e)?.cancel(),re.delete(e),e.classList.remove(`closing`),!n||ne.matches||!r.animate){e.open=t;return}e.open=!0,e.classList.toggle(`closing`,!t);let o=r.animate([{height:i+`px`,opacity:a},{height:(t?r.scrollHeight:0)+`px`,opacity:Number(t)}],{duration:t?260:190,easing:`cubic-bezier(.22,.7,.25,1)`});re.set(e,o),o.onfinish=()=>{re.get(e)===o&&(re.delete(e),e.open=t,e.classList.remove(`closing`))}}function ae(){for(let e of document.querySelectorAll(`details[data-project-details]`))e.querySelector(`summary`).addEventListener(`click`,t=>{t.preventDefault(),ie(e,!e.open||e.classList.contains(`closing`))});let e=matchMedia(`(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)`);for(let t of document.querySelectorAll(`.work-group`)){let n=0,r=0,i=0;function a(){cancelAnimationFrame(n),n=0,t.classList.remove(`is-lit`)}t.addEventListener(`pointermove`,a=>{!e.matches||a.pointerType===`touch`||(r=a.clientX,i=a.clientY,!n&&(n=requestAnimationFrame(()=>{n=0;let e=t.getBoundingClientRect();t.style.setProperty(`--light-x`,r-e.left+`px`),t.style.setProperty(`--light-y`,i-e.top+`px`),t.classList.add(`is-lit`)})))}),t.addEventListener(`pointerleave`,a),t.addEventListener(`pointercancel`,a),e.addEventListener(`change`,a)}}function oe(){for(let e of document.querySelectorAll(`[data-copy-link], [data-copy-address]`)){let t=e instanceof HTMLAnchorElement,n=t?`copy link`:`copy`,r=t?e.href:e.dataset.copyAddress,i=e.closest(`article, section`)?.querySelector(`h2,h3`)?.textContent.trim()||``;e.hidden=!1,e.textContent=n,e.setAttribute(`aria-label`,n+` for `+i);let a=document.createElement(`span`);a.className=`visually-hidden`,a.setAttribute(`role`,`status`),e.after(a);let o,s;e.addEventListener(`click`,async c=>{if(!(t&&(c.ctrlKey||c.metaKey||c.shiftKey||c.altKey))&&(c.preventDefault(),!e.hasAttribute(`aria-busy`))){e.setAttribute(`aria-busy`,`true`),clearTimeout(o),s?.remove(),a.textContent=``;try{await navigator.clipboard.writeText(r),e.textContent=`copied ✓`,a.textContent=i+(t?` link copied`:` address copied`),o=window.setTimeout(()=>{e.textContent=n},2200)}catch{e.textContent=n;let t=document.createElement(`input`);s=t,t.className=`manual-copy`,t.readOnly=!0,t.value=r,t.setAttribute(`aria-label`,`Copy manually`),e.parentElement.after(t),a.textContent=`Automatic copy unavailable. Copy the selected text manually.`,t.focus(),t.select(),t.addEventListener(`keydown`,n=>{n.key===`Escape`&&(t.remove(),e.focus())})}finally{e.removeAttribute(`aria-busy`)}}})}}var se=`title, link[rel=canonical], meta[name=description], meta[name=robots], meta[property^="og:"], meta[name^="twitter:"], script[type="application/ld+json"]`;function ce(e){let t=e.querySelector(`main#main`),n=e.querySelector(`footer.base`);if(!t||!n||!e.querySelector(`#shell > #flight`))throw Error(`Unknown page layout`);return{main:t,footer:n,note:e.querySelector(`.scene-note`),current:e.querySelector(`.primary-nav [aria-current]`)?.getAttribute(`href`),head:[...e.head.querySelectorAll(se)],initialized:!1}}function le(e,t){let n=document.getElementById(`shell`),r=matchMedia(`(prefers-reduced-motion: reduce)`),i=ce(document),a=new Map([[location.pathname,i]]),o,s=0,c=0,l=new Map;history.replaceState({...history.state,entry:c},``),history.scrollRestoration=`manual`;function u(){i.initialized||(ae(),oe(),i.initialized=!0),e()}u(),J(),window.addEventListener(`hashchange`,J);async function d(e,t){o?.abort();let d=o=new AbortController;try{let o=a.get(e.pathname);if(!o){let t=await fetch(e,{signal:d.signal});if(!t.ok||t.redirected||!t.headers.get(`content-type`)?.includes(`text/html`))throw Error(`Expected a static page`);let n=new DOMParser().parseFromString(await t.text(),`text/html`);if(d.signal.aborted)return;if(n.querySelector(`script[type=module]`)?.src!==document.querySelector(`script[type=module]`)?.src)throw Error(`Site version changed`);o=ce(n),a.set(e.pathname,o)}if(l.set(c,scrollY),t||history.pushState({entry:++s},``,e),c=history.state?.entry??++s,o!==i){i.note?.remove(),i.main.replaceWith(o.main),i.footer.replaceWith(o.footer),n.classList.toggle(`landing`,!!o.note),o.note&&n.after(o.note);for(let e of i.head)e.remove();document.head.append(...o.head);for(let e of document.querySelectorAll(`.primary-nav a`))e.getAttribute(`href`)===o.current?e.setAttribute(`aria-current`,`page`):e.removeAttribute(`aria-current`);if(i=o,u(),!r.matches&&typeof i.main.animate==`function`)for(let e of i.main.querySelectorAll(`.hero, .featured, .subpage, .work-page .subpage-header, .work-group`))e.animate([{opacity:0},{opacity:1}],{duration:180,easing:`ease-out`})}i.main.focus({preventScroll:!0}),window.scrollTo(0,t?l.get(c)??0:0),(!t||!l.has(c))&&(e.hash===`#main`?i.main.scrollIntoView():J())}catch{d.signal.aborted||location.assign(e.href)}}document.addEventListener(`click`,e=>{if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||!(e.target instanceof Element))return;let t=e.target.closest(`a[href]`);if(!t||t.target||t.hasAttribute(`download`)||t.hasAttribute(`data-copy-link`))return;let n=new URL(t.href);if(!(n.origin!==location.origin||!/^\/(?:work\/(?:[\w-]+\/)?|contact\/|socials\/|crypto\/)?$/.test(n.pathname))){if(n.hash&&n.hash!==`#main`&&n.pathname===location.pathname){o?.abort();return}if(e.preventDefault(),n.href===location.href&&i===a.get(n.pathname)){o?.abort(),i.main.focus({preventScroll:!0}),window.scrollTo(0,0);return}d(n,!1)}}),window.addEventListener(`popstate`,()=>{if(!t()){if(i===a.get(location.pathname)&&location.hash&&location.hash!==`#main`){o?.abort();return}d(new URL(location.href),!0)}})}function Y(e,t,n,r,i,a){let{scale:o,width:s,height:c,offsetLeft:l,offsetTop:u}=t;if(o<1.15||n<=0||e.width<=0)return;let d=Math.max(0,l-e.left),f=Math.max(0,u-e.top),p=Math.min(e.width,l+s-e.left)-d,m=Math.min(n,u+c-e.top)-f;if(p<1||m<1)return;let h=e.width<=760?3e6:126e5,g=Math.min(o*a,r/p,i/m,Math.sqrt(h/(p*m)));if(!(g<=1.05*r/e.width))return{x:d,y:f,w:p,h:m,W:Math.floor(p*g),H:Math.floor(m*g),region:[d/e.width,1-(f+m)/n,p/e.width,m/n]}}function ue(e,t){let n=window.visualViewport,r,i=0,a=``;function o(){clearTimeout(i),a=``,r&&=(r.remove(),r.width=r.height=0,void 0)}function s(){let i=t();if(!n||!i||document.hidden)return o();let s=e.getBoundingClientRect(),c=Y(s,n,s.height*(1-i.view[3]),e.width,e.height,devicePixelRatio);if(!c)return o();let l=[...c.region,c.W,c.H].join();if(a===l)return;let{W:u,H:d,x:f,y:p,w:m,h}=c;if(!u||!d)return o();try{let t=r??document.createElement(`canvas`),n=t.getContext(`2d`,{alpha:!1});if(!n)return o();t.width!==u&&(t.width=u),t.height!==d&&(t.height=d),i.paint(c,n),t.setAttribute(`aria-hidden`,`true`),t.className=`skyline-detail`,Object.assign(t.style,{position:getComputedStyle(e).position,pointerEvents:`none`,zIndex:`-2`,left:e.offsetLeft+f+`px`,top:e.offsetTop+p+`px`,width:m+`px`,height:h+`px`}),r||e.after(t),r=t,a=l}catch(e){o(),console.warn(`Skyline detail unavailable`,e)}}function c(){if(clearTimeout(i),!n||n.scale<1.15||document.hidden){r&&o();return}i=window.setTimeout(s,150)}return n?.addEventListener(`resize`,c),n?.addEventListener(`scroll`,c),window.addEventListener(`scroll`,c,{passive:!0}),document.addEventListener(`visibilitychange`,c),()=>{a=``,t()?c():o()}}var{PI:de,sin:X,cos:Z,tan:fe,asin:pe,atan2:me,acos:Q,sqrt:he,abs:ge,round:_e,floor:ve}=Math,$=de/180,ye=1e3*60*60*24,be=2440588,xe=2451545;function Se(e){return e.valueOf()/ye-.5+be-xe}function Ce(e){let t=2e3+e/365.2425,n;return t<1920?(n=t-1900,-2.79+n*(1.494119+n*(-.0598939+n*(.0061966-n*197e-6)))):t<1941?(n=t-1920,21.2+n*(.84493+n*(-.0761+n*.0020936))):t<1961?(n=t-1950,29.07+n*(.407+n*(-1/233+n/2547))):t<1986?(n=t-1975,45.45+n*(1.067+n*(-1/260-n/718))):t<2005?(n=t-2e3,63.86+n*(.3345+n*(-.060374+n*(.0017275+n*(651814e-9+n*2373599e-11))))):t<2050?(n=t-2e3,62.92+n*(.32217+n*.005589)):(n=(t-1820)/100,-20+32*n*n-.5628*(2150-t))}function we(e){return e+Ce(e)/86400}function Te(e,t,n){return(me(X(e),Z(e)*X(t)-fe(n)*Z(t))/$+540)%360}function Ee(e,t,n){return pe(X(t)*X(n)+Z(t)*Z(n)*Z(e))}function De(e,t){return $*(280.46061837+360.98564736629*e)-t}function Oe(e){return e<0&&(e=0),2967e-7/fe(e+.00312536/(e+.08901179))}function ke(e){let t=e/36525,n=$*(280.46646+t*(36000.76983+t*3032e-7)),r=$*(357.52911+t*(35999.05029-t*1537e-7)),i=X(r),a=Z(r),o=$*((1.914602-t*(.004817+t*14e-6))*i+(.019993-101e-6*t)*2*i*a+289e-6*i*(3-4*i*i)),s=$*(125.04-1934.136*t),c=n+o-$*(.00569+.00478*X(s)),l=$*(23.439291-t*(.0130042+t*(16e-8-t*504e-9)))+$*.00256*Z(s);return{ra:me(Z(l)*X(c),Z(c)),dec:pe(X(l)*X(c)),lon:c}}function Ae(e,t,n){let r=$*-n,i=$*t,a=Se(e),o=ke(we(a)),s=De(a,r)-o.ra,c=Ee(s,i,o.dec);return{azimuth:Te(s,i,o.dec),altitude:(c+Oe(c))/$}}new Int32Array([0,0,1,0,6288774,-20905355,2,0,-1,0,1274027,-3699111,2,0,0,0,658314,-2955968,0,0,2,0,213618,-569925,0,1,0,0,-185116,48888,0,0,0,2,-114332,-3149,2,0,-2,0,58793,246158,2,-1,-1,0,57066,-152138,2,0,1,0,53322,-170733,2,-1,0,0,45758,-204586,0,1,-1,0,-40923,-129620,1,0,0,0,-34720,108743,0,1,1,0,-30383,104755,2,0,0,-2,15327,10321,0,0,1,2,-12528,0,0,0,1,-2,10980,79661,4,0,-1,0,10675,-34782,0,0,3,0,10034,-23210,4,0,-2,0,8548,-21636,2,1,-1,0,-7888,24208,2,1,0,0,-6766,30824,1,0,-1,0,-5163,-8379,1,1,0,0,4987,-16675,2,-1,1,0,4036,-12831,2,0,2,0,3994,-10445,4,0,0,0,3861,-11650,2,0,-3,0,3665,14403,0,1,-2,0,-2689,-7003,2,0,-1,2,-2602,0,2,-1,-2,0,2390,10056,1,0,1,0,-2348,6322,2,-2,0,0,2236,-9884,0,1,2,0,-2120,5751,0,2,0,0,-2069,0,2,-2,-1,0,2048,-4950,2,0,1,-2,-1773,4130,2,0,0,2,-1595,0,4,-1,-1,0,1215,-3958,0,0,2,2,-1110,0,3,0,-1,0,-892,3258,2,1,1,0,-810,2616,4,-1,-2,0,759,-1897,0,2,-1,0,-713,-2117,2,2,-1,0,-700,2354,2,1,-2,0,691,0,2,-1,0,-2,596,0,4,0,1,0,549,-1423,0,0,4,0,537,-1117,4,-1,0,0,520,-1571,1,0,-2,0,-487,-1739,2,1,0,-2,-399,0,0,0,2,-2,-381,-4421,1,1,1,0,351,0,3,0,-2,0,-340,0,4,0,-3,0,330,0,2,-1,2,0,327,0,0,2,1,0,-323,1165,1,1,-1,0,299,0,2,0,3,0,294,0,2,0,-1,-2,0,8752]),new Int32Array([0,0,0,1,5128122,0,0,1,1,280602,0,0,1,-1,277693,2,0,0,-1,173237,2,0,-1,1,55413,2,0,-1,-1,46271,2,0,0,1,32573,0,0,2,1,17198,2,0,1,-1,9266,0,0,2,-1,8822,2,-1,0,-1,8216,2,0,-2,-1,4324,2,0,1,1,4200,2,1,0,-1,-3359,2,-1,-1,1,2463,2,-1,0,1,2211,2,-1,-1,-1,2065,0,1,-1,-1,-1870,4,0,-1,-1,1828,0,1,0,1,-1794,0,0,0,3,-1749,0,1,-1,1,-1565,1,0,0,1,-1491,0,1,1,1,-1475,0,1,1,-1,-1410,0,1,0,-1,-1344,1,0,0,-1,-1335,0,0,3,1,1107,4,0,0,-1,1021,4,0,-1,1,833,0,0,1,-3,777,4,0,-2,1,671,2,0,0,-3,607,2,0,2,-1,596,2,-1,1,-1,491,2,0,-2,1,-451,0,0,3,-1,439,2,0,2,1,422,2,0,-3,-1,421,2,1,-1,1,-366,2,1,0,1,-351,4,0,0,1,331,2,-1,1,1,315,2,-2,0,-1,302,0,0,1,3,-283,2,1,1,-1,-229,1,1,0,-1,223,1,1,0,1,223,0,1,-2,-1,-220,2,1,-1,-1,-220,1,0,1,1,-185,2,-1,-2,-1,181,0,1,2,1,-177,4,0,-2,-1,176,4,-1,-1,-1,166,1,0,1,-1,-164,4,0,1,-1,132,1,0,-1,-1,-119,4,-1,0,-1,115,2,-2,0,1,107]);function je(e){let t=Ae(e,40.7015,-73.99744),{altitude:n}=t,r=document.documentElement;return r.dataset.scene=n>2?`light`:`dark`,r.dataset.phase=n>2?`day`:n<-9?`night`:`blue`,t}var Me=`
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
  if(tile==39.){s.wall=vec3(.40,.36,.295);s.curtain=0.;s.aperture=vec2(.96,.70);s.recess=.12;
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
}`,Ne=`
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
vec3 room(vec2 p,vec3 r,vec3 size,vec2 suite,float home,float lamp,vec3 tint,vec3 skyIn,float fine,float metres){
  // Once an entire window is only a few pixels wide, preserve the suite's
  // mean daylight and lamp power. A single fitting would shimmer in motion.
  float resolved=1.-smoothstep(.42,1.05,metres);
  vec3 average=skyIn*.092+tint*lamp*mix(.34,.31,home);
  if(resolved<=0.)return average;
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
  // A second plane between the glass and the back wall gives a nearby desk
  // or sofa its own parallax. Clip it at the first room boundary.
  if(fine>0.&&decor>.24){
    float depth=min(size.z*.55,1.4+decor);
    float travel=depth/r.z;
    vec2 front=p+r.xy*travel;
    float aa=max(.035,metres);
    float cover=fine*smoothstep(-aa,aa,t-travel);
    float x=abs(front.x-size.x*(.34+.32*decor));
    float width=min(size.x*.42,.88+.25*home);
    float desk=inside(x,-2.,width,aa)*inside(front.y,.12,.74+.18*home,aa);
    float screen=inside(x,-2.,.31,aa)*inside(front.y,.78,1.19,aa)*(1.-home);
    vec3 wood=vec3(.12,.085,.058)*(skyIn*.48+tint*lamp*.55);
    color=mix(color,wood,cover*desk);
    color=mix(color,vec3(.012,.025,.045)*(.4+lamp),cover*screen);
  }
  return mix(average,color,resolved);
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
  // Street lamps and storefront light climb the first few storeys after dark.
  vec3 street=vec3(.40,.335,.25)*exp(-max(0.,y-4.)/9.)*.40+vec3(.075,.048,.030)*exp(-y/75.)*.36;
  return dome*access+street*(1.-d)*(1.-.5*t);
}
// Height-correlated Smith visibility. Clamp the peak of the solar
// highlight to keep subpixel glints stable on distant metal trim.
vec3 opaque(vec3 albedo,vec3 N,vec3 V,float rough,float metal,Light s,float y){
  float nl=max(dot(N,s.L),0.),nv=clamp(-dot(N,V),.001,1.);
  vec3 f0=mix(vec3(.04),albedo,metal);
  float grazing=pow(1.-nv,5.);
  vec3 diffuse=albedo*(1.-metal);
  vec3 col=diffuse*(1.-f0)*ambient(N,s.access,y);
  if(nl*s.shadow>0.){
    vec3 H=normalize(s.L-V);
    float a=max(.16,rough);a*=a;
    float a2=a*a,nh=clamp(dot(N,H),0.,1.);
    float k=nh*nh*(a2-1.)+1.;
    float smith=nl*sqrt(nv*nv*(1.-a2)+a2)+nv*sqrt(nl*nl*(1.-a2)+a2);
    float spec=min(.5*a2/(3.141593*k*k*max(.001,smith)),24.);
    vec3 F=f0+(1.-f0)*pow(1.-clamp(dot(H,s.L),0.,1.),5.);
    col+=((1.-F)*diffuse+F*spec)*s.sun*(nl*s.shadow);
  }
  vec3 R=reflect(V,N);
  vec3 mirror=mix(ambient(normalize(N+R),s.access,y),environment(R),(1.-rough)*metal);
  return col+(f0+(1.-f0)*grazing*(1.-rough)*.4)*mirror*mix(.35,1.,metal);
}
vec3 elevation(Style s,vec2 grid,vec3 n,vec3 V,float along,float id,float tile,float k,Light light){
  float y=world.y,d=sun.z;
  vec3 T=vec3(-n.z,0.,n.x),up=vec3(0.,1.,0.);
  // Shops and lobbies: tall glazing between piers on a darker base course.
  bool shop=tile>=100.&&y<6.5;
  if(shop){
    grid=vec2(grid.x*.5,(y-2.4)/4.1);
    s.aperture=vec2(.84,.80);s.recess=.32;s.home=0.;s.curtain=0.;s.fin=0.;s.coat=.08;
    s.wall=mix(s.wall,vec3(.115,.108,.10),.5);s.frame=vec3(.04);s.glass=vec3(.74,.77,.76);
  }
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
  // The river resolves broad stripes of openings, but no interior or
  // second bounce off adjacent glass. Integrate the same aperture over
  // the reflected pixel. Keep the actual lit rooms at night.
  float diffusePass=mirror?smoothstep(.55,1.,d):0.;
  vec3 daylight=vec3(0.);
  if(diffusePass>0.){
    vec2 opening=vec2(span(grid.x,lo.x,hi.x-lo.x,fw.x),span(grid.y,lo.y,hi.y-lo.y,fw.y));
    float area=physical?.84:opening.x*opening.y;
    float facing=clamp(-dot(V,n),0.,1.);
    float F=s.coat+(1.-s.coat)*pow(1.-facing,5.);
    vec3 incident=ambient(n,light.access,y)+light.sun*light.shadow*max(0.,dot(n,light.L));
    vec3 reflected=environment(reflect(V,n))*F*mix(vec3(1.),s.glass,.45);
    vec3 glass=reflected+incident*s.glass*.085;
    daylight=mix(s.wall*incident+reflected*(s.curtain*.9),glass,area);
    if(diffusePass>=1.)return daylight;
  }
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
  // Offset the scan by elevation without shifting the architectural grid.
  vec2 offset=vec2(hash(seed+4.),hash(seed+9.));
  vec2 uv=vec2(along,y)/s.size,dx=dFdx(uv),dy=dFdy(uv);
  uv+=offset;
  // Transition to the normalised scan mean below a pixel per tile.
  // The two gradients are evaluated above the divergent branch.
  float texels=1.-smoothstep(.35,1.,max(length(dx),length(dy)));
  vec3 tone=vec3(1.),relief=vec3(.5);
  if(texels>0.){
    tone=mix(tone,textureGrad(scan,vec3(uv,s.layer),dx,dy).rgb*2.,texels);
    relief=mix(relief,textureGrad(bump,vec3(uv,s.layer),dx,dy).rgb,texels);
  }
  vec2 far=vec2(along/17.+id*.37,y/52.+id*.11);
  float stain=textureGrad(scan,vec3(far,5.),dFdx(far),dFdy(far)).g*2.;
  vec3 N=normalize(n+(T*(relief.x*2.-1.)+up*(relief.y*2.-1.))*.75);
  vec3 albedo=s.wall*tone*tone*mix(1.,stain,s.curtain>.5?.10:.42);
  float patch_=noise(vec2(along*.05,y*.03)+id);
  // Use existing façade samples for limestone repairs and dirty plinths.
  float street=1.-smoothstep(3.,14.,y);
  albedo*=(.84+.32*patch_)*(1.-street*(.10+.16*stain));
  albedo*=mix(vec3(1.),vec3(1.04,.98,.89),street*(1.-s.curtain));
  // Different glass batches on refitted floors and occasional replacement panes.
  float retrofit=(floorTone-.5)*.16+(unique-.5)*.10;
  s.glass*=vec3(.99+retrofit,.99+.30*retrofit,1.-.52*retrofit);
  s.coat*=.91+.18*tenant;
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
    // Water collects at the two sill ends, leaving narrow vertical trails.
    float edge=abs(abs(fract(grid.x)-.5)-.5*s.aperture.x);
    streak+=.62*(1.-smoothstep(.01,.07,edge))*floorTone;
    albedo*=1.-.26*streak*smoothstep(.45,1.,below)*fine;
  }
  float metal=tile==58.?.92:tile==0.||tile==43.?.25:0.;
  // Resolve stone and metal differently even where the normal map
  // has filtered down to its mean. Polished granite retains a broad sheen.
  float baseRough=tile==58.?.28:s.layer==3.?.39:s.layer==4.?.43:s.layer==1.?.74:.61;
  float rough=mix(baseRough,min(1.,baseRough+.36),relief.z);
  rough=mix(rough,max(.55,rough),smoothstep(.4,2.,metres));
  vec3 wall=opaque(albedo,N,V,rough,metal,light,y);

  // An opaque pier without fins or curtain glazing has no reflected
  // or transmitted contribution. All texture gradients are evaluated above.
  if(open==0.&&s.curtain<.5&&s.fin==0.)return mix(wall,daylight,diffusePass);

#ifdef FLIGHT
  // Keep the same openings, materials, suite IDs and lights through arrival.
  // Integrate each room to a mean radiance while the lens is travelling.
  vec3 R=reflect(V,n);
  float F=s.coat+(1.-s.coat)*pow(1.-clamp(-dot(V,n),0.,1.),5.);
  vec3 reflected=reflection(world+n*.4,R)*mix(vec3(1.),s.glass,.45);
  vec3 incident=ambient(n,light.access,y)+light.sun*light.shadow*max(0.,dot(n,light.L));
  float busy=activity(suite+seed);
  float wanted=s.home>.5?.56:.30+.45*smoothstep(.25,.8,floorTone);
  float on=smoothstep(1.-wanted-.05,1.-wanted+.05,tenant)*smoothstep(.10,.32,busy+.25*unique);
  on*=1.-smoothstep(-6.+8.*tenant,1.+8.*tenant,sun.x);
  float power=on*(.62+1.15*hash(suite+seed+29.))*mix(1.,1.3,1.-d)*mix(1.,.55+.9*unique,s.home);
  if(shop)power=max(power,step(.22,tenant)*(.35+.65*(1.-d))*(.55+.5*heat));
  vec3 insideLight=incident*.07*s.glass+lampColor(s.home,heat)*power*.25;
  // At street level the top of a counter and mullions on a second
  // plane give wide lobby panes parallax without tracing a room.
  if(shop){
    vec2 behind=cell*pitch+r.xy*(1.6/r.z);
    vec2 blur=clamp(fw*pitch*2.,vec2(.03),vec2(.65));
    float counter=1.-smoothstep(1.-blur.y,1.+blur.y,behind.y);
    float divider=span(behind.x/1.7,0.,.055,blur.x/1.7);
    float cornice=span(behind.y/4.,.70,.045,blur.y/4.);
    insideLight*=mix(vec3(.86,.89,.91),vec3(.38,.32,.28),counter);
    insideLight*=1.-.52*max(divider,cornice);
    float pendant=exp(-4.*abs(behind.y-2.42)-2.5*abs(behind.x-.5*pitch.x));
    insideLight+=vec3(1.,.73,.43)*pendant*(.13+power);
    reflected*=.58+.32*smoothstep(2.5,6.,y);
  }
  vec3 paneColor=reflected*F+insideLight*(1.-F);
  if(s.curtain>.5)wall=albedo*incident+reflected*F*.92;
  vec3 frame=s.frame*incident+reflected*.04;
  return wall*(1.-open)+albedo*incident*.53*max(0.,open-pane)+frame*max(0.,pane-glass)+glass*paneColor;
#else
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
  if(shop)power=max(power,step(.22,tenant)*(.35+.65*(1.-d))*(.55+.5*heat));
  vec3 skyIn=ambient(n,light.access,y)*1.1+light.sun*lit*l.z*.35;
  vec3 inner=room(entry,r,size,suite+seed,s.home,power,lamp,skyIn,fine,metres);
  // Corridors and exit lights keep dark floors from going completely black.
  inner+=lamp*(1.-d)*.011*(1.-on)*(.3+floorTone);
  // Shades drop to a stable height. Lit rooms glow through the fabric.
  float drawn=s.home>.5?smoothstep(.45,1.,unique)*.95:clamp((hash(suite+seed+71.)-.42)*1.5+(unique-.5)*.3,0.,.96);
  if(shop)drawn=0.;
  float local=(cell.y-lo.y)/(hi.y-lo.y),lw=fw.y/(hi.y-lo.y);
  float shade=smoothstep(1.-drawn-.5*lw,1.-drawn+.5*lw,local)*step(.06,drawn);
  float weave=.89+.11*sin(cell.y*pitch.y*52.)*(1.-smoothstep(.02,.06,metres));
  vec3 fabric=mix(vec3(.50,.48,.43),vec3(.33,.33,.32),step(.7,heat))*weave;
  fabric*=mix(vec3(.78,.84,.95),vec3(1.12,1.06,.94),tenant);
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
  return mix(col,daylight,diffusePass);
#endif
}
`;function Pe(e,t,n){let r=977,i=()=>(r=Math.imul(r,1664525)+1013904223>>>0)/4294967296;function a(t,n,r,i=0,a=1,o=[0,0,1,0,1,1,0,1]){let[s,c]=t,l=Math.atan2(c[2]-s[2],c[0]-s[0]);for(let s of[0,1,2,0,2,3])e.push(...t[s],o[2*s],o[2*s+1],l,n,r,i,a,0,0)}function o([t,n],r,i,a=1){for(let o of n){let n=t[2*o]/10,s=t[2*o+1]/10;e.push(n,r,s,n,s,0,i,2,0,a,0,0)}}function s(e,t,n,r,i=0,o=1){for(let s of e){let e=0;for(let c=2;c<s.length;c+=2){let[l,u,d,f]=[s[c-2]/10,s[c-1]/10,s[c]/10,s[c+1]/10],p=Math.hypot(d-l,f-u);if(!(p<.05)){if(i){let e=(d-l)/p*i,t=(f-u)/p*i;l-=t,d-=t,u+=e,f+=e}a([[l,t,u],[d,t,f],[d,n,f],[l,n,u]],r,2,0,o,[e,t,e+p,t,e+p,n,e,n]),e+=p}}}}o(n.land,2.4,22),o(n.green,2.5,49),o(n.roads,2.46,23),o(n.deck,2.3,25),s(n.quay,-3,2.4,32),s(n.quay,2.4,2.75,24),s(n.berths,-1.5,2.3,30);for(let[e,t]of[[3.44,3.5],[2.98,3.02]])s(n.quay,e,t,4,.5),s(n.berths,e-.1,t-.1,4,.35);o(n.raised,9.9,23),o(n.raised,8.3,17,.35),s(n.parapet,8.1,9.75,46),s(n.parapet,9.75,11,43),s(n.parapet,9.75,11,43,.35),n.bents.forEach(([e,n,r,i],a)=>{let o=e/10,s=n/10,c=Math.min(13,r/20),l=i/1e3,u=-Math.sin(l),d=Math.cos(l),f=e=>[o+u*e,s+d*e];for(let e of[-c*.72,c*.72]){let[n,r]=f(e);t(n,r,2.3,1.05,1.05,7.3,l,46,2)}t(o,s,7.2,1.15,2*c-1.2,8.3,l,46,2);let[p,m]=f(c*.35);if(t(p,m,7.95,2.6,.5,8.1,l,5,2),a%2==0)for(let e of[-1,1]){let[n,r]=f(e*(c-.2)),[i,a]=f(e*(c-1.6));t(n,r,11,.16,.16,18.4,l,4,2),t((n+i)/2,(r+a)/2,18.35,.16,1.6,18.5,l,4,2),t(i,a,18.2,.4,.95,18.36,l,5,2)}});for(let[e,t]of n.ramps??[]){let n=e/20,r=e=>{let r=Math.max(0,e-3),i=Math.min(t.length-3,e+3),a=t[i]-t[r],o=t[i+2]-t[r+2],s=Math.hypot(a,o)||1;return[-o/s*n,a/s*n]},i=0;for(let e=3;e<t.length;e+=3){let[n,o,s,c,l,u]=[t[e-3]/10,t[e-2]/100-.05,t[e-1]/10,t[e]/10,t[e+1]/100-.05,t[e+2]/10];if(Math.max(o,l)<2.6)continue;let[d,f]=r(e-3),[p,m]=r(e),h=Math.hypot(c-n,u-s);a([[n-d,o,s-f],[c-p,l,u-m],[c+p,l,u+m],[n+d,o,s+f]],23,2,0,1,[n-d,s-f,c-p,u-m,c+p,u+m,n+d,s+f]),a([[n+d,o-.9,s+f],[c+p,l-.9,u+m],[c-p,l-.9,u-m],[n-d,o-.9,s-f]],17,2,0,.35);for(let e of[-1,1])for(let[t,r]of[[-.9,.85]])a([[n+d*e,o+t,s+f*e],[c+p*e,l+t,u+m*e],[c+p*e,l+r,u+m*e],[n+d*e,o+r,s+f*e]],24,2,0,.9,[i,o+t,i+h,l+t,i+h,l+r,i,o+r]);i+=h}}for(let e of[...n.quay,...n.berths]){let n=12;for(let r=2;r<e.length;r+=2){let[i,a,o,s]=[e[r-2]/10,e[r-1]/10,e[r]/10,e[r+1]/10],c=Math.hypot(o-i,s-a);for(;n<c;n+=24){let e=(o-i)/c,r=(s-a)/c,l=i+e*n-r*2.4,u=a+r*n+e*2.4;l<-1450||l>1300||u>1300||u<-900||(t(l,u,2.3,.14,.14,7.1,0,4,2),t(l,u,7.1,.5,.5,7.65,0,5,2))}n-=c}}n.trees.forEach(([r,a,o,s],c)=>{let l=r/10,u=a/10,d=i()*100,f=c<n.shore,p=s|0,m=p===2,h=p===3,g=p===1,_=p===4,v=p===5,y=Math.min(21,4.6+o*.46)*(h?1.1:v?.84:1),b=Math.min(6.4,1.5+o*.17)*(h?.52:m?.58:g?1.14:_?1.06:v?.76:1),x=m?2:+(p===1||p===3);t(l,u,2.3,.16+o*.02,.16+o*.02,y-b*(m?.32:h?.42:.68),i(),47,d,0);let S=f||m||h?3:2,C=f?m?84:h?90:102:m?16:20,w=f?1:2.55;for(let t=0;t<C;t++){let n=t%S,r=S<2?0:n/(S-1),a=b*(m?1-.3*n:h?.7+.06*n:g?.52+.5*r:_?.68+.32*Math.sin(Math.PI*(.2+.6*r)):v?.9-.18*n:1-.2*n),o=m?3.2+n*y*.2:h?y*(.4+.16*n):y-b*(.12+.42*(1-r)),s=i()*6.283,c=i()*2-1,f=Math.sqrt(1-c*c)*a*(.28+.7*i()),p=[l+f*Math.cos(s),Math.max(3.2,o+c*a*(h?.55:.78)),u+f*Math.sin(s)],C=(.24+.28*i())*w*(h?.82:m?.7:1),T=i()*6.283,E=i()*1.4-.7,D=Math.cos(T)*C,O=E*C*.6,k=Math.sin(T)*C,A=-Math.sin(T)*C*E,j=C*.85,M=Math.cos(T)*C*E,N=Math.max(.3,Math.min(1,.58+.18*r+.36*c+(_?.04:0)-(m?.06:0)));for(let[t,n]of[[-1,-.45],[.9,-.7],[.05,1.05]])e.push(p[0]+t*D+n*A,p[1]+t*O+n*j,p[2]+t*k+n*M,t,n,T,44,d,x,N,0,0)}}),t(-990,0,2.3,17,12,6.8,-1.05,1,2,60),t(-990,0,6.8,18,13,7.1,-1.05,12,2),t(-950,-58,2.3,.16,.16,10,0,4,2),t(-949.2,-58,9.5,1.8,.4,9.95,0,45,2,5);function c(e,n,r,i,o,s,c,l=2){let d=Math.cos(r),f=Math.sin(r),p=(t,r,a,s)=>{let c=t/14,l=(c-.5)*i,u=.5*o*Math.min(1,(Math.max(0,1-c)*3.1)**.62)*Math.min(1,.72+c*1.6)*s;return[e+l*d-r*u*f,a,n+l*f+r*u*d]};for(let e=0;e<14;e++){let t=e=>s+1.5*(e/14)**3+.5*(1-e/14)**4;for(let n of[-1,1])a([p(e,n,.3,.84),p(e+1,n,.3,.84),p(e+1,n,t(e+1),1),p(e,n,t(e),1)],45,u(),c),a([p(e,n,t(e),1),p(e+1,n,t(e+1),1),p(e+1,n,t(e+1)+.7,1),p(e,n,t(e)+.7,1)],45,u(),l);a([p(e,-1,t(e),1),p(e+1,-1,t(e+1),1),p(e+1,1,t(e+1),1),p(e,1,t(e),1)],47,2)}return(i,a,o,s,c,l,u,p=0)=>t(e+i*d-a*f,n+i*f+a*d,o,s,c,l,r,u,2,p)}let l=200,u=()=>l++%90+4;function d(e,t,n,r,i=0){let o=[t[0]-e[0],t[1]-e[1],t[2]-e[2]],s=Math.hypot(...o),c=Math.hypot(o[0],o[2]),l=c>.001?[-o[2]/c,0,o[0]/c]:[1,0,0],u=[(o[1]*l[2]-o[2]*l[1])/s,(o[2]*l[0]-o[0]*l[2])/s,(o[0]*l[1]-o[1]*l[0])/s],d=(e,t,n)=>{let r=t*2.0944;return[0,1,2].map(t=>e[t]+n*(Math.cos(r)*l[t]+Math.sin(r)*u[t]))};for(let o=0;o<3;o++)a([d(e,o,n),d(e,o+1,n),d(t,o+1,n*.7),d(t,o,n*.7)],r,2,i)}function f(e,t,n,r,i,a){let o=c(e,t,n,r,r*.15,5.6,a,8);o(-r*.33,0,5.6,r*.14,r*.09,7.6,45,0),o(r*.05,0,5.6,r*.08,r*.07,7.3,45,0);let s=Math.cos(n),l=Math.sin(n),u=(n,r,i)=>[e+n*s-r*l,i,t+n*l+r*s];for(let[e,t,n]of i){d(u(e,0,4),u(e-.6,0,t),.34,47);for(let i=0;i<n;i++){let a=12+i*(t-16)/Math.max(1,n-1),o=r*.13*(1-.13*i);d(u(e,-o,a),u(e,o,a),.17,47)}for(let n of[-1,1])for(let i of[-3,-1,1.5])d(u(e+i,n*r*.072,6),u(e-.3,0,t*.72),.045,45,3);d(u(e,0,t*.95),u(e+r*.17,0,Math.max(8,t*.3)),.05,45,3)}d(u(r*.46,0,7),u(r*.62,0,10.5),.24,47)}f(-468,398,-.89,84,[[24,39,5],[0,41,5],[-23,34,4]],3),f(-398,404,-.89,40,[[9,24,1],[-8,21,1]],2),f(-487,374,-.89,30,[[5,25,1],[-6,23,1]],1)}var Fe=`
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
`,Ie=`#version 300 es
out vec2 uv;
void main(){
  uv=vec2((gl_VertexID<<1)&2, gl_VertexID&2);
  gl_Position=vec4(uv*2.-1.,0.,1.);
}`,Le=`
uniform vec4 camera,observer;
uniform vec2 near; // near plane in metres, and how far the bank is cropped
vec3 projectPoint(vec3 point){
  vec3 offset=point-observer.xyz;
  vec2 axis=vec2(-cos(camera.x),sin(camera.x));
  float forward=dot(offset.xz,axis);
  float horizontal=dot(offset.xz,vec2(axis.y,-axis.x));
  float c=cos(observer.w),s=sin(observer.w);
  float depth=forward*c+offset.y*s;
  float vertical=offset.y*c-forward*s;
  return vec3(vec2(.5,camera.w)*depth+camera.yz*vec2(horizontal,vertical),depth);
}`,Re=`#version 300 es
layout(location=0) in vec3 pos;
layout(location=1) in vec2 texcoord;
layout(location=2) in float turn;
layout(location=3) in vec2 finishSky;
layout(location=4) in vec4 indexGrid;
vec4 wallData(){return vec4(turn*3.14159265,finishSky.x,indexGrid.x/512.,indexGrid.y);}
`,ze=Re+`invariant gl_Position;
out vec2 bays;
uniform vec4 region;
${Le}
uniform float cityBase;
uniform bool mirror;
flat out vec4 facade;
out vec2 wallUV;
out vec3 world;
out float skylight;
void main(){
  // The city hangs below the waterline in its reflection. Pier 1 crops the
  // bank to the horizon, so there the mirrored quay has to reach up to it.
  vec3 p=projectPoint(mirror?vec3(pos.x,pos.y>0.?-pos.y:near.y,pos.z):pos);
  vec2 uv=vec2(p.x,(p.y-cityBase*p.z)/(1.-cityBase));
  gl_Position=vec4((uv-region.xy*p.z)*2./region.zw-p.z,p.z-2.*near.x,p.z);
  facade=wallData();
  bays=indexGrid.zw/256.;
  wallUV=texcoord;
  world=pos;
  skylight=finishSky.y/255.;
}`,Be=`#version 300 es
precision highp float;
uniform vec4 camera,observer;
uniform vec2 near;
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
`,Ve=`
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
  // Blue hour keeps a thin warm band on the horizon. The zenith stays cool
  // so hero type remains in open sky.
  float dusk=t*(1.-d);
  col+=dusk*exp(-v*5.6)*vec3(.092,.038,.010)*(.52+.48*g);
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
  vec2 cloudPatch=textureLod(clouds,at,textureSize(clouds,0).x<4096?1.2:2.2).rg;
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
`,He=Be+Ve+`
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
}`,Ue=[1680,1450],We=[640,470],Ge=`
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
vec3 solar(vec3 pos){return solarBox(pos,wideFocus,vec2(${Ue}));}
vec3 solarNear(vec3 pos){return solarBox(pos,nearFocus,vec2(${We}));}
`,Ke=`uniform bool softSun;
float visibility(vec3 p,vec3 n){
  vec3 q=solarNear(p+n*.22)*.5+.5;
  if(all(greaterThan(q.xy,vec2(.004)))&&all(lessThan(q.xy,vec2(.996)))){
    q.z-=.00005;
    vec2 r=vec2(1.05)/vec2(textureSize(sharp,0));
    // The extra ring integrates a wider penumbra once the camera settles.
    if(softSun){
      vec2 a=vec2(1.62,.78)*r,b=vec2(-a.y,a.x);
      vec2 u=vec2(.72,-.24)*r,v=vec2(-u.y,u.x);
      return (texture(sharp,q)
        +texture(sharp,q+vec3(a,0.))+texture(sharp,q-vec3(a,0.))
        +texture(sharp,q+vec3(b,0.))+texture(sharp,q-vec3(b,0.))
        +texture(sharp,q+vec3(u,0.))+texture(sharp,q-vec3(u,0.))
        +texture(sharp,q+vec3(v,0.))+texture(sharp,q-vec3(v,0.)))/9.;
    }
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
`,qe=`#version 300 es
layout(location=0) in vec3 pos;
uniform vec4 sun;
uniform bool close;
`+Ge+`
void main(){gl_Position=vec4(close?solarNear(pos):solar(pos),1.);}`,Je=Re+`flat out vec4 facade;
const vec4 planBox=vec4(-1750.,-750.,3100.,3200.);const float planTop=560.;

void main(){
  facade=wallData();
  gl_Position=vec4((pos.xz-planBox.xy)/planBox.zw*2.-1.,1.-2.*clamp(pos.y/planTop,0.,1.),1.);
}`,Ye=Be+Me+`
flat in vec4 facade;
void main(){
  Style s=style(facade.w,facade.z);
  // Average of wall and glass, the way a defocused neighbour reads.
  color=vec4(sqrt(mix(s.wall,s.glass*.10,s.aperture.x*s.aperture.y*.8)),s.curtain);
}`,Xe=`const vec4 planBox=vec4(-1750.,-750.,3100.,3200.);const float planTop=560.;

const float probeCell=${384/8}.;
const float probeRange=1024.;
`,Ze=Be+Xe+`
uniform highp sampler2D plan;
void main(){
  vec2 cell=gl_FragCoord.xy/probeCell;
  float bearing=dot(floor(cell),vec2(1.,8.))*6.2831853/64.;
  vec2 origin=fract(cell),ray=vec2(cos(bearing),sin(bearing))/planBox.zw;
  vec2 high=vec2(-10.);
  color=vec4(0.);
  for(int i=0;i<32;i++){
    float range=130.+28.*float(i);
    vec2 q=origin+ray*range;
    if(any(lessThan(q,vec2(0.)))||any(greaterThan(q,vec2(1.))))break;
    float top=1.-textureLod(plan,q,0.).r;
    if(top*planTop<16.)continue;
    vec2 slopes=(top*planTop-vec2(12.,210.))/range;
    vec2 edge=vec2(top,range/probeRange);
    if(slopes.x>high.x)color.rg=edge;
    if(slopes.y>high.y)color.ba=edge;
    high=max(high,slopes);
  }
}`,Qe=`
uniform highp sampler2D horizons;
vec4 skylineEdge(vec2 origin,float i){
  vec2 tile=mod(vec2(i,floor(i/8.)),8.);
  return textureLod(horizons,(tile+origin)/8.,0.);
}
vec3 distantReflection(vec3 p,vec3 dir,vec3 sky){
  if(p.y+130.*dir.y<=0.||p.y+130.*dir.y>planTop&&dir.y>=0.)return sky;
  vec2 origin=(p.xz-planBox.xy)/planBox.zw;
  if(any(lessThan(origin,vec2(0.)))||any(greaterThan(origin,vec2(1.))))return sky;
  // Keep bilinear filtering inside each tile. Blend adjacent headings so
  // the horizon slides continuously during a turn, including across north.
  origin=clamp(origin,.5/probeCell,1.-.5/probeCell);
  float heading=atan(dir.z,dir.x)*(64./6.2831853);
  vec4 e=mix(skylineEdge(origin,floor(heading)),skylineEdge(origin,floor(heading)+1.),fract(heading));
  vec2 range=e.ga*probeRange;
  vec2 y=p.y+dir.y*range;
  vec2 gap=e.rb*planTop-y;
  vec2 blur=vec2(6.)+.045*range;
  vec2 cover=smoothstep(-blur,blur,gap)*smoothstep(vec2(-8.),vec2(12.),y)*smoothstep(vec2(0.),vec2(110.),range);
  float silhouette=max(cover.x,cover.y);
  vec3 haze=mix(vec3(.019,.016,.014)+sun.w*vec3(.023,.031,.044),vec3(.085,.115,.14),sun.z);
  return mix(sky,haze,.56*silhouette);
}
`;function $e(e){return`#version 300 es
#define MIRROR
${e}
`+Be.replace(`#version 300 es
`,``)+Ge+Ve+Xe+Qe+`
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
`+Ke+`// The sky, and the river below it.
vec3 environment(vec3 R){
#ifdef FLIGHT
  // Match the horizon and zenith without tracing clouds per reflected ray.
  vec3 horizon=mix(vec3(.012,.016,.032),vec3(.62,.74,.86),sun.z);
  vec3 zenith=mix(vec3(.003,.006,.014),vec3(.14,.34,.62),sun.z);
  return mix(horizon,zenith,sqrt(abs(R.y)))*(R.y<0.?.25:1.);
#else
  float x=atan(R.z,-R.x),level=R.y/max(.001,length(R.xz)),d=sun.z,t=sun.w,cloud;
  float up=abs(level),a=atan(up);
  vec3 sky=linear(atmosphere(x,a,.794*up,separation(x,a),cloud));
  if(level<0.)sky=mix(sky*.42,vec3(.012,.035,.045)*(.1+d),.45);
  return sky;
#endif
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
#ifdef FLIGHT
  // Reuse the baked skyline visibility for the moving camera.
  return distantReflection(p,dir,environment(R));
#else
  float t=p.y>60.?4.5:2.5,last=0.;
  float clear=1.;
  bool hit=false;
  for(int i=0;i<marches;i++){
    vec3 q=p+dir*t;
    // A descending ray can leave the waterfront. Do not shade an
    // empty height texel as a building beneath sea level.
    float height=roofline(q.xz);
    if(q.y<=0.&&height<=0.)return environment(R);
    float gap=q.y-height;
    if(gap<0.){hit=true;break;}
    clear=min(clear,gap/t);
    last=t;
    t+=max(2.2,t*.13);
    if(q.y>430.)break;
  }
  if(!hit){
    // A near miss still catches the blurred edge of the roofline.
    float brush=1.-smoothstep(0.,mix(.045,.010,sun.z),clear);
    return distantReflection(p,dir,environment(R))*(1.-.55*brush);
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
  // A ray entering through a flat roof should show the sky-lit cap,
  // without a second set of windows projected onto it.
  bool cap=dir.y<0.&&abs(roofline(q.xz)-q.y)<.18;
  if(cap){n=vec3(0.,1.,0.);albedo=vec3(.13,.128,.122);}
  vec2 solarDir=vec2(-cos(sun.y),sin(sun.y));
  float facing=cap?sin(radians(sun.x)):max(0.,dot(n.xz,solarDir))*cos(radians(sun.x));
  float lit=sun.x>0.&&facing>.02?facing*visibility(q+n*1.5,n):0.;
  float along=dot(q.xz,vec2(-n.z,n.x));
  float floors=abs(fract(q.y/3.85)-.5)*2.,bay=abs(fract(along/2.9)-.5)*2.;
  float window=smoothstep(.18,.36,floors)*smoothstep(.14,.30,bay);
  float far=smoothstep(60.,260.,t);
  window=cap?0.:mix(window,.55,far);
  vec3 col=albedo*(1.32-.62*window)*(mix(vec3(.008,.011,.02)+w*vec3(.05,.06,.10),vec3(.28,.33,.40),d)*(.45+.55*smoothstep(0.,90.,q.y))+sunlight()*2.5*lit);
  vec2 office=floor(vec2(along/2.9,q.y/3.85));
  // A bent pane smears its neighbour's windows into one soft glow. Only
  // the closest facade keeps a trace of separate offices.
  float glowing=mix(window*smoothstep(.45,.95,hash(office)),.17,.68+.32*far);
  if(!cap)col+=(1.-d)*glowing*mix(vec3(.8,.46,.2),vec3(.70,.62,.50),.35+.3*hash(office+3.))*.30*exp(-t*.0016);
  float haze=1.-exp(-t*mix(.0011,.0004,d));
  return mix(col,environment(normalize(vec3(R.x,abs(R.y)+.04,R.z))),haze);
#endif
}
`+Me+Ne+Fe+`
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
  vec3 n=k<3.5&&tile!=58.?vec3(sin(facade.x),0.,-cos(facade.x)):Ng;
  if(k<2.5&&tile==58.&&length(Ng.xz)>.5)n=normalize(vec3(Ng.x,Ng.y*.5,Ng.z));
  light.shadow=sun.x>0.&&dot(n,light.L)>0.?visibility(world,Ng):0.;
  vec3 T=abs(Ng.y)>.95?vec3(1.,0.,0.):normalize(vec3(-n.z,0.,n.x));
  float run=dot(world,T);
  vec3 col=vec3(0.),glow=vec3(0.);
#ifdef WALLS
  {
    if(k==11.)tile=42.;
    // Surveyed 111 Wall uses continuous aluminium strips between
    // floors. The plant band and crown have no occupiable rooms.
    bool eleven=k==3.&&tile>=100.;
    Style s=style(eleven?39.:tile,id);
    vec2 grid=k==14.?wallUV:bays;
    if(k==11.)grid=vec2(run/2.1,(y-5.)/5.5);
    float drop=219.-y;
    bool water=tile==37.||tile==38.||(k<3.5&&(tile==2.));
    if(water)grid=vec2(clamp(wallUV.x,0.,1.)*(tile==37.?49.:70.),(y-219.+10.92)/3.7338+80.);
    if(eleven&&(y>96.1||(y>41.8&&y<50.16))){
      vec2 panel=vec2(grid.x*2.,y/.28);
      vec2 footprint=max(fwidth(panel),vec2(.001));
      float seam=span(panel.x,0.,.065,footprint.x);
      float vent=span(panel.y,0.,.36,footprint.y);
      vec3 screen=vec3(.35,.32,.27)*(1.-.22*seam-.36*vent);
      col=opaque(y>96.1?screen*.53:screen,n,V,.52,.3,light,y);
    }else if(water&&drop<10.92){
      // Mechanical louvres between the header and the coping.
      float slat=mix(.5,fract(y/.23),1.-smoothstep(.3,1.,fwidth(y/.23)));
      vec3 albedo=drop>3.16&&drop<8.9?vec3(.035,.038,.045)*(.6+.8*slat):vec3(.50,.46,.40);
      col=opaque(albedo,n,V,.7,0.,light,y);
    }else col=elevation(s,grid,n,V,run,id,tile,k,light);
    // Floodlit crowns of 70 Pine and the Woolworth Building.
    if(s.flood>.5)glow=s.wall*vec3(1.,.66,.33)*(1.-d)*(.02+.20*smoothstep(-.6,.8,dot(n.xz,vec2(.7,-.7))))*smoothstep(188.,236.,y);
    if(tile==34.&&d<1.)glow=vec3(.10,.16,.28)*(1.-d)*smoothstep(290.,418.,y);
  }
#else
  {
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
      if(Ng.y>.7){
        // Bitumen membrane in metre-wide rolls, lapped along the slope.
        layer=6.;size=4.;rough=.88;
        vec2 sheet=uv+id;
        float lap=span(sheet.x,0.,.052,fuv.x);
        float joint=span(sheet.y*.125,0.,.006,fuv.y*.125);
        float wear=noise(sheet*vec2(.31,.09));
        albedo=vec3(.13,.128,.122)*(.84+.32*wear)*(1.-.22*max(lap,joint));
      }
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
      if(tile==39.){
        // Satin aluminium on the narrow vertical blades at 111 Wall.
        albedo=vec3(.46,.408,.336);layer=4.;metal=.24;strength=.12;rough=.48;
      }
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
      albedo*=.85+.26*hash(floor(flag));
      layer=2.;size=2.7;strength=.5;
    }else if(k==23.){
      // Worn asphalt: broad patches, then aggregate once it is close.
      albedo=vec3(.068,.068,.070)*(.80+.4*noise(uv*.21))*mix(1.,.82+.36*noise(uv*11.),1.-smoothstep(.02,.12,max(fuv.x,fuv.y)));layer=5.;size=6.;strength=.4;
      // Tar seams and overlapping rectangular utility cuts in the street bed.
      vec2 cut=uv/vec2(6.4,8.7);
      vec2 gap=abs(fract(cut)-.5);
      float repair=step(.66,hash(floor(cut)))*(1.-smoothstep(.14,.15,max(gap.x,gap.y*.65)));
      albedo*=1.-.29*repair;
      rough-=.19*repair;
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
      // Marking paint shares the aggregate beneath it. Keep the mesh intact.
      if(k==45.&&id==2.)albedo*=.54+.39*noise(uv*3.);
      if(k==48.&&y>11.05&&Ng.y<.7)albedo=vec3(.02,.024,.028);
      size=7.;
    }else if(k==46.){
      // Riveted plate girders of the elevated highway.
      albedo=vec3(.165,.205,.205)*(1.-.40*seam(uv.x/1.5,.025));
      layer=5.;size=8.;rough=.6;
    }else if(k==47.){
      albedo=vec3(.165,.128,.092);
      if(tile==8.)albedo*=.92-.65*seam(y/.76,.045);
      size=3.;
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
      // Rain streaks run down walls. On the flat they become broad patches.
      vec2 far=(abs(Ng.y)>.7?world.xz/vec2(61.,43.)+.19*noise(world.xz*.05):vec2(run/17.,y/52.))+id*.13;
      float stain=textureGrad(scan,vec3(far,5.),dFdx(far),dFdy(far)).g*2.;
      vec3 across=normalize(cross(up,Ng));
      vec3 N=normalize(Ng+(across*(relief.x*2.-1.)+up*(relief.y*2.-1.))*strength);
      col=opaque(albedo*mix(vec3(1.),tone*tone,min(1.,strength))*mix(1.,stain,.35*strength),N,V,mix(rough,1.,relief.z*.5),metal,light,y);
    }
  }
#endif
  vec3 base=display(col+glow);
  // Aerial perspective: keep the near quay crisp, then grade distant
  // towers into the live horizon sky. Height thins the humid layer.
  float path=length(world-observer.xyz);
  float density=exp(-max(0.,(y+observer.y)*.5)/780.);
  float forward=pow(max(0.,dot(V,light.L)),6.);
  // A shallow maritime layer near the quay, with clearer air above it.
  float marine=1.-smoothstep(5.,155.,y);
  float depth=max(0.,path-250.)*mix(.000134,.000178,d)*density*(.90+.46*marine+.42*t);
  float haze=1.-exp(-depth*(1.+forward*(.32+.58*t)));
  haze*=smoothstep(260.,680.,path);
  float warm=exp(-abs(sun.x-3.)*.091);
  vec3 air=mix(vec3(.114,.141,.215)+vec3(.31,.199,.165)*t,vec3(.808,.861,.901),d);
  air+=marine*(1.-d)*vec3(.042,.019,.006);
  air+=warm*mix(.28,1.,forward)*vec3(.23,.055,0.);
  float hx=atan(V.z,-V.x),cloud;
  vec3 live=atmosphere(hx,0.,0.,separation(hx,0.),cloud);
  air=mix(air,live,.44+.18*t+.16*(1.-d));
  color=vec4(mix(base,air,min(haze,.62)),1.);
}`}var et=$e(`#define WALLS`),tt=$e(`#define WALLS
#define FLIGHT`),nt=$e(``),rt=Be+Ge+`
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
  float bias=textureSize(clouds,0).x<4096?1.:0.;
  float lod=clamp(log2(max(.05,footprint)*7.),.0,5.6)-bias;
  vec2 film=textureLod(clouds,photoUV,lod).rg;
  float fine=film.r-textureLod(clouds,photoUV,min(lod+2.4,6.-bias)).r;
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
  vec3 crisp=textureLod(mirroredCity,ray,mix(.35,2.1,smoothstep(12.,44.,observer.y))).rgb;
  vec3 soft=textureLod(mirroredCity,ray,2.4+scatter).rgb;
  float diffuse=clamp(.46+abs(chop)*.79+abs(fine),.38,.86);
  // Looking down, wave facets are small. Blur them before they fold bright
  // windows into rings.
  diffuse=mix(diffuse,.88,.75*smoothstep(9.,40.,observer.y));
  crisp=mix(crisp,soft,.55*smoothstep(9.,40.,observer.y));
  vec3 reflection=mix(crisp,soft,diffuse);
  // Blue hour and night: wave slope stretches window lights into vertical
  // shimmer. Unresolved chop widens the smear so columns do not stay blocky.
  float lamps=1.-sun.z;
  if(lamps>.02){
    float unresolved=smoothstep(.16,2.6,footprint);
    float stretch=(.0084+.018*scatter+.013*unresolved)*lamps*(.70+.62*abs(slope.y)+.30*abs(chop));
    vec2 rise=vec2(offset.x*.12,stretch);
    float smearLod=1.35+scatter+1.1*unresolved;
    vec3 up=textureLod(mirroredCity,ray+rise,smearLod).rgb;
    vec3 down=textureLod(mirroredCity,ray-rise*vec2(.32,1.42),smearLod).rgb;
    vec3 smear=mix((up+down+crisp)/3.,max(crisp,max(up,down)),.66);
    reflection=mix(reflection,smear,.56*lamps);
    crisp=mix(crisp,max(crisp,smear),.42*lamps);
  }
  float incidence=observer.y/length(vec2(observer.y,distanceToEye));
  float fresnel=.022+.978*pow(1.-incidence,5.);
  float sparkle=fine+.038*(swell*broad+chop*detail);
  // Reuse the advected current and swell for olive and slate channels.
  vec3 deep=vec3(.028,.126,.148)+vec3(.53,.73,.79)*film.r;
  deep+=vec3(.022,.026,-.037)*(swell+currents.x);
  vec3 surface=mix(deep,reflection,.31+.36*fresnel)+sparkle*.54;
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
    // Meet the sky's own colour at the horizon, so no seam shows from above.
    float line=camera.w-camera.z*tan(observer.w);
    vec3 rim=textureLod(scene,vec2(uv.x,line+.006),3.).rgb;
    rim+=(1.-sun.z)*(.28*max(rim-.22,vec3(0.))+.19*max(rim-.2,vec3(0.)));
    water=mix(water,rim,exp(-down/length(direction)*mix(60.,24.,smoothstep(60.,320.,observer.y))));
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
  float coastHeight=observer.y-near.y;
  float waterDepth=1.-near.x*down/max(.0001,coastHeight);
  if(down>0. && (cityBase>0. || textureLod(cityDepth,pos,0.).r>waterDepth)){
    vec2 axis=vec2(-cos(camera.x),sin(camera.x));
    vec2 direction=axis*forward+vec2(axis.y,-axis.x)*ray.x;
    color=vec4(river(direction,down,forward,coastHeight),1.);
    return;
  }
  vec3 col=textureGrad(scene,pos,across,upward).rgb;
  if(sun.z==1.){color=vec4(col,1.);return;}
  vec3 nearLight=textureLod(scene,pos,2.3).rgb;
  vec3 halo=textureLod(scene,pos,4.).rgb;
  float dusk=1.-sun.z;
  col+=dusk*(.28*max(nearLight-.22,vec3(0))+.19*max(halo-.2,vec3(0)));
  color=vec4(col,1.);
}`;function it(e){let t=e.reduce((e,t)=>e+t.length/12,0),n=new ArrayBuffer(t*32),r=new Float32Array(n),i=new Int16Array(n),a=new Uint16Array(n),o=new Uint8Array(n),s=0;for(let t of e)for(let e=0;e<t.length;e+=12,s++){let n=s*8,c=s*16;r[n]=t[e],r[n+1]=t[e+1],r[n+2]=t[e+2],r[n+3]=t[e+3],r[n+4]=t[e+4];let l=t[e+5]/(2*Math.PI);i[c+10]=Math.round((l-Math.round(l))*65534),o[s*32+22]=t[e+6],o[s*32+23]=Math.max(0,Math.min(255,Math.round(t[e+9]*255))),a[c+12]=Math.round(Math.max(0,t[e+7])*512),a[c+13]=t[e+8],a[c+14]=Math.max(0,Math.min(65535,Math.round(t[e+10]*256))),a[c+15]=Math.max(0,Math.min(65535,Math.round(t[e+11]*256)))}return n}var at=32/4;function ot(e,t=128,n,r=!1){let i=[],a=new Uint32Array(e),o=new Float32Array(e),s=a.length/(3*at),c=[t,t*4,t*64],l=new Uint32Array(s),u=new Map,d=[],f=[];for(let e=0;e<s;e++){let r=e*3*at,a=r+at,s=a+at,p=Math.min(o[r],o[a],o[s]),m=Math.max(o[r],o[a],o[s]),h=Math.min(o[r+2],o[a+2],o[s+2]),g=Math.max(o[r+2],o[a+2],o[s+2]),_=Math.max(o[r+1],o[a+1],o[s+1]),v=Math.max(m-p,g-h),y=v<t*.6?0:v<t*2.4?1:2,b=c[y],x=_<22?0:_<80?1:2,S=(n?.[e]??0)*2**26+((y*4+x)*1024+Math.floor((h+g)/2/b)+512)*1024+Math.floor((p+m)/2/b)+512,C=u.get(S);C===void 0&&(u.set(S,C=d.length),d.push(S),f.push(0),n&&i.push(n[e]??0)),l[e]=C,f[C]++}let p=d.map((e,t)=>t).sort((e,t)=>d[e]-d[t]),m=new Uint32Array(d.length),h=new Uint32Array(d.length),g=new Int32Array(d.length),_=new Int32Array(d.length),v=0;p.forEach((e,t)=>{m[e]=t,h[e]=v,g[t]=3*v,_[t]=3*f[e],v+=f[e]});let y=r?a:new Uint32Array(a.length),b=new Float32Array(6*d.length);for(let e=0;e<b.length;e++)b[e]=e%6<3?1/0:-1/0;for(let e=0;e<s;e++){let t=e*3*at,n=h[l[e]]++*3*at,i=m[l[e]]*6;if(r)l[e]=n/(3*at);else for(let e=0;e<3*at;e++)y[n+e]=a[t+e];for(let e=0;e<3;e++)for(let n=0;n<3;n++){let r=o[t+e*at+n];r<b[i+n]&&(b[i+n]=r),r>b[i+3+n]&&(b[i+3+n]=r)}}if(r){let e=3*at,t=new Uint32Array(e);for(let n=0;n<s;n++){if(l[n]===n)continue;t.set(a.subarray(n*e,(n+1)*e));let r=n;do{let n=l[r];l[r]=r;for(let r=0;r<e;r++){let i=y[n*e+r];y[n*e+r]=t[r],t[r]=i}r=n}while(r!==n)}}return{data:y,boxes:b,first:g,count:_,groups:n?p.map(e=>i[e]):void 0}}function st(e,t=!1){let n=new Uint8Array(e),r=n.length/96,i=Array(r),a=0;for(let e=0;e<r;e++){let t=n[e*3*32+22],r=t<4||t===11||t===14;i[e]=+!!r,r||(a+=3)}return{...ot(e,128,i,t),split:a}}function ct(e,t,n){let{starts:r,counts:i}=e,a=0;for(;a<r.length&&r[a]+i[a]<=t;)a++;let o=a;for(;o<r.length&&r[o]<n;)o++;if(a===o)return;let s=r[o-1]+i[o-1],c=r[a],l=i[a],u=i[o-1],d=Math.max(0,t-c),f=Math.max(0,s-n);return r[a]+=d,i[a]-=d,i[o-1]-=f,{i:a,n:o-a,restore(){r[a]=c,i[a]=l,i[o-1]=u}}}function lt(e,t,n,r=0,i=[0,0,1,1]){let[a,o,s,c]=e,l=-Math.cos(a),u=Math.sin(a),d=Math.cos(t[3]),f=Math.sin(t[3]),p=[l*d,f,u*d],m=[.5*p[0]+o*u,.5*p[1],.5*p[2]-o*l],h=[-l*f,d,-u*f].map((e,t)=>(c*p[t]+s*e-r*p[t])/(1-r)),[g,_,v,y]=i,b=new Float64Array(20),x=(e,n,r=0)=>{let i=Math.hypot(...n);for(let t=0;t<3;t++)b[4*e+t]=n[t]/i;b[4*e+3]=(-n[0]*t[0]-n[1]*t[1]-n[2]*t[2]-r)/i+.1};return x(0,p,n),x(1,m.map((e,t)=>e-g*p[t])),x(2,m.map((e,t)=>(g+v)*p[t]-e)),x(3,h.map((e,t)=>e-_*p[t])),x(4,h.map((e,t)=>(_+y)*p[t]-e)),b}function ut(e,[t,n,r],[i,a]){let o=-Math.cos(e[1]),s=Math.sin(e[1]),c=e[0]*Math.PI/180,l=new Float64Array(16),u=[s,0,-o],d=[-o*Math.sin(c),Math.cos(c),-s*Math.sin(c)];return[u,u,d,d].forEach((e,o)=>{let s=o%2?-1:1;for(let t=0;t<3;t++)l[4*o+t]=s*e[t];l[4*o+3]=(o<2?i:a)-s*(e[0]*t+e[1]*n+e[2]*r)+.1}),l}function dt(e,t,n,r,i,a,o){for(let s=0;s<e.length;s+=4)if(e[s]*(e[s]>0?i:t)+e[s+1]*(e[s+1]>0?a:n)+e[s+2]*(e[s+2]>0?o:r)+e[s+3]<0)return!1;return!0}var ft=4,pt=-1950,mt=-350,ht=1040,gt=800,_t=545,vt=3300,yt=.0022;function bt(e,t,n){let r=ht*2,i=gt*2,a=ft/2,o=new Float32Array(r*i),s=new Uint8Array(r*i);function c(e,t,n,a,o,s,c){let l=(n-e)*(s-t)-(o-e)*(a-t);if(Math.abs(l)<1e-6)return;let u=Math.max(0,Math.ceil(Math.min(t,a,s)-.5)),d=Math.min(i-1,Math.floor(Math.max(t,a,s)-.5)),f=Math.max(0,Math.ceil(Math.min(e,n,o)-.5)),p=Math.min(r-1,Math.floor(Math.max(e,n,o)-.5));for(let i=u;i<=d;i++)for(let u=f;u<=p;u++){let d=u+.5-e,f=i+.5-t,p=((n-e)*f-d*(a-t))/l,m=(d*(s-t)-(o-e)*f)/l;p>=0&&m>=0&&p+m<=1&&c(i*r+u,p,m)}}for(let n=0;n<e.length;n+=3*t){let r=n,i=n+t,s=i+t,l=t=>(e[t]-pt)/a,u=t=>(e[t+2]-mt)/a;c(l(r),u(r),l(i),u(i),l(s),u(s),(t,n,a)=>{let c=e[r+1]+a*(e[i+1]-e[r+1])+n*(e[s+1]-e[r+1]);c>o[t]&&(o[t]=c)})}for(let[e,t]of n)for(let n=0;n<t.length;n+=3){let r=n=>(e[2*t[n]]/10-pt)/a,i=n=>(e[2*t[n]+1]/10-mt)/a;c(r(n),i(n),r(n+1),i(n+1),r(n+2),i(n+2),e=>{s[e]=1})}let l=new Float32Array(ht*gt),u=new Uint8Array(ht*gt);for(let e=0;e<gt;e++)for(let t=0;t<ht;t++){let n=e*2*r+t*2,i=e*ht+t;l[i]=Math.min(o[n],o[n+1],o[n+r],o[n+r+1]),u[i]=s[n]&s[n+1]&s[n+r]&s[n+r+1]}for(let e of[l,u])for(let[t,n,r,i]of[[1,ht,ht,gt],[ht,gt,1,ht]])for(let a=0;a<i;a++){let i=0,o=e[a*r];for(let s=0,c=a*r;s<n;s++,c+=t){let r=s+1<n?e[c+t]:0;e[c]=Math.min(i,o,r),i=o,o=r}}return{solid:l,dry:u}}function xt({solid:e,dry:t}){let n=new Float32Array,r=new Float64Array,i=[0,0,0,0],a=0,o=0,s=0,c=0,l=1;return{look(u,d,f){i=d,s=0;let[p,m,h,g]=u,_=Math.cos(i[3]),v=Math.sin(i[3]),y=1/0,b=-1/0,x=0,S=1/0;for(let e of[0,.5,1])for(let t of[0,1]){let n=(e-.5)/m,r=(t-g)/h,i=_-r*v,a=Math.hypot(n,i);if(i<.12)return!0;y=Math.min(y,Math.atan2(n,i)),b=Math.max(b,Math.atan2(n,i)),x=Math.max(x,a),S=Math.min(S,(v+r*_)/a)}a=p,o=y,s=Math.ceil((b-y)/yt),l=(b-y)/s;let C=[];for(let e=Math.max(3,f*x*1.02);e<vt;e+=Math.max(ft,e*.012))C.push(e);r=Float64Array.from(C),c=r.length,n.length<(s+1)*c&&(n=new Float32Array((s+1)*c));let w=!1;for(let a=0;a<=s;a++){let s=o+a*l,u=-Math.cos(p+s),d=Math.sin(p+s),f=a*c,m=-1/0,h=0;for(;h<c;h++){let a=r[h],o=Math.floor((i[0]+u*a-pt)/ft),s=Math.floor((i[2]+d*a-mt)/ft),c=o>=0&&s>=0&&o<ht&&s<gt,l=s*ht+o,p=c?e[l]:0;if(p){let e=(p-i[1])/a;e>m&&(m=e)}else!w&&-i[1]/a>m&&-i[1]/a>S-.01&&!(c&&t[l])&&(w=!0);if(n[f+h]=m,m*a>_t-i[1]&&m>0){h++;break}}for(;h<c;h++)n[f+h]=m;m<-i[1]/vt&&S<0&&(w=!0)}return w},hides(e,t,u,d,f){if(!s)return!1;let p=Math.hypot(Math.max(e-i[0],0,i[0]-u),Math.max(t-i[2],0,i[2]-f));if(p<=r[0])return!1;let m=Math.sin(a),h=Math.cos(a),g=(e,t)=>Math.atan2(e*m+t*h,t*m-e*h),_=g((e+u)/2-i[0],(t+f)/2-i[2]),v=0,y=0,b=0;for(let n=0;n<4;n++){let r=(n&1?u:e)-i[0],a=(n&2?f:t)-i[2],o=g(r,a)-_;o>Math.PI&&(o-=2*Math.PI),o<-Math.PI&&(o+=2*Math.PI),v=Math.min(v,o),y=Math.max(y,o),b=Math.max(b,Math.hypot(r,a))}let x=Math.max(0,Math.floor((_+v-o)/l)),S=Math.min(s,Math.ceil((_+y-o)/l));if(x>S)return!1;let C=(d-i[1])/(d>i[1]?p:b),w=0,T=c-1;for(;w<T;){let e=w+T+1>>1;r[e]<=p?w=e:T=e-1}for(let e=x;e<=S;e++)if(n[e*c+w]<C)return!1;return!0}}}function St(e){let t=xt(e),n=lt([0,1,1,.5],[0,0,0,0],1),r=!0;return{sees:(e,r,i,a,o,s)=>dt(n,e,r,i,a,o,s)&&!t.hides(e,i,a,o,s),get river(){return r},aim(e,i,a,o){n=lt(e,i,a,o),r=t.look(e,i,a)||o>0},select({boxes:e,first:r,count:i},a=n,o=!0,s,c){let l=[],u=[];for(let n=0,d=0;n<r.length;n++,d+=6){if(c?.(n))continue;let f=e[d],p=e[d+2],m=e[d+3],h=e[d+5],g=e[d+1],_=e[d+4];if(s!==void 0&&([g,_]=[-Math.max(0,_),g>0?-g:s]),!dt(a,f,g,p,m,_,h)||o&&t.hides(f,p,m,_,h))continue;let v=l.length-1;v>=0&&l[v]+u[v]===r[n]?u[v]+=i[n]:(l.push(r[n]),u.push(i[n]))}return{starts:Int32Array.from(l),counts:Int32Array.from(u)}}}}function Ct([e,t,,n,,r],i,a,o,s){if(a>(e===1015862?445:e===1036156?321:t+2.4)+1.8)return!1;let c=0,l=!1;for(let e of r){for(let t=c;t<e;t++){let r=t+1===e?c:t+1,a=n[2*t]/10,u=n[2*t+1]/10,d=n[2*r]/10,f=n[2*r+1]/10;u>o!=f>o&&i<a+(o-u)*(d-a)/(f-u)&&(l=!l);let p=d-a,m=f-u,h=Math.max(0,Math.min(1,((i-a)*p+(o-u)*m)/(p*p+m*m||1)));if((i-a-p*h)**2+(o-u-m*h)**2<s*s)return!0}c=e}return l}var wt=`#version 300 es
layout(location=0) in vec3 pos;
layout(location=1) in vec3 tint;
out vec3 color;
${Le}
void main(){
  vec3 p=projectPoint(pos);
  gl_Position=vec4(p.xy*2.-p.z,p.z-2.*near.x,p.z);
  color=tint;
}`,Tt=`#version 300 es
precision highp float;
uniform sampler2D sceneDepth;
uniform vec2 size;
uniform float day;
in vec3 color;
out vec4 result;
void main(){
  if(gl_FragCoord.z>texture(sceneDepth,gl_FragCoord.xy/size).r+.000001)discard;
  result=vec4(color*(.34+.66*day),1.);
}`;function Et(e,t,n){let r,i=null,a=null,o=new Float32Array,s=[4,7].map(e=>Array.from({length:e},(t,n)=>{let r=n*Math.PI*2/e;return[Math.cos(r),Math.sin(r)]})),c=new Float32Array(24),l=[[0,1,5,4,.8],[2,3,7,6,.96],[0,2,6,4,.72],[1,3,7,5,.9],[4,5,7,6,1]],u=[0,1,3,0,3,2],d=[0,1,2,0,2,3],f=6*834,p=[8933431,14987658,12089681,6635568,13670518],m=[2693912,5583906,1644575,9859145,7828074],h=[1581618,4603964,2373710,2302758],g=[2440017,9649707,4351828,11633748,2895415,14932413];return(_,v,y,b,x,S,C)=>{if(_[1]>95)return!1;let w=0,T=C>=7&&C<10||C>=11.5&&C<14||C>=16&&C<19,E=T?14:C>=22||C<6?22:15;function D(e,t,n,r,i){o[w++]=e,o[w++]=t,o[w++]=n,o[w++]=(r>>16)*i,o[w++]=(r>>8&255)*i,o[w++]=(r&255)*i}let O=0,k=0;cellsLoop:for(let{routes:e}of S)for(let[t,r,i,a,v,y]of e){if(Math.min(t,i)>_[0]+125||Math.max(t,i)<_[0]-125||Math.min(r,a)>_[2]+125||Math.max(r,a)<_[2]-125)continue;let e=Math.hypot(i-t,a-r);if(Math.hypot(_[0]-(t+i)/2,_[2]-(r+a)/2)>125+e/2)continue;let x=(i-t)/e,S=(a-r)/e;for(let C=0;C<Math.min(8,Math.ceil(e/(r<=1350?E:16)));C++){let E=Math.abs(Math.round(t*3+r*9+C*71)),A=E%2?1:-1,j=C===0&&r>1350&&v>=7,M=r<=1350&&C%4==1&&T&&E%3!=0,N=M?Math.abs(Math.round(t*3+r*9+(C-1)*71)):E,P=1.1+N%6*.075,F=(b*(j?6:P*.5)/e+N*.133)%1,I=j?y?1-F:F:1-Math.abs(F-.5)*2,L=j?(y?-1:1)*v*.23:(M?-A:A)*(v*.5+(M?2.38:1.65)+N%3*.06),R=t+(i-t)*I+S*L,z=r+(a-r)*I-x*L,B=Math.hypot(R-_[0],z-_[2]);if(B>135)continue;if(O++>=72)break cellsLoop;let V=j?2.5:.65;if(!n(R-V,2.6,z-V,R+V,4.6,z+V))continue;if(k++>=48)break cellsLoop;if(w+f>o.length){let e=new Float32Array(Math.max(2*f,o.length*2));e.set(o),o=e}let H=r<=1350?2.42:2.67,U=j?1:.9+E%13*.014;function W(e,t,n,r,i,a,o){for(let o=0;o<8;o++){let s=e+((o&1)-.5)*r,l=n+((o>>1&1)-.5)*a;c[3*o]=R+x*s+S*l,c[3*o+1]=H+U*(t+((o>>2)-.5)*i),c[3*o+2]=z+S*s-x*l}for(let e of l)for(let t of d){let n=3*e[t];D(c[n],c[n+1],c[n+2],o,e[4]/255)}}if(j){W(0,.53,0,4.4,.77,1.83,E%3?3752530:15378723),W(0,1.14,0,2.59,.62,1.61,3425369);for(let e of[-1,1])for(let t of[-1,1])W(e*1.44,.32,t*.87,.61,.62,.22,1513500)}else{let e=B<38,t=s[+!!e],n=F<.5?1:-1,r=b*P*4.52+E,i=.018*Math.cos(2*r),a=.265*Math.sin(r)*n,o=g[Math.floor(E/5)%g.length],c=h[E%4],l=p[E%5],d=m[Math.floor(E/7)%m.length],f=.85+E%8*.045;function _(e,n,r,i,a,o,s,c,l){for(let d=0;d<t.length;d++)for(let p of u){let u=t[(d+p%2)%t.length],m=(p>1?c:s)*f,h=(p>1?i:e)+u[0]*m*.78,g=(p>1?o:r)+u[1]*m;D(R+h*x+g*S,H+U*(p>1?a:n),z+h*S-g*x,l,(.81+.18*u[0])/255)}}let v=.042*n;_(0,.76+i,0,v,1.32+i,0,.18,.237,o),_(v,1.32+i,0,v,1.47+i,0,.237,.082,o),_(v,1.47+i,0,v*1.6,1.64+i,0,.074,.112,l),_(v*1.6,1.64+i,0,v,1.76+i,0,.115,.044,d),e&&(_(v,1.76+i,0,v,1.774+i,0,.044,0,d),E%3==0&&W(-.15*n,1.15+i,0,.18,.416,.32,2501688),E%4==0&&W(v,1.446+i,0,.212,.079,.295,10045483));for(let t of[-1,1]){let s=a*t,u=.093*t*f,d=Math.max(0,Math.cos(r)*t),p=.12*d,m=s*.49+n*(.043+.13*d);_(0,.86+i,u,m,.46+p*.31,u,.104,.078,c),_(m,.46+p*.31,u,s,.077+p,u,.078,.056,c),W(s+.048*n,.052+p,u,.26,.105,.125,1646118);let h=v-s*.45-.066*n,g=v-s*.81+.071*n;_(v,1.35+i,u*2,h,1.075+i,u*2.46,.083,.065,o),_(h,1.075+i,u*2.46,g,.86+i+p*.4,u*2.38,.065,.049,o),e&&_(g,.86+i+p*.4,u*2.38,g,.76+i+p*.4,u*2.38,.049,.035,l)}}}}if(!w)return O>0;if(!r){r=t(wt,Tt),i=e.createVertexArray(),a=e.createBuffer(),e.bindVertexArray(i),e.bindBuffer(e.ARRAY_BUFFER,a);for(let t of[0,1])e.enableVertexAttribArray(t),e.vertexAttribPointer(t,3,e.FLOAT,!1,24,t*12)}return e.useProgram(r),e.bindVertexArray(i),e.bindBuffer(e.ARRAY_BUFFER,a),e.bufferData(e.ARRAY_BUFFER,o,e.STREAM_DRAW,0,w),e.uniform4fv(e.getUniformLocation(r,`camera`),v),e.uniform4fv(e.getUniformLocation(r,`observer`),_),e.uniform2fv(e.getUniformLocation(r,`near`),y),e.uniform1f(e.getUniformLocation(r,`day`),x),e.uniform1i(e.getUniformLocation(r,`sceneDepth`),6),e.uniform2f(e.getUniformLocation(r,`size`),e.canvas.width,e.canvas.height),e.clear(e.DEPTH_BUFFER_BIT),e.enable(e.DEPTH_TEST),e.drawArrays(e.TRIANGLES,0,w/6),e.disable(e.DEPTH_TEST),e.bindVertexArray(null),!0}}var Dt=`#version 300 es
layout(location=0) in vec3 pos;
layout(location=1) in vec2 metres;
layout(location=2) in vec3 surface;
out vec2 uv;
out vec3 material;
out vec3 world;
${Le}
void main(){
  vec3 p=projectPoint(pos);
  gl_Position=vec4(p.xy*2.-p.z,p.z-2.*near.x,p.z);
  uv=metres;material=surface;world=pos;
}`,Ot=`#version 300 es
precision highp float;
in vec2 uv;
in vec3 world,material;
uniform vec4 observer,sun;
out vec4 color;
float hash(vec2 v){return fract(sin(dot(v,vec2(22.3,68.4)))*4924.7);}
void main(){
  int k=int(material.x+.5);
  float id=material.y,day=sun.z,n=hash(vec2(id,9.)),haze=length(observer.xyz-world);
  float glow=0.;
  vec3 c=vec3(.62,.61,.59);
  if(k==1)c=vec3(.31,.45,.22)+.034*sin(uv.x*.031+uv.y*.083)*sin(uv.y*.024);
  if(k==2)c=vec3(.18,.35,.42)+.035*sin(uv.y*4.+sin(uv.x*.5));
  if(k>=3&&k<=5){
    vec3 wall=k==3?mix(vec3(.47,.29,.23),vec3(.76,.69,.56),n):
      k==4?mix(vec3(.46,.45,.43),vec3(.75,.74,.71),n):vec3(.24,.32,.39);
    vec2 bay=vec2(uv.x/(k==5?1.7:2.25),(uv.y-2.5)/(k==5?3.95:3.28));
    vec2 f=abs(fract(bay)-.5);
    float room=hash(floor(bay)+id);
    vec3 glass=mix(vec3(.1,.15,.19),vec3(.5,.64,.76),clamp(.18+world.y*.0025+.14*room,0.,1.));
    vec2 edge=(k==5?vec2(.47,.46):vec2(.29,.34))-f;
    // Integrate the edges across the pixel footprint to calm window
    // shimmer on receding walls, including the larger lobby windows.
    vec2 aa=clamp(.5*fwidth(bay),vec2(.012),vec2(.5));
    if(uv.y<6.)edge=vec2(.46,.4)-f;
    vec2 coverage=smoothstep(-aa,aa,edge);
    float pane=coverage.x*coverage.y;
    c=mix(wall,glass,pane);
    glow=pane*step(.71,room)*(.35+.6*n)*(1.-day);
    c=mix(c,mix(wall,glass,.35),smoothstep(360.,920.,haze));
    c*=.61+.39*smoothstep(2.,35.,world.y);
  }
  if(k==6)c=mix(vec3(.38,.39,.4),vec3(.66,.63,.58),n);
  if(k==7)c=vec3(.76,.67,.52);
  if(k==8)c=vec3(.67,.66,.64)-.08*step(.98,fract(uv.x*.57));
  if(k==9)c=abs(uv.y)<.075&&fract(uv.x/6.)<.52?vec3(.85,.72,.43):vec3(.26,.27,.28);
  if(k==10)c=vec3(.27,.29,.28)*(.8+.32*smoothstep(0.,.08,uv.x));
  if(k==11){c=mix(vec3(.95,.84,.59),vec3(.56,.58,.58),day);glow=1.-day;}
  if(k==12)c=vec3(.22,.23,.21);
  if(k==13)c=fract(uv.y*.82)<.55?vec3(.83,.82,.76):vec3(.26,.27,.28);
  if(k==16)c=vec3(.37,.44,.49);
  if(k==17){
    // Proxy coverage is controlled per source cell before submission.
    c=vec3(.40,.46,.51);
  }
  if(k==14)c=vec3(.26,.21,.15);
  if(k==15)c=mix(vec3(.14,.29,.12),vec3(.39,.51,.19),n);
  if(k==18)c=vec3(.06,.37,.68);
  if(k==19)c=vec3(.10,.22,.20);
  if(k==20){c=vec3(.17,.67,.38);glow=.25*(1.-day);}
  if(k==21){
    // Enameled curb regulation placard, with arrows below the red header.
    vec2 p=vec2(uv.x/.38,(uv.y-4.65)/.56);
    c=vec3(.88,.87,.79);
    if(p.y>.73||abs(p.y-.20)<.018)c=vec3(.73,.08,.06);
    if(abs(p.x-.5)<.39&&p.y>.32&&p.y<.68&&fract(p.y*12.)<.41)c=vec3(.13,.2,.18);
  }
  if(k==22){
    vec2 p=vec2(uv.x-.33,uv.y-5.61);
    float rim=max(abs(p.x),abs(p.y));
    c=rim>.27?vec3(.91,.57,.075):vec3(.06,.065,.07);
    float fingers=step(.54,fract((p.x+.14)*16.));
    bool palm=abs(p.x)<.116&&p.y>-.154&&p.y<.05+.136*fingers;
    if(palm||length(p-vec2(.13,.0))<.06){c=vec3(1.,.29,.06);glow=.37;}
  }
  if(k==23)c=vec3(.80,.46,.055);
  if(k==24){
    float rib=smoothstep(.53,.85,fract(uv.x*15.));
    c=uv.y>3.51||uv.y<2.77?vec3(.09,.12,.12):mix(vec3(.06,.11,.10),vec3(.16,.25,.20),rib);
  }
  float shade=material.z;
  if(k>=3&&k<=5){
    vec3 normal=normalize(cross(dFdx(world),dFdy(world)));
    shade*=.78+.35*max(0.,dot(normal,vec3(cos(sun.y),.0,sin(sun.y))));
  }
  c*=shade*mix(vec3(.19,.23,.34),vec3(1.,.99,.98),day);
  c+=glow*vec3(1.,.74,.42);
  vec3 mist=mix(vec3(.056,.095,.16),vec3(.70,.79,.87),day);
  float fog=.66*smoothstep(700.,2250.,haze)+.34*smoothstep(2100.,5400.,haze);
  mist=mix(mist,mix(vec3(.045,.065,.115),vec3(.59,.71,.78),day),smoothstep(3000.,8200.,haze));
  color=vec4(mix(c,mist,fog),1.);
}`,kt=[Dt,Ot];function At(e,t,r,i,a,o=1/0){let s,c,l=Et(e,t,r.sees),u=e.getExtension(`WEBGL_multi_draw`);function d({mesh:{data:n,...r},proxies:i,routes:a,buildings:o}){s??=t(Dt,Ot);let c=e.createVertexArray(),l=e.createBuffer();e.bindVertexArray(c),e.bindBuffer(e.ARRAY_BUFFER,l),e.bufferData(e.ARRAY_BUFFER,n,e.STATIC_DRAW);for(let[t,n,r]of[[0,3,0],[1,2,12],[2,3,20]])e.enableVertexAttribArray(t),e.vertexAttribPointer(t,n,e.FLOAT,!1,32,r);e.bindVertexArray(null);let u=new Map;for(let e of o){let t=e[3],n=1/0,r=-1/0,i=1/0,a=-1/0;for(let e=0;e<t.length;e+=2)n=Math.min(n,t[e]),r=Math.max(r,t[e]),i=Math.min(i,t[e+1]),a=Math.max(a,t[e+1]);for(let t=Math.floor(n/40);t<=r/40;t++)for(let n=Math.floor(i/40);n<=a/40;n++){let r=t*2048+n;u.has(r)||u.set(r,[]),u.get(r).push(e)}}return{mesh:r,proxies:i,vao:c,routes:a,grid:u,bytes:n.byteLength,dispose(){e.deleteBuffer(l),e.deleteVertexArray(c)}}}let p=new Map,m=new Map,h=new Map,g,_=new Set,v=``,y=new Set,b=!1;function x(){b||(b=!0,requestAnimationFrame(()=>{b=!1,i()}))}let S=!1;function C(){S=!0,y.clear(),c?.terminate();for(let e of h.values())e(void 0)}async function w(t){try{await a(async()=>{if(S||!y.has(t)||e.isContextLost())return;let r=await fetch(`/assets/scenes/island/`+t+`.json`);if(!r.ok)throw Error(t);let i=await r.json();if(!y.has(t))return;c||(c=new Worker(new URL(`/assets/js/dist/assets/island-worker-B97LtUVP.js`,``+import.meta.url),{type:`module`}),c.onmessage=({data:e})=>h.get(e.key)?.(e),c.onerror=()=>{n?.mark(`tile worker error`);for(let e of h.values())e(void 0);c?.terminate(),c=void 0});let a=await new Promise(e=>{h.set(t,e),c.postMessage({cell:i,key:t})});if(a&&y.has(t)&&!e.isContextLost()){let e=a.mesh.data.byteLength;for(let t of p.values())e+=t.bytes;n?.mark(`tile mesh`,{key:t,bytes:a.mesh.data.byteLength,totalIfLoaded:e,accepted:e<=o}),e<=o&&(p.set(t,d(a)),x())}})}catch{console.warn(`Could not load Manhattan tile`,t)}finally{h.delete(t),m.delete(t)}}let T=(e,t)=>Math.floor(e/640)+`_`+Math.floor(t/640);async function E(e){let[t,,n]=e,r=e===f?``:T(t,n);if(S||r===v)return;v=r;let i=Math.floor(t/640),a=Math.floor(n/640);if(y=new Set,r&&y.add(`horizon`),r)for(let e=0;e<=(Number.isFinite(o)?1:2);e++)for(let t=-e;t<=e;t++)for(let n=-e;n<=e;n++)y.add(i+t+`_`+(a+n));for(let[e,t]of p)y.has(e)||(t.dispose(),p.delete(e));if(!r){c?.terminate(),c=void 0;for(let e of h.values())e(void 0);return}try{_=await(g??=fetch(`/assets/scenes/island/index.json`).then(async e=>new Set(await e.json())));for(let e of y)(_.has(e)||e===`horizon`)&&!p.has(e)&&!m.has(e)&&m.set(e,w(e));await Promise.all(m.values())}catch{g=void 0,console.warn(`Island unavailable`)}}function D(e,t,n,r=2.6){let i=T(e,n);if(n>1500&&t<480&&_.has(i)&&!p.has(i))return!0;for(let{grid:i}of p.values())for(let a=Math.floor((e-r)/40);a<=(e+r)/40;a++)for(let o=Math.floor((n-r)/40);o<=(n+r)/40;o++)if(i.get(a*2048+o)?.some(i=>Ct(i,e,t,n,r)))return!0;return!1}function O(t,n,i,a){if(!(!s||!p.size)){e.useProgram(s),e.uniform4fv(e.getUniformLocation(s,`camera`),t),e.uniform4fv(e.getUniformLocation(s,`observer`),n),e.uniform2fv(e.getUniformLocation(s,`near`),i),e.uniform4fv(e.getUniformLocation(s,`sun`),a);for(let{mesh:t,proxies:n,vao:i}of p.values()){let a=n?e=>!!n[e]&&p.has(n[e]):void 0,{starts:o,counts:s}=r.select(t,void 0,!0,void 0,a);o.length&&(e.bindVertexArray(i),u?u.multiDrawArraysWEBGL(e.TRIANGLES,o,0,s,0,o.length):o.forEach((t,n)=>e.drawArrays(e.TRIANGLES,t,s[n])))}e.bindVertexArray(null)}}return{draw:O,hit:D,prefetch:E,dispose:C,life:(e,t,n,r,i,a)=>l(e,t,n,r,i,p.values(),a)}}var jt=`#version 300 es
layout(location=0) in vec3 pos;
layout(location=1) in vec2 texcoord;
out vec2 uv;
${Le}
void main(){
  vec3 p=projectPoint(pos);
  gl_Position=vec4(p.xy*2.-p.z,p.z-2.*near.x,p.z);
  uv=texcoord;
}`,Mt=`#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D atlas;
uniform float daylight;
out vec4 color;
void main(){
  vec3 c=texture(atlas,uv).rgb;
  float glow=smoothstep(.48,.98,c.r);
  color=vec4(c*mix(.27+.67*glow,.85,daylight),1.);
}`;function Nt(e,t,n){let r=/COFFEE|CAF[EÉ]|BAK|CREAM|TEA |BAGEL|ESPRESSO|PASTRY|DONUT/.test(t),i=/PIZZA|TRATTORIA|OSTERIA/.test(t),a=/MART|MARKET|DELI|GROCERY|ELEVEN|FOODS/.test(t),o=i?`#722a21`:r?`#174243`:[`#24403d`,`#3d2b29`,`#1c2834`,`#5f2720`,`#222324`][n%5],s=(t,n,r,i,a)=>{e.fillStyle=a,e.fillRect(t,n,r,i)};s(0,0,512,256,o),s(6,4,500,2,`#ae8962`),s(6,49,500,2,`#ae8962`),e.textAlign=`center`,e.fillStyle=`#ffe7c3`,e.font=r?`italic bold 30px Georgia`:i?`bold 24px Georgia`:n%2?`bold 26px Georgia`:`bold 24px Arial`,e.fillText(t,256,36,456);for(let t=0;t<5;t++){let c=13+98*t,l=t===2?181:148;s(c-3,65,94,l+6,`#111517`);let u=e.createLinearGradient(c,65,c+72,215);if(u.addColorStop(0,`#546069`),u.addColorStop(.42,`#272629`),u.addColorStop(1,`#161819`),e.fillStyle=u,e.fillRect(c,68,88,l),r){s(c,153,88,62,`#654537`);for(let e=0;e<5;e++)s(c+e*18,158,2,55,`#95694d`);if(s(c,151,88,5,`#e9d4a7`),t%2){s(c+6,116,76,34,`#1a2220`);for(let e=0;e<5;e++)s(c+12,121+e*5,32+e%3*9,1,`#dfcfac`)}else{s(c+7,133,72,17,`#a6b1b0`);for(let e=0;e<5;e++)s(c+10+e*14,140,10,9,`#d5ab70`)}}else if(!a&&(i||n%3)){s(c,138,88,50,`#553027`);for(let e=0;e<4;e++)s(c+e*22,141,1,43,`#2d1c18`);s(c+4,167,80,5,`#cb985c`),s(c+42,171,4,46,`#171313`);for(let e of[10,66])s(c+e,159,13,44,`#241f1c`),s(c+e+2,161,9,12,`#946b49`);s(c+41,153,6,14,`#ebd9ac`),s(c+43,149,2,5,`#fff6cf`)}else for(let e=0;e<3;e++){let t=146+e*26;s(c,t,88,3,`#654937`);for(let r=0;r<8;r++)s(c+4+r*10,t-7-(n+r*e)%9,6,8,r%3?`#644836`:`#b38752`)}let d=e.createRadialGradient(c+44,110,1,c+44,110,53);d.addColorStop(0,`#ffd89599`),d.addColorStop(1,`#f6973400`),e.fillStyle=d,e.fillRect(c,68,88,100),s(c+43,68,2,38,`#181614`),s(c+34,105,20,5,`#fff0bd`);let f=e.createLinearGradient(c,68,c+20,195);f.addColorStop(0,`#10151dbb`),f.addColorStop(.2,`#bad9ef42`),f.addColorStop(1,`#bad9ef00`),e.fillStyle=f,e.fillRect(c,68,88,126),s(c,85,88,4,`#181818`),s(c,68,3,l,`#a4acb05e`);let p=(n+t*37)%42;if(s(c+p,89,19,115,`#a7bdcb19`),s(c+p+20,89,3,115,`#c5ddf42b`),s(c+2,69,84,7,`#00000055`),s(c+84,89,4,116,`#080e18aa`),t===2){s(c+9,108,25,33,`#d4c9b3`);for(let e=0;e<4;e++)s(c+12,113+e*6,18-e%2*6,2,`#403c35`);s(c+53,121,29,14,`#132425`),e.font=`bold 10px Arial`,e.fillStyle=`#faab77`,e.fillText(`OPEN`,c+67,132,26)}else!r&&n%3==1&&(s(c+9,94,66,41,`#9a4e31`),e.font=`bold 15px Georgia`,e.fillStyle=`#fff3dc`,e.fillText(a?`FRESH`:`LUNCH`,c+42,120,62));t===2?(s(c,207,88,42,o),s(c+72,151,4,35,`#daa96e`)):s(c,224,88,2,`#997755`)}if(s(0,52,512,11,o),r||i||n%4==0)for(let e=0;e<20;e++)s(26*e,52,13,11,`#edd9b7`);s(0,62,512,2,`#151312`);for(let e=0;e<2;e++){let t=18+e*467;s(t,1,8,6,`#162027`),s(t-1,7,10,2,`#efd59c`)}s(0,246,512,4,`#10151999`)}var Pt=[jt,Mt];function Ft(e,t,r,i,a,o=1/0){let s,c=e.getExtension(`EXT_texture_filter_anisotropic`),l=c?Math.min(4,e.getParameter(c.MAX_TEXTURE_MAX_ANISOTROPY_EXT)):1;function u(r){s??=t(jt,Mt);let i=document.createElement(`canvas`),a=Math.min(4,r.length),u=Math.ceil(r.length/a),f=Number.isFinite(o)?.5:1;i.width=512*a*f,i.height=256*u*f;let p=Math.ceil(i.width*i.height*16/3)+r.length*30*32,m=0;for(let e of d.values())m+=e.bytes;if(n?.mark(`storefront atlas`,{bytes:p,totalIfLoaded:m+p,accepted:m+p<=o}),m+p>o)return;let h=i.getContext(`2d`),g=[];r.forEach(([e,t,n,r,i,o],s)=>{let c=s%a,l=Math.floor(s/a);h.setTransform(f,0,0,f,512*c*f,256*l*f),Nt(h,i,o);let d=Math.hypot(n-e,r-t),p=(r-t)/d,m=(e-n)/d;function _(i,o,s,d=s){for(let f of[0,1,2,2,1,3]){let h=f%2,_=f<2?i:o,v=f<2?s:d;g.push((h?n:e)+v*p,6.18-3.76*_/256,(h?r:t)+v*m,(c+.004+.992*h)/a,(l+Math.max(1,Math.min(255,_))/256)/u,0,0,0,0,1,0,0)}}_(0,52,.16),_(52,59,.16,.86),_(59,63,.86),_(62,256,.065),_(218,223,.13)});let{data:_,...v}=ot(it([g]),24),y=e.createVertexArray(),b=e.createBuffer(),x=e.createTexture();e.bindVertexArray(y),e.bindBuffer(e.ARRAY_BUFFER,b),e.bufferData(e.ARRAY_BUFFER,_,e.STATIC_DRAW);for(let t of[0,1])e.enableVertexAttribArray(t),e.vertexAttribPointer(t,3-t,e.FLOAT,!1,32,t*12);e.bindVertexArray(null),e.activeTexture(e.TEXTURE13),e.bindTexture(e.TEXTURE_2D,x),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,i);for(let t of[e.TEXTURE_WRAP_S,e.TEXTURE_WRAP_T])e.texParameteri(e.TEXTURE_2D,t,e.CLAMP_TO_EDGE);return e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),c&&e.texParameterf(e.TEXTURE_2D,c.TEXTURE_MAX_ANISOTROPY_EXT,l),e.generateMipmap(e.TEXTURE_2D),e.activeTexture(e.TEXTURE0),i.width=i.height=0,{mesh:v,vao:y,tex:x,bytes:p,dispose(){e.deleteTexture(x),e.deleteBuffer(b),e.deleteVertexArray(y)}}}let d=new Map,p=new Map,m,h,g=``,_=new Set,v=Promise.resolve(),y=!1;async function b(t){try{await a(async()=>{if(!_.has(t)||e.isContextLost())return;let n=await fetch((t.startsWith(`shop`)?`/assets/scenes/island/`:`/assets/scenes/district/`)+t+`.json`);if(!n.ok)throw Error(t);let r=await n.json(),i=v.then(async()=>{if(_.has(t)&&(await new Promise(e=>requestAnimationFrame(()=>e())),_.has(t)&&r.length&&!e.isContextLost())){let e=u(r);e&&d.set(t,e)}});v=i.catch(()=>{}),await i})}catch{console.warn(`Skipped storefront tile`,t)}finally{p.delete(t),!p.size&&d.size&&i()}}async function x(e){let[t,n,r]=e,i=Math.floor(t/128),a=Math.floor(r/128),o=e!==f&&n<90&&r<19700?i+`_`+a:``;if(!(y||o===g)){if(g=o,_=new Set,o)for(let e=i-1;e<=i+1;e++)for(let t=a-1;t<=a+1;t++)_.add(e+`_`+t),_.add(`shop`+e+`_`+t);for(let[e,t]of d)_.has(e)||(t.dispose(),d.delete(e));if(o)try{let e=r<1800?await(h??=fetch(`/assets/scenes/district/index.json`).then(e=>e.json())):[],t=r>1050?await(m??=fetch(`/assets/scenes/island/shops.json`).then(e=>e.json())):[];if(y||o!==g)return;let n=new Set([...e,...t.map(e=>`shop`+e)]);for(let e of[o,`shop`+o,..._])n.has(e)&&!d.has(e)&&!p.has(e)&&p.set(e,b(e));await Promise.all(p.values())}catch{m=h=void 0,console.warn(`District index unavailable`)}}}function S(t,n,i,a){if(!(!s||!d.size)){e.useProgram(s),e.uniform4fv(e.getUniformLocation(s,`camera`),t),e.uniform4fv(e.getUniformLocation(s,`observer`),n),e.uniform2fv(e.getUniformLocation(s,`near`),i),e.uniform1f(e.getUniformLocation(s,`daylight`),a),e.uniform1i(e.getUniformLocation(s,`atlas`),13),e.activeTexture(e.TEXTURE13);for(let{mesh:t,vao:n,tex:i}of d.values()){let{starts:a,counts:o}=r.select(t);a.length&&(e.bindVertexArray(n),e.bindTexture(e.TEXTURE_2D,i),a.forEach((t,n)=>e.drawArrays(e.TRIANGLES,t,o[n])))}e.bindVertexArray(null),e.activeTexture(e.TEXTURE0)}}return{draw:S,prefetch:x,dispose(){y=!0,_.clear()}}}function It(){let e=[];function t(t,n,r,i){let[a,o,s]=n.map((e,n)=>e-t[n]),[c,l,u]=r.map((e,n)=>e-t[n]),d=[o*u-s*l,s*c-a*u,a*l-o*c],f=Math.hypot(...d);if(!(f<1e-8))for(let a of[t,n,r])e.push(...a,...d.map(e=>e/f),i)}function n(e,n,r,i,a){t(e,n,r,a),t(e,r,i,a)}function r(e,r,...i){let a=i.map(([t,n,r,i,a])=>Array.from({length:36},(o,s)=>{let c=Math.floor(s/9),l=(c+s%9/8)*Math.PI/2;return[e+([1,2].includes(c)?-1:1)*(n-a)+a*Math.cos(l),t,(c<2?i-a:r+a)+a*Math.sin(l)]}));for(let e=1;e<a.length;e++){let i=a[e-1],o=a[e];o.forEach((s,c)=>{let l=(c+1)%o.length;n(i[c],i[l],o[l],s,r),e===a.length-1&&t(o[0],s,o[l],r),e===1&&t(i[0],i[l],i[c],r)})}}function i(t,n,r,i,a,o,s,c=12){let l=(l,u)=>{let d=l*Math.PI/c,f=(u/c-.5)*Math.PI,p=Math.cos(d)*Math.cos(f),m=Math.sin(f),h=Math.sin(d)*Math.cos(f);e.push(t+i*p,n+a*m,r+o*h,p/i,m/a,h/o,s)};for(let e=0;e<c*2;e++)for(let t=0;t<c;t++)l(e,t),l(e+1,t),l(e+1,t+1),l(e,t),l(e+1,t+1),l(e,t+1)}function a(e,t,r,i=3,a=r){let[o,s,c]=t.map((t,n)=>t-e[n]),l=Math.hypot(o,s,c),u=Math.hypot(o,c),d=u?[c/u,0,-o/u]:[1,0,0],f=[s*d[2]/l,(c*d[0]-o*d[2])/l,-s*d[0]/l];function p(e,t,n){let r=t*Math.PI/5;return e.map((e,t)=>e+n*(d[t]*Math.sin(r)+f[t]*Math.cos(r)))}for(let o=0;o<10;o++)n(p(e,o,r),p(e,o+1,r),p(t,o+1,a),p(t,o,a),i)}for(let e of[-1,1]){let t=e*3.05;r(t,1,[-.3,.77,-12,11,.68],[1.18,1.08,-12.7,13.2,1.07]),r(t,10,[1.15,1.1,-12.7,13.2,1.08],[1.68,1.11,-12.75,13.3,1.09]),a([e*3.95,2,-11],[e*3.95,2,10],.12,1);for(let e of[2,5.12]){let n=e===2?11:4.5;a([t*1.2,e+1,-11.5],[t*1.2,e+1,n],.055,0);for(let r=-11.5;r<n;r+=1.6)a([t*1.2,e,r],[t*1.2,e+1,r],.046,0)}for(let e=-9;e<9;e+=1.52)a([t*1.16,2.64,e],[t*1.16,4.59,e-.36],.09,0);i(e*3.25,5.54,7,.23,.18,.2,e<0?4:5,6)}r(0,0,[1.58,4.05,-12.6,12.5,2.6],[2.75,3.95,-12.4,12.1,2.5]),r(0,2,[2.71,3.55,-9.8,10.4,1.1],[4.62,3.55,-10,9.3,1.2]),r(0,0,[4.57,3.91,-11.8,10.5,1.3],[5.13,3.86,-11.8,10,1.3]),r(0,10,[5.13,3.78,-11.6,9.9,1.25],[5.37,3.78,-11.6,9.9,1.25]),r(0,0,[5.26,2.82,1,8,.8],[6.07,2.77,1,8,.8]),r(0,2,[6.06,2.77,1,8,.8],[7.29,2.79,1,8.57,.8]),r(0,0,[7.28,2.92,.8,8.85,1],[7.61,2.92,.8,8.8,1]),a([0,7.6,3],[0,10.43,3],.1),a([-1.5,9.2,3],[1.5,9.2,3],.13,0),i(0,10.48,3,.2,.18,.2,6,6);for(let e of[-1,1]){let t=e*2.4;r(t,3,[5.37,.49,-3.5,-1.4,.22],[5.86,.46,-3.45,-1.45,.22]);for(let e=0;e<4;e++){let n=-5.5-e*1.19;a([t-.78,5.92,n],[t+.78,5.92,n],.115,0),a([t-.78,5.72,n+.22],[t+.78,5.72,n+.22],.16,10)}for(let t of[-8.5,.3]){let n=n=>[e*3.98,5.72+.31*Math.cos(n*Math.PI/6),t+.31*Math.sin(n*Math.PI/6)];for(let e=0;e<12;e++)a(n(e),n(e+1),.079,e%3?11:0)}}a([-.93,8.27,5],[.93,8.27,5],.18,0),a([0,7.6,5],[0,8.28,5],.12,3);let o=e.length/7;n([-27,0,-70],[27,0,-70],[27,0,16],[-27,0,16],9);let s=e.length/7;i(0,0,.82,1.13,1.16,2.78,7,24),i(0,1.03,-.21,.76,.53,1.64,3,14),a([0,.31,-1],[0,.85,-7.05],.46,0,.11),a([0,.83,-6.78],[0,2.08,-7.21],.26,1,.12),a([0,1.18,0],[0,1.91,0],.094);for(let e of[-1,1]){let t=.97*e;a([t,-1.48,-1.4],[t,-1.48,2.56],.056),a([t,-1.48,2.56],[t,-1.3,2.89],.056);for(let e of[-.6,1.85])a([t*.57,-.65,e],[t,-1.48,e],.057);a([0,.68,-5.22],[e*1.33,.68,-5.22],.12,3),i(e*1.33,.68,-5.22,.1,.11,.14,e<0?4:5,6)}i(0,2.15,-7.21,.21,.19,.21,4,6),i(0,-.54,3.2,.24,.2,.24,6,6),n([-5.6,1.91,-5.6],[5.6,1.91,-5.6],[5.6,1.91,5.6],[-5.6,1.91,5.6],8),n([.24,-.03,-8],[.24,1.93,-8],[.24,1.93,-6.04],[.24,-.03,-6.04],8);let c=e.length/7,l=(e,t,n,r=20)=>Array.from({length:r},(i,a)=>[t*Math.cos(a*2*Math.PI/r),n+t*Math.sin(a*2*Math.PI/r),e]),u=[[.5,.002,-.012],[.487,.016,-.009],[.462,.03,-.004],[.425,.042,0],[.37,.049,0],[-.17,.049,0],[-.28,.042,.006],[-.38,.027,.018],[-.46,.012,.03],[-.5,.004,.034]];for(let e=1;e<u.length;e++){let[t,r]=[u[e-1],u[e]].map(([e,t,n])=>l(e,t,n));t.forEach((e,i)=>{let a=(i+1)%t.length;n(e,t[a],r[a],r[i],12)})}function d(e,t,r,i,a=!1){let o=([e,t,n,i],o,s)=>{let c=n+(i-n)*o,l=s*r*(1-Math.abs(o-.35)*1.35);return a?[l,e,c]:[e,t+l,c]};for(let r of[-1,1])for(let[a,s]of[[0,.35],[.35,1]])n(o(e,a,r),o(t,a,r),o(t,s,r),o(e,s,r),i)}for(let e of[-1,1])d([e*.03,-.026,.135,-.075],[e*.19,-.008,.03,-.075],.011,13),d([e*.19,-.008,.03,-.075],[e*.455,.02,-.115,-.155],.006,13),d([e*.455,.02,-.115,-.155],[e*.47,.072,-.155,-.18],.003,13),d([e*.012,.03,-.39,-.47],[e*.175,.042,-.465,-.505],.004,13),a([e*.165,-.047,.02],[e*.165,-.047,.115],.024,14,.029),a([e*.165,-.047,-.02],[e*.165,-.047,.02],.014,3,.024),i(e*.468,.03,-.135,.004,.004,.006,e<0?4:5,5),i(e*.055,-.018,.13,.005,.005,.005,6,5);return d([.03,0,-.335,-.475],[.185,0,-.462,-.512],.0055,13,!0),i(0,.054,.02,.004,.004,.007,4,5),i(0,.036,-.503,.004,.004,.004,6,5),{data:new Float32Array(e),split:s,hullCount:o,plane:c}}var Lt=`#version 300 es
layout(location=0) in vec3 pos;
layout(location=1) in vec3 normal;
layout(location=2) in float material;
${Le}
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
  gl_Position=vec4((projection.xy-tile.xy*depth)*2./tile.zw-depth,depth-2.*near.x,depth);
  part=int(material);
  surface=facing;
  surface.xz=turn*facing.xz;
  local=pos;
}`,Rt=`#version 300 es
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
}`,zt=`#version 300 es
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
}`,Bt=[0,0,1,1],Vt=1024,Ht=512;function Ut(e,t,n,r,i,a,o){let[s,c,l,u]=t,[d,f,p,m]=r,h=Math.sin(s-e.yaw),g=Math.cos(s-e.yaw),_=e.x-n[0],v=e.z-n[2],y=e.h-n[1],b=Math.sin(n[3]),x=Math.cos(n[3]),S=v*Math.sin(s)-_*Math.cos(s),C=S*x+y*b;if(C<(e.size?Math.min(400,8*o):o+15))return;let w=_*Math.sin(s)+v*Math.cos(s),T=i,E=0,D=a,O=0;function k(e,t,n,r,s){for(let _ of[-e,e])for(let e of[t,n])for(let t of[r,s]){let n=S-_*g+e*h,r=Math.max(o,n*x+(y+t)*b),s=(.5+c*(w+_*h+e*g)/r-d)*i/p,v=(u+l*((y+t)*x-n*b)/r-f)*a/m;T=Math.min(T,Math.floor(s)-1),E=Math.max(E,Math.ceil(s)+1),D=Math.min(D,Math.floor(v)-1),O=Math.max(O,Math.ceil(v)+1)}}if(e.size)k(.48*e.size,-.52*e.size,.51*e.size,-.17*e.size,.26*e.size);else if(e.air)k(6,-8,6,-2,3);else{k(7,-16,16,-15,11);let t=e.wake?.[3]??0;k(Math.min(27,14+.29*t),-Math.max(16,11+t),16,0,0)}if(T=Math.max(T,0),E=Math.min(i,E),D=Math.max(D,0),O=Math.min(a,O),!(T>=E||D>=O))return{rect:[T,D,E-T,O-D],depth:C,v:e}}var Wt=[[Lt,Rt],[Ie,zt]];function Gt(e,t){let n=It(),r=e.createVertexArray(),i=e.createFramebuffer();e.bindVertexArray(r),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,n.data,e.STATIC_DRAW);for(let[t,n,r]of[[0,3,0],[1,3,3],[2,1,6]])e.enableVertexAttribArray(t),e.vertexAttribPointer(t,n,e.FLOAT,!1,28,r*4);e.bindVertexArray(null);let a=e.TEXTURE_2D;e.activeTexture(e.TEXTURE7);let o=e.createTexture();e.bindTexture(a,o),e.texStorage2D(a,1,e.RGBA8,Vt,Ht),e.texParameteri(a,e.TEXTURE_MIN_FILTER,e.LINEAR),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,i),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,a,o,0);let s=e.createRenderbuffer();e.bindRenderbuffer(e.RENDERBUFFER,s),e.renderbufferStorage(e.RENDERBUFFER,e.DEPTH_COMPONENT24,Vt,Ht),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.RENDERBUFFER,s),e.bindFramebuffer(e.FRAMEBUFFER,null);let c=t(Lt,Rt),l=t(Ie,zt),u=t=>e.getUniformLocation(c,t),d=u(`tile`),f=u(`pose`),p=u(`speed`),m=u(`time`),h=u(`camera`),g=u(`sun`),_=u(`observer`),v=u(`cityBase`),y=u(`near`),b=u(`wake`),x=u(`mirrored`),S=u(`plane`),C=e.getUniformLocation(l,`size`),w=e.getUniformLocation(l,`opacity`),T=e.getUniformLocation(l,`offset`),E=e.getUniformLocation(l,`river`);return e.useProgram(c),e.uniform1i(u(`cityDepth`),6),e.useProgram(l),e.uniform1i(e.getUniformLocation(l,`model`),7),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA),(t,a,o,s,u,D,O,k,A=Bt,j=[50,0])=>{let M=t.map(e=>Ut(e,a,o,A,O,k,j[0])).filter(e=>e!==void 0).sort((e,t)=>t.depth-e.depth);for(let{rect:t,v:N,depth:P}of M){let[M,F,I,L]=t,R=N.air?1:2,z=Math.min(Vt,4*I),B=Math.min(Ht/R,4*L);e.bindFramebuffer(e.FRAMEBUFFER,i),e.viewport(0,0,z,B),e.enable(e.SCISSOR_TEST),e.scissor(0,0,z,R*B),e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT),e.disable(e.SCISSOR_TEST),e.enable(e.DEPTH_TEST),e.enable(e.BLEND),e.useProgram(c),e.uniform4fv(h,a),e.uniform4fv(_,o),e.uniform1f(v,s),e.uniform2fv(y,j),e.uniform4fv(g,u),e.uniform4f(d,A[0]+M/O*A[2],A[1]+F/k*A[3],I/O*A[2],L/k*A[3]),e.uniform4f(f,N.x,N.h,N.z,N.yaw),e.uniform1f(p,N.speed),e.uniform2f(S,N.size??0,N.climb??0),N.wake&&e.uniform4fv(b,N.wake),e.uniform1f(m,D),e.bindVertexArray(r),N.air||(e.viewport(0,B,z,B),e.uniform1i(x,1),e.drawArrays(e.TRIANGLES,0,n.hullCount),e.viewport(0,0,z,B)),e.uniform1i(x,0);let V=n.data.length/7,[H,U]=N.size?[n.plane,V]:N.air?[n.split,n.plane]:[0,n.split];e.drawArrays(e.TRIANGLES,H,U-H),e.bindVertexArray(null),e.disable(e.DEPTH_TEST),e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(M,F,I,L),e.useProgram(l),e.uniform2f(C,z/Vt,B/Ht),e.uniform1f(w,N.alpha),e.uniform4f(E,a[1]*O/(P*A[2]*I),N.air?0:a[2]*k/(P*A[3]*L),1-u[2],D),e.uniform2f(T,z>2*I?z/(4*I*Vt):0,B>2*L?B/(4*L*Ht):0),e.drawArrays(e.TRIANGLES,0,3),e.disable(e.BLEND)}return e.viewport(0,0,O,k),M.map(e=>e.rect)}}var Kt=e=>4*Math.max(1,Math.round(e/7.35)),qt=[4,8,50,20,15];function Jt(e){let t=0;for(let n of e.shells)for(let e of[n[8],n[9]])for(let n of e)t+=n.length;let n=[],r=new Map((e.ground?.greenRoofs??[]).map(([e,,t])=>[e,t/10])),i=[],a=new Float32Array((t+3*4968)*12),o=e.sky?atob(e.sky):``,s=Array.from({length:16},(e,t)=>.49+.51*(t/15)**.75),c=0,l=0;function u(e,t,n,r,i,o,s,l,u,d){a[c]=e,a[c+1]=t,a[c+2]=n,a[c+5]=r,a[c+6]=i,a[c+7]=o,a[c+8]=s,a[c+9]=l,a[c+10]=u,a[c+11]=d,c+=12}for(let[t,a]of e.shells.entries()){let[c,d,f,p,m,h,,g,_,v]=a,y=e.styles[t],b=100+t,x=c*7.31%100,S=e=>(d+g[3*e])/10,C=e=>g[3*e+1]/10,w=e=>(f+g[3*e+2])/10,T=new Float32Array(g.length/3),E=new Int32Array(g.length/3),D=0;function O(e){if(E[e]!==D){let t=o?o.charCodeAt(l>>1)>>(l&1)*4&15:15;T[e]=s[t],E[e]=D,l++}return T[e]}let k=h/1e3,A=1-m/10/k,j=e=>{let t=e/k+A,n=Math.round(t);return Math.abs(t-n)<(y[6]<.7?.3:0)?n:t},M=y[16]||y[17]?2:4,N=0;for(let e of[_,v])for(let t of e)for(let e=0;e<t.length;e+=3){let[n,r,i]=[t[e]*3,t[e+1]*3,t[e+2]*3];N+=g[n]*(g[r+1]*g[i+2]-g[r+2]*g[i+1])+g[n+1]*(g[r+2]*g[i]-g[r]*g[i+2])+g[n+2]*(g[r]*g[i+1]-g[r+1]*g[i])}let P=N<0?-1:1;for(let e of _){D++;let[t,n,r]=e,i=(C(n)-C(t))*(w(r)-w(t))-(w(n)-w(t))*(C(r)-C(t)),a=(S(n)-S(t))*(C(r)-C(t))-(C(n)-C(t))*(S(r)-S(t)),o=(Math.hypot(i,a)||1)*P;i/=o,a/=o;let s=1/0,l=-1/0,d=1/0,f=-1/0;for(let t of e){let e=-S(t)*a+w(t)*i;s=Math.min(s,e),l=Math.max(l,e),d=Math.min(d,C(t)),f=Math.max(f,C(t))}let m=l-s,h=d>p/10-.6,g=h?M:c===1000868&&m>8&&d===0?3:2,_=g===4||m<y[15]*.62||f-d<1.7||h&&f-d<5?0:g===3?Kt(m):Math.max(1,Math.round(m/y[15])),v=Math.atan2(i,-a);for(let t of e){let e=(-S(t)*a+w(t)*i-s)/Math.max(m,.01),n=C(t);u(S(t),n,w(t),v,g,x,b,O(t),_?e*_:0,g===3?n/4.18:j(n))}}D++;let F=2.2,I=0,L=0,R=0;for(let e of v){let[t,n,a]=e,o=S(n)-S(t),s=C(n)-C(t),l=w(n)-w(t),m=S(a)-S(t),h=C(a)-C(t),g=w(a)-w(t),_=s*g-l*h,v=l*m-o*g,T=o*h-s*m,E=Math.hypot(d,f)<12800&&f>1600;if(p>210&&p<1480&&Math.abs(C(t)-p/10)<.25&&s===0&&h===0&&(E?c%5!=4:c%5<2)){let e=Math.hypot(o-m,l-g),n=Math.hypot(m,g),r=Math.hypot(o,l),i=e+n+r,a=Math.abs(v)/i;a>F&&(F=a,R=C(t),I=S(t)+(n*o+r*m)/i,L=w(t)+(n*l+r*g)/i)}let D=Math.abs(v)<.985*Math.hypot(_,v,T)&&qt[y[16]]!==4?qt[y[16]]:4;for(let t of e)u(S(t),C(t),w(t),Math.atan2(_,-T),D,x,b,O(t),0,0);let k=r.get(c);if(k)for(let t=0;t<e.length;t+=3){let[n,r,a]=[e[t],e[t+1],e[t+2]],o=S(r)-S(n),s=C(r)-C(n),l=w(r)-w(n),u=S(a)-S(n),d=C(a)-C(n),f=w(a)-w(n),p=s*f-l*d,m=l*u-o*f,h=o*d-s*u;if(Math.abs(m)<.9*Math.hypot(p,m,h))continue;let g=Math.hypot(o-u,l-f),_=Math.hypot(u,f),v=Math.hypot(o,l),y=Math.abs(m)/(g+_+v),b=Math.abs(C(n)-k),x=i.find(e=>e.bin===c),T=!x||b<x.gap-.4||Math.abs(b-x.gap)<.4&&y>x.area;if(y>.28&&b<16&&T){let e={x:S(n)+(_*o+v*u)/(g+_+v),y:C(n),z:w(n)+(_*l+v*f)/(g+_+v),bin:c,area:y,gap:b};x?Object.assign(x,e):i.push(e)}}}if(R){let e=!y[12]&&R<118&&(c%4==0||Math.hypot(d,f)<12800&&f>1600&&c%3==0),t=!e&&R>28&&R<130&&(c%5==0||c%7==0);n.push({x:I,y:R,z:L,bin:c,tank:e,house:t})}}let d=0,f=0,p=0;for(let{x:e,y:t,z:r,bin:i,tank:a,house:o}of n){let n=i%91*.01745,s=a&&d<40,c=!s&&o&&f<28;if(s)d++;else if(c)f++;else if(p>=132)continue;else p++;let l=s?2.35+i%5*.08:c?3.15+i%4*.22:1.95,m=(a,o,c,l)=>{let d=n+a*Math.PI/(s?4:2),f=Math.cos(d)*c,p=Math.sin(d)*c;u(e+f,t+o,r+p,d,l,i%83+5,8,1,0,0)},h=s?8:4,g=s?1.85:0,_=s?6.35+i%4*.16:c?4.05+i%3*.35:1.55+i%3*.14;for(let e=0;e<h;e++){for(let t of[0,1,3,0,3,2])m(e+t%2,t<2?g:_,l,s?47:13);s&&(m(e,_,l,13),m(e+1,_,l,13),m(0,_+1.15,0,13))}if(!s)for(let e of[0,1,2,0,2,3])m(e,_,l,c?4:13);if(c)for(let e of[0,1,2,0,2,3])m(e,_+.22,l*1.06,13);if(s){for(let e=0;e<4;e++)for(let t of[0,1,3,0,3,2])m((e+t%2)*2,t<2?0:g,1.55,17);for(let e=1;e<7;e++)for(let t of[0,e,e+1])m(t,g,l,17)}}let m=0;for(let e of i){if(m>=56)break;let t=n.find(t=>t.bin===e.bin),r=e.x+(t?2.4:0),i=e.z+(t?-1.8:0),a=e.y,o=Math.min(3.4,Math.max(1.5,e.area*.72)),s=.32+e.bin%3*.05,c=e.bin%91*.01745,l=(t,n,o,s)=>{let l=c+t*Math.PI/4;u(r+Math.cos(l)*o,a+n,i+Math.sin(l)*o,l,s,e.bin%83+5,8,1,0,0)};for(let e=0;e<8;e++){for(let t of[0,1,3,0,3,2])l(e+t%2,t<2?0:s,o,49);for(let e of[0,1,2,0,2,3])l(e,s,o,49)}m++}if(o&&o.length!==Math.ceil(l/2))throw Error(`Rebuild sky visibility after changing shells`);return a.subarray(0,c)}function Yt(e){let t=new Float32Array(e.styles.length*20);return e.styles.forEach((n,r)=>{let i=e.shells[r][0]*.618%1<.5,a=n[12]?i?.06:.36:i?.05:.3;t.set([n[0],n[1],n[2],n[16],n[3],n[4],n[5],n[9],a,a*1.02,a*1.05,n[8],n[6],n[7],n[10],n[11],n[12],n[13],n[14],n[17]],r*20)}),t}function Xt(e,t){for(let[n,[r,i,a,,o,s,,c,l]]of e.shells.entries()){let u=r===1000865||r===1000875;if(!u&&r!==1000868&&r!==1000006&&r!==1000871)continue;let d=e.styles[n][15],f=r*7.31%100;for(let e of l){let n=[...new Set(e)],l=n.map(e=>c[3*e+1]),p=Math.max(...l),m=Math.min(...l),h=n.filter(e=>c[3*e+1]===p);if(h.length!==2||p-m<30)continue;let[g,_]=h.map(e=>3*e),v=c[_]-c[g],y=c[_+2]-c[g+2],b=Math.hypot(v,y)/10,x=Math.atan2(y,v);if(b<3)continue;let S=(i+(c[g]+c[_])/2)/10,C=(a+(c[g+2]+c[_+2])/2)/10,w=p/10;if(r===1000871){w>=40&&t(S,C,w-.26,b-.06,.54,w+.11,x,15,f,30,!0);continue}let T=r===1000868?Kt(b):Math.round(b/d);if(u){if(m!==0||b<6||w<7)continue;let e=r===1000865,n=e?51:39;if(t(S,C,6.36,b-.04,.94,6.67,x,15,f,n,!0),t(S,C,2.25,b-.04,.72,2.58,x,15,f,n,!0),T%2==0)for(let r=2;r<T;r+=2){let i=b*(r/T-.5);t(S+i*Math.cos(x),C+i*Math.sin(x),2.58,e?.48:.24,.57,6.36,x,15,f,n,!0)}continue}if(m!==0||b<8||n.length!==4)continue;let E=r===1000868,D=Math.max(6.5,o/10+s/1e3),O=Math.sign((S-i/10)*y-(C-a/10)*v)*.43/2,k=Math.cos(x),A=Math.sin(x),j=(e,n,r,i,a)=>t(S+k*e+A*O,C+A*e-k*O,n,r,i,a,x,15,f,E?39:50,!0);for(let e=E?4:1;e<T;e+=E?4:1)j(b*(e/T-.5),D,E?.94:b/T*.36,.53,w-.48);j(0,w-.48,b-.04,.65,w+.07),j(0,D-.34,b-.04,.75,D)}}}var Zt=[[1000003,-1205,-49,22,89,57,291,1900,0],[1085792,-1337,-40,28,126,172,923,1900,1],[1083346,-981,192,217,98,106,2292,1973,2],[1087485,-687,1044,262,55,50,2246,2010,8],[1088469,-1328,1279,429,57,57,2629,2014,2],[1090548,-348,447,21,94,54,-871,2018,4],[1090738,-404,518,18,60,30,-2509,2022,2]],Qt={1083346:37,1087485:58},$t={37:{0:38},60:{0:59}},en={origin:[-74.8,639.8],axis:[.6896,-.7242],span:486},tn=283,nn=en.span+tn+22;function rn(e){let t=[],n=45,r=()=>(n=Math.imul(n,1664525)+1013904223>>>0)/4294967296,i=0,a=0,o=e.shells.map(([e,t,n,r,,,,i])=>{let a=0;for(let e=0;e<i.length;e+=3)a=Math.max(a,Math.hypot(i[e],i[e+2]));return{bin:e,x:t/10,z:n/10,h:r/10,r:a*.062}}),s=[];function c(e,t,n,r,i){let a=0;for(let o of s){let s=o.h-n;if(s<=0)continue;let c=o.x-e,l=o.z-t,u=c*r+l*i;if(u<=0)continue;let d=Math.sqrt(c*c+l*l),f=Math.max(1,d-o.r),p=s/Math.sqrt(s*s+f*f);a+=u/d*Math.min(1,o.r/d)*p}return .36+.64*Math.exp(-.54*a)}function l(e,t){return Math.max(1,Math.round(t/(e===60||e===59?2.25:1.5)))}function u(e){return Math.max(1,Math.round(a/(e===60||e===59?5.1:3.9)))/Math.max(1,a)}function d(e,n,r,o,s,d,f,p,m=d,h=-1){let g=Math.hypot(o-e,s-n),_=Math.atan2(s-n,o-e),v=$t[i]?.[h]??i,y=v>=37?1:Math.min(1,g/(i<3?64:40)),b=v>=37?1:Math.min(1,Math.max(a,1)/(i<3?138:88)),x=(s-n)/g,S=(e-o)/g,C=f<=3?l(v,g):0,w=f<=3?u(v):0,T=f<=3?[c(e,n,r,x,S),c(o,s,r,x,S),c(o,s,m,x,S),c(e,n,d,x,S)]:null;for(let i of[0,1,2,0,2,3]){let c=i===1||i===2,l=i<2?r:c?m:d,u=.5+(c?.5:-.5)*y,h=(a-l)*b/Math.max(1,a);t.push(c?o:e,l,c?s:n,u,h,_,f,p,v,T?.[i]??1,c?C:0,l*w)}}function f(e,n,r,a,o,s,c,l,u,f,p=!1){let m=i;f!==void 0&&(i=f);let h=Math.cos(c),g=Math.sin(c),_=[-1,1,1,-1].map((t,n)=>e+(t*a*h-(n<2?-1:1)*o*g)/2),v=[-1,1,1,-1].map((e,t)=>n+(e*a*g+(t<2?-1:1)*o*h)/2);for(let e=0;e<4;e++)d(_[e],v[e],r,_[(e+1)%4],v[(e+1)%4],s,l,u,s,e);let y=l>=8&&l!==11&&l!==13?l:4;for(let e of[0,1,2,0,2,3])t.push(_[e],s,v[e],0,0,0,y,u,i,1,0,0);if(p||r>5&&Math.min(a,o)>.6)for(let e of[0,2,1,0,3,2])t.push(_[e],r,v[e],0,0,0,17,u,i,.45,0,0);i=m}for(let e of Zt){let[n,c,l,u,d,p,m,,h]=e,g=r()*100,_=m*.001,v=u+h;s=o.filter(e=>e.bin!==n&&(e.x-c)**2+(e.z-l)**2<190**2),i=Qt[n]??0,a=v;let y=(e,t,n,r)=>f(c,l,e,d*n,p*n,t,_,r,g),b=(e,t,n,r,i,a,o)=>f(c+e*Math.cos(_)-t*Math.sin(_),l+e*Math.sin(_)+t*Math.cos(_),n,r,i,a,_,o,g),x=(e,t,n=v)=>{for(let i=0;i<8;i++){let a=(r()-.5)*e,o=(r()-.5)*t,s=n+1+r()*3;b(a,o,n,1+r()*3,2+r()*2,s,4),i%3==0&&b(a,o,s,.32,.32,s+2+i,6)}};function S(e,t,n){b(e,t,n,4.5,3.4,n+.38,4),b(e,t,n+.38,4,3,n+2.3,13),b(e,t,n+2.3,4.25,3.23,n+2.55,15);for(let r of[-1,1])b(e+r,t,n+2.55,1.45,1.45,n+3.1,17),b(e+r,t,n+3.1,1.58,1.58,n+3.25,4)}if(n===1085792||n===1000003){i=42;let e=n===1085792?124:78;f(c,l,0,72,e,5,0,4,g),f(c,l,5,57,e,16,0,11,g),f(c,l,16,61,e+3,18,0,10,g),f(c,l,18,49,e-19,22,0,4,g);for(let t=-e/2;t<=e/2;t+=13)f(c+29,l+t,3,3,2,17,0,10,g);continue}if(n===1090548||n===1090738){i=60,y(0,v,.99,2),y(v*.37,v*.4,1.015,4),y(v-.8,v,1.012,12);for(let e of[-1,1])for(let t=0;t<=9;t++)b(e*d*.498,p*(t/9-.5),1,.8,.8,v,12);b(d*.51,0,3,5,p+5,4.3,4),b(d*.53,0,5.5,.25,p+5,5.8,12);for(let e=-p/2;e<=p/2;e+=3.2)b(d*.527,e,-1,1.2,1.2,4,10),b(d*.53,e,4,.26,.26,5.7,4);b(0,0,v,d*.62,p*.58,v+1.1,4);for(let e=-3;e<4;e++)b(e*6,4,v,5,6,v+2+e%2,4);x(d*.76,p*.62);continue}if(n===1088469){y(0,57,1,4);let e=(e,t,n)=>[c+t*Math.cos(_+e*Math.PI/4),n,l+t*Math.sin(_+e*Math.PI/4)];for(let n=0;n<8;n++)for(let r of[n,n+1,n+2]){let i=r%2;t.push(...i?e(r,45,57):e(r,32,417),(r-n)*.5,i,_+(n+1)*Math.PI/4+Math.PI/2,3,g,34,1,(r-n)*20,i?0:87)}y(416,420,.5,4),y(420,429,.36,4);function n(e,n,r,i,a,o=24){let s=(e,t,n)=>{let r=e*2*Math.PI/o;return[c+n*Math.cos(r),t,l+n*Math.sin(r)]};for(let c=0;c<o;c++){let l=(c+.5)*2*Math.PI/o+Math.PI/2,u=[s(c,e,r),s(c+1,e,r),s(c+1,n,i),s(c,n,i)];for(let e of[0,1,2,0,2,3])t.push(...u[e],0,0,l,a,g,0,1,0,0)}}for(let e of[420,424,429])n(e,e+.87,15.9,15.9,4,40),n(e+.87,e+1.19,16,16,5,40),n(e+1.19,e+1.21,16,9,4,40);for(let[e,t,r,i,a]of[[429,437,3.4,2.45,4],[437,458,2.45,1.75,4],[458,492,1.75,1.14,6],[492,526,1.14,.86,5],[526,540,.86,.52,6],[540,542,.72,.72,7],[542,543,.72,0,7]])n(e,t,r,i,a);for(let e=444;e<535;e+=14){let t=2.7-(e-444)*.017;n(e,e+1.1,t,t,4,16)}for(let e of[-1,1])for(let n of[0,1,2,0,2,3])t.push(c+(n<2?e*14:0)+(n===1||n===2?.42:0),n<2?430:479,l,0,0,0,4,g,0,1,0,0);continue}if(n===1083346){f(c,l,0,86,61,v,_,1,g),i=2,b(0,-30.6,0,86,.3,58,1);for(let e=0;e<=7;e++)b(-43,-30.5+e*61/7,1,1.55,.94,v,21),b(-43.78,-30.5+e*61/7,1,.1,.71,v-.4,21);for(let e=0;e<=10;e++)b(-43+e*8.6,-30.7,1,.94,1.42,v,21),b(-43+e*8.6,-31.44,1,.71,.11,v-.4,21);for(let[e,t,n,r]of[[10.92,.32,.48,17],[9.02,.25,.6,21],[3.16,.38,.54,21],[1.3,.32,.82,17]])b(0,0,v-e,86+n,61+n,v-e+t,r);b(0,0,v-1,87,62,v+.5,12),b(0,0,v+.5,87.34,62.34,v+.72,21),b(-2,2,v,48,31,v+4,4),b(-7,6,v+4,17,23,v+7,4);for(let e=-3;e<=3;e++)S(e*6,-9,v+4);for(let e=0;e<40;e++)r();i=46,a=54;let e=t.length;b(-4,-58,0,38,49,54,1);for(let n=e;n<t.length;n+=12){let e=9*(t[n+1]/54-1);t[n]+=e*Math.cos(_),t[n+2]+=e*Math.sin(_)}b(-4,-57,54,35,47,55,12),b(-4,-57,55,20,24,58,4);for(let e of[-1,1]){b(-4+e*17,-57,55,.34,46,55.86,12),b(-4,-57+e*23,55,34.4,.34,55.86,12),b(-4+e*6,-57,58,5.3,19,58.24,4);for(let t of[-64.2,-59.4,-54.6,-49.8])S(-4+e*6,t,58.24);b(-4+e*2.2,-57,58,.72,18.5,58.8,13)}b(-4,-57,58,3,20,58.14,17);continue}for(let e=0;e<4;e++){let n=_+e*Math.PI/2,r=Math.cos(n),i=Math.sin(n),a=(t,n)=>{let a=2.1*Math.sin(Math.PI*t)*Math.sin(27*t+2*Math.sin(14*n)+e),o=1-.12*n,s=(t-.5)*(e%2?p:d)*o,u=-(e%2?d:p)*o/2-a;return[c+r*s-i*u,v*n,l+i*s+r*u]};for(let n=0;n<44;n++)for(let r=0;r<30;r++){let i=n/44,o=r/30,s=(n+1)/44,c=(r+1)/30,l=[a(i,o),a(s,o),a(s,c),a(i,c)],u=Math.atan2(l[1][2]-l[0][2],l[1][0]-l[0][0]);for(let n of[0,1,2,0,2,3])t.push(...l[n],n===1||n===2?s:i,1-(n<2?o:c),u,2,g,58,.65+.35*o,(n===1||n===2?s:i)*Math.round((e%2?p:d)/1.6),(n<2?o:c)*Math.round(v/3.35))}}y(v,v+.8,.88,12),y(v,v+4,.38,4),x(42,34)}s=[],i=0,Xt(e,f),Pe(t,f,e.ground);function p(e,n,r,i,a){let o=[e,n,r,i],s=Math.atan2(n[2]-e[2],n[0]-e[0]);for(let e of[0,1,2,0,2,3]){let[n,r,i,c,l]=o[e];t.push(n,r,i,c,l,s,a,0,0,1,0,0)}}let m=[1087760,-752,210,8,74,14,2285],h=m[6]*.001,g=Math.cos(h),_=Math.sin(h),v=(e,t,n)=>[m[1]+g*e-_*t,n,m[2]+_*e+g*t,e,t];function y(e,t,n,r,i,a,o=4){f(m[1]+g*e-_*t,m[2]+_*e+g*t,n,r,i,a,h,o,3)}function b(e,t,n,r,i,a,o){p(v(e,n,i),v(t,n,i),v(t,r,a),v(e,r,a),o)}y(3,0,1.78,93,16,2.5,24),b(-43.5,49.5,-8,8,2.52,2.52,25),y(5,0,2.5,32,10,7.34,26),b(-13,23,-7,7,9.5,7.54,27),b(-12,22,-6.8,-6.8,6.1,9.5,28);for(let e of[-1,1]){let t=e*7,n=e===1?7.54:9.5;y(5,t,n-.24,36,.3,n+.1,29);for(let t=-42;t<=48;t+=5)y(t,e*6.8,-1,.82,.82,1.8,30),t<-12||t>22?y(t,e*2.8,2.52,.21,.21,6.38,29):y(t,e*6,2.52,.25,.25,n-.12,29),y(t,e*7.65,2.5,.094,.094,3.52,29);y(3,e*7.65,3.48,92,.09,3.57,29);for(let t of[-24,10]){y(t,e*13,.08,30,5.8,1.22,30),b(t-15,t+15,e*10.1,e*15.9,1.23,1.23,25),y(t,e*15.65,1.22,30,.22,1.36,31),b(t-2,t+2,e*7.6,e*11.8,2.56,1.28,24);for(let n of[-1,1])b(t+n*1.95,t+n*2.04,e*7.6,e*11.8,3.5,2.24,29),y(t+n*2,e*10,1.8,.09,.09,2.8,29);b(t-10,t+10,e*9,e*13,5.24,4.8,27);for(let n=-1;n<=1;n++)y(t+n*9,e*10.6,1.23,.24,.24,5.15,29),y(t+n*9,e*11.4,4.77,.2,3.9,4.96,29);for(let n of[-1,1])y(t+n*12,e*14,-1,1.1,1.1,5.2,30),y(t+n*12,e*14,4.7,1.15,1.15,5.24,29),y(t+n*12,e*14,5.24,.42,.42,5.52,5);for(let n=-14;n<=14;n+=4)y(t+n,e*16,-.3,.52,.57,1.54,30)}}for(let[e,t]of[[-43,-11],[21,48]]){b(e,t,-4,4,6.65,6.16,27);for(let n of[-3.9,3.9])y((e+t)/2,n,n<0?6.43:5.94,t-e,.15,n<0?6.7:6.2,29);for(let n=e+1;n<t;n+=4)y(n,0,6.02,.23,7.9,6.18,29),y(n,0,5.94,.14,4.9,6.02,5)}let{origin:x,axis:S,span:C}=en,w=Math.atan2(S[1],S[0]),T=(e,t=0)=>[x[0]+S[0]*e-S[1]*t,x[1]+S[1]*e+S[0]*t];function E(e,t,n,r,i,a,o=4){let[s,c]=T(e,t);f(s,c,n,r,i,a,w,o,3)}function D(e,n,r,i,a,o,s=4){let[c,l]=T(e,n),[u,d]=T(i,n);for(let e of[0,1,2,0,2,3]){let n=e===1||e===2;t.push(n?u:c,(n?a:r)+(e<2?0:o),n?d:l,0,0,w,s,3,0,1,0,0)}}for(let e of[0,C]){E(e,0,-6,26,47,15,10);for(let t of[-16,0,16])E(e,t,15,14,6,82,10);for(let n of[-8,8])for(let r of[-1,1]){let i=(t,i,a)=>{let o=t/28,[s,c]=T(e+i*7,n+r*5*(1-o*o));return[s,a?71:58+13*o,c]};for(let e=0;e<28;e++){for(let n of[-1,1]){let r=[i(e,n,!1),i(e+1,n,!1),i(e+1,n,!0),i(e,n,!0)];for(let e of[0,1,2,0,2,3])t.push(...r[e],0,0,w+n*Math.PI/2,10,3,0,1,0,0)}let n=[i(e,-1,!1),i(e,1,!1),i(e+1,1,!1),i(e+1,-1,!1)];for(let e of[0,1,2,0,2,3])t.push(...n[e],0,0,w,17,3,0,1,0,0)}}E(e,0,71,14,38,81,10);for(let t of[-19,19])for(let n of[-6,0,6])E(e+n,t,14,1.7,1.5,80,10);for(let t of[15,31,70,80])E(e,0,t,16,40,t+1.4,10);E(e,0,81,15,38,82,10);for(let t of[-16,0,16])E(e,t,82,12,6,83.2,10),E(e,t,83.2,8,5,83.6,5);E(e,0,82,.5,.5,94),E(e+1.6,0,91.6,3,.12,93.6,45)}let O=[-800,1180],k=e=>e<0?36+Math.max(-1,e/tn)*5+Math.min(0,(e+tn)/(O[0]+tn)*-1)*18.5:e>C?36-Math.min(1,(e-C)/tn)*5-Math.max(0,(e-C-tn)/(O[1]-C-tn))*18.5:36+7*(1-((e-C/2)/(C/2))**2),A=e=>e<0?31+49.6*((e+tn)/tn)**1.75:e>C?31+49.6*((C+tn-e)/tn)**1.75:45.5+35.1*((e-C/2)/(C/2))**2;function j(e,n,r,i,a,o,s){let[c,l]=[T(e,r),T(n,r)],[u,d]=[T(n,i),T(e,i)],f=[[c[0],a,c[1]],[l[0],o,l[1]],[u[0],o,u[1]],[d[0],a,d[1]]];for(let a of[0,1,2,0,2,3])t.push(...f[a],a===1||a===2?n:e,a<2?r:i,w,s,3,0,1,0,0)}for(let e=O[0];e<nn;e+=9){let t=Math.min(nn,e+9),n=k(e),r=k(t),i=e>=-283&&t<=C+tn+4;for(let a of[-1,1])j(e,t,a*2.9,a*13,n,r,23),D(e,a*13,n-(i?.9:3.2),t,r-(i?.9:3.2),i?.95:3.2,i?4:10),D(e,a*13,n,t,r,1.05,i?4:10);if(j(e,t,-13,13,n-.9,r-.9,17),j(e,t,-2.4,2.4,n+4.6,r+4.6,47),!i){Math.round((e-O[0])/9)%2==0&&n>9&&E(e,0,0,4.2,25.4,n-3.1,10),D(e,-13,n-3.2,t,r-3.2,3.2,10);continue}for(let i of[-12.9,-3.1,3.1,12.9]){let a=Math.abs(i)>10,o=a?3.6:5.2;D(e,i,n+o,t,r+o,.42);for(let[n,r]of[[e,(e+t)/2],[(e+t)/2,t]]){let t=k(n),a=k(r);E(n,i,t,.24,.24,A(n)),D(n,i,A(n),r,A(r),.46),D(n,i,n===e?t:t+o,r,n===e?a+o:a,.22)}a&&Math.round((e+tn)/9)%3==0&&E(e,i,A(e)+.4,.5,.5,A(e)+.95,5)}if(Math.round((e+tn)/9)%2==0)for(let t of[-1,1])E(e,t*13,n,.16,.16,n+7.4),E(e,t*12,n+7.3,.4,.9,n+7.6,5)}for(let e of[-301,C+tn+18])E(e,0,0,38,36,30,10);for(let e of[0,C])for(let t of[-1,1])for(let n=1;n<15;n++){let r=e+t*n*9;for(let t of[-12.9,-3.1,3.1,12.9])D(e,t,79,r,k(r)+.6,.2)}return new Float32Array(t)}var an=e=>Jt(e),on=[.3912,-Math.sqrt(1-.3912**2)],sn=[589.8,605],[cn,ln]=on,un=Math.atan2(ln,cn),dn=e=>44-19e-6*e*e,fn=(e,t,n)=>[sn[0]+e*cn-t*ln,n,sn[1]+e*ln+t*cn];function pn(){let e=[];function t(t,n,r,i,a,o=0,s=0){let c=Math.atan2(n[2]-t[2],n[0]-t[0]),l=Math.hypot(n[0]-t[0],n[1]-t[1],n[2]-t[2]),u=Math.hypot(i[0]-t[0],i[1]-t[1],i[2]-t[2]),d=a<4;for(let f of[t,n,r,t,r,i]){let t=+(f===n||f===r),p=+(f===i||f===r);e.push(...f,d?t:l*t,d?1-p:u*p,c,a,o,s,.87,t*Math.round(l/1.8),f[1]/3.45)}}function n(e,n,r,i,a,o,s,c,l=0,u=0){let d=Math.cos(s),f=Math.sin(s),p=t=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([r,o])=>[e+(r*i*d-o*a*f)/2,t,n+(r*i*f+o*a*d)/2]),m=p(r),h=p(o);for(let e=0;e<4;e++)t(m[e],m[(e+1)%4],h[(e+1)%4],h[e],c,l,u);t(h[0],h[1],h[2],h[3],c<4?4:c,l,u)}function r(e,t,r,i,a,o,s){let[c,,l]=fn(e,t,r);n(c,l,r,i,a,o,un,s)}function i(e,n,r,i,a,o,s=36){let c=Math.hypot(n-e,a-i),l=(a-i)*o/c*.5,u=(n-e)*o/c*.5;t(fn(e+l,r,i-u),fn(n+l,r,a-u),fn(n-l,r,a+u),fn(e-l,r,i+u),s),o>.28&&t(fn(e-l,r-o*.32,i+u),fn(n-l,r-o*.32,a+u),fn(n-l,r+o*.32,a+u),fn(e-l,r+o*.32,i+u),37)}function a(e,n,r,i,a,o,s=36){let c=Math.hypot(r-n,a-i),l=(a-i)*o/c*.5,u=(r-n)*o/c*.5;t(fn(e,n+l,i-u),fn(e,r+l,a-u),fn(e,r-l,a+u),fn(e,n-l,i+u),s)}function o(e,n,r,i,a,o){t(fn(e,r,dn(e)+a),fn(n,r,dn(n)+a),fn(n,i,dn(n)+a),fn(e,i,dn(e)+a),o)}let s=e=>Math.abs(e)<=224?54+46*(e/224)**2:47+53*((448-Math.abs(e))/224)**2;for(let e=-55;e*16<458;e++){let t=e*16,n=t+16,a=dn(t),c=dn(n);o(t,n,-18.2,18.2,-.34,38),o(t,n,-18.2,18.2,-2.1,39);for(let l of[-1,1]){o(t,n,l*5.8,l*14.6,6,23),o(t,n,l*14.6,l*18.2,-.05,37);for(let e of[7.25,8.75,11.25,12.75])i(t,n,l*e,a,c,.21,37);for(let e of[5.8,14.6]){let o=l*e;if(i(t,n,o,a-1,c-1,1.62),i(t,n,o,a+5.6,c+5.6,1.09),i(t,t,o,a-1,a+5.9,.52),i(t,t+8,o,a-.8,(a+c)/2+5.6,.43),i(t+8,n,o,(a+c)/2+5.6,c-.8,.43),i(t,n,o,a+6.6,c+6.6,.56,37),t>=-448&&n<=448){i(t,n,o,s(t),s(n),.92,40);for(let n of[t,t+8])i(n,n,o,dn(n)+6,s(n),.28,40),e>10&&n===t&&r(n,o,s(n)+.25,.64,.68,s(n)+.92,5)}}i(t,n,l*18,a-.4,c-.4,.78),i(t,n,l*18,a+1.4,c+1.4,.13,37);for(let e=0;e<4;e++)i(t+e*4,t+e*4,l*18,a,a+1.4,.11);e%2==0&&(i(t,t,l*14.6,a+6,a+11,.24),r(t,l*14.6,a+10.9,1,.57,a+11.52,5))}e%3==0&&Math.abs(t)>445&&r(t,0,-3,5,29,a-1,41)}for(let e of[-1,1]){let t=e*224;r(e*458,0,-5,45,42,47,41),r(e*458,0,46,47,44,48,37),r(t,0,-5,26,48,9,41),r(t,0,8,23,45,12,41),r(t,0,11.5,24,46,13,37);for(let e of[-1,1]){let n=e*16.6;r(t,n,13,16,8,16,41),r(t,n,16,10.6,4.6,97,42);for(let e of[-1,1]){let a=n+e*2.55;for(let e of[-5.75,5.75])r(t+e,a,16,1.42,.96,97,37);for(let e of[-4.35,4.35])r(t+e,a,16,.39,.76,97,36);for(let e of[-5.8,5.8])r(t+e,a,16,2.1,1.34,23,36),r(t+e,a,22.8,2.26,1.55,23.3,37);for(let n=16;n<96;n+=8){i(t-5,t+5,a+e*.21,n,n+8,.62,37),i(t-5,t+5,a+e*.21,n+8,n,.62,37),r(t,a,n,12,.72,n+.82,36);for(let i of[-4.5,4.5])r(t+i,a+e*.37,n,.81,.21,n+.82,37)}}for(let[e,i,a,o]of[[95,13,7,97],[97,15,8,98.3],[98.3,12,6,101],[101,13,7,101.8]])r(t,n,e,i,a,o,37);for(let e of[-4.7,4.7]){r(t+e,n,101.8,2.34,3,104,36),r(t+e,n,104,2.92,3.4,104.55,37);for(let i=0;i<8;i++){let a=2.1*Math.sqrt(1-((i-3.5)/4)**2);r(t+e,n,104.55+i*.27,a,a,104.82+i*.27,37)}r(t+e,n,106.7,.68,.68,107.3,5)}}for(let e of[-6,6]){let n=t+e;for(let e of[20,31,52,84,95,97])a(n,-16,16,e,e,1.14);for(let e of[20,31,84])for(let t of[-15,0])a(n,t,t+15,e,e+11,.75,37),a(n,t,t+15,e+11,e,.75,37);let r=e=>83-17*(1-Math.sqrt(Math.max(0,1-(e/16)**2)));for(let e=-16;e<16;e++)a(n,e,e+1,r(e),r(e+1),1.75,37),a(n,e,e,r(e),85,.38)}for(let e of[19,30,83.5,95])r(t,0,e,12,32,e+1.03,36)}return new Float32Array(e)}var mn=`#version 300 es
layout(location=0) in vec3 local;
layout(location=1) in float material;
${Le}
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
  gl_Position=vec4(clip.xy*2.-clip.z,clip.z-2.*near.x,clip.z);
  // Cars past the Brooklyn anchorage have left the model.
  if(center>458.)gl_Position=vec4(0.,0.,2.,1.);
}`,hn=`#version 300 es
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
}`,gn=[mn,hn];function _n(e,t){let n=[];function r(e,t,r,i,a,o){let s=n=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,a])=>[e+i*t/2,n,a*r/2]),c=s(i),l=s(a);function u(e,t,r,i,a,o){for(let s of[e,t,r,e,r,i])n.push(...a[s],o)}for(let e=0;e<4;e++){let t=(e+1)%4;u(0,1,2,3,[c[e],c[t],l[t],l[e]],o===0&&e%2?3:o)}u(0,1,2,3,l,o===2?2:1),u(0,1,2,3,c,2)}r(0,18,3.03,.7,3.47,0),r(0,17.96,2.78,3.46,3.69,1),r(0,18.55,1.85,.45,.72,2);for(let e of[-6,6])r(e,3.05,2.61,.02,.73,2),r(e,3.4,2.04,3.69,3.91,1);let i=e.createVertexArray();e.bindVertexArray(i),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array(n),e.STATIC_DRAW);for(let t of[0,1])e.enableVertexAttribArray(t),e.vertexAttribPointer(t,t?1:3,e.FLOAT,!1,16,t*12);e.bindVertexArray(null);let a=t(mn,hn),o=t=>e.getUniformLocation(a,t),s=o(`near`),c=o(`observer`),l=o(`camera`),u=o(`sun`),d=o(`run`),f=o(`pixels`);return e.useProgram(a),e.uniform1i(o(`cityDepth`),6),e.uniform2fv(o(`rail`),on),e.uniform2fv(o(`origin`),sn),(t,r,o,p,m)=>{e.useProgram(a),e.uniform4fv(c,r),e.uniform2fv(s,m),e.uniform4fv(l,o),e.uniform4fv(u,p),e.uniform2f(f,e.canvas.width,e.canvas.height),e.bindVertexArray(i),e.clear(e.DEPTH_BUFFER_BIT),e.enable(e.DEPTH_TEST);for(let r of t)e.uniform3f(d,r.along,r.track,r.direction),e.drawArraysInstanced(e.TRIANGLES,0,n.length/4,10);e.disable(e.DEPTH_TEST),e.bindVertexArray(null)}}var vn=[{wheels:[1.42,.33],stations:[[2.35,.36,.62,.64,.62,.6],[2.27,.24,.7,.73,.8,.7],[1.75,.19,.82,.86,.9,.76],[.98,.18,.93,.97,.92,.74],[.28,.18,.96,1.36,.92,.62],[-.1,.18,.96,1.44,.92,.61],[-.75,.18,.97,1.43,.92,.61],[-1.55,.2,.99,1.13,.91,.68],[-2,.24,1,1.05,.88,.72],[-2.32,.36,.86,.9,.78,.68]]},{wheels:[1.42,.36],stations:[[2.38,.4,.86,.92,.72,.66],[2.3,.28,.98,1.04,.88,.78],[1.7,.22,1.06,1.12,.94,.8],[1.05,.21,1.09,1.15,.95,.8],[.45,.21,1.09,1.6,.95,.7],[.1,.21,1.1,1.7,.95,.7],[-1.5,.21,1.12,1.69,.95,.7],[-2,.26,1.12,1.6,.93,.7],[-2.3,.32,1.1,1.22,.9,.78],[-2.4,.42,.9,.95,.84,.74]]},{wheels:[1.75,.36],stations:[[2.8,.42,.9,.95,.8,.72],[2.68,.3,1.12,1.2,.93,.82],[2,.24,1.3,1.38,.99,.84],[1.35,.24,1.36,2.2,1,.82],[1,.24,1.36,2.42,1,.84],[-2.6,.24,1.36,2.44,1,.86],[-2.76,.3,1.34,2.38,.99,.85],[-2.8,.4,1.2,2.2,.96,.82]]},{wheels:[2.75,.5],stations:[[4.2,.5,1.3,1.4,.98,.94],[4.12,.4,1.6,2.4,1.1,1],[3.9,.4,1.62,2.62,1.12,1.04],[2.55,.4,1.62,2.64,1.12,1.04],[2.5,.62,2.4,2.5,.9,.9],[2.36,.62,2.4,2.5,.9,.9],[2.34,.92,3.3,3.52,1.26,1.24],[-4.1,.92,3.3,3.55,1.26,1.24],[-4.2,.95,3.25,3.5,1.25,1.22]]},{wheels:[3.4,.5],stations:[[6.1,.45,1.2,2.9,1.2,1.14],[6.02,.34,1.18,3.05,1.27,1.2],[5.6,.32,1.16,3.12,1.29,1.22],[-5.7,.32,1.16,3.12,1.29,1.22],[-6,.34,1.18,3.02,1.28,1.2],[-6.1,.45,1.2,2.85,1.24,1.14]]}];function yn(){let e=[],t=[];function n(t,n,r,i,a){let o=n.map((e,n)=>e-t[n]),s=r.map((e,n)=>e-t[n]),c=[o[1]*s[2]-o[2]*s[1],o[2]*s[0]-o[0]*s[2],o[0]*s[1]-o[1]*s[0]];[t,n,r].forEach((t,n)=>e.push(...t,...a?.[n]??c,i))}let r=()=>e.length/7;vn.forEach(({wheels:[e,i],stations:a},o)=>{let s=r(),c=a.map(([e,t,n,r,i,a])=>{let o=[[i*.9,t,e],[i,t+.16,e],[i*1.005,(t+n)/2+.06,e],[i*.985,n-.03,e],[i*.955,n,e],[a+.03,r-.055,e],[a*.86,r,e],[0,r+.02,e]];return[...o,...o.slice(0,-1).reverse().map(([e,t,n])=>[-e,t,n])]}),l=c[0].length,u=(e,t)=>{let n=c[Math.max(0,e-1)][t],r=c[Math.min(c.length-1,e+1)][t],i=c[e][Math.max(0,t-1)],a=c[e][Math.min(l-1,t+1)],o=r.map((e,t)=>e-n[t]),s=a.map((e,t)=>e-i[t]),u=[o[1]*s[2]-o[2]*s[1],o[2]*s[0]-o[0]*s[2],o[0]*s[1]-o[1]*s[0]],d=Math.hypot(...u)||1,f=u[0]*c[e][t][0]+u[1]*(c[e][t][1]-.8)<0?-1:1;return u.map(e=>e/d*f)};for(let e=1;e<c.length;e++)for(let t=1;t<l;t++){let r=c[e-1][t-1],i=c[e-1][t],s=c[e][t],d=c[e][t-1],f=Math.max(a[e-1][3]-a[e-1][2],a[e][3]-a[e][2])>.3,p=t===5||t===l-5,m=t>5&&t<l-5,h=o===3&&e>=6,g=Math.abs((a[e-1][3]-a[e][3])/(a[e-1][0]-a[e][0]))>.32,_=h?6:o===3&&e>3?5:p&&f||m&&g&&f?1:0,v=[u(e-1,t-1),u(e-1,t),u(e,t),u(e,t-1)];n(r,i,s,_,[v[0],v[1],v[2]]),n(r,s,d,_,[v[0],v[2],v[3]])}for(let[e,t]of[[c[0],1],[c.at(-1),-1]])for(let r=2;r<l;r++){let i=[0,.05,t];n(e[0],e[r-1],e[r],o===4&&r>4&&r<l-4?1:o===3&&t<0?6:0,[i,i,i])}let d=Math.max(...a.map(e=>e[4]));for(let t of[-1,1])for(let r of[-1,1])for(let a=0;a<12;a++){let o=(t,n,a)=>[a,i+n*Math.sin(t*Math.PI/6),r*e+n*Math.cos(t*Math.PI/6)],s=t*(d+.012),c=t*(d-.24),l=[t,0,0];n([s,i,r*e],o(a,i,s),o(a+1,i,s),2,[l,l,l]);let u=[a,a+1].map(e=>[0,Math.sin(e*Math.PI/6),Math.cos(e*Math.PI/6)]);n(o(a,i,s),o(a,i,c),o(a+1,i,c),2,[u[0],u[0],u[1]]),n(o(a,i,s),o(a+1,i,c),o(a+1,i,s),2,[u[0],u[1],u[1]])}for(let[e,t]of[[a[1],3],[a.at(-2),4]])for(let r of[-1,1]){let i=t===3?1:-1,o=(t===3?a[0][0]:a.at(-1)[0])+i*.015,s=(e[1]+e[2])/2+.1,c=e[4]*.93,l=[r*.2,0,i],u=[[r*c,s-.07,o-i*.09],[r*c*.62,s-.07,o],[r*c*.62,s+.08,o],[r*c,s+.08,o-i*.09]];n(u[0],u[1],u[2],t,[l,l,l]),n(u[0],u[2],u[3],t,[l,l,l])}t.push([s,r()-s])});let i=r(),a=[[0,1,0],[0,1,0],[0,1,0]];for(let e of[20,21])n([-1,0,-1],[1,0,-1],[1,0,1],e,a),n([-1,0,-1],[1,0,1],[-1,0,1],e,a);return{data:new Float32Array(e),ranges:t,decal:i}}var bn=`#version 300 es
layout(location=0) in vec3 pos;
layout(location=1) in vec3 normal;
layout(location=2) in float material;
layout(location=3) in vec4 place;   // x, y, z, bearing
layout(location=4) in vec4 motion;  // pitch, roll, model, colour
layout(location=5) in vec2 lamp;    // brake, opacity
${Le}
uniform vec4 region,sun;
uniform float cityBase;
flat out vec4 look;
flat out int part;
out vec3 local,world,facing;
void main(){
  part=int(material+.5);
  float s=sin(place.w),c=cos(place.w);
  vec3 q=pos,n=normal;
  float size=motion.z<.5?4.7:motion.z<1.5?4.8:motion.z<2.5?5.6:motion.z<3.5?8.4:12.2;
  float tall=motion.z<.5?1.45:motion.z<1.5?1.7:motion.z<2.5?2.4:3.4;
  if(part==20){
    // One soft patch under the sills, stretched away from the sun.
    q=vec3(pos.x*1.35,.03,pos.z*(size*.5+.45));
  }else if(part==21)q=vec3(pos.x*3.4,.05,size*.5+7.5+pos.z*8.);
  else{
    // The body moves on its springs. The tyres stay planted.
    if(part!=2){
      q.y+=pos.z*sin(motion.x)+pos.x*sin(motion.y);
      n.z-=n.y*motion.x;n.x-=n.y*motion.y;
    }
    q.y=max(q.y,.0);
  }
  world=place.xyz+vec3(q.x*c+q.z*s,q.y,-q.x*s+q.z*c);
  // Lamps stay about a pixel wide after dark however far away the car is.
  if(part==3||part==4){
    float grow=distance(world,observer.xyz)*.00075*(1.-sun.z);
    world+=vec3(sign(pos.x)*c+sign(pos.z)*s,.0,-sign(pos.x)*s+sign(pos.z)*c)*grow;
    world.y+=(pos.y>(motion.z>2.5?1.1:.72)?1.:-.3)*grow;
  }
  if(part==20&&sun.x>0.){
    float reach=min(3.2,tall*.5/tan(radians(max(6.,sun.x))));
    world.xz+=vec2(cos(sun.y),-sin(sun.y))*reach*.55;
  }
  facing=vec3(n.x*c+n.z*s,n.y,-n.x*s+n.z*c);
  local=part>=20?pos:q;
  look=vec4(motion.zw,lamp);
  vec3 p=projectPoint(world);
  vec2 uv=vec2(p.x,(p.y-cityBase*p.z)/(1.-cityBase));
  gl_Position=vec4((uv-region.xy*p.z)*2./region.zw-p.z,p.z-2.*near.x,p.z);
}`,xn=`#version 300 es
precision highp float;
precision highp int;
uniform highp sampler2D cityDepth;
uniform highp sampler2DShadow occluders,sharp;
uniform vec4 region,sun,observer;
uniform vec2 near,frameSize,frameAt;
${Ge}
${Ke}
flat in vec4 look;
flat in int part;
in vec3 local,world,facing;
out vec4 color;
void main(){
  vec2 uv=region.xy+(gl_FragCoord.xy-frameAt)/frameSize*region.zw;
  float d=1./gl_FragCoord.w;
  // Tyres touch the road, so allow them a hand's width into its depth.
  float slack=near.x*(part>=20?.5:.12)/(d*d);
  if(uv.y<0.||textureLod(cityDepth,uv,0.).r<gl_FragCoord.z-slack-(part>=20?6e-7:0.))discard;
  float day=sun.z,night=1.-day;
  vec3 up=vec3(0.,1.,0.);
  float alt=radians(sun.x);
  vec3 L=vec3(-cos(sun.y)*cos(alt),sin(alt),sin(sun.y)*cos(alt));
  if(part==20){
    vec2 e=1.-smoothstep(vec2(.45,.72),vec2(1.),abs(local.xz));
    float open=sun.x>0.?visibility(world,up):0.;
    color=vec4(0.,0.,0.,e.x*e.y*mix(.34,.62,open*day)*look.w);
    return;
  }
  if(part==21){
    // Two dipped beams that merge a few metres ahead.
    float z=local.z*.5+.5,x=local.x*3.4;
    float beams=exp(-pow((abs(x)-.62)/(.35+1.5*z),2.));
    float glow=beams*smoothstep(0.,.16,z)*pow(1.-z,1.6)*night;
    color=vec4(vec3(1.,.91,.74)*glow*.30*look.w,0.);
    return;
  }
  vec3 N=normalize(facing),V=normalize(world-observer.xyz);
  if(dot(N,V)>0.)N=normalize(N-1.02*dot(N,V)*V);
  // Widen the highlight where the surface curves inside a pixel
  // (Tokuyoshi and Kaplanyan, 2019), which stops small bodies sparkling.
  vec3 nx=dFdx(N),ny=dFdy(N);
  float curve=min(.18,.5*(dot(nx,nx)+dot(ny,ny)));
  float k=look.y,m=look.x;
  // Fleet colours by share: white, black, grey, silver, then blue and red.
  vec3 paint=k<.25?vec3(.72,.73,.73):k<.47?vec3(.018,.019,.022):k<.66?vec3(.11,.115,.125):k<.80?vec3(.42,.43,.45):
    k<.90?vec3(.03,.07,.17):k<.96?vec3(.28,.025,.02):vec3(.05,.10,.075);
  if(m>.5&&m<1.5&&k>.42&&k<.70)paint=vec3(.86,.50,.02); // yellow cab
  if(m>1.5&&m<3.5)paint=k<.6?vec3(.74,.75,.75):k<.8?vec3(.16,.10,.055):vec3(.05,.09,.2);
  if(m>3.5)paint=local.y>1.05&&local.y<1.2?vec3(.75,.55,.05):local.y<1.05?vec3(.03,.09,.28):vec3(.05,.16,.42);
  float rough=.34,coat=.04,metal=0.;
  if(part==1){
    paint=vec3(.010,.012,.014);rough=.06;
    // Pillars between the side windows.
    if(m<1.5&&abs(local.x)>.5&&min(abs(local.z+.28),abs(local.z+1.32))<.045){paint=vec3(.02);rough=.5;}
  }
  if(part==2){float r=length(vec2(local.y-.35,abs(abs(local.z)-1.42)));paint=vec3(.017);rough=.85;
    if(m<2.5&&r<.21&&abs(N.y)<.5){paint=vec3(.17,.175,.18);rough=.4;}}
  if(part==5){paint=vec3(.03);rough=.7;}
  if(part==6){paint=k<.7?vec3(.70,.71,.70):vec3(.30,.22,.13);rough=.6;}
  if(part==0&&local.y<.34)paint*=.35;
  rough=sqrt(clamp(rough*rough+curve,0.,1.));
  float shade=sun.x>0.?visibility(world+up*.3,N):0.;
  vec3 light=mix(vec3(1.7,.66,.22),vec3(2.35,2.16,1.86),smoothstep(0.,22.,sun.x))*shade*smoothstep(-.3,4.,sun.x);
  vec3 sky=mix(vec3(.012,.018,.036)+sun.w*vec3(.16,.12,.17),vec3(.40,.54,.74),day);
  // Down in the streets the buildings hide about half the sky.
  float access=mix(.42,1.,smoothstep(4.,11.,world.y));
  sky*=access;
  vec3 road=mix(vec3(.030,.021,.013),vec3(.11,.11,.105)*(.35+shade),day)+sun.w*.02;
  vec3 lamps=night*vec3(.40,.28,.16)*.34;
  vec3 ambient=mix(road,sky,.5+.5*N.y)+lamps*(.4+.6*max(0.,N.y));
  vec3 H=normalize(L-V);
  float a=rough*rough,n=max(0.,dot(N,H)),q=n*n*(a*a-1.)+1.;
  float ggx=min(18.,a*a/(3.1416*q*q)*.25/max(.12,.5*dot(N,-V)+.1));
  float F=coat+(1.-coat)*pow(1.-clamp(dot(N,-V),0.,1.),5.);
  vec3 R=reflect(V,N);
  vec3 mirror=mix(road,mix(sky*.62,sky*1.5,smoothstep(0.,.5,R.y)),smoothstep(-.12,.10,R.y));
  vec3 col=paint*(ambient+light*max(0.,dot(N,L))/3.1416*2.2)*(1.-F)+F*(1.-.6*rough)*mirror+coat*ggx*light*max(0.,dot(N,L));
  if(part==1&&m>3.5)col+=night*vec3(.62,.55,.42)*.55;
  if(part==3)col=mix(vec3(.55,.57,.58)*(ambient+.3*light),vec3(3.2,2.9,2.3),max(night,.0)*.95)+day*.12;
  if(part==4)col=vec3(.16,.008,.006)*(ambient+.4*light)+vec3(1.9,.05,.02)*(night*.34+look.z*.85);
  vec3 display=max(col,vec3(0.)),shoulder=max(vec3(0.),display-.6);
  display-=shoulder*shoulder/(.4+shoulder);
  display=mix(display*12.92,1.055*pow(display,vec3(1./2.4))-.055,step(.0031308,display));
  vec3 haze=mix(vec3(.095,.121,.175)+sun.w*vec3(.656,.338,.223),vec3(.848,.904,.933),day);
  display=mix(display,haze,1.-exp(-d*.00016));
  color=vec4(display*look.w,look.w);
}`,Sn=[bn,xn];function Cn(e,t){let n=yn(),r=t(bn,xn),i=vn.length,a=e.getUniformLocation(r.program,`frameSize`),o=e.getUniformLocation(r.program,`frameAt`),s=e.createBuffer(),c=e.createBuffer(),l=e.createVertexArray(),u=1240;e.bindVertexArray(l),e.bindBuffer(e.ARRAY_BUFFER,s),e.bufferData(e.ARRAY_BUFFER,n.data,e.STATIC_DRAW);for(let[t,n,r]of[[0,3,0],[1,3,3],[2,1,6]])e.enableVertexAttribArray(t),e.vertexAttribPointer(t,n,e.FLOAT,!1,28,r*4);e.bindBuffer(e.ARRAY_BUFFER,c),e.bufferData(e.ARRAY_BUFFER,u*10*4,e.DYNAMIC_DRAW);for(let t of[3,4,5])e.enableVertexAttribArray(t),e.vertexAttribDivisor(t,1);e.bindVertexArray(null);let d=new Float32Array(u*10),f=t=>{for(let[n,r,i]of[[3,4,0],[4,4,4],[5,2,8]])e.vertexAttribPointer(n,r,e.FLOAT,!1,40,(t*10+i)*4)};return(t,s,u,p,m,h,g)=>{let[_,v,y,b]=s,x=Math.cos(u[3]),S=Math.sin(u[3]),C=-Math.cos(_),w=Math.sin(_),T=Array(i).fill(0),E=[],D=[1,1,0,0];for(let e=0;e<t.length;e+=10){let n=t[e]-u[0],r=t[e+1]+1-u[1],i=t[e+2]-u[2],a=n*C+i*w,o=a*x+r*S;if(o<-6||o>2600)continue;let s=Math.max(2,o),c=.5+v*(n*w-i*C)/s,l=b+y*(r*x-a*S)/s,d=8*v/s,f=5*y/s;c<-d||c>1+d||l<-f||l>1+f||(l+f>g&&(D[0]=Math.min(D[0],c-d),D[2]=Math.max(D[2],c+d),D[1]=Math.min(D[1],l-f),D[3]=Math.max(D[3],l+f)),E.push(e),T[t[e+6]]++)}if(!E.length)return;let O=T.map((e,t)=>T.slice(0,t).reduce((e,t)=>e+t,0)),k=[...O];for(let e of E)d.set(t.subarray(e,e+10),k[t[e+6]]++*10);if(e.bindVertexArray(l),e.bindBuffer(e.ARRAY_BUFFER,c),e.bufferSubData(e.ARRAY_BUFFER,0,d.subarray(0,E.length*10)),e.viewport(m[0],m[1],m[2],m[3]),r(s,p,0,h),e.uniform2f(a,m[2],m[3]),e.uniform2f(o,m[0],m[1]),e.enable(e.BLEND),f(0),e.drawArraysInstanced(e.TRIANGLES,n.decal,p[2]<1?12:6,E.length),e.enable(e.DEPTH_TEST),T.forEach((t,r)=>{t&&(f(O[r]),e.drawArraysInstanced(e.TRIANGLES,...n.ranges[r],t))}),e.disable(e.DEPTH_TEST),e.disable(e.BLEND),e.bindVertexArray(null),D[2]>D[0])return D}}var wn=3,Tn=-1800,En=-1100,Dn=1050,On=1200,kn=new Set([5,17,22,23,25,28,33,35,40,44,45,49]);function An(e,t){let n=new Int16Array(Dn*On).fill(32767),r=new Int16Array(Dn*On).fill(-32768);function i(e,t,i,a){if(e<0||t<0||e>=Dn||t>=On)return;let o=t*Dn+e;n[o]=Math.min(n[o],a*10),r[o]=Math.max(r[o],i*10)}for(let[n,r]of[[e,!0],[t,!1]])for(let e of n)for(let t=0;t<e.length;t+=36){if(!r&&kn.has(e[t+6]))continue;let n=(e[t]-Tn)/wn,a=(e[t+2]-En)/wn,o=(e[t+12]-Tn)/wn,s=(e[t+12+2]-En)/wn,c=(e[t+24]-Tn)/wn,l=(e[t+24+2]-En)/wn,u=Math.max(e[t+1],e[t+12+1],e[t+24+1]),d=r?0:Math.min(e[t+1],e[t+12+1],e[t+24+1]);if(u<3.4)continue;for(let[e,t,r,f]of[[n,a,o,s],[o,s,c,l],[c,l,n,a]]){let n=Math.ceil(Math.max(Math.abs(r-e),Math.abs(f-t))*1.5)||1;for(let a=0;a<=n;a++)i(Math.floor(e+(r-e)*a/n),Math.floor(t+(f-t)*a/n),u,d)}let f=(o-n)*(l-a)-(c-n)*(s-a);if(!(Math.abs(f)<2))for(let e=Math.floor(Math.min(a,s,l));e<=Math.max(a,s,l);e++)for(let t=Math.floor(Math.min(n,o,c));t<=Math.max(n,o,c);t++){let r=t+.5,p=e+.5,m=((o-n)*(p-a)-(r-n)*(s-a))/f,h=((r-n)*(l-a)-(c-n)*(p-a))/f;m>=0&&h>=0&&m+h<=1&&i(t,e,u,d)}}let a=new Uint8Array(Dn*On),o=new Int32Array(Dn*On),s=0,c=0,l=e=>{!a[e]&&!(n[e]<80&&r[e]>42)&&(a[e]=1,o[c++]=e)};for(l(Math.floor((300-En)/wn)*Dn+Math.floor((0-Tn)/wn));s<c;){let e=o[s++],t=e%Dn;t&&l(e-1),t<Dn-1&&l(e+1),e>=Dn&&l(e-Dn),e<Dn*(On-1)&&l(e+Dn)}for(let e=0;e<a.length;e++)!a[e]&&!(n[e]<80&&r[e]>42)&&(n[e]=0,r[e]=Math.max(r[e],90));function u(e,t,i,a=2.6){let o=Math.floor((e-a-Tn)/wn),s=Math.floor((e+a-Tn)/wn),c=Math.floor((i-a-En)/wn),l=Math.floor((i+a-En)/wn);for(let e=Math.max(0,c);e<=Math.min(On-1,l);e++)for(let i=Math.max(0,o);i<=Math.min(Dn-1,s);i++){let a=e*Dn+i;if(t>n[a]/10-1.4&&t<r[a]/10+1.8)return!0}return!1}return{hit:u,clearance(e,t,n){for(let r of[4,8,16,32,64])if(u(e,t,n,r)||u(e,t-r,n,2)||u(e,t+r,n,2))return r/2;return 64}}}function jn(e){let t=new Map;function n(n,r){let i=e.createProgram();for(let[t,a]of[[e.VERTEX_SHADER,n],[e.FRAGMENT_SHADER,r]]){let n=e.createShader(t);e.shaderSource(n,a),e.compileShader(n),e.attachShader(i,n),e.deleteShader(n)}return e.linkProgram(i),t.set(n+r,i),i}let r=`#version 300 es
    precision highp float;
    void main(){}`,i=[[ze,et],[ze,nt],[ze,tt],[Ie,He],[Ie,rt],[qe,r],[ze,r],[Je,Ye],[Ie,Ze],...Wt,gn,Sn,Pt,kt];for(let[e,t]of i)n(e,t);return{started:t,begin:n,depthOnly:r}}async function Mn(e,t){let n=jn(e),r=e.getExtension(`KHR_parallel_shader_compile`);if(r){e.flush();let i=[...n.started.values()];for(;i.length;){if(await new Promise(e=>setTimeout(e,16)),!t()||e.isContextLost())throw Error(`Lost skyline context`);for(;i.length&&e.getProgramParameter(i[0],r.COMPLETION_STATUS_KHR);)i.shift()}}return n}async function Nn(e,t,n=!1){let r=()=>new Promise(e=>setTimeout(e,0)),i=rn(e),a=pn();await r();let o=an(e);await r();let s=An([o],[i,a]),c=St(bt(o,12,[e.ground.land,e.ground.deck]));await r();let l=st(it([i,o,t]),n),u=st(it([a]),n),d=l.data.byteLength/32;return{model:e,baseMap:s,visible:c,town:l,crossing:u,mesh:{boxes:new Float32Array([...l.boxes,...u.boxes]),first:new Int32Array([...l.first,...u.first.map(e=>e+d)]),count:new Int32Array([...l.count,...u.count])},cityCount:d}}function Pn(e,t,r,i=()=>{},a){let{model:s,baseMap:c,visible:l,town:u,crossing:d,mesh:p,cityCount:m}=r,h=[0,0,1,1],_=[0,0,1,1],v=f,y=0,b=[[-900,100,920],[-760,95,430]],x=[[-300,100,700],[560,60,620]],S=b,C=30,w=[50,0],T=0,E=0,D=0,O=12,{started:k,begin:A,depthOnly:j}=t;function M(t,n){let r=k.get(t+n)??A(t,n);if(k.delete(t+n),!e.getProgramParameter(r,e.LINK_STATUS))throw Error(e.getProgramInfoLog(r)+` `+e.getAttachedShaders(r)?.map(t=>e.getShaderInfoLog(t)));return r}function N(t,n){let r=M(t,n),i=e.getUniformLocation(r,`camera`),a=e.getUniformLocation(r,`sun`),o=e.getUniformLocation(r,`observer`),s=e.getUniformLocation(r,`cityBase`),c=e.getUniformLocation(r,`marches`),l=e.getUniformLocation(r,`wideFocus`),u=e.getUniformLocation(r,`nearFocus`),d=e.getUniformLocation(r,`near`),f=e.getUniformLocation(r,`mirror`),p=e.getUniformLocation(r,`riverScale`),m=e.getUniformLocation(r,`waveTime`),g=e.getUniformLocation(r,`roomTime`),b=e.getUniformLocation(r,`region`),x=e.getUniformLocation(r,`skySize`);e.useProgram(r);let O={occluders:1,scan:2,bump:3,clouds:4,sharp:5,cityDepth:6,plan:8,planColor:9,mirroredCity:10,styles:11,horizons:12};for(let t in O)e.uniform1i(e.getUniformLocation(r,t),O[t]);return Object.assign((t,n,O=0,k=h)=>{e.useProgram(r);let A=k===_;c&&e.uniform1i(c,A?7:C),l&&e.uniform3fv(l,S[0]),u&&e.uniform3fv(u,S[1]),d&&e.uniform2fv(d,w),f&&e.uniform1i(f,+A),p&&e.uniform2f(p,_[3],e.canvas.height),b&&e.uniform4fv(b,k),x&&e.uniform2f(x,T,E),o&&e.uniform4fv(o,v),s&&e.uniform1f(s,A?0:y),e.uniform4fv(i,t),e.uniform4fv(a,n),m&&e.uniform1f(m,O),g&&e.uniform1f(g,D)},{program:r})}let P=N(Ie,He),F=N(Ie,rt),I=N(qe,j),L=N(ze,j),R=M(Je,Ye),z=M(Ie,Ze),B=N(ze,et),V=N(ze,tt),H=N(ze,nt),U=e.getUniformLocation(B.program,`softSun`),W=e.getUniformLocation(H.program,`softSun`);function ee(t,n,r,i,a,o,s=!1){H(n,r,i,a),e.uniform1i(W,+o),se(t,0,u.split),se(t,m,m+d.split),s?V(n,r,i,a):(B(n,r,i,a),e.uniform1i(U,+o)),se(t,u.split,m),se(t,m+d.split,1/0)}let G=!1,K=0,te=0,q=e.getUniformLocation(I.program,`close`),J=o(a?.loads??1/0),ne=Ft(e,M,l,i,J,a?.shops),re=At(e,M,l,i,J,a?.mesh),ie=(e,t,n,r=2.6)=>c.hit(e,t,n,r)||re.hit(e,t,n,r),ae={hit:ie,clearance(e,t,n){for(let r of[4,8,16,32,64])if(ie(e,t,n,r)||ie(e,t-r,n,2)||ie(e,t+r,n,2))return r/2;return 64}};e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,u.data.byteLength+d.data.byteLength,e.STATIC_DRAW),e.bufferSubData(e.ARRAY_BUFFER,0,u.data),e.bufferSubData(e.ARRAY_BUFFER,u.data.byteLength,d.data);let oe=e.getExtension(`WEBGL_multi_draw`);function se(t,n,r){let i=ct(t,n,r);if(!i)return;let{starts:a,counts:o}=t,{i:s,n:c}=i;if(oe)oe.multiDrawArraysWEBGL(e.TRIANGLES,a,s,o,s,c);else for(let t=s;t<s+c;t++)e.drawArrays(e.TRIANGLES,a[t],o[t]);i.restore()}function ce({starts:t,counts:n}){t.length&&(oe?oe.multiDrawArraysWEBGL(e.TRIANGLES,t,0,n,0,t.length):t.forEach((t,r)=>e.drawArrays(e.TRIANGLES,t,n[r])))}for(let[t,n,r,i,a]of[[0,3,e.FLOAT,0,0],[1,2,e.FLOAT,0,12],[2,1,e.SHORT,1,20],[3,2,e.UNSIGNED_BYTE,0,22],[4,4,e.UNSIGNED_SHORT,0,24]])e.enableVertexAttribArray(t),e.vertexAttribPointer(t,n,r,!!i,32,a);let le=Math.min(e.getParameter(e.MAX_TEXTURE_SIZE),e.getParameter(e.MAX_RENDERBUFFER_SIZE)),Y=e.getExtension(`EXT_texture_filter_anisotropic`),ue=Y?e.getParameter(Y.MAX_TEXTURE_MAX_ANISOTROPY_EXT):1,de=Y&&ue>4?e.createSampler():null;Y&&de&&(e.samplerParameteri(de,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.samplerParameterf(de,Y.TEXTURE_MAX_ANISOTROPY_EXT,4));let X=e.TEXTURE_2D;function Z(t){e.activeTexture(e.TEXTURE0+t);let n=e.createTexture();e.bindTexture(X,n);for(let t of[e.TEXTURE_WRAP_S,e.TEXTURE_WRAP_T])e.texParameteri(X,t,e.CLAMP_TO_EDGE);return n}let fe=e.TEXTURE_2D_ARRAY,pe=new Map;async function me(t,n){if(t===4){let r=pe.get(t);r&&e.deleteTexture(r),pe.set(t,Z(t)),e.texStorage2D(X,Math.floor(Math.log2(n.width))+1,e.RGBA8,n.width,n.height),e.texSubImage2D(X,0,0,0,e.RGBA,e.UNSIGNED_BYTE,n),e.texParameteri(X,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),Y&&e.texParameterf(X,Y.TEXTURE_MAX_ANISOTROPY_EXT,ue),e.generateMipmap(X),e.activeTexture(e.TEXTURE0);return}let r=n.height/512,i=await Promise.all([0,1].map(e=>createImageBitmap(n,e*512,0,512,n.height)));for(let[t,n]of i.entries())e.activeTexture(e.TEXTURE2+t),e.bindTexture(fe,e.createTexture()),e.texStorage3D(fe,10,e.RGBA8,512,512,r),e.texSubImage3D(fe,0,0,0,0,512,512,r,e.RGBA,e.UNSIGNED_BYTE,n),e.texParameteri(fe,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),Y&&e.texParameterf(fe,Y.TEXTURE_MAX_ANISOTROPY_EXT,ue),e.generateMipmap(fe),n.close();e.activeTexture(e.TEXTURE0)}Z(11),e.texStorage2D(X,1,e.RGBA32F,5,s.styles.length),e.texSubImage2D(X,0,0,0,5,s.styles.length,e.RGBA,e.FLOAT,Yt(s));for(let t of[e.TEXTURE_MIN_FILTER,e.TEXTURE_MAG_FILTER])e.texParameteri(X,t,e.NEAREST);function Q(){let t=e.createFramebuffer();return e.bindFramebuffer(e.FRAMEBUFFER,t),t}function he(){if(e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE)throw Error(`Incomplete skyline framebuffer`)}let ge=e.getExtension(`WEBGL_debug_renderer_info`),_e=/swiftshader|llvmpipe|softpipe|software|basic render/i.test(String(e.getParameter(ge?ge.UNMASKED_RENDERER_WEBGL:e.RENDERER))),ve=!a&&!_e,$=[[1,ve?2048:1024],[5,ve?4096:2048]].map(([t,n])=>{let r=Q(),i=Z(t);return e.texStorage2D(X,1,e.DEPTH_COMPONENT24,n,n),e.texParameteri(X,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(X,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,X,i,0),e.drawBuffers([e.NONE]),e.readBuffer(e.NONE),he(),{frame:r,size:n}});{let t=Q(),n=ve?1792:1152,r=n,i=Z(8);e.texStorage2D(X,1,e.DEPTH_COMPONENT24,n,r),e.texParameteri(X,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(X,e.TEXTURE_MAG_FILTER,e.NEAREST),e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,X,i,0);let a=Z(9);e.texStorage2D(X,1,e.RGBA8,n,r),e.texParameteri(X,e.TEXTURE_MIN_FILTER,e.NEAREST),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,X,a,0),he(),e.viewport(0,0,n,r),e.enable(e.DEPTH_TEST),e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT),e.useProgram(R),e.drawArrays(e.TRIANGLES,0,m),e.disable(e.DEPTH_TEST),e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,X,null,0);let o=Z(12);e.texStorage2D(X,1,e.RGBA8,384,384),e.texParameteri(X,e.TEXTURE_MIN_FILTER,e.LINEAR),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,X,o,0),he(),e.viewport(0,0,384,384),e.useProgram(z),e.uniform1i(e.getUniformLocation(z,`plan`),8),e.drawArrays(e.TRIANGLES,0,3),e.deleteProgram(z),e.bindFramebuffer(e.FRAMEBUFFER,null),e.deleteFramebuffer(t),e.activeTexture(e.TEXTURE0)}let ye=Q(),be=Z(10),xe=e.createRenderbuffer();e.bindRenderbuffer(e.RENDERBUFFER,xe),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,X,be,0),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.RENDERBUFFER,xe);let Se=0,Ce=0;function we(t,n,r,i){let{width:a,height:o}=e.canvas;_[3]=Math.min(1,t[3]-t[2]*Math.tan(v[3])+.04);let s=Math.min(.54*(i||1),Math.sqrt(51e4/(a*o)),le/Math.max(a,o)),c=Math.max(1,Math.round(a*s)),u=Math.max(1,Math.round(o*s*.68));e.activeTexture(e.TEXTURE10),e.bindFramebuffer(e.FRAMEBUFFER,ye),(Se!==c||Ce!==u)&&(Se=c,Ce=u,e.texImage2D(X,0,e.RGBA,c,u,0,e.RGBA,e.UNSIGNED_BYTE,null),e.bindRenderbuffer(e.RENDERBUFFER,xe),e.renderbufferStorage(e.RENDERBUFFER,e.DEPTH_COMPONENT24,c,u),he()),e.viewport(0,0,Se,Ce),P(t,n,r,_),e.drawArrays(e.TRIANGLES,0,3),Qe(t,n,r,_,l.select(p,lt(t,v,w[0],0,_),!1,w[1])),e.invalidateFramebuffer(e.FRAMEBUFFER,[e.DEPTH_ATTACHMENT]),e.bindFramebuffer(e.FRAMEBUFFER,null),e.generateMipmap(X),e.activeTexture(e.TEXTURE0)}let Te=Q(),Ee=Z(6);e.texParameteri(X,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(X,e.TEXTURE_MAG_FILTER,e.NEAREST),e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,X,Ee,0);let De=Z(0);e.texParameteri(X,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,X,De,0),e.bindFramebuffer(e.FRAMEBUFFER,null);let Oe,ke=``,Ae=``,je,Me,Ne=[],Pe=[],Fe=[],Le,Re=new Float32Array,Be=0;function Ve(t=!1){je??=Gt(e,M),t&&(Me??=_n(e,M)),Le??=Cn(e,N)}function Ge({along:e,track:t}){let n=[-95,95].map(n=>[sn[0]+(e+n)*on[0]-t*on[1],sn[1]+(e+n)*on[1]+t*on[0]]),[r,i]=n.map(e=>e[0]).sort((e,t)=>e-t),[a,o]=n.map(e=>e[1]).sort((e,t)=>e-t);return[r-3,20,a-3,i+3,50,o+3]}let Ke=!1;function Xe(t,n,r){let{width:i,height:a}=e.canvas,o=Math.round(a*y);Ke=v!==f&&re.life(v,t,w,r,n[2],O);let s=Ne.filter(e=>l.sees(...Ge(e)));Be=Number(Ke)+Re.length+Fe.length+s.length,s.length?Me?.(s,v,t,n,w):Re.length&&e.clear(e.DEPTH_BUFFER_BIT);let c=Re.length?Le?.(Re,t,v,n,[0,o,i,a-o],h,t[3]-t[2]*Math.tan(v[3])):void 0;if(e.viewport(0,0,i,a),Fe.length&&Ve(),Pe=je?.(Fe,t,v,y,n,r,i,a,h,w)??[],Ke&&Pe.push([0,0,i,a]),c){let[e,t,n,r]=c.map((e,t)=>Math.max(0,Math.min(1,e))*(t%2?a:i));Pe.push([Math.floor(e)-1,Math.floor(t)-1,Math.ceil(n-e)+3,Math.ceil(r-t)+3])}}function Qe(t,n,r,i=h,a=l.select(p)){e.enable(e.DEPTH_TEST),e.clear(e.DEPTH_BUFFER_BIT),e.colorMask(!1,!1,!1,!1),L(t,n,r,i),ce(a),e.colorMask(!0,!0,!0,!0),i===h&&v!==f&&(ne.draw(t,v,w,n[2]),re.draw(t,v,w,n)),e.depthFunc(e.EQUAL),ee(a,t,n,r,i,ve&&i!==_&&(v===f||i!==h),G&&i===h),i===h&&(e.depthRange(1,1),P(t,n),e.drawArrays(e.TRIANGLES,0,3),e.depthRange(0,1)),e.depthFunc(e.LESS),e.disable(e.DEPTH_TEST)}function $e(t,r,i,o,s=f,c=0,u=[],d,m=[50,g(s[1])],h=!1,_=12){O=_,Fe=o,Ne=u,v=s,G=c>0&&v!==f,ne.prefetch(s),re.prefetch(s),w=m,y=v===f?t[3]:0,l.aim(t,v,w[0],y),Re=d(l.sees);let k=h||v[0]>f[0]?x:b;h&&(k=[x[0],[Math.round((v[0]-Math.cos(t[0])*260)/160)*160,60,Math.round((v[2]+Math.sin(t[0])*260)/160)*160]]),S=k,C=_e?5:ve?c&&c<1.5?16:30:c&&c<1.5?12:18;let{width:A,height:j}=e.canvas,M=Math.round(j*y);if(r[0]>0){Oe!==r&&(ke=Ae=``),Oe=r;let n=[S[0].join(),S[1].join()];e.enable(e.DEPTH_TEST);for(let[i,{frame:a,size:o}]of $.entries())n[i]!==(i?Ae:ke)&&(I(t,r),e.bindFramebuffer(e.FRAMEBUFFER,a),e.viewport(0,0,o,o),e.clear(e.DEPTH_BUFFER_BIT),e.uniform1i(q,i),ce(l.select(p,ut(r,S[i],i?We:Ue),!1)));[ke,Ae]=n,e.disable(e.DEPTH_TEST)}D=Math.floor(Date.now()/15e3)*15%86400;let N=_e?9e5:ve?155e5:a.city,P=v!==f&&!!a,L=Math.min(P?1:c||2,Math.sqrt(N/(A*(j-M))),le/Math.max(A,j-M)),R=Math.floor(A*L),z=Math.floor((j-M)*L);e.bindFramebuffer(e.FRAMEBUFFER,Te),(T!==R||E!==z)&&(n?.mark(`allocate city targets`,{W:R,H:z}),T=R,E=z,e.texImage2D(X,0,e.RGBA,T,E,0,e.RGBA,e.UNSIGNED_BYTE,null),e.activeTexture(e.TEXTURE6),e.texImage2D(X,0,e.DEPTH_COMPONENT24,T,E,0,e.DEPTH_COMPONENT,e.UNSIGNED_INT,null),e.activeTexture(e.TEXTURE0),he()),K=ve&&!c&&v!==f&&r[0]>0?Math.ceil(T*E/65e4):0,te=0,e.viewport(0,0,T,E),c&&de&&(e.bindSampler(2,de),e.bindSampler(3,de)),Qe(t,r,i),c&&de&&(e.bindSampler(2,null),e.bindSampler(3,null)),e.bindFramebuffer(e.FRAMEBUFFER,null),e.generateMipmap(X),l.river&&we(t,r,i,P?1:c),e.viewport(0,0,A,j),F(t,r,i),e.drawArrays(e.TRIANGLES,0,3),Xe(t,r,i),n?.frame(e,G)}function it(t,n,r){let i=Math.floor(te*E/K),a=Math.floor(++te*E/K),o=[0,i/E,1,(a-i)/E],s=l.select(p,lt(t,v,w[0],y,o));return e.bindFramebuffer(e.FRAMEBUFFER,Te),e.viewport(0,0,T,E),e.enable(e.SCISSOR_TEST),e.scissor(0,i,T,a-i),e.enable(e.DEPTH_TEST),e.depthMask(!1),e.depthFunc(e.EQUAL),ee(s,t,n,r,h,!0),e.depthMask(!0),e.depthFunc(e.LESS),e.disable(e.DEPTH_TEST),e.disable(e.SCISSOR_TEST),e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,e.canvas.width,e.canvas.height),te===K?(e.activeTexture(e.TEXTURE0),e.bindTexture(X,De),e.generateMipmap(X),F(t,n,r),e.drawArrays(e.TRIANGLES,0,3),!0):!1}function at(t,r,i,a,o=[],s=Re){if(!(te<K&&it(t,r,i))&&!l.river&&!Be&&!a.length&&!o.length&&!s.length)return;Fe=a,Re=s,Ne=o;let{width:c,height:u}=e.canvas;e.enable(e.SCISSOR_TEST);let d=Math.ceil(u*(t[3]-t[2]*Math.tan(v[3])));e.scissor(0,0,c,d),F(t,r,i),e.drawArrays(e.TRIANGLES,0,3);for(let[t,n,r,i]of Pe){let a=Math.max(n,d);n+i<=a||(e.scissor(t,a,r,n+i-a),e.drawArrays(e.TRIANGLES,0,3))}e.disable(e.SCISSOR_TEST),Xe(t,r,i),n?.frame(e,G)}function ot(t,n,r,{W:i,H:a,region:o}){let s=(s=0,c=0,u=i,d=a)=>{let f=[o[0]+o[2]*s/i,o[1]+o[3]*c/a,o[2]*u/i,o[3]*d/a];P(t,n,r,o),e.drawArrays(e.TRIANGLES,0,3),Qe(t,n,r,o,l.select(p,lt(t,v,w[0],y,f)))};if(e.getParameter(e.MAX_SAMPLES)>=4){let t=Q(),n=e.createRenderbuffer(),r=Q(),o=e.createRenderbuffer(),c=e.createRenderbuffer(),l=Math.min(i,innerWidth>760?1024:768),u=Math.min(a,innerWidth>760?672:448);try{e.bindFramebuffer(e.FRAMEBUFFER,t),e.bindRenderbuffer(e.RENDERBUFFER,n),e.renderbufferStorage(e.RENDERBUFFER,e.RGBA8,l,u),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,n);let d=e.checkFramebufferStatus(e.FRAMEBUFFER)===e.FRAMEBUFFER_COMPLETE;if(e.bindFramebuffer(e.FRAMEBUFFER,r),e.bindRenderbuffer(e.RENDERBUFFER,o),e.renderbufferStorageMultisample(e.RENDERBUFFER,4,e.RGBA8,l,u),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,o),e.bindRenderbuffer(e.RENDERBUFFER,c),e.renderbufferStorageMultisample(e.RENDERBUFFER,4,e.DEPTH_COMPONENT24,l,u),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.RENDERBUFFER,c),d&&e.checkFramebufferStatus(e.FRAMEBUFFER)===e.FRAMEBUFFER_COMPLETE){for(let n=0;n<a;n+=u)for(let o=0;o<i;o+=l){e.bindFramebuffer(e.FRAMEBUFFER,r),e.viewport(-o,-n,i,a),s(o,n,l,u);let c=Math.min(i-o,l),d=Math.min(a-n,u);e.bindFramebuffer(e.DRAW_FRAMEBUFFER,t),e.blitFramebuffer(0,0,c,d,0,0,c,d,e.COLOR_BUFFER_BIT,e.NEAREST),e.bindFramebuffer(e.READ_FRAMEBUFFER,t),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.blitFramebuffer(0,0,c,d,o,n,o+c,n+d,e.COLOR_BUFFER_BIT,e.NEAREST)}return}}finally{e.bindFramebuffer(e.FRAMEBUFFER,null),e.deleteFramebuffer(t),e.deleteRenderbuffer(n),e.deleteFramebuffer(r),e.deleteRenderbuffer(o),e.deleteRenderbuffer(c)}}e.viewport(0,0,i,a),s()}function st(t,r,i,a,o){let{W:s,H:c,region:l}=a,u=e.canvas;if(e.isContextLost()||!e.getContextAttributes()?.depth)throw Error(`No depth buffer`);try{ot(t,r,i,a),e.clear(e.DEPTH_BUFFER_BIT),Re.length&&Le?.(Re,t,v,r,[0,0,s,c],l,1),Fe.length&&je?.(Fe,t,v,y,r,i,s,c,[l[0],t[3]+l[1]*(1-t[3]),l[2],l[3]*(1-t[3])],w),o.drawImage(u,0,u.height-c,s,c,0,0,s,c)}finally{e.disable(e.DEPTH_TEST),e.viewport(0,0,u.width,u.height),F(t,r,i),e.drawArrays(e.TRIANGLES,0,3),Xe(t,r,i),n?.frame(e,G)}}return{dispose(){re.dispose(),ne.dispose()},prefetch:e=>Promise.all([ne.prefetch(e),re.prefetch(e)]),draw:$e,upload:me,waves:at,detail:st,prepareTraffic:Ve,obstacles:ae,software:_e}}function Fn(e){let t=e?.querySelector(`label`),n=e?.querySelector(`progress`),r=e?.querySelector(`output`),i=new Map,a=!1,o=!1;function s(e){!n||!r||n.value===e||(t&&(t.textContent=e===100?`Skyline ready`:e>=90?`Rendering skyline`:`Loading skyline`),n.value=e,r.textContent=e+`%`)}function c(t){if(!(!e||a)){a=!0;for(let e of t)i.set(e,{received:0,total:0,uploaded:!1});e.hidden=!1}}function l(){if(o||!i.size)return;let e=0,t=0,n=0;for(let r of i.values()){if(!r.total)return;e+=r.received,t+=r.total,r.uploaded&&n++}s(Math.min(99,Math.floor(90*e/t+9*n/i.size)))}async function u(e,t){let a=i.get(e);if(!a||o||!t.body||typeof TransformStream>`u`)return t.blob();a.total=Number(t.headers.get(`Content-Length`)),!a.total&&n&&r&&(n.removeAttribute(`value`),r.textContent=`…`);let s=t.body.pipeThrough(new TransformStream({transform(e,t){a.received+=e.byteLength,l(),t.enqueue(e)}})),c=await new Response(s,{headers:{"Content-Type":t.headers.get(`Content-Type`)||``}}).blob();return a.total=a.received=c.size,l(),c}function d(e){let t=i.get(e);t&&(t.uploaded=!0,l())}function f(t){if(!(!e||!a||o)){if(o=!0,i.clear(),!t){e.hidden=!0;return}s(100),e.classList.add(`complete`),window.setTimeout(()=>{e.hidden=!0},480)}}return{begin:c,read:u,uploaded:d,finish:f}}function In(e){let t=document.querySelector(`.scene-fallback`);if(!t)return;let n=document.createElement(`dialog`);if(typeof n.showModal!=`function`){t.addEventListener(`toggle`,()=>{t.open&&t.scrollIntoView({block:`start`})});return}let r=document.createElement(`button`);r.type=`button`,r.id=`scene-open`,r.textContent=t.querySelector(`summary`).textContent,r.setAttribute(`aria-haspopup`,`dialog`),n.id=`scene-dialog`,n.setAttribute(`aria-labelledby`,`scene-title`);let i=t.querySelector(`.scene-body`),a=i.querySelector(`.scene-credits`);n.append(t.querySelector(`header`),i),t.replaceWith(r,n),r.addEventListener(`click`,()=>{a.open=!1,n.showModal(),i.scrollTop=0}),n.querySelector(`#scene-close`).addEventListener(`click`,()=>n.close());let o=!1;return n.addEventListener(`pointerdown`,e=>{o=e.target===n}),n.addEventListener(`click`,e=>{o&&e.target===n&&n.close(),o=!1}),n.addEventListener(`close`,()=>{r.focus({preventScroll:!0}),e()}),a.addEventListener(`toggle`,()=>{a.open&&a.scrollIntoView({block:`start`})}),n}function Ln(){return/iPhone|iPad|iPod|Android/i.test(navigator.userAgent)||navigator.platform===`MacIntel`&&navigator.maxTouchPoints>1||navigator.maxTouchPoints>0&&matchMedia(`(pointer: coarse)`).matches}function Rn(){let e=document.querySelector(`#flight`),t=document.querySelector(`#ny-time`),r=new Intl.DateTimeFormat(`en-US`,{timeZone:`America/New_York`,hour:`numeric`,minute:`2-digit`}),i=matchMedia(`(prefers-reduced-motion: reduce)`),a=navigator.connection?.saveData,o=window.visualViewport,s=null,c,l=!1,u=!1,d=!1,f=!1,p=``,m=0,h=0,g=0,_=0,v=0,y=document.createElement(`canvas`),b=()=>(o?.scale??1)>1.01,x=()=>i.matches||a;e.dataset.renderer=`river`,e.style.top=`var(--waterline)`,e.style.height=`calc(100lvh - var(--waterline) + 1px)`,e.style.bottom=`auto`,n?.mark(`mobile still`,{phase:document.documentElement.dataset.phase});function S(){if(m=0,!d||!u||l||f||b()||document.hidden||c?.open)return;let t=e.getContext(`2d`);if(!t)return;let n=performance.now();g+=_?Math.min(n-_,100):0,_=n;let r=g*.001,i=e.width,a=e.height;for(let e=0;e<a;e+=2){let n=Math.min(1,e/36),a=n*(2*Math.sin(.41*e+1.7*r)+1.6*Math.sin(.16*e-1.2*r)),o=n*(1.1*Math.sin(.22*e+1.35*r)+.65*Math.sin(.57*e-r));t.drawImage(y,4+a,2+e+o,i,2,0,e,i,2)}m=window.setTimeout(S,1e3/15)}function C(){clearTimeout(m),_=0,s&&(s.hidden=!d),e.hidden=!d||!u,e.hidden||S()}function w(){if(x()||!u){p=``,d=!1,C(),x()&&n?.mark(`still`,{reduced:i.matches,saveData:!!a});return}if(document.hidden||b()||f)return;let t=getComputedStyle(document.body,`::before`),r=t.backgroundImage.match(/^url\(["']?(.+?)["']?\)$/)?.[1],o=parseFloat(t.width),s=parseFloat(t.height),c=s*Number(t.getPropertyValue(`--shore-ratio`));if(!r||!o||!(c>0&&c<s))return;let l=[r,o,s,c].join();if(p===l)return;p=l,d=!1,C();let m=new Image;m.onload=()=>{if(p===l)try{let t=Math.min(640,Math.round(o)),r=Math.min(240,Math.round(s-c)),i=Math.max(o,c*(matchMedia(`(max-width:540px)`).matches?.68:2.34)),a=m.width*o/i,l=m.height*(s-c)/(2*c);y.width=t+8,y.height=r+4,e.width=t,e.height=r;let u=y.getContext(`2d`);if(!u||!e.getContext(`2d`))return;u.drawImage(m,(m.width-a)/2,m.height/2,a,l,0,0,t+8,r+4),d=!0,n?.mark(`river ready`,{w:t,h:r,phase:document.documentElement.dataset.phase}),C()}catch{n?.mark(`river unavailable`)}},m.onerror=()=>n?.mark(`still unavailable`),m.src=r}function T(){if(clearTimeout(h),document.hidden){C();return}let e=new Date;je(e),t.textContent=`NYC · `+r.format(e),t.dateTime=e.toISOString(),t.hidden=!1;let n=document.querySelector(`.scene-time`);n&&(n.textContent=r.format(e),n.dateTime=t.dateTime,n.hidden=!1),w(),h=window.setTimeout(T,15e3-Date.now()%15e3)}function E(){clearTimeout(m),clearTimeout(v),v=window.setTimeout(()=>{w(),C()},320)}addEventListener(`touchstart`,e=>{e.touches.length>=2&&(f=!0,clearTimeout(m))},{passive:!0});function D(e){f&&e.touches.length<2&&(f=!1,E())}addEventListener(`touchend`,D,{passive:!0}),addEventListener(`touchcancel`,D,{passive:!0}),o?.addEventListener(`resize`,E),addEventListener(`resize`,E),addEventListener(`scroll`,E,{passive:!0}),i.addEventListener(`change`,T),document.addEventListener(`visibilitychange`,()=>{f=!1,T(),C()}),le(()=>{if(u=!!document.querySelector(`.landing`),u&&!s){c=In(C);let e=s=document.querySelector(`#water-toggle`);e.addEventListener(`click`,()=>{l=!l,e.textContent=l?`Resume water`:`Pause water`,C()})}T(),C()},()=>!1)}Ln()?Rn():zn();function zn(){let t=document.querySelector(`#flight`),r=ee(t),o=document.querySelector(`#ny-time`),u=new Intl.DateTimeFormat(`en-US`,{timeZone:`America/New_York`,hour:`numeric`,minute:`2-digit`}),d=matchMedia(`(prefers-reduced-motion: reduce)`),f=navigator.connection?.saveData,p=a(),m=(()=>{try{return p?s(sessionStorage,()=>Date.now()):void 0}catch{return}})(),h=m?.retry?i(!0):p,g=0,_=!1;function v(){!m||m.blocked||(clearTimeout(g),m.arm())}function y(){n?.mark(`renderer failed`),!(!m||m.blocked)&&(clearTimeout(g),m.fail(),m.blocked&&(x=!0))}function b(){!m||m.blocked||(clearTimeout(g),g=window.setTimeout(()=>m.clear(),12e3))}window.addEventListener(`pagehide`,()=>{m?.blocked||m?.clear()});let x=d.matches||!!f||!!m?.blocked,S=Fn(document.querySelector(`.sky-load`)),C=null,w=[],E,D=!1,O=``,k=[],A=!1,j=0,M=0,P=0,F=0,I=h?window.visualViewport:null,L=()=>(I?.scale??1)>1.01,R=h?()=>{}:ue(t,()=>{let e=E;if(!(!e||!D||x||t.hidden||J?.open))return{view:k,paint:(t,n)=>e.detail(k,w,P,t,n)}}),z=B(),V=W(),H,U=new Intl.DateTimeFormat(`en-US`,{timeZone:`America/New_York`,hour:`numeric`,minute:`numeric`,hourCycle:`h23`}),G=12,K=new Float32Array,te=e=>!q||!H?K:(H.focus(e,G),H.frame()),q=!1,J,ne=matchMedia(`(min-width: 761px) and (hover: hover) and (pointer: fine), (min-width: 761px) and (pointer: none)`);function re(){let t=q&&D&&ne.matches&&!e();t&&!J&&(J=T(de,()=>E?.obstacles)),J?.enable(t)}ne.addEventListener(`change`,re);let ie=[],ae=1,oe=0,se=l(),ce=!0;function Y(){return J?.open?J.paused:A||L()}function de(){J?.open&&!_&&(v(),b()),_!==!!J?.open&&n?.mark(J?.open?`viewer opened`:`viewer closed`),_=!!J?.open,F=oe=0,J?.open||(se.reset(),ce=!0),be(),Q()}function X(){if(!E)return;let e=J?.open?J.camera(ie,ae):void 0;k=e?.view??ie;let t=J?.open&&J.moving?Math.min(se.scale,J.bridge&&innerWidth<=760?.86:1):0;E.draw(k,w,P,q?z.frame():[],e?.eye,t,V.frame(),te,e?.near,e?.free,G)}function Z(){V.enable(!!(q&&D&&J?.open&&J.bridge&&!Y()&&!document.hidden&&!x)),z.enable(q&&D&&!Y()&&!fe?.open&&!document.hidden&&!x,!q||!D||document.hidden||x)}let fe,pe=null;function me(e){if(j=0,!(!E||!D||Y()||fe?.open||document.hidden||x)){if(e<F)M=0;else{let t=M?e-M:0,n=Math.min(t,J?.open?50:100)/1e3;P+=n,q&&H?.step(Math.min(n,.05),G),M=e,J?.open&&J.advance(n)?(se.sample(t),J.moving?X():(se.rest(),O=``,Z(),oe=0,be())):(J?.open&&ce&&(oe=Math.max(0,oe+(t>28?2:-1)),oe>=24&&(ce=!1,oe=0,be())),E.waves(k,w,P,q?z.frame():[],V.frame(),q?H?.frame()??K:K))}j||=requestAnimationFrame(me)}}function Q(){Z(),!j&&D&&!Y()&&!fe?.open&&!document.hidden&&!x&&(M=0,j=requestAnimationFrame(me))}let he=0;function ge(){clearTimeout(he);let e=F-performance.now();if(D&&!x&&L()){$(new Date);return}!x&&J?.open&&J.paused||(D&&!x&&e>0?he=window.setTimeout(ge,Math.ceil(e)):document.hidden||ye())}I?.addEventListener(`resize`,()=>{F=performance.now()+380,Q()}),window.addEventListener(`scroll`,()=>{J?.open||(F=performance.now()+380)},{passive:!0});function _e(){if(r.mount(),q=!!document.querySelector(`.landing`),q){if(!C){fe=In(Q),fe?.addEventListener(`toggle`,Z),pe=document.querySelector(`.scene-time`),pe&&o.dateTime&&(pe.textContent=u.format(new Date(o.dateTime)),pe.dateTime=o.dateTime,pe.hidden=!1);let e=C=document.querySelector(`#water-toggle`);C.addEventListener(`click`,()=>{A=!A,e.textContent=A?`Resume water`:`Pause water`,Q()})}}else fe?.open&&fe.close(),D&&E&&E.waves(k,w,P,[],[],K);Z(),C&&(C.hidden=!D),re()}function ve(e,t,n){let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)}function $(e){o.textContent=`NYC · `+u.format(e),o.dateTime=e.toISOString();let[t,n]=U.format(e).split(`:`).map(Number);G=t+n/60,o.hidden=!1,pe&&(pe.textContent=u.format(e),pe.dateTime=o.dateTime,pe.hidden=!1)}function ye(){let e=new Date,{altitude:t,azimuth:n}=je(e),r=ve(-5,10,t),i=[t,(n-270)*Math.PI/180,r,ve(-14,-4,t)*(1-r)];$(e),De(i)}function be(){if(D||Z(),t.hidden=!D,C&&(C.hidden=!D),re(),!D||!E||document.hidden){R();return}let e=t.clientWidth,i=t.clientHeight;if(!e||!i)return;let a=!J?.open||ce&&(!J.moving||J.paused),o=!J?.open||J.atPier,s=h?o?h.canvas:h.moving:J?.open?a?e<=760?24e5:52e5:e<=760?72e4:16e5:e<=760?42e5:126e5,l=Math.min(devicePixelRatio,3,Math.sqrt(s*(E.software?.2:1)/(e*i))),[u,d]=h?c(e,i,devicePixelRatio,s,E.software,o):[Math.round(e*l),Math.round(i*l)],f=Math.round(i*Number(getComputedStyle(t).getPropertyValue(`--shore-ratio`))),p=f*1.26,m=[41*Math.PI/180,Math.max(p/e,.41),p/i,1-f/i],g=[u,d,...m,...w,J?.open,J?.open&&J.moving].join();if(g===O){Q();return}n?.mark(`render requested`,{W:u,H:d,atPier:o,software:E.software,viewer:!!J?.open}),t.height>d&&(t.height=d),t.width!==u&&(t.width=u),t.height!==d&&(t.height=d);try{J?.open&&(n?.mark(`prepare traffic`),E.prepareTraffic(!0)),ie=m,ae=e/i,X(),n?.mark(`draw returned`),R(),Q(),O=g,S.finish(!0),J?.open||r.update(w,m)}catch(e){y(),D=!1,Z(),t.hidden=!0,R(),C&&(C.hidden=!0),J?.enable(!1),S.finish(!1),console.warn(String(e))}}let xe=0,Se,Ce=0,we=new Set,Te=new Map;function Ee(e,t,r){if(we.has(e))return;let i=Te.get(e);if(i)return i;let a=(async()=>{let i=await fetch(`/assets/scenes/`+t,{priority:`low`});if(!i.ok)throw Error(`Material unavailable: `+t);let a=await S.read(e,i);if(h&&await r,r!==Se||x)return;n?.mark(`decode texture`,{unit:e,bytes:a.size});let o=await createImageBitmap(a,{colorSpaceConversion:`none`,premultiplyAlpha:`none`});try{let t=await r;t===E&&!x&&(n?.mark(`upload texture`,{unit:e,width:o.width,height:o.height}),await t.upload(e,o),n?.mark(`texture uploaded`,{unit:e}),we.add(e),S.uploaded(e))}finally{o.close()}})().finally(()=>{Te.get(e)===a&&Te.delete(e)});return Te.set(e,a),a}async function De(e){let r=++Ce;if(x){n?.mark(`still`,{reduced:d.matches,saveData:!!f,blocked:!!m?.blocked}),D=!1,S.finish(!1),O=``,be();return}Se||n?.mark(`create context`,{retry:!!m?.retry,phone:h});let i=t.getContext(`webgl2`,{alpha:!1,antialias:!1,preserveDrawingBuffer:!0});if(!i||i.isContextLost()){n?.mark(`no usable WebGL`),be();return}if(xe||=i.getParameter(i.MAX_TEXTURE_SIZE),xe<4096){be();return}if(!Se){v(),n?.mark(`load model and compile shaders`,{textureLimit:xe});let e=Promise.all([`city.json`,`streets.json`].map(e=>fetch(`/assets/scenes/`+e,{priority:`low`}).then(e=>{if(!e.ok)throw Error(`Skyline model unavailable`);return e.json()}))).then(([e,t])=>{if(i.isContextLost())throw Error(`Lost skyline context`);return H||=N(t,h?340:500),n?.mark(`build geometry`),Nn(e,H.markings(),!!h)}),t=()=>Se===r,r=Promise.all([e,Mn(i,t)]).then(([e,a])=>{if(!t()||i.isContextLost())throw Error(`Lost skyline context`);let o=!1;n?.mark(`upload geometry`,{bytes:e.town.data.byteLength+e.crossing.data.byteLength});let s=Pn(i,a,e,()=>{o||(o=!0,requestAnimationFrame(()=>{o=!1,s===E&&D&&J?.open&&!J.moving&&!x&&X()}))},h);return Se===r&&(E=s),s}).catch(e=>{throw Se===r&&(Se=void 0),e});Se=r}S.begin([4,2]),D||be();try{if(await Promise.all([Se,Ee(4,h?`clouds-phone.webp`:`clouds.webp`,Se),Ee(2,`materials.webp`,Se)]),r!==Ce)return;w=e,D||b(),D=!0}catch(e){if(r!==Ce)return;D||y(),S.finish(!1),console.warn(String(e))}J?.open&&J.moving&&!Y()&&j||be()}t.addEventListener(`webglcontextlost`,e=>{n?.mark(`WebGL context lost`),e.preventDefault(),y(),E?.dispose(),S.finish(!1),Ce++,xe=0,O=``,Se=void 0,E=void 0,Te.clear(),we.clear(),D=!1,be()});let Oe=0;function ke(){if(clearTimeout(Oe),document.hidden){M=0,Z();return}ge(),Oe=window.setTimeout(ke,15e3-Date.now()%15e3)}t.addEventListener(`webglcontextrestored`,()=>{n?.mark(`WebGL context restored`),ke()}),d.addEventListener(`change`,e=>{x=e.matches||!!f||!!m?.blocked,ke()}),document.addEventListener(`visibilitychange`,ke),new ResizeObserver(be).observe(t),window.addEventListener(`resize`,be),le(_e,()=>J?.historyChange()??!1),x?ke():($(new Date),requestAnimationFrame(()=>requestAnimationFrame(ke)))}