// Offline hemisphere integration for CLASS DASH. No rendering dependencies.
// BVH over the campus surfaces, cosine sampling of indirect daylight and
// diffuse sun bounce. The browser only needs a single scalar per vertex.
// Face-level ambient shadows on ground layers use a separate horizontal grid.
#include <cmath>
#include <algorithm>
#include <array>
#include <atomic>
#include <vector>
#include <cstdint>
#include <cfloat>
#include <cstdio>
#include <thread>
#include <chrono>
#include <cstdlib>
#include <stdexcept>
using namespace std;
struct Vec {
  float x=0,y=0,z=0;
  float axis(int i) const {return i==0?x:i==1?y:z;}
  Vec operator+(Vec b)const{return {x+b.x,y+b.y,z+b.z};}
  Vec operator-(Vec b)const{return {x-b.x,y-b.y,z-b.z};}
  Vec operator*(float f)const{return {x*f,y*f,z*f};}
  float dot(Vec b)const{return x*b.x+y*b.y+z*b.z;}
  Vec cross(Vec b)const{return {y*b.z-z*b.y,z*b.x-x*b.z,x*b.y-y*b.x};}
  float length2()const{return dot(*this);}
  Vec norm()const{return (*this)*(1.f/sqrtf(max(length2(),1e-14f)));}
  Vec reciprocal()const{return {1.f/(x==0?1.e-16f:x),1.f/(y==0?1.e-16f:y),1.f/(z==0?1.e-16f:z)};}
};
const Vec sun=Vec{-243.f,94.f,83.f}.norm();
struct Box {
  Vec a{FLT_MAX,FLT_MAX,FLT_MAX},b{-FLT_MAX,-FLT_MAX,-FLT_MAX};
  void add(Vec p){a={min(a.x,p.x),min(a.y,p.y),min(a.z,p.z)};b={max(b.x,p.x),max(b.y,p.y),max(b.z,p.z)};}
  void add(const Box& k){add(k.a);add(k.b);}
  float area()const{Vec s=b-a;return s.x*s.y+s.x*s.z+s.y*s.z;}
  bool hits(Vec p,Vec inv,float limit)const{
    float l=(a.x-p.x)*inv.x,r=(b.x-p.x)*inv.x;float t=max(min(l,r),0.f),q=min(max(l,r),limit);
    l=(a.y-p.y)*inv.y;r=(b.y-p.y)*inv.y;t=max(min(l,r),t);q=min(max(l,r),q);
    l=(a.z-p.z)*inv.z;r=(b.z-p.z)*inv.z;return max(min(l,r),t)<=min(max(l,r),q);
  }
};
struct Tri {Vec a,x,y;int kind;};
struct Ref {Box bounds; Vec center; int id;};
struct Node {Box bounds;int start,count;};
vector<Tri> faces,tris;
vector<Ref> refs;
vector<Node> nodes;
void build(int i,int a,int b,int depth) {
  Box box,centers;
  for(int j=a;j<b;j++){box.add(refs[j].bounds);centers.add(refs[j].center);}
  nodes[i]={box,a,b-a};
  if (b-a<=5||depth>=46)return;
  const int N=12;
  float cost=(b-a)*box.area();
  int axis=-1;float split=0;
  for(int k=0;k<3;k++){
    float o=centers.a.axis(k), span=centers.b.axis(k)-o;
    if(span<1.e-4f)continue;
    array<Box,N> bounds;
    int counts[N]={};float partial[N]={};
    for(int j=a;j<b;j++){
      int l=clamp(int((refs[j].center.axis(k)-o)*(N/span)),0,N-1);
      counts[l]++;bounds[l].add(refs[j].bounds);
    }
    Box accum;int c=0;
    for(int j=0;j<N-1;j++){
      if(counts[j]){c+=counts[j];accum.add(bounds[j]);}
      partial[j]=c?accum.area()*c:0.f;
    }
    c=0;accum=Box{};
    for(int j=N-1;j>0;j--){
      if(counts[j]){c+=counts[j];accum.add(bounds[j]);}
      float value=partial[j-1]+(c?accum.area()*c:0.f);
      if(c>0&&c<b-a&&value<cost){cost=value;axis=k;split=o+span*(float(j)/N);}
    }
  }
  if(axis<0)return;
  int mid=int(partition(refs.begin()+a,refs.begin()+b,[&](const Ref&r){return r.center.axis(axis)<split;})-refs.begin());
  if(mid<=a||mid>=b)return;
  int id=int(nodes.size());nodes.resize(id+2);
  nodes[i].count=-axis;nodes[i].start=id;
  build(id,a,mid,depth+1);build(id+1,mid,b,depth+1);
}
struct Hit {float t;int id=-1;};
template<bool first=false> inline Hit trace(Vec p,Vec d,float range) {
  Vec inv=d.reciprocal();
  Hit h{range,-1};int stack[64],top=0;
  stack[top++]=0;
  while(top){
    const Node &node=nodes[stack[--top]];
    if(!node.bounds.hits(p,inv,h.t))continue;
    if(node.count<=0){
      int left=inv.axis(-node.count)<0;
      stack[top++]=node.start+1-left;stack[top++]=node.start+left;continue;
    }
    for(int j=node.start;j<node.start+node.count;j++){
      const auto &t=tris[j];
      Vec s=d.cross(t.y);float det=t.x.dot(s);
      if(fabsf(det)<1.e-8f)continue;
      Vec v=p-t.a;
      float u=v.dot(s)/det;if(u<0||u>1)continue;
      Vec b=v.cross(t.x);
      float w=d.dot(b)/det;if(w<0||u+w>1)continue;
      float f=t.y.dot(b)/det;
      if(f>.002f&&f<h.t){
        h={f,j};if(first)return h;
      }
    }
  }
  return h;
}
struct Vertex{Vec p,n;int kind;};
vector<Vertex> vertices;
template<class T> void readFile(FILE*f,T*d,size_t n){if(fread(d,sizeof(T),n,f)!=n)throw runtime_error("Invalid geometry");}
uint32_t hashU(uint32_t a){a^=a>>16;a*=0x7feb352d;a^=a>>15;a*=0x846ca68b;return a^(a>>16);}
void readScene(const char* file){
  FILE*f=fopen(file,"rb");if(!f)throw runtime_error("No input");
  uint32_t meshes;readFile(f,&meshes,1);
  for(unsigned j=0;j<meshes;j++){
    uint32_t meta[3];readFile(f,meta,3);int kind=meta[0],n=meta[1],m=meta[2];
    vector<Vec> pts(n),normals(n);vector<uint32_t> ids(m*3);
    readFile(f,pts.data(),n);readFile(f,normals.data(),n);readFile(f,ids.data(),m*3);
    for(int i=0;i<n;i++)vertices.push_back({pts[i],normals[i],kind});
    for(int i=0;i<m;i++){
      Vec a=pts[ids[i*3]],b=pts[ids[i*3+1]],c=pts[ids[i*3+2]];
      Vec x=b-a,y=c-a;
      // Small chamfers and twigs are integrated by the screen-space pass.
      float area=x.cross(y).length2();
      if(area<.00022f)continue;
      // Thin out the cards to approximate the holes in the leaf silhouettes.
      if (kind==10 && hashU(i/2+113*j)%100>=35)continue;
      Ref ref;ref.bounds.add(a);ref.bounds.add(b);ref.bounds.add(c);
      ref.center=(a+b+c)*(1.f/3.f);
      if(abs(ref.center.x)>145||abs(ref.center.z)>145)continue;
      ref.id=faces.size();refs.push_back(ref);faces.push_back({a,x,y,kind});
    }
  }
  fclose(f);
  nodes.emplace_back();
  build(0,0,refs.size(),0);
  tris.reserve(faces.size());
  for(auto&r:refs)tris.push_back(faces[r.id]);
  vector<Ref>().swap(refs);vector<Tri>().swap(faces);
}
constexpr int terrainSize=768;
constexpr float pi=3.14159265359f;
vector<Vec> rays[193];
void generate(){
  for(int n=4;n<=192;n++){
    for(int j=0;j<n;j++){
      float r=sqrtf((j+.5f)/n),az=j*2.39996323f;
      rays[n].push_back({r*cosf(az),r*sinf(az),sqrtf(1-r*r)});
    }
  }
}
float sample(const Vertex&v,int count){
  Vec normal=v.n.norm(),p=v.p;
  bool floor=v.kind==11;
  if(!floor && (abs(p.x)>140||abs(p.z)>142||p.y<-0.15f||p.y>52.f))return .78f;
  if(floor && p.length2()<2601.f)return 1.f;
  if(v.kind==10)normal=Vec{v.n.x*.32f,.89f,v.n.z*.32f}.norm();
  if(v.kind>=8&&!floor)count=max(6,count/3);
  if(v.kind==7)count=max(8,count/2);
  if(floor && p.length2()<4356.f)count=max(6,count/3);
  Vec t=(abs(normal.y)>.989?Vec{1,0,0}:Vec{0,1,0}).cross(normal).norm();
  Vec b=normal.cross(t);
  // Shared directions avoid noise at coincident vertices of separate batches.
  Vec origin=p+normal*(v.kind==10?.1f:.019f);
  float sum=0,weights=0;
  for(Vec s:rays[count]){
    Vec d=t*s.x+b*s.y+normal*s.z;
    float weight=.47f+.53f*clamp(.51f+d.y*.72f,0.f,1.f);
    weight*=.92f+.28f*max(0.f,d.dot(sun));
    float depth=d.y<-.0001f?origin.y/(-d.y):18.f;
    float reach=min(18.f,depth+.02f);
    Hit h=trace(origin,d,reach);
    float amount=1.f;
    if(h.id>=0) {
      const Tri& tri=tris[h.id];
      Vec other=tri.x.cross(tri.y).norm();
      if(other.dot(d)>0)other=other*(-1.f);
      float bounce=0;
      float cosLight=other.dot(sun);
      const float albedo[]={.31f,.58f,.42f,.19f,.18f,.38f,.21f,.14f,.26f,.17f,.22f};
      float rho=albedo[tri.kind];
      if(cosLight>0 && tri.kind<9 && trace<true>(origin+d*h.t+other*.037f,sun,94.f).id<0)
        bounce=1.32f*rho*cosLight;
      float k=h.t/(h.t+7.f);
      if(tri.kind==10)k+=.24f*(1.-k);
      float scattered=(.12f+rho*.21f)*min(1.f,h.t*1.8f);
      amount=k+(1.f-k)*(bounce+scattered);
    } else if(depth<18.f && !floor){
      Vec foot=origin+d*depth+Vec{0,.048f,0};
      // The hemisphere lamp includes the unoccluded ground term. In
      // sheltered areas this contribution is substantially lower.
      amount=trace<true>(foot,sun,91.f).id<0?.41f:.93f;
    }
    sum+=amount*weight;weights+=weight;
  }
  return clamp(sum/weights,0.f,1.f);
}
int main(int argc,char**argv){
  if(argc<4)return 1;
  auto start=chrono::steady_clock::now();
  readScene(argv[1]);generate();
  auto ms=[&](){return chrono::duration_cast<chrono::milliseconds>(chrono::steady_clock::now()-start).count();};
  int n=vertices.size(),total=n+terrainSize*terrainSize, samples=clamp(atoi(argv[3]),6,192);
  fprintf(stderr,"%d geometry samples, %zu triangles, %zu nodes, %d rays in %lld ms\n",n,tris.size(),nodes.size(),samples,(long long)ms());
  vector<uint8_t> result(total);
  atomic<int> next{0};vector<thread> workers;
  // A lower worker count allows the offline bake to coexist with an
  // interactive walkthrough. Sampling and the output order are unchanged.
  const char* limit = getenv("CAMPUS_BAKE_WORKERS");
  int count = limit ? clamp(atoi(limit),1,10) : clamp(int(thread::hardware_concurrency())-1,2,10);
  for(int j=0;j<count;j++)workers.emplace_back([&](){
    for(;;){
      int base=next.fetch_add(256);if(base>=total)break;
      for(int i=base;i<min(total,base+256);i++){
        int k=i-n;
        const Vertex v=i<n?vertices[i]:Vertex{{(k%terrainSize+.5f)/3.f-128.f,.066f,(k/terrainSize+.5f)/3.f-128.f},{0,1,0},11};
        float a=sample(v,samples);
        result[i]=uint8_t(roundf(a*31.f)*8);
      }
      if(base%524288==0)fprintf(stderr,"  %d%% at %.1fs\n",base*100/total,ms()*.001);
    }
  });
  for(auto&w:workers)w.join();
  fprintf(stderr,"Done in %.1fs\n",ms()*.001);
  FILE*f=fopen(argv[2],"wb");if(!f)return 1;
  fwrite(result.data(),1,result.size(),f);fclose(f);
}
