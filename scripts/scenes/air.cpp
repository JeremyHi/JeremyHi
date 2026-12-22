// Offline incompressible flow in a periodic box. x,y are camera-plane axes,
// z spans the cloud bank. Output is integrated opacity, lighting and wind.
#include <algorithm>
#include <cmath>
#include <fstream>
#include <vector>
#include <random>
using namespace std;
constexpr int X=112,Y=64,Z=20,N=X*Y*Z;
using Field=vector<float>;
int wrap(int n,int w){return (n+w)%w;}
int at(int x,int y,int z){return wrap(x,X)+X*(wrap(y,Y)+Y*wrap(z,Z));}
float mix(float a,float b,float t){return a+(b-a)*t;}
float sample(const Field& f,float x,float y,float z){
 int i=floor(x),j=floor(y),k=floor(z);
 auto slice=[&](int h){
  auto line=[&](int b){return mix(f[at(i,b,h)],f[at(i+1,b,h)],x-i);};
  return mix(line(j),line(j+1),y-j);
 };
 return mix(slice(k),slice(k+1),z-k);
}
#define GRID for(int z=0;z<Z;z++)for(int y=0;y<Y;y++)for(int x=0;x<X;x++)
struct State{Field u=Field(N),v=Field(N),w=Field(N),q=Field(N);};
int main(int argc,char** argv){
 if(argc!=2)return 1;
 ofstream out(argv[1],ios::binary);
 State a,b;
 Field div(N),p(N),next(N);
 mt19937 rng(7381);uniform_real_distribution<float> rand01;
 constexpr float dt=.32f;
 for(int t=0;t<240;t++){
  GRID{
   int i=at(x,y,z);
   float px=x-a.u[i]*dt,py=y-a.v[i]*dt,pz=z-a.w[i]*dt;
   // Semi-Lagrangian transport with condensate injection and dissipation.
   float q=sample(a.q,px,py,pz)*.987f;
   float source=sin(x*.46f+sin(y*.4f)+t*.025f)+cos(y*.54f-z*.59f)+sin(z*.63f+x*.25f);
   q+=.052f*max(0.f,source-1.1f)*rand01(rng);
   b.q[i]=min(1.4f,q);
   b.u[i]=.975f*sample(a.u,px,py,pz)+.014f+.016f*sin(.2f*y+.03f*t+.31f*z);
   b.v[i]=.964f*sample(a.v,px,py,pz)-.042f*q+.008f+.02f*cos(.3f*x-.27f*z);
   b.w[i]=.965f*sample(a.w,px,py,pz)+.02f*sin(y*.31f+x*.34f+t*.037f);
  }
  GRID{
   int i=at(x,y,z);
   div[i]=b.u[at(x+1,y,z)]-b.u[i]+b.v[at(x,y+1,z)]-b.v[i]+b.w[at(x,y,z+1)]-b.w[i];
  }
  // Solve the pressure Poisson equation, warm-starting each step.
  for(int it=0;it<20;it++){
   GRID{
    int i=at(x,y,z);
    next[i]=(p[at(x-1,y,z)]+p[at(x+1,y,z)]+p[at(x,y-1,z)]+p[at(x,y+1,z)]+p[at(x,y,z-1)]+p[at(x,y,z+1)]-div[i])/6;
   }
   p.swap(next);
  }
  GRID{
   int i=at(x,y,z);
   b.u[i]-=p[i]-p[at(x-1,y,z)];
   b.v[i]-=p[i]-p[at(x,y-1,z)];
   b.w[i]-=p[i]-p[at(x,y,z-1)];
  }
  swap(a,b);
  if(t==169){
   ofstream volume(string(argv[1])+".volume",ios::binary);
   GRID{
    float shadow=0;
    for(int j=1;j<=9;j++)shadow+=a.q[at(x+j,y-j,z+j/2)];
    volume.put(round(min(1.f,a.q[at(x,y,z)])*255));
    volume.put(round(exp(-.36f*shadow)*255));
   }
  }
  if(t<80||t%5)continue;
  for(int y=0;y<Y;y++)for(int x=0;x<X;x++){
   float trans=1,light=0,u=0,v=0;
   for(int z=0;z<Z;z++){
    int i=at(x,y,z);
    float tau=0;
    for(int j=1;j<=9;j++)tau+=a.q[at(x+j,y-j,z+j/2)];
    float opacity=1-exp(-.24f*a.q[i]);
    light+=trans*opacity*exp(-.36f*tau);
    trans*=1-opacity;
    u+=a.u[i];v+=a.v[i];
   }
   for(float val:{1-trans,light,.5f+(u/Z-.55f)*.8f,.5f+(v/Z)*.9f})
    out.put(round(clamp(val,0.f,1.f)*255));
  }
 }
}
