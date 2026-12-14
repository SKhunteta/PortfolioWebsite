import {fieldSize,fieldSpan,lightField,sources} from './districtLight.js'
// WebGL 2 backend. The CPU and GPU paths share mesh data and texture coordinates.
const vert=`#version 300 es
precision highp float;
layout(location=0) in vec3 xyz;
layout(location=1) in vec2 uv;
layout(location=2) in vec3 rgb;
layout(location=3) in vec2 codes;
uniform vec4 orientation;
uniform vec3 eye;
uniform vec3 shift;
uniform vec2 spin;
uniform vec2 scale;
uniform float reflected;
out vec3 world;
out vec2 st;
out vec3 tint;
flat out ivec2 kind;
void main(){
 vec3 p=vec3(xyz.x*spin.y+xyz.z*spin.x,xyz.y,xyz.z*spin.y-xyz.x*spin.x)+shift;
 world=p;
 p.y*=reflected;
 p-=eye;
 float front=p.x*orientation.x-p.z*orientation.y;
 float d=front*orientation.w+p.y*orientation.z;
 vec2 q=vec2(p.x*orientation.y+p.z*orientation.x,p.y*orientation.w-front*orientation.z);
 gl_Position=vec4(q*scale,d-.145,d);
 st=uv;tint=rgb/255.;kind=ivec2(codes+.1);
}`
const common=`
precision highp float;
precision highp int;
uniform sampler2D atlasTex;
uniform vec4 rect[192];
uniform vec3 eye;
uniform vec4 orientation;
uniform vec2 scale;
uniform float reflected;
uniform vec4 env;

uniform sampler2D lamps;
vec4 groundLight(vec2 p){
 vec2 uv=p/${fieldSpan}.0;
 float boundary=1.-smoothstep(.47,.5,max(abs(uv.x),abs(uv.y)));
 return texture(lamps,uv+.5)*boundary*(1.-.64*smoothstep(.45,.95,env.x));
}
uniform vec4 walkersX,walkersZ;
out vec4 result;
vec4 tile(int id,vec2 p){
 vec4 uv=rect[id];
 vec2 a=uv.xy+clamp(fract(p)*uv.zw,vec2(.6),uv.zw-.6);
 return textureGrad(atlasTex,a/4096.,dFdx(p)*uv.zw/4096.,dFdy(p)*uv.zw/4096.);
}
vec3 sky(vec3 dir){
 vec2 uv=vec2(atan(dir.x,-dir.z)/6.283185,clamp(.79-1.25*dir.y/max(.001,length(dir.xz)),.001,.998));
 vec3 c=tile(0,uv).rgb;
 return c*(vec3(.12,.20,.29)+env.x*vec3(.94,.84,.73))*vec3(.82,.915,.986);
}
`
const fragment='#version 300 es\n'+common+`
in vec3 world;
in vec2 st;
in vec3 tint;
flat in ivec2 kind;
uniform highp usampler2D shadowMap;
uniform sampler2D reflectionTex;
uniform vec2 size;
float shade(vec3 p){
 ivec2 uv=ivec2((p.xz-vec2(.54,.35)*p.y)*6.+768.);
 if(any(lessThan(uv,ivec2(1)))||any(greaterThanEqual(uv,ivec2(1535))))return 0.;
 if(reflected<0.||distance(eye,p)>36.)return step(p.y*100.+52.,float(texelFetch(shadowMap,uv,0).r));
 float v=p.y*100.+52.;
 uvec4 m=uvec4(texelFetch(shadowMap,uv,0).r,texelFetchOffset(shadowMap,uv,0,ivec2(-1,0)).r,texelFetchOffset(shadowMap,uv,0,ivec2(0,-1)).r,texelFetchOffset(shadowMap,uv,0,ivec2(1,1)).r);
 return dot(step(vec4(v),vec4(m)),vec4(.25));

}
void main(){
 int m=kind.x;
 bool pavement=m>=5&&m<=7;
#ifndef GROUND
 if(reflected<0.&&pavement)discard;
#endif
 vec4 texel=kind.y==0?vec4(1.):tile(kind.y,st);
#ifndef GROUND
 if(texel.a<.39)discard;
#endif
 vec3 c=tint*texel.rgb;
 vec3 dir=world-eye;float distanceToEye=length(dir);dir=normalize(dir);
 vec3 normal=normalize(cross(dFdx(world),dFdy(world)));
 if(dot(normal,dir)>0.)normal=-normal;
 float day=env.x,wet=env.y,clock=env.w;
 float rough=(m==1||m==9)?0.:pavement?.55:shade(world);
 float key=clamp(dot(normal,normalize(vec3(.54,1.,.35))),0.,1.);
 float power=(.21+.69*day)*mix(1.04+.22*(1.-wet),.74-.22*(1.-wet),rough);
 vec3 lit=c*power*vec3(.9,1.,1.11)*(.93+key*.16);
 if(m==1||m==9||(m==2&&c.r>.425&&c.r>c.b*1.07)){
 lit=c*(m==1?1.28:m==9?1.08:1.24-.47*day);
 if(m==2&&day>.76&&c.r<.82)lit=c*.62;
 }else if(m==2||m==3||m==4){
 float fresnel=.05+.74*pow(1.-abs(dot(dir,normal)),4.);
 vec3 scenery=(reflected<0.||distanceToEye>50.)?vec3(.5,.62,.73)*day:sky(reflect(dir,normal));
 lit+=scenery*(.21+.36*fresnel);
 if(m==4)lit=mix(scenery,c,.59);
 }
  bool windowLight=m==2&&c.r>.39&&c.r>c.b*1.07;
  if(m==1||windowLight){
   lit*=m==1?vec3(1.14,.91,.66):vec3(1.19,.91,.65);
  }else if(m!=9){
   lit*=vec3(.729,.827,.848);
   if(m==4)lit*=vec3(.69,.85,.93);
   if(kind.y==2){
    float soot=tile(1,world.xz*.056+vec2(0.,world.y*.012)).r;
    lit*=vec3(1.22,.99,.96)*(.68+.58*soot);
   }
   if(m==0&&world.y>.1){
    float ground=1.-smoothstep(0.,3.,world.y);
    lit*=1.-.32*ground;
    if(world.y<4.6&&distanceToEye<36.){
      float bounce=groundLight(world.xz).r;
      lit+=c*vec3(.58,.23,.06)*bounce;
    }
   }
  }
 if(pavement){
 bool water=m==7;
 vec2 uv=world.xz;
 vec2 noise=tile(1,uv*(water?.027:.123)+vec2(0,water?.017*clock:0.)).rg-.5;
 float puddle=smoothstep(-.135,.13,noise.r);
 float shine=water?.68:wet*(.16+.28*puddle+.28*pow(1.-abs(dir.y),3.))*(m==6?1.:.82);
 vec2 offset=vec2(noise.y*.006,(noise.y*.86+noise.x)*(water?.065:.021)*(1.2-.7*puddle));
 vec4 field=groundLight(world.xz);
 float damp=1.-.68*field.b;
 if(!water){
  vec2 ripple=tile(1,uv*vec2(.45,2.2)).rg-.5;
  offset=(offset*vec2(.62,1.2)+ripple*vec2(.006,.029))*(1.24-.82*puddle);
  shine*=damp*(.86+.34*puddle);
 }
 vec2 screen=gl_FragCoord.xy/size+offset;
 vec3 mirror=texture(reflectionTex,screen).rgb;
 mirror+=texture(reflectionTex,screen+vec2(.002,.003)).rgb;
 mirror+=texture(reflectionTex,screen-vec2(.002,.003)).rgb;
 mirror/=3.;
 lit=lit*(1.-shine*.81)+mirror*shine*(.84+(water?.9:.63)*smoothstep(.41,.95,mirror.r));
 lit+=vec3(noise.x*.059+noise.y*.048);
 if(!water){
   vec2 grain=vec2(noise.x+.5,.5+.51*noise.y);
   vec4 dx=world.x-walkersX,dz=world.z-walkersZ;
   vec4 radius=dx*dx*2.88+dz*dz*3.66;
   float feet=max(0.,1.-min(min(radius.x,radius.y),min(radius.z,radius.w)));
   float fleck=grain.g;
   if(kind.y==0){
    float paint=smoothstep(.22,.69,fleck+.34*noise.y);
    lit=mix(mirror*.42,lit*vec3(1.06,.985,.904),.28+.66*paint);
   }else{
    lit*=(.76+.49*grain.r)*(.85+.27*puddle);
    lit+=vec3(.056)*(grain.g-.5);
   }
   lit+=vec3(.29,.146,.045)*field.r*(.68+.58*fleck)+vec3(.32,.43,.53)*field.g;
   lit*=(1.-.65*field.a)*(1.-.67*feet*feet);
   lit+=vec3(.235,.108,.038)*max(0.,mirror.r-mirror.b)*wet;
 }

 }
 float mist=distanceToEye*env.z;
 mist=(1.-1./(1.+mist*(mist+.50)))*(m==1?.62:1.);
 vec3 air=(vec3(24,41,63)+day*vec3(168,175,172))/255.;
 air*=vec3(.815,.909,.97);
 mist=min(.98,mist*1.22);
 result=vec4(mix(lit,air,mist),m==4?.23:1.);
}`
const screen=`#version 300 es
precision highp float;
out vec2 v;
void main(){
 v=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
 gl_Position=vec4(v*2.-1.,1.,1.);
}`
const skyFrag='#version 300 es\n'+common+`
in vec2 v;
void main(){
 vec2 q=(v*2.-1.)/scale;
 float z=orientation.w-q.y*orientation.z;
 vec3 dir=vec3(z*orientation.x+q.x*orientation.y,(q.y*orientation.w+orientation.z)*reflected,q.x*orientation.x-z*orientation.y);
 result=vec4(sky(dir),1.);
}`
// Opaque meshes can reject hidden fragments before shading. Cut-out
// vegetation, the water and paved surfaces stay on the full material path.
const terrain=fragment.replace('#version 300 es','#version 300 es\n#define GROUND')
const reflectedSurface='#version 300 es\n'+common+`
in vec3 tint;
in vec2 st;
in vec3 world;
flat in ivec2 kind;
void main(){
 vec4 t=kind.y==0?vec4(1.):tile(kind.y,st);
 int m=kind.x;
 if(t.a<.39||(m>=5&&m<=7))discard;
 vec3 c=tint*t.rgb;
 float z=length(world-eye)*.018;
 bool on=m==1||m==9||(m==2&&c.r>.4&&c.r>c.b);
 vec3 light=on?c*vec3(1.5,1.18,.85):c*(.19+env.x*.52)*vec3(.73,.91,1.08);
 result=vec4(mix(light,env.x*vec3(.38,.54,.64),z/(1.+z)),m==4?.27:1.);
}`
const solid='#version 300 es\n'+common+`
in vec3 world;
in vec2 st;
in vec3 tint;
flat in ivec2 kind;
uniform highp usampler2D shadowMap;
void main(){
 int m=kind.x;
 vec3 c=tint;
 if(kind.y!=0)c*=tile(kind.y,st).rgb;
 float day=env.x;
 vec3 dir=world-eye;
 float d=length(dir);
 vec3 l;
 if(m==1||m==9||(m==2&&c.r>.425&&c.r>c.b*1.07)){
  l=c*(m==9?vec3(1.08):m==1?vec3(1.46,1.16,.845):vec3(1.19,.91,.65)*(1.24-.47*day));
  if(m==2&&day>.76&&c.r<.82)l=c*.62;
 }else{
  vec3 norm=normalize(cross(dFdx(world),dFdy(world)));
  float key=abs(dot(norm,vec3(.454,.84,.294)));
  ivec2 uv=ivec2((world.xz-vec2(.54,.35)*world.y)*6.+768.);
  float shade=0.;
  if(all(greaterThanEqual(uv,ivec2(0)))&&all(lessThan(uv,ivec2(1536))))
   shade=step(world.y*100.+52.,float(texelFetch(shadowMap,uv,0).r));
  l=c*vec3(.657,.827,.94)*(.21+.69*day)*(1.04+.22*(1.-env.y)-shade*(.30+.44*(1.-env.y)))*(.93+.16*key);
  if(m==2||m==3||m==4){
   vec3 scenery=vec3(.49,.61,.72)*day;
   if(d<50.)scenery=sky(reflect(dir,norm));
   float k=1.-abs(dot(dir,norm)/d);
   l+=scenery*(.23+.26*k*k*k*k);
   if(m==4)l=mix(scenery,c,.59)*vec3(.5,.70,.79);
  }else if(m==0&&world.y<4.6&&d<36.){
   l*=.68+.32*smoothstep(0.,3.,world.y);
   l+=c*vec3(.58,.23,.06)*groundLight(world.xz).r;
  }
  if(kind.y==2)l*=vec3(1.22,.99,.96)*(.68+.58*tile(1,world.xz*.056+vec2(0.,world.y*.012)).r);
 }
 float z=d*env.z;
 vec3 air=(vec3(.094,.161,.247)+day*vec3(.659,.686,.675))*vec3(.815,.909,.97);
 result=vec4(mix(l,air,min(.98,1.22*(1.-1./(1.+z*(z+.50)))*(m==1?.62:1.))),m==4?.23:1.);
}`
const post=`#version 300 es
precision highp float;

uniform sampler2D colorTex;
uniform highp sampler2D depthTex;
uniform vec2 size;
in vec2 v;
out vec4 result;
void main(){
 vec3 c=texture(colorTex,v).rgb;
 float z=.0725/max(.000001,1.-texture(depthTex,v).r);
 vec3 glow=vec3(0.);
 float occ=0.;
 const vec2 offsets[3]=vec2[3](vec2(1.,0.),vec2(-.7374,.6755),vec2(.0875,-.9962));
 for(int i=0;i<3;i++){
  vec2 off=offsets[i]/size;
  float d=.0725/max(.000001,1.-texture(depthTex,v+off*(1.+1.37*float(i))).r);
  occ+=smoothstep(.025,.13,z-d)*(1.-smoothstep(.14,.95,z-d));
  vec3 b=texture(colorTex,v+off*.86).rgb;
  glow+=b*smoothstep(.66,.97,b.r);
  c+=.095*(b-c);
 }
 c=c*(1.-.085*occ)+glow*.086;
 float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583))))-.5;
 c=(c-vec3(.023,.019,.009)+.018*grain)*(1.13-.55*dot(v-.5,v-.5));
 vec3 graded=(c-vec3(.098,.102,.11))*vec3(1.18,1.155,1.13)+vec3(.080,.094,.11);
 graded+=glow*vec3(.042,.016,.012);
 graded=graded/(1.+.25*max(graded-.61,0.));
 result=vec4(graded,1.);
}`
export function gpuRenderer(memory,textures,shadow){
 let surface=document.createElement('canvas'),g=surface.getContext('webgl2',{alpha:false,antialias:false,powerPreference:"high-performance",preserveDrawingBuffer:false})
 if(!g)return null
 surface.id="scene"
 surface.setAttribute("aria-hidden","true")
 function program(v,f){
 let p=g.createProgram()
 for(let [code,t] of [[v,g.VERTEX_SHADER],[f,g.FRAGMENT_SHADER]]){
 let s=g.createShader(t);g.shaderSource(s,code);g.compileShader(s)
 if(!g.getShaderParameter(s,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(s))
 g.attachShader(p,s)}
 g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p))
 let loc={};return {p,u:k=>k in loc?loc[k]:(loc[k]=g.getUniformLocation(p,k))}
 }
 let reflection=program(vert,reflectedSurface),ground=program(vert,terrain),opaque=program(vert,solid),mesh=program(vert,fragment),sky=program(screen,skyFrag),final=program(screen,post)
 const entries=new Map()
 function createEntry(o,stat){
 let vao=g.createVertexArray(),vbo=g.createBuffer()
 g.bindVertexArray(vao);g.bindBuffer(g.ARRAY_BUFFER,vbo)
 ;[[3,0],[2,12],[3,20],[2,32]].forEach(([a,b],i)=>{g.enableVertexAttribArray(i);g.vertexAttribPointer(i,a,g.FLOAT,false,40,b)})
 const v=new Float32Array(o.n*30),a=new Float32Array(memory.buffer,o.p,o.n*20)
 let complex=0
 for(let i=0;i<a.length;i+=20){
  if(a[i+19]>=9&&a[i+19]<=11){complex=2;break}
  if(a[i+18]>=5&&a[i+18]<=7)complex=1
 }
 o.complex=complex
 for(let i=0,d=0;i<a.length;i+=20)for(let j=i;j<i+15;j+=5){
 v[d++]=a[j];v[d++]=a[j+1];v[d++]=a[j+2];v[d++]=a[j+3];v[d++]=a[j+4]
 v[d++]=a[i+15];v[d++]=a[i+16];v[d++]=a[i+17];v[d++]=a[i+18];v[d++]=a[i+19]
 }
 g.bufferData(g.ARRAY_BUFFER,v,g.STATIC_DRAW);g.bindVertexArray(null)
 entries.set(o,{vao,vbo,lights:stat?sources(a):[]})
 }
 function send(o){
 g.bindVertexArray(entries.get(o).vao);g.drawArrays(g.TRIANGLES,0,(o.count??o.n)*3)
 }
 const TT=g.TEXTURE_2D,FB=g.FRAMEBUFFER
 function bind(i,t){g.activeTexture(g.TEXTURE0+i);g.bindTexture(TT,t)}
 function texture(w,h,format=g.RGBA8,linear=true){
 let t=g.createTexture();bind(0,t);g.texStorage2D(TT,1,format,w,h)
 g.texParameteri(TT,g.TEXTURE_MIN_FILTER,linear?g.LINEAR:g.NEAREST);g.texParameteri(TT,g.TEXTURE_MAG_FILTER,linear?g.LINEAR:g.NEAREST)
 g.texParameteri(TT,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(TT,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE)
 return t
 }
 let atlas=g.createTexture();bind(0,atlas);g.texStorage2D(TT,6,g.RGBA8,4096,4096);g.texParameteri(TT,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);g.texParameteri(TT,g.TEXTURE_MAX_LEVEL,5)
 let sun=texture(1536,1536,g.R32UI,false),rect=new Float32Array(192*4),loaded=0
 function target(w,h){
 let fb=g.createFramebuffer(),color=texture(w,h),z=texture(w,h,g.DEPTH_COMPONENT24,false)
 g.bindFramebuffer(FB,fb);g.framebufferTexture2D(FB,g.COLOR_ATTACHMENT0,TT,color,0);g.framebufferTexture2D(FB,g.DEPTH_ATTACHMENT,TT,z,0)
 if(g.checkFramebufferStatus(FB)!=g.FRAMEBUFFER_COMPLETE)throw Error('Target unavailable')
 return {fb,color,z}
 }
 const bounce=texture(fieldSize,fieldSize),pixels=new Uint8Array(fieldSize*fieldSize*4)
 bind(5,bounce)
 let main,mirror,check=true
 function upload(world,actors,refreshShadow=true,district){
 bind(0,atlas)
 let changed=loaded!=textures.length
 for(;loaded<textures.length;loaded++){
 let i=loaded,[p,w,h]=textures[i],x=i==0?0:i<7?(i-1)*512:i<9?(i-7)*1024:i<12?2048+(i-9)*512:(i-12)%8*512,y=i==0?0:i<7?512:i<12?1024:2048+Math.floor((i-12)/8)*64
 rect.set([x,y,w,h],i*4)
 g.texSubImage2D(TT,0,x,y,w,h,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(memory.buffer,p,w*h*4))
 }
 if(changed)g.generateMipmap(TT)
 if(refreshShadow){bind(1,sun);g.texSubImage2D(TT,0,0,0,1536,1536,g.RED_INTEGER,g.UNSIGNED_INT,new Uint32Array(memory.buffer,shadow,1536*1536))}
 const live=new Set([...world,...actors])
 for(let o of world)if(o.lod)live.add(o.lod)
 for(let [o,a] of entries)if(!live.has(o)){g.deleteBuffer(a.vbo);g.deleteVertexArray(a.vao);entries.delete(o)}
 for(let o of world)if(!entries.has(o))createEntry(o,true)
 for(let o of live)if(!entries.has(o))createEntry(o,false)
 if(district){
  const groups=district.meshes.map(o=>entries.get(o).lights)
  lightField(groups,district.lights,district.town,district.width,pixels)
  bind(5,bounce)
  g.texSubImage2D(TT,0,0,0,fieldSize,fieldSize,g.RGBA,g.UNSIGNED_BYTE,pixels)
 }
 if(g.getError()!==g.NO_ERROR)throw Error('Unable to upload geometry')
 check=true
 }
 function draw(ctx,W,H,f,eye,yaw,pitch,day,wet,t,objects,city,reflections,ghosts,capture=false){
 if(!main||surface.width!=W||surface.height!=H){
 if(main)for(let a of [main,mirror]){g.deleteFramebuffer(a.fb);g.deleteTexture(a.color);g.deleteTexture(a.z)}
 surface.width=W;surface.height=H;main=target(W,H);mirror=target(W/4,H/4);check=true
 }
 bind(0,atlas);bind(1,sun);bind(3,null);bind(4,null)
 for(let which of [-1,1]){
 let half=which<0,target=half?mirror:main
 bind(2,half?null:mirror.color)
 g.bindFramebuffer(FB,target.fb);g.viewport(0,0,half?W/4:W,half?H/4:H)
 g.clear(g.DEPTH_BUFFER_BIT);g.disable(g.DEPTH_TEST);g.disable(g.BLEND)
 for(let {p,u} of half?[sky,reflection]:[sky,opaque,ground,mesh]){
 const batch=p===mesh.p?2:p===ground.p?1:0
 g.useProgram(p);g.uniform1i(u('lamps'),5)
 if(!half&&(batch===1||batch===2)){
  g.uniform4fv(u('walkersX'),this.contacts,0,4)
  g.uniform4fv(u('walkersZ'),this.contacts,4,4)
 }
 g.uniform4fv(u('rect[0]'),rect)
 g.uniform1i(u('atlasTex'),0);g.uniform1i(u('shadowMap'),1);g.uniform1i(u('reflectionTex'),2)
 g.uniform1f(u('reflected'),which);g.uniform4f(u('orientation'),Math.sin(yaw),Math.cos(yaw),Math.sin(pitch),Math.cos(pitch))
 g.uniform3f(u('eye'),eye.x,eye.y,eye.z);g.uniform2f(u('scale'),2*f/W,2*f/H);g.uniform2f(u('size'),W,H)
 g.uniform4f(u('env'),day,wet,(.0031+.0039*wet)/(1+eye.y*.008),t)
 if(p==sky.p){g.drawArrays(g.TRIANGLES,0,3);continue}
 g.enable(g.DEPTH_TEST);g.enable(g.BLEND);g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA)
 g.uniform3f(u('shift'),0,0,0);g.uniform2f(u('spin'),0,1)
 for(let o of half?reflections:city)if(half||o.complex===batch)send(o)
 for(let [o,x,y,z,a] of half?ghosts:objects){
 if(!half&&o.complex!==batch)continue
 g.uniform3f(u('shift'),x,y,z);g.uniform2f(u('spin'),Math.sin(a),Math.cos(a))
 send(o)}
 g.bindVertexArray(null)
 }
 }
 g.bindFramebuffer(FB,null);g.disable(g.DEPTH_TEST);g.disable(g.BLEND)
 bind(3,main.color);bind(4,main.z)
 g.useProgram(final.p);g.uniform2f(final.u('size'),W,H);g.uniform1i(final.u('colorTex'),3);g.uniform1i(final.u('depthTex'),4)
 g.drawArrays(g.TRIANGLES,0,3)
 if(check){if(g.getError()!==g.NO_ERROR)throw Error('Graphics context failed');check=false}
 if(g.isContextLost())throw Error('Graphics context lost')
 if(!surface.isConnected)ctx.canvas.before(surface)
 if(!capture)ctx.clearRect(0,0,W,H)
 }
 return {draw,upload,surface,contacts:new Float32Array(8)}
}

