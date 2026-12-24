var{PI:e,sin:t,cos:n,tan:r,asin:i,atan2:a,acos:o,sqrt:s,abs:c,round:l,floor:u}=Math,d=e/180,f=1e3*60*60*24,p=2440588,m=2451545;function h(e){return e.valueOf()/f-.5+p-m}function g(e){let t=2e3+e/365.2425,n;return t<1920?(n=t-1900,-2.79+n*(1.494119+n*(-.0598939+n*(.0061966-n*197e-6)))):t<1941?(n=t-1920,21.2+n*(.84493+n*(-.0761+n*.0020936))):t<1961?(n=t-1950,29.07+n*(.407+n*(-1/233+n/2547))):t<1986?(n=t-1975,45.45+n*(1.067+n*(-1/260-n/718))):t<2005?(n=t-2e3,63.86+n*(.3345+n*(-.060374+n*(.0017275+n*(651814e-9+n*2373599e-11))))):t<2050?(n=t-2e3,62.92+n*(.32217+n*.005589)):(n=(t-1820)/100,-20+32*n*n-.5628*(2150-t))}function _(e){return e+g(e)/86400}function v(e,i,o){return(a(t(e),n(e)*t(i)-r(o)*n(i))/d+540)%360}function y(e,r,a){return i(t(r)*t(a)+n(r)*n(a)*n(e))}function b(e,t){return d*(280.46061837+360.98564736629*e)-t}function x(e){return e<0&&(e=0),2967e-7/r(e+.00312536/(e+.08901179))}function S(e){let r=e/36525,o=d*(280.46646+r*(36000.76983+r*3032e-7)),s=d*(357.52911+r*(35999.05029-r*1537e-7)),c=t(s),l=n(s),u=d*((1.914602-r*(.004817+r*14e-6))*c+(.019993-101e-6*r)*2*c*l+289e-6*c*(3-4*c*c)),f=d*(125.04-1934.136*r),p=o+u-d*(.00569+.00478*t(f)),m=d*(23.439291-r*(.0130042+r*(16e-8-r*504e-9)))+d*.00256*n(f);return{ra:a(n(m)*t(p),n(p)),dec:i(t(m)*t(p)),lon:p}}function C(e,t,n){let r=d*-n,i=d*t,a=h(e),o=S(_(a)),s=b(a,r)-o.ra,c=y(s,i,o.dec);return{azimuth:v(s,i,o.dec),altitude:(c+x(c))/d}}new Int32Array([0,0,1,0,6288774,-20905355,2,0,-1,0,1274027,-3699111,2,0,0,0,658314,-2955968,0,0,2,0,213618,-569925,0,1,0,0,-185116,48888,0,0,0,2,-114332,-3149,2,0,-2,0,58793,246158,2,-1,-1,0,57066,-152138,2,0,1,0,53322,-170733,2,-1,0,0,45758,-204586,0,1,-1,0,-40923,-129620,1,0,0,0,-34720,108743,0,1,1,0,-30383,104755,2,0,0,-2,15327,10321,0,0,1,2,-12528,0,0,0,1,-2,10980,79661,4,0,-1,0,10675,-34782,0,0,3,0,10034,-23210,4,0,-2,0,8548,-21636,2,1,-1,0,-7888,24208,2,1,0,0,-6766,30824,1,0,-1,0,-5163,-8379,1,1,0,0,4987,-16675,2,-1,1,0,4036,-12831,2,0,2,0,3994,-10445,4,0,0,0,3861,-11650,2,0,-3,0,3665,14403,0,1,-2,0,-2689,-7003,2,0,-1,2,-2602,0,2,-1,-2,0,2390,10056,1,0,1,0,-2348,6322,2,-2,0,0,2236,-9884,0,1,2,0,-2120,5751,0,2,0,0,-2069,0,2,-2,-1,0,2048,-4950,2,0,1,-2,-1773,4130,2,0,0,2,-1595,0,4,-1,-1,0,1215,-3958,0,0,2,2,-1110,0,3,0,-1,0,-892,3258,2,1,1,0,-810,2616,4,-1,-2,0,759,-1897,0,2,-1,0,-713,-2117,2,2,-1,0,-700,2354,2,1,-2,0,691,0,2,-1,0,-2,596,0,4,0,1,0,549,-1423,0,0,4,0,537,-1117,4,-1,0,0,520,-1571,1,0,-2,0,-487,-1739,2,1,0,-2,-399,0,0,0,2,-2,-381,-4421,1,1,1,0,351,0,3,0,-2,0,-340,0,4,0,-3,0,330,0,2,-1,2,0,327,0,0,2,1,0,-323,1165,1,1,-1,0,299,0,2,0,3,0,294,0,2,0,-1,-2,0,8752]),new Int32Array([0,0,0,1,5128122,0,0,1,1,280602,0,0,1,-1,277693,2,0,0,-1,173237,2,0,-1,1,55413,2,0,-1,-1,46271,2,0,0,1,32573,0,0,2,1,17198,2,0,1,-1,9266,0,0,2,-1,8822,2,-1,0,-1,8216,2,0,-2,-1,4324,2,0,1,1,4200,2,1,0,-1,-3359,2,-1,-1,1,2463,2,-1,0,1,2211,2,-1,-1,-1,2065,0,1,-1,-1,-1870,4,0,-1,-1,1828,0,1,0,1,-1794,0,0,0,3,-1749,0,1,-1,1,-1565,1,0,0,1,-1491,0,1,1,1,-1475,0,1,1,-1,-1410,0,1,0,-1,-1344,1,0,0,-1,-1335,0,0,3,1,1107,4,0,0,-1,1021,4,0,-1,1,833,0,0,1,-3,777,4,0,-2,1,671,2,0,0,-3,607,2,0,2,-1,596,2,-1,1,-1,491,2,0,-2,1,-451,0,0,3,-1,439,2,0,2,1,422,2,0,-3,-1,421,2,1,-1,1,-366,2,1,0,1,-351,4,0,0,1,331,2,-1,1,1,315,2,-2,0,-1,302,0,0,1,3,-283,2,1,1,-1,-229,1,1,0,-1,223,1,1,0,1,223,0,1,-2,-1,-220,2,1,-1,-1,-220,1,0,1,1,-185,2,-1,-2,-1,181,0,1,2,1,-177,4,0,-2,-1,176,4,-1,-1,-1,166,1,0,1,-1,-164,4,0,1,-1,132,1,0,-1,-1,-119,4,-1,0,-1,115,2,-2,0,1,107]);var w={1000005:0,1000006:1,1083346:2,1000867:3,1000868:11,1000830:5,1000871:8,1000874:4,1001007:6,1001004:7,1001018:5,1090257:16,1088795:15,1088797:18,1001162:3,1090562:9,1087485:7,1001677:19,1001389:9,1087763:18,1090115:16,1089428:15,1001021:19,1001137:17,1001394:11};function ee(e){let t=[],n=45,r=()=>(n=Math.imul(n,1664525)+1013904223>>>0)/4294967296,i=0,a=0;function o(e,n,r,o,s,c,l,u,d=c){let f=Math.hypot(o-e,s-n),p=Math.atan2(s-n,o-e),m=f<70&&i===2?13:f<62&&i===0?14:i,h=Math.min(1,f/(i<3?64:40)),g=Math.min(1,Math.max(a,1)/(i<3?138:88));for(let i of[0,1,2,0,2,3]){let f=i===1||i===2,_=i<2?r:f?d:c,v=.5+(f?.5:-.5)*h,y=l===9?1-_/12:(a-_)*g/Math.max(1,a);t.push(f?o:e,_,f?s:n,v,y,p,l,u,m)}}function s(e,n,r,i,a,s,c,l,u){let d=Math.cos(c),f=Math.sin(c),p=[-1,1,1,-1].map((t,n)=>e+(t*i*d-(n<2?-1:1)*a*f)/2),m=[-1,1,1,-1].map((e,t)=>n+(e*i*f+(t<2?-1:1)*a*d)/2);for(let e=0;e<4;e++)o(p[e],m[e],r,p[(e+1)%4],m[(e+1)%4],s,l,u);for(let e of[0,1,2,0,2,3])t.push(p[e],s,m[e],0,0,0,4,u,0)}for(let[n,c,l,u,d,f,p,m,h]of e){let e=r()*100,g=p*.001,_=u+h,v=m<1950,y=v?[5,8,11,6,20]:m<1980?[9,1,3,7,8,19]:[15,4,7,12,3,16,17,18];i=w[n]??y[n%y.length],v&&_<38&&(i=n%2?11:5),a=_;let b=(t,n,r,i)=>s(c,l,t,d*r,f*r,n,g,i,e);if(n===1085792||n===1000003){let t=n===1085792?124:78;s(c,l,0,72,t,5,0,4,e),s(c,l,5,57,t,16,0,11,e),s(c,l,16,61,t+3,18,0,10,e),s(c,l,18,49,t-19,22,0,4,e);for(let n=-t/2;n<=t/2;n+=13)s(c+29,l+n,3,3,2,17,0,10,e);continue}if(n===1090548||n===1090738){i=3,b(0,_,1,3);for(let e=0;e<=_;e+=5)b(e,e+.8,1.015,4);b(_,_+1,1,4),b(_+1,_+3,.4,4);continue}if(n===1088469){b(0,57,1,4);let n=(e,t,n)=>[c+t*Math.cos(g+e*Math.PI/4),n,l+t*Math.sin(g+e*Math.PI/4)];for(let r=0;r<8;r++)for(let i of[r,r+1,r+2]){let a=i%2;t.push(...a?n(i,45,57):n(i,32,417),(i-r)*.5,a,g+(r+1)*Math.PI/4+Math.PI/2,3,e,10)}b(416,421,.61,5),b(421,434,.38,4),b(434,492,.071,6),b(492,540,.048,5),b(540,544,.07,7);continue}if(n===1083346){s(c,l,0,101,102,32,g,1,e),s(c,l,32,86,61,_,g,1,e),s(c,l,_,53,32,_+7,g,4,e),s(c,l,_+7,17,23,_+10,g,4,e);for(let t=-3;t<=3;t++)s(c+t*5,l+3,_+7,2,9,_+8+t%2,g,4,e);continue}if(n===1000005){b(0,78,1.05,1),b(78,85,1.06,4),b(85,_-6,.9,1),b(_-6,_,.98,1),b(_,_+6,.48,4);for(let t=-4;t<=4;t++)s(c+t*3,l-4,_+6,1.4,5,_+8,g,4,e);continue}if(n===1000874){for(let t=0;t<4;t++){let n=g+t*Math.PI/2,r=Math.cos(n),i=Math.sin(n),a=c+r*27,s=l+i*27;o(a+i*18,s-r*18,0,a-i*18,s+r*18,_,2,e),o(a-i*18,s+r*18,0,c+r*18-i*27,l+i*18+r*27,_,2,e)}b(_,_+1,.76,4),b(_+1,_+9,.47,4);for(let t of[-9,-6,4,8])s(c+t,l,_+9,2,4,_+10+t%3,0,4,e);b(_+9,_+16,.008,4);continue}if(n===1090257){b(0,_-8,1,2),b(_-8,_,.8,2),b(_,_+4,.44,4);for(let t=-2;t<=2;t++)s(c+t*2,l,_+4,.75,1.8,_+6+(t+2)%3,g,4,e);continue}if(v&&_>75){if(b(0,_*.54,1,0),b(_*.54,_*.73,.81,0),b(_*.73,_*.92,.58,0),b(_*.92,_*.97,.46,0),b(_*.97,_,.32,4),_>180){for(let e=0;e<10;e++)b(_+e*1.6,_+(e+1)*1.6,.31-e*.028,n===1001007?8:4);b(_+16,_+25,.035,6)}}else b(0,_,1,v?0:m<1980?1:2),_>80&&(b(_-1,_,1.01,4),b(_,_+2,.68,4));if(_>22&&(!v||_<75)){let t=3+r()*6;if(b(_,_+t,.46,4),_>60){for(let t=0;t<4;t++)s(c+(r()-.5)*d*.58,l+(r()-.5)*f*.58,_,3+r()*5,5,_+r()*8,g,4,e);if(r()>.53){let e=_+t+r()*11;b(_,e,.015,4),b(e,e+1.2,.022,7)}}}}for(let e=0;e<700;e++){let t=-7800+r()*900,n=e*11-5990;a=15+r()**3*38+12*Math.sin(e*.4),i=8,s(t,n,-12,38,16+r()*19,a,0,0,e)}let c=[[-1320,-98],[-1130,-38],[-994,61],[-780,243],[-610,382],[-466,531],[-330,705],[-187,995],[120,1550]];for(let e=1;e<c.length;e++){let[t,n]=c[e-1],[i,a]=c[e],l=Math.ceil(Math.hypot(i-t,a-n)/8);o(t+5,n-5,-10,i+5,a-5,12,9,0),o(t,n,7,i,a,10,4,1);for(let e=0;e<l;e++){let o=t+(i-t)*e/l,c=n+(a-n)*e/l;s(o,c,0,2,2,9,0,4,1),s(o+1,c-1,3,1+r()*3,1,4.5,0,r()<.8?5:7,2),e%3==0&&s(o+1,c-1,11,1.6,1,13,0,5,2)}}let l=(e,t=0)=>[-383+.77*e+.638*t,754-.638*e+.77*t];function u(e,t,n,r,i,a,o=4){let[c,u]=l(e,t);s(c,u,n,r,i,a,-.692,o,3)}function d(e,n,r,i,a,o,s=4){let[c,u]=l(e,n),[d,f]=l(i,n);for(let e of[0,1,2,0,2,3]){let n=e===1||e===2;t.push(n?d:c,(n?a:r)+(e<2?0:o),n?f:u,0,0,-.692,s,3,0)}}for(let e of[0,486]){u(e,0,-6,26,47,15,10);for(let t of[-16,0,16])u(e,t,15,14,6,82,10);for(let t of[-8,8])for(let n=0;n<13;n++)for(let r of[-1,1])u(e,t+r*(5-n*.19),58+n,14,.8+n*.38,71,10);u(e,0,71,14,38,81,10);for(let t of[-19,19])for(let n of[-6,0,6])u(e+n,t,14,1.7,1.5,80,10);for(let t of[15,31,70,80])u(e,0,t,16,40,t+1.4,10);u(e,0,81,15,38,82,5),u(e,0,82,.5,.5,90)}let f=e=>e<0?79+e*.136:42+37*((e-243)/243)**2;for(let e=-345;e<510;e+=5){u(e,0,32,5.02,26,35);for(let t of[-12,12])u(e,t,35,.29,.29,f(e)),d(e,t,f(e),e+5,f(e+5),.74),d(e,t,37,e+5,37,.35),d(e,t,35,e+2.5,37,.3),d(e+2.5,t,37,e+5,35,.3),e%15==0&&u(e,t,f(e)+.74,1.2,1.2,f(e)+1.94,5);e%10==0&&u(e,-13,37,1.6,1,38,5)}for(let e of[0,486])for(let t of[-1,1])for(let n=1;n<17;n++)d(e,-12,76,e+t*n*9,37,.23);return new Float32Array(t)}var T=`#version 300 es
out vec2 uv;
void main(){
  uv=vec2((gl_VertexID<<1)&2, gl_VertexID&2);
  gl_Position=vec4(uv*2.-1.,0.,1.);
}`,te=`#version 300 es
layout(location=0) in vec3 pos;
layout(location=1) in vec2 texcoord;
layout(location=2) in vec4 wall;
uniform vec4 camera; // bearing from west, focal lengths, horizon
flat out vec4 facade;
out vec2 wallUV;
out vec3 world;
void main(){
  vec2 axis=vec2(-cos(camera.x),sin(camera.x));
  float depth=dot(pos.xz,axis);
  float horizontal=dot(pos.xz,axis.yx*vec2(1.,-1.));
  gl_Position=vec4(horizontal*camera.y*2.,(pos.y-5.)*camera.z*2./(1.-camera.w)-depth,depth-100.,depth);
  facade=wall;
  wallUV=texcoord;
  world=pos;
}`,E=`#version 300 es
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
`,D=E+`
in vec2 uv;
void main(){
  float v=uv.y*(1.-camera.w);
  float x=atan((uv.x-.5)/camera.y)+camera.x;
  float a=atan(v/camera.z*cos(x-camera.x));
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
  vec2 cloudPatch=texture(clouds,vec2(.5+(x-camera.x)/3.141593,min(.888,(1.-a/1.22718)*.892857))).rg;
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
  col+=smoothstep(.99942,1.,hash(floor(gl_FragCoord.xy)))*.46*(1.-max(t,d))*(1.-cloud)*smoothstep(.16,.44,v);
  color=vec4(col+(hash(gl_FragCoord.xy)-.5)/255.,1.);
}`,O=`
vec3 solar(vec3 pos){
  vec3 p=pos-vec3(-900,100,920);
  vec2 axis=vec2(-cos(sun.y),sin(sun.y));
  float horizontal=dot(p.xz,axis);
  float a=radians(sun.x);
  return vec3(dot(p.xz,vec2(axis.y,-axis.x))/1680.,
    (p.y*cos(a)-horizontal*sin(a))/1450.,
    -(horizontal*cos(a)+p.y*sin(a))/2400.);
}`,ne=`#version 300 es
layout(location=0) in vec3 pos;
uniform vec4 sun;
`+O+`
void main(){gl_Position=vec4(solar(pos),1.);}`,k=E+O+`
uniform highp sampler2DShadow occluders;
uniform sampler2D stone,office;
flat in vec4 facade;
in vec2 wallUV;
in vec3 world;

// Match the edge gutters baked by scripts/scenes/pier-textures.mjs.
vec2 mapUV(float tile,vec2 normal){
  float start=tile<3.?tile*4.:tile<5.?12.+(tile-3.)*2.:tile+11.;
  float span=tile<3.?4.:tile<5.?2.:1.;
  vec2 coord=clamp(wallUV,0.,1.);
  // Use a different crop on the adjoining side. Preserve floor alignment.
  if(abs(normal.x)<.71)coord.x=coord.x*.78+.18;
  return vec2((start+.072+(span-.144)*coord.x)/32.,mix(.014,.986,coord.y));
}
void main(){
  float y=world.y, id=facade.z, k=facade.y, d=sun.z, t=sun.w;
  vec2 normal=vec2(sin(facade.x),-cos(facade.x));
  vec2 solarDir=vec2(-cos(sun.y),sin(sun.y));
  vec2 eye=normalize(-world.xz);
  float exposure=max(0.,dot(normal,solarDir));
  float direct=0.;
  if(sun.x>0. && exposure>0.){
    vec3 lookup=solar(world)*.5+.5;
    direct=exposure*texture(occluders,lookup-vec3(0.,0.,.00065))*smoothstep(0.,6.,sun.x);
  }
  float variation=hash(vec2(id,4.));
  float face=clamp(dot(normal,eye),0.,1.);
  float up=smoothstep(0.,200.,y);
  float horizon=smoothstep(4.,40.,sun.x);
  vec3 beam=mix(vec3(1.,.55,.24),vec3(1.,.925,.806),horizon);
  vec3 ambient=mix(vec3(.041,.075,.122),vec3(.35,.414,.494),d);
  ambient+=vec3(.032,.062,.133)*t;
  vec3 base=ambient*(.43+.44*face+.17*up)+beam*(.38*direct);
  float tile=facade.w;
  bool quay=k==9.||k==11.;
  if(k<3.5||quay){
    vec2 dayUV=mapUV(tile,normal);
    vec2 nightUV=dayUV;
    dayUV.y*=1536./1664.;
    nightUV.y*=1024./1152.;
    if(quay){
      float s=clamp((world.z+world.x+1700.)/3450.,.004,.996);
      float v=clamp(wallUV.y,0.,1.);
      if(k==11.){s=.006+wallUV.x*.072;v=1.-(y-5.)/11.;}
      dayUV=vec2(s,mix(.934,.989,v));
      nightUV=vec2(s,mix(.905,.983,v));
    }
    vec3 day=vec3(0.),night=vec3(0.);
    // Uniform branches let full daylight and full darkness use just one map.
    if(d>0.){
      vec3 tex=texture(stone,dayUV).rgb;
      float gray=dot(tex,vec3(.25,.66,.09));
      vec3 stoneColor=mix(vec3(gray),tex,.44);
      float glass=float(tile==4.||tile==10.||tile==12.||tile==7.||tile==15.||tile==16.||tile==17.||tile==18.||k==3.);
      vec2 mirror=reflect(-eye,normal);
      float pitch=atan(y-5.,length(world.xz));
      float alt=radians(sun.x);
      float alignment=cos(pitch)*cos(alt)*dot(mirror,solarDir)+sin(pitch)*sin(alt);
      float highlight=pow(max(alignment,0.),125.)*direct;
      vec3 skyLight=mix(vec3(.15,.245,.36),vec3(.49,.67,.81),up);
      vec3 response=vec3(.586,.714,.84)+beam*(1.08*direct);
      day=stoneColor*response*mix(.94,1.18,variation);
      day+=vec3(.032,.051,.073)*(.4+up);
      // Glass has a much stronger sky component, particularly at grazing angles.
      vec3 glassColor=skyLight*(.19+.47*gray+.36*(1.-face));
      glassColor+=vec3(.23,.31,.37)*gray+beam*(direct*.18+highlight*.33);
      day=mix(day,glassColor,glass*.65);
      // A low-frequency reflected horizon and small pane-to-pane deviations
      // add variation to the curtain walls without drawing another window grid.
      float distortion=noise(vec2(wallUV.x*16.,y*.28)+id);
      float reflectedSky=smoothstep(.1,.78,up+.21*distortion-.27*variation);
      float bearing=atan(mirror.y,-mirror.x);
      vec2 cloudUV=vec2(.5+sin(bearing-camera.x)*.45,.882-pitch*1.21);
      vec3 reflected=mix(vec3(.043,.084,.114),vec3(.18,.31,.46),reflectedSky);
      reflected+=textureLod(clouds,cloudUV,3.).g*.19*reflectedSky;
      day=mix(day,day*.79+reflected*.42,glass);
      day+=glass*beam*(.38*highlight+.035*(distortion-.5));
      // Maintain the contrast of the frames beneath the glazing.
      day*=mix(1.,.79+.38*gray,glass);
      day*=.67+.24*up+.24*face;
      day=mix(day,day/(1.+max(day-.8,vec3(0.))),.9);
      if(k==3.){
        float facet=.5+.5*cos(facade.x*4.);
        day=day*(.97+.15*facet)+vec3(.034,.065,.091)*face;
      }
      day+=glass*vec3(.21,.085,.026)*max(0.,dot(mirror,solarDir))*exp(-abs(sun.x-4.)*.11)*up;
      if(quay)day=tex*vec3(.815,.858,.898)+.045;
    }
    if(d<1.){
      vec3 tex=texture(office,nightUV).rgb;
      vec3 lit=max(tex-vec3(.05,.039,.035),vec3(0));
      vec3 lights=lit*mix(vec3(1.05,.92,.79),vec3(.83,1.,1.19),variation);
      float occupancy=noise(vec2(wallUV.x*10.,y*.21)+id+normal*6.);
      night=vec3(.013,.03,.061)+lights*(.43+.58*face)*(.49+.97*occupancy);
      night+=t*vec3(.038,.047,.065)*up*face;
      if(tile==4.||tile==12.)night*=.7;
      if(k==3.)night+=vec3(.08,.14,.20)*face*up;
      night+=vec3(.042,.08,.174)*t*(.41+up)*(1.32-.61*face);
      if(k==3.)night*=vec3(.84,.93,1.)*(.36+.33*smoothstep(300.,410.,y));
      if(quay)night=tex*vec3(.61,.59,.68);
    }
    base=mix(night,day,d);
    if(!quay)base*=.77+.23*smoothstep(3.,58.,y);
  }else if(k==10.){
    // Horizontal granite courses with offset vertical joints.
    vec2 cell=vec2(dot(world.xz,vec2(cos(facade.x),sin(facade.x)))/2.+.5*mod(floor(y),2.),y);
    float tint=.79+.29*hash(floor(cell));
    base=base*vec3(1.07,.94,.77)*tint;
    base+=vec3(.205,.118,.04)*(1.-d)*smoothstep(33.,82.,y);
  }else if(k<4.5){
    base*=.56;
  }else{
    vec3 lamp=k>7.5?vec3(.11,.48,.39):k>6.5?vec3(1.,.19,.085):k>5.5?vec3(.63,.775,1.):vec3(1.,.82,.55);
    if(k>7.5)base=vec3(.066,.25,.224)*(.55+d+direct);
    else base=mix(base,lamp,1.-.93*d);
  }
  float dist=length(world.xz);
  float haze=1.-exp(-max(0.,dist-480.)*mix(.000115,.000182,d));
  vec3 air=mix(vec3(.114,.141,.215)+vec3(.31,.199,.165)*t,vec3(.808,.861,.901),d);
  if(dist>5000.){
    air=mix(vec3(.095,.121,.175)+t*vec3(.656,.338,.223),vec3(.848,.904,.933),d);
    haze=.84;
  }
  color=vec4(mix(base,air,haze),1.);
}`,re=E+`
uniform sampler2D scene;
in vec2 uv;
void main(){
  // A still strip from the two photographs below the modeled waterfront.
  // Reuse the sky sampler. There is no simulation or reflection pass.
  if(uv.y<camera.w){
    float v=1.-uv.y/camera.w;
    float span=clamp(.039/camera.w,.34,1.);
    vec2 photo=texture(clouds,vec2(.5+(uv.x-.5)*span,.899+.095*v)).rg;
    vec3 day=vec3(.02,.128,.223)+vec3(.807,.885,.954)*photo.r;
    vec3 night=vec3(.014,.044,.098)+vec3(.644,.497,.37)*photo.g;
    night+=sun.w*vec3(.075,.099,.174);
    color=vec4(mix(night,day,sun.z)*(1.-.18*v),1.);
    return;
  }
  vec2 pos=vec2(uv.x,(uv.y-camera.w)/(1.-camera.w));
  vec3 col=texture(scene,pos,-.35).rgb;
  vec3 nearLight=textureLod(scene,pos,2.3).rgb;
  vec3 halo=textureLod(scene,pos,4.).rgb;
  float dusk=1.-sun.z;
  col+=dusk*(.26*max(nearLight-.22,vec3(0))+.16*max(halo-.2,vec3(0)));
  color=vec4(col,1.);
}`;function ie(e,t){function n(t,n){let r=e.createProgram();for(let[i,a]of[[e.VERTEX_SHADER,t],[e.FRAGMENT_SHADER,n]]){let t=e.createShader(i);e.shaderSource(t,a),e.compileShader(t),e.attachShader(r,t),e.deleteShader(t)}if(e.linkProgram(r),!e.getProgramParameter(r,e.LINK_STATUS))throw Error(e.getProgramInfoLog(r)+` `+e.getAttachedShaders(r)?.map(t=>e.getShaderInfoLog(t)));let i=e.getUniformLocation(r,`camera`),a=e.getUniformLocation(r,`sun`);return e.useProgram(r),e.uniform1i(e.getUniformLocation(r,`occluders`),1),e.uniform1i(e.getUniformLocation(r,`stone`),2),e.uniform1i(e.getUniformLocation(r,`office`),3),e.uniform1i(e.getUniformLocation(r,`clouds`),4),(t,n)=>{e.useProgram(r),e.uniform4fv(i,t),e.uniform4fv(a,n)}}let r=n(T,D),i=n(te,k),a=n(T,re),o=n(ne,`#version 300 es
    precision highp float;
    void main(){}`),s=ee(t);e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,s,e.STATIC_DRAW);for(let[t,n,r]of[[0,3,0],[1,2,3],[2,4,5]])e.enableVertexAttribArray(t),e.vertexAttribPointer(t,n,e.FLOAT,!1,36,r*4);let c=Math.min(e.getParameter(e.MAX_TEXTURE_SIZE),e.getParameter(e.MAX_RENDERBUFFER_SIZE)),l=e.getExtension(`EXT_texture_filter_anisotropic`),u=l?Math.min(8,e.getParameter(l.MAX_TEXTURE_MAX_ANISOTROPY_EXT)):1,d=e.TEXTURE_2D;function f(t){e.activeTexture(e.TEXTURE0+t);let n=e.createTexture();e.bindTexture(d,n);for(let t of[e.TEXTURE_WRAP_S,e.TEXTURE_WRAP_T])e.texParameteri(d,t,e.CLAMP_TO_EDGE);return n}let p=new Map;function m(t,n){let r=p.get(t);r&&e.deleteTexture(r),p.set(t,f(t)),n?(e.texStorage2D(d,Math.floor(Math.log2(n.width))+1,e.RGBA8,n.width,n.height),e.texSubImage2D(d,0,0,0,e.RGBA,e.UNSIGNED_BYTE,n),e.texParameteri(d,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),l&&e.texParameterf(d,l.TEXTURE_MAX_ANISOTROPY_EXT,u),e.generateMipmap(d)):e.texStorage2D(d,1,e.RGBA8,1,1),e.activeTexture(e.TEXTURE0)}m(2),m(3);function h(){let t=e.createFramebuffer();return e.bindFramebuffer(e.FRAMEBUFFER,t),t}function g(){if(e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE)throw Error(`Incomplete skyline framebuffer`)}let _=h(),v=f(1);e.texStorage2D(d,1,e.DEPTH_COMPONENT24,2048,2048),e.texParameteri(d,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(d,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,d,v,0),e.drawBuffers([e.NONE]),e.readBuffer(e.NONE),g();let y=h(),b=f(0),x=e.createRenderbuffer();e.texParameteri(d,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,d,b,0),e.bindRenderbuffer(e.RENDERBUFFER,x),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.RENDERBUFFER,x),e.bindFramebuffer(e.FRAMEBUFFER,null);let S,C=0,w=0;function E(t,n){let{width:l,height:u}=e.canvas,f=Math.round(u*t[3]);n[0]>0&&S!==n&&(e.bindFramebuffer(e.FRAMEBUFFER,_),e.viewport(0,0,2048,2048),e.enable(e.DEPTH_TEST),e.clear(e.DEPTH_BUFFER_BIT),o(t,n),e.drawArrays(e.TRIANGLES,0,s.length/9),e.disable(e.DEPTH_TEST)),S=n;let p=Math.min(2,Math.sqrt(85e5/(l*(u-f))),c/Math.max(l,u-f)),m=Math.floor(l*p),h=Math.floor((u-f)*p);e.bindFramebuffer(e.FRAMEBUFFER,y),(C!==m||w!==h)&&(C=m,w=h,e.texImage2D(d,0,e.RGBA,C,w,0,e.RGBA,e.UNSIGNED_BYTE,null),e.bindRenderbuffer(e.RENDERBUFFER,x),e.renderbufferStorage(e.RENDERBUFFER,e.DEPTH_COMPONENT24,C,w),g()),e.viewport(0,0,C,w),r(t,n),e.drawArrays(e.TRIANGLES,0,3),e.enable(e.DEPTH_TEST),e.clear(e.DEPTH_BUFFER_BIT),i(t,n),e.drawArrays(e.TRIANGLES,0,s.length/9),e.disable(e.DEPTH_TEST),e.invalidateFramebuffer(e.FRAMEBUFFER,[e.DEPTH_ATTACHMENT]),e.bindFramebuffer(e.FRAMEBUFFER,null),e.generateMipmap(d),e.viewport(0,0,l,u),a(t,n),e.drawArrays(e.TRIANGLES,0,3)}return{draw:E,upload:m}}function ae(e){let t=e?.querySelector(`progress`),n=e?.querySelector(`output`),r=new Map,i=!1,a=!1;function o(e){!t||!n||t.value===e||(t.value=e,n.textContent=e+`%`)}function s(t){if(!(!e||i)){i=!0;for(let e of t)r.set(e,{received:0,total:0,uploaded:!1});e.hidden=!1}}function c(){if(a||!r.size)return;let e=0,t=0,n=0;for(let i of r.values()){if(!i.total)return;e+=i.received,t+=i.total,i.uploaded&&n++}o(Math.min(99,Math.floor(90*e/t+9*n/r.size)))}async function l(e,i){let o=r.get(e);if(!o||a||!i.body||typeof TransformStream>`u`)return i.blob();o.total=Number(i.headers.get(`Content-Length`)),!o.total&&t&&n&&(t.removeAttribute(`value`),n.textContent=`…`);let s=i.body.pipeThrough(new TransformStream({transform(e,t){o.received+=e.byteLength,c(),t.enqueue(e)}})),l=await new Response(s,{headers:{"Content-Type":i.headers.get(`Content-Type`)||``}}).blob();return o.total=o.received=l.size,c(),l}function u(e){let t=r.get(e);t&&(t.uploaded=!0,c())}function d(t){if(!(!e||!i||a)){if(a=!0,r.clear(),!t){e.hidden=!0;return}o(100),e.classList.add(`complete`),window.setTimeout(()=>{e.hidden=!0},480)}}return{begin:s,read:l,uploaded:u,finish:d}}var A=document.documentElement,j=document.querySelector(`#flight`),M=document.querySelectorAll(`[data-mode]`),oe=document.querySelector(`#ny-time`),se=new Intl.DateTimeFormat(`en-US`,{timeZone:`America/New_York`,hour:`numeric`,minute:`2-digit`}),N=matchMedia(`(prefers-reduced-motion: reduce)`),P=navigator.connection?.saveData,F=N.matches||!!P,I=ae(document.querySelector(`.sky-load`)),L=document.querySelector(`.scene-slot`),R=new URLSearchParams(location.search),z=R.get(`view`);try{z??=localStorage.getItem(`pier-mode`)}catch{}[`day`,`blue`,`night`].includes(z||``)||(z=`live`);var B=[],V,H=!1,U=``;function W(e,t,n){let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)}function ce(){let e=new Date,t=C(e,40.7015,-73.99744),n=z===`day`?38:z===`blue`?-4:z===`night`?-25:t.altitude,r=z===`live`?t.azimuth:z===`day`?148:294,i=W(-3,9,n);B=[n,(r-270)*Math.PI/180,i,W(-14,-4,n)*(1-i)],A.dataset.scene=n>2?`light`:`dark`,A.dataset.phase=n>2?`day`:n<-9?`night`:`blue`,oe.textContent=z===`live`?`NYC · `+se.format(e):``,M.forEach(e=>e.setAttribute(`aria-pressed`,String(e.dataset.mode===z))),Z()}function G(){let e=L?.getBoundingClientRect(),t=e?Math.round(e.bottom+scrollY):innerHeight*.65;A.style.setProperty(`--work-top`,t+`px`),e&&A.style.setProperty(`--scene-bottom`,t-(innerWidth<=760?18:24)+`px`);let n=e?Math.round(Math.max(28,Math.min(51,document.documentElement.clientWidth*.029))):0;if(A.style.setProperty(`--river-height`,n+`px`),j.hidden=!H,!H||!V||document.hidden)return;let r=j.clientWidth,i=j.clientHeight;if(!r||!i)return;let a=Math.min(devicePixelRatio,3,Math.sqrt((r<=760?36e5:84e5)/(r*i))),o=Math.round(r*a),s=Math.round(i*a),c=i-n,l=e?Math.min((c-t+e.height-23)*3.21,Math.max(r*.72,i*1.18)):i*1.05,u=[34*Math.PI/180,Math.max(l/r,.41),l/i,1-c/i],d=[o,s,...u,...B].join();if(d!==U){(j.width!==o||j.height!==s)&&(j.width=o,j.height=s);try{V.draw(u,B),U=d,I.finish(!0)}catch(e){H=!1,j.hidden=!0,I.finish(!1),console.warn(String(e))}}}var K,q=0,J=new Set,Y=new Map;function X(e,t,n){if(J.has(e))return;let r=Y.get(e);if(r)return r;let i=(async()=>{let r=await fetch(`/assets/scenes/`+t,{priority:`low`});if(!r.ok)throw Error(`Material unavailable: `+t);let i=await createImageBitmap(await I.read(e,r));try{let t=await n;t===V&&!F&&(t.upload(e,i),J.add(e),I.uploaded(e))}finally{i.close()}})().finally(()=>{Y.get(e)===i&&Y.delete(e)});return Y.set(e,i),i}async function Z(){let e=++q;if(H=!1,F){I.finish(!1),U=``,G();return}let t=j.getContext(`webgl2`,{alpha:!1,antialias:!1});if(!t||t.isContextLost()||t.getParameter(t.MAX_TEXTURE_SIZE)<4096){G();return}if(!K){let e=fetch(`/assets/scenes/pier.json`).then(e=>{if(!e.ok)throw Error(`Skyline model unavailable`);return e.json()}).then(n=>{if(t.isContextLost())throw Error(`Lost skyline context`);let r=ie(t,n);return K===e&&(V=r),r}).catch(t=>{throw K===e&&(K=void 0),t});K=e}let n=B[2],r=innerWidth>760&&t.getParameter(t.MAX_TEXTURE_SIZE)>=8192;I.begin([4,...n>0?[2]:[],...n<1?[3]:[]]),(n>0&&!J.has(2)||n<1&&!J.has(3))&&(U=``,G());try{if(await Promise.all([K,X(4,`clouds.jpg`,K),n>0&&X(2,r?`walls.webp`:`walls-phone.webp`,K),n<1&&X(3,r?`windows.webp`:`windows-phone.webp`,K)]),e!==q)return;H=!0}catch(t){if(e!==q)return;I.finish(!1),console.warn(String(t))}G()}M.forEach(e=>e.onclick=()=>{z=e.dataset.mode;try{localStorage.setItem(`pier-mode`,z)}catch{}if(R.has(`view`)){let e=new URL(location.href);e.searchParams.delete(`view`),history.replaceState(null,``,e)}$()}),j.addEventListener(`webglcontextlost`,e=>{e.preventDefault(),I.finish(!1),q++,U=``,K=void 0,V=void 0,Y.clear(),J.clear(),H=!1,G()}),j.addEventListener(`webglcontextrestored`,Z),N.addEventListener(`change`,e=>{F=e.matches||!!P,Z()});var Q=0;function $(){clearTimeout(Q),!document.hidden&&(ce(),z===`live`&&(Q=window.setTimeout($,15e3-Date.now()%15e3)))}document.addEventListener(`visibilitychange`,$),window.addEventListener(`resize`,G),L&&new ResizeObserver(G).observe(L),document.querySelector(`.modes`).hidden=!1,$();