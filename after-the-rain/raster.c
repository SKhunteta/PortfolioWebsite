// After the Rain | triangle rasterizer, right handed world, positive camera depth
typedef unsigned int U;
typedef unsigned char B;
typedef struct{float x,y,z,u,v;} V;
typedef struct{V a,b,c; float r,g,bv,mat,tex;} Face;
typedef struct{U* data; int w,h,levels;} Tex;
#define API __attribute__((visibility("default")))
#define N (2048*1280)
#define S 1536
#define R(c) ((float)((c)&255))
#define G(c) ((float)(((c)>>8)&255))
#define Bc(c) ((float)(((c)>>16)&255))
static inline float mn(float a,float b){return a<b?a:b;}
static inline float mx(float a,float b){return a>b?a:b;}
static inline float absf(float a){return __builtin_fabsf(a);}
static inline float sat(float a){return mn(1,mx(0,a));}
static inline int pack(float r,float g,float b){return (U)mn(255,mx(0,r))|((U)mn(255,mx(0,g))<<8)|((U)mn(255,mx(0,b))<<16);}
static Tex textures[512];
static U pixels[N], mirror[N/4], shadow[S*S],bloom[N/16];
static float depth[N],md[N/4];
static U *buffer;
static float *zb;
static int w,h,W,H,pass,quick;
API void motion(int fast){quick=fast;}
static float f,invF,X,Y,Z,A,D,P,Q,day,wet,fog,clk,fr,fg,fb,sun;
API void texture(int id,U*ptr,int a,int b,int levels){textures[id]=(Tex){ptr,a,b,levels};}
API U* shadowPtr(){return shadow;}
API U* frame(){return pixels;}
API float sample(int x,int y){return x>=0&&y>=0&&x<W&&y<H?depth[y*W+x]:0;}
API void setup(int width,int height,float focal,float x,float y,float z,float a,float d,float p,float q,float light,float rain,float mist,float t,float sunny){
 W=width;H=height;X=x;Y=y;Z=z;A=a;D=d;P=p;Q=q;day=light;wet=rain;fog=mist;clk=t;sun=sunny;
 fr=24+day*168;fg=41+day*175;fb=63+day*172;f=focal;
}
static inline U tap(Tex t,float x,float y){
 int i=(int)__builtin_floorf(x*t.w)&(t.w-1),j=(int)__builtin_floorf(y*t.h)&(t.h-1);
 return t.data[i+j*t.w];
}
static inline float az(float x,float z){
 float ax=absf(x),az=absf(z),q=mn(ax,az)/(mx(ax,az)+.00001f);
 float a=q*(.125f+.043f*(1-q)); if(az<ax)a=.25f-a;if(z<0)a=.5f-a;return x<0?-a:a;
}
static inline U sky(float x,float y,float z){
 float v=y/__builtin_sqrtf(x*x+z*z+.000001f);
 U c=tap(textures[0],az(x,z),mn(.998f,mx(.002f,.79f-v*1.25f)));
 return pack(R(c)*(.12f+day*.94f),G(c)*(.2f+day*.84f),Bc(c)*(.29f+day*.73f));
}
API void begin(int mode,float focal){
 pass=mode;
 if(mode==2){for(int i=0;i<S*S;i++)shadow[i]=0;w=h=S;return;}
 w=W>>mode;h=H>>mode;f=focal/(1<<mode);invF=1/f;buffer=mode?mirror:pixels;zb=mode?md:depth;
 for(int i=0;i<w*h;i++){zb[i]=0;buffer[i]=0;}
}
static inline V blend(V a,V b,float u){
 return (V){a.x+(b.x-a.x)*u,a.y+(b.y-a.y)*u,a.z+(b.z-a.z)*u,a.u+(b.u-a.u)*u,a.v+(b.v-a.v)*u};
}
static inline V project(V a){if(pass==2)return a;float iz=1/a.z;return (V){w*.5f+a.x*iz*f,h*.5f-a.y*iz*f,iz,a.u*iz,a.v*iz};}
static void triangle(V a,V b,V c,Face*l){
 if(quick&&absf((b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x))<.41f)return;
 if(a.y>b.y){V e=a;a=b;b=e;}if(b.y>c.y){V e=b;b=c;c=e;}if(a.y>b.y){V e=a;a=b;b=e;}
 int y0=(int)mx(0,__builtin_ceilf(a.y)), y1=(int)mn(h,__builtin_ceilf(c.y));if(y0>=y1)return;
 float r=l->r,g=l->g,bl=l->bv;int mat=l->mat,tex=l->tex;
 float slope=1/(c.y-a.y),s1=a.y==b.y?0:1/(b.y-a.y),s2=b.y==c.y?0:1/(c.y-b.y);
 Tex t=textures[tex];
 if(tex&&pass!=2){
 float ar=absf((b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x));
 float ua=a.u/a.z,va=a.v/a.z;
 float sz=absf((b.u/b.z-ua)*(c.v/c.z-va)-(b.v/b.z-va)*(c.u/c.z-ua))*t.w*t.h;
 while(t.levels>0&&sz>ar*2.4f){t.data+=t.w*t.h;t.w>>=1;t.h>>=1;t.levels--;sz*=.25f;}
 }
 U base=pack(r,g,bl)|(mat<<24);
 for(int y=y0;y<y1;y++){
 V left=blend(a,c,(y-a.y)*slope),right=y<b.y?blend(a,b,(y-a.y)*s1):blend(b,c,(y-b.y)*s2);
 if(left.x>right.x){V e=left;left=right;right=e;}
 int x0=mx(0,__builtin_ceilf(left.x)),x1=mn(w,__builtin_ceilf(right.x));if(x0>=x1)continue;
 float idx=1/(right.x-left.x),dz=(right.z-left.z)*idx,du=(right.u-left.u)*idx,dv=(right.v-left.v)*idx;
 float z=left.z+(x0-left.x)*dz,u=left.u+(x0-left.x)*du,v=left.v+(x0-left.x)*dv;
 int i=y*w+x0;
 if(pass==2){for(;i<y*w+x1;i++,z+=dz)shadow[i]=mx(shadow[i],z);continue;}
 for(;i<y*w+x1;i++,z+=dz,u+=du,v+=dv){
 if(z<=zb[i])continue;
 U col=base;
 if(tex){
 float iz=1/z;
 U p=tap(t,u*iz,v*iz);if((p>>24)<106)continue;
 if((base&0xffffff)==0xffffff)col=(p&0xffffff)|(mat<<24);
 else col=(((p&255)*((base&255)+1))>>8)|((((p>>8)&255)*(((base>>8)&255)+1))&0xff00)|(((((p>>16)&255)*(((base>>16)&255)+1))&0xff00)<<8)|(mat<<24);
 }
 if(mat==4){U k=buffer[i]; if(!zb[i])k=0x998070;col=pack(R(k)*.69f+r*.32f,G(k)*.69f+g*.32f,Bc(k)*.69f+bl*.32f)|(k&0xff000000);}
 zb[i]=z;buffer[i]=col;
 }
 }
}
static inline V transform(V a,float x,float y,float z,float s,float co){
 float xx=x+co*a.x+s*a.z,zz=z+co*a.z-s*a.x,yy=y+a.y;
 if(pass==2)return (V){(xx-yy*.54f)*6+S*.5f,(zz-yy*.35f)*6+S*.5f,yy*100,a.u,a.v};
 xx-=X;zz-=Z;yy=(pass?-yy:yy)-Y;float front=xx*A-zz*D;
 return (V){xx*D+zz*A,yy*Q-front*P,front*Q+yy*P,a.u,a.v};
}
#define OUT(v) ((v.z<.085f?1:0)|(v.x*f<-.5f*w*v.z?2:0)|(v.x*f>.5f*w*v.z?4:0)|(v.y*f<-.5f*h*v.z?8:0)|(v.y*f>.5f*h*v.z?16:0))
API void draw(Face*list,int len,float x,float y,float z,float s,float co){
 for(int i=0;i<len;i++){
 Face*l=list+i;
 if(pass&&((l->mat>=5&&l->mat<=7)||l->mat==4&&pass==2||pass==2&&l->tex>=9&&l->tex<=11))continue;
 V a=transform(l->a,x,y,z,s,co),b=transform(l->b,x,y,z,s,co),c=transform(l->c,x,y,z,s,co);
 if(pass==2){triangle(a,b,c,l);continue;}
 if(OUT(a)&OUT(b)&OUT(c))continue;
 if(a.z>=.085f&&b.z>=.085f&&c.z>=.085f){triangle(project(a),project(b),project(c),l);continue;}
 V tri[4]={a,b,c,a},poly[5];int n=0;
 for(int j=0;j<3;j++){V t=tri[j],u=tri[j+1];if(t.z>=.085f)poly[n++]=project(t);
 if((t.z>=.085f)!=(u.z>=.085f))poly[n++]=project(blend(t,u,(.085f-t.z)/(u.z-t.z)));}
 if(n>=3)triangle(poly[0],poly[1],poly[2],l);
 if(n==4)triangle(poly[0],poly[2],poly[3],l);
 }
}

static inline float ao(int i,float z,float k){
 float diff=(depth[i]-z)*k;
 return sat(diff*15)*sat(1-diff*1.38f);
}
API void shade(){
 for(int y=0;y<h;y++){
 float up=(h*.5f-y)*invF,dy=up*Q+P,forward=Q-up*P;
 for(int x=0;x<w;x++){
 int i=y*w+x;float u=(x-w*.5f)*invF,dx=forward*A+u*D,dz=-forward*D+u*A;
 if(!zb[i]){buffer[i]=sky(dx,pass?-dy:dy,dz)|0xff000000;continue;}
 U col=buffer[i];int m=col>>24;
 float z=1/zb[i],wx=X+dx*z,wy=(Y+dy*z)*(pass?-1:1),wz=Z+dz*z;
 float r=R(col),g=G(col),b=Bc(col);
 float mist=z*fog;mist=1-1/(1+mist*(.5f+mist));
 float strength=.21f+.69f*day;
 float occ=1;
 if(!quick&&!pass&&x>5&&x<w-6&&y>5&&y<h-6&&z<65){
 float k=z*z;
 occ-=.082f*(ao(i-3,zb[i],k)+ao(i+3,zb[i],k)+ao(i+3*w,zb[i],k)+ao(i-3*w,zb[i],k)+ao(i+5*w+4,zb[i],k)+ao(i-5*w-4,zb[i],k)+ao(i-5*w+4,zb[i],k)+ao(i+5*w-4,zb[i],k));
 }
 int sx=(wx-wy*.54f)*6+S*.5f,sy=(wz-wy*.35f)*6+S*.5f;
 if(sx>=0&&sx<S&&sy>=0&&sy<S&&shadow[sx+sy*S]>wy*100+48)strength*=.78f-.22f*sun;
 else strength*=1.04f+.24f*sun;
 strength*=occ;
 float lr=strength*.89f,lg=strength,lb=strength*1.11f;
 if(m==1||m==9||(m==2&&r>107&&r>1.07f*b)){
 float power=m==1?1.23f:m==9?1.06f:1.2f-day*.44f;
 if(m==2&&day>.76f&&r<210)power=.62f;
 lr=lg=lb=power;
 }else if(m==2||m==3){
 float t=sat(.47f-dy*.68f)*(.35f+day);
 r=r*lr+36*t;g=g*lg+53*t;b=b*lb+68*t;lr=lg=lb=1;
 }
 r*=lr;g*=lg;b*=lb;
 if(quick&&m>=5&&m<=7&&!pass){
 U n=tap(textures[1],wx*.13f,wz*.13f);
 float rough=(G(n)-128)*.014f;
 int yy=(int)(h-1-y-2*P*f/Q+rough*3);
 int xx=x+(int)rough;
 if(yy>=0&&yy<y&&xx>=0&&xx<w){
 U a=buffer[xx+yy*w];
 float weight=m==7?.49f:(.19f+R(n)*.0013f)*wet;
 r+=(R(a)-r)*weight+rough*4;g+=(G(a)-g)*weight+rough*4;b+=(Bc(a)-b)*weight+rough*4;
 }else{r+=rough*3;g+=rough*3;b+=rough*3;}
 }else if(m>=5&&m<=7&&!pass){
 int sea=m==7;
 float scale=sea?.027f:.123f;
 U n=tap(textures[1],wx*scale,wz*scale+(sea?.012f*clk:0)), n2=tap(textures[1],wx*.013f,wz*.012f);
 float ripple=(R(n)-127)*.01f,rough=(G(n)-128)*.008f;
 float puddle=sat((R(n2)-120)*.04f+ripple*.5f);
 float reflection=sea?.57f:wet*(.17f+.36f*puddle+.15f*sat(1+dy*3))*(m==6?1:.81f);
 if(reflection>.001f){
 float ry=(sea?12:3.7f)*(rough+ripple)*(1.3f-.82f*puddle);
 int xx=mx(1,mn(W/2-2,x*.5f+rough*1.45f)),yy=mx(2,mn(H/2-3,y*.5f+ry));
 int j=xx+yy*(W/2);U a=mirror[j],b1=mirror[j+W/2],c=mirror[j-W/2];
 float kr=(R(a)+R(b1)+R(c))*.333f,kg=(G(a)+G(b1)+G(c))*.333f,kb=(Bc(a)+Bc(b1)+Bc(c))*.333f;
 float blend=reflection*(.8f+.9f*sat((kr-105)/130));
 r=r*(1-reflection*.81f)+kr*blend;g=g*(1-reflection*.81f)+kg*blend;b=b*(1-reflection*.81f)+kb*blend;
 }
 if(!sea){float l=(rough*8+ripple*6)*sat(1-z*.028f);r+=l;g+=l;b+=l;}
 }
 if(m==1)mist*=.64f;
 buffer[i]=pack(r+(fr-r)*mist,g+(fg-g)*mist,b+(fb-b)*mist)|0xff000000;
 }
 }
}
API void finish(){
 int bw=W/4,bh=H/4;
 for(int y=0;y<bh;y++)for(int x=0;x<bw;x++){
 float r=0,g=0,b=0;
 for(int k=0;k<16;k+=2){U c=pixels[(4*y+k/4)*W+4*x+k%4];float bright=sat((R(c)-168)*.014f);r+=R(c)*bright;g+=G(c)*bright;b+=Bc(c)*bright;}
 bloom[y*bw+x]=pack(r*.125f,g*.125f,b*.125f);
 }
 for(int k=0;k<2;k++)for(int d=1;d<=bw;d*=bw){
 for(int i=d;i<bw*bh;i++)bloom[i]=((bloom[i]&0xfcfcfc)>>2)+3*((bloom[i-d]&0xfcfcfc)>>2);
 for(int i=bw*bh-1-d;i>=0;i--)bloom[i]=(((bloom[i]&0xfcfcfc)>>2)+3*((bloom[i+d]&0xfcfcfc)>>2));
 }
 for(int y=0;y<H;y++){
 float v=(float)y/H-.5f;
 for(int x=0;x<W;x++){
 int i=y*W+x;U c=pixels[i],l=bloom[(y/4)*bw+x/4];
 float u=(float)x/W-.5f,factor=1.12f-.53f*(u*u+v*v);
 U hash=(i*316501247u);float grain=((int)(((hash^(hash>>16))*1327217885u)>>28)-8)*.31f;
 pixels[i]=pack((R(c)+R(l)*.52f-6+grain)*factor,(G(c)+G(l)*.48f-5+grain)*factor,(Bc(c)+Bc(l)*.4f-2+grain)*factor)|0xff000000;
 }}
}
static U held[N];
static float savedZ[N];
API void remember(){
 for(int i=0;i<W*H;i++){held[i]=pixels[i];savedZ[i]=depth[i];}
}
API void restore(float focal){
 pass=0;w=W;h=H;f=focal;invF=1/f;buffer=pixels;zb=depth;
 for(int i=0;i<W*H;i++){pixels[i]=held[i];depth[i]=savedZ[i];}
}
API void actors(){
 for(int i=0;i<W*H;i++){
 U c=pixels[i];int m=c>>24;
 if(m==255)continue;
 float z=1/depth[i],a=z*fog;
 float f=1/(1+a*(.5f+a));
 float k=m==1?1.27f:m==9?1.1f:.23f+.76f*day;
 float r=R(c)*k,g=G(c)*k,b=Bc(c)*k;
 if(m==3){r+=24*day;g+=39*day;b+=51*day;}
 pixels[i]=pack(fr+(r-fr)*f,fg+(g-fg)*f,fb+(b-fb)*f)|0xff000000;
 }
}
// Build view-independent reduced meshes once per asset. Always keep glass,
 // storefronts, foliage, lamps and the large structural planes.
API int simplify(Face*src,int n,Face*dst,float limit){
 int j=0;
 for(int i=0;i<n;i++){
  Face t=src[i];
  float ax=t.a.x-t.b.x,ay=t.a.y-t.b.y,az=t.a.z-t.b.z;
  float bx=t.a.x-t.c.x,by=t.a.y-t.c.y,bz=t.a.z-t.c.z;
  float x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx;
  float area=x*x+y*y+z*z;
  if(t.tex||area>limit*limit||((t.mat==1||t.mat==9)&&area>.0003f))dst[j++]=t;
 }
 return j;
}
