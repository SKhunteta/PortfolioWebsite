import {auroraGLSL} from './aurora.js'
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
uniform float eveningGlow;
uniform vec4 strait; // local sun direction, negative w outside the Narrows
float dusk(){return 1.-smoothstep(.0,.45,abs(strait.y));}
vec3 airColor(){
 float daylight=smoothstep(-.19,.19,strait.y);
 vec3 sky=mix(vec3(.065,.13,.23),vec3(.73,.88,.94),daylight);
 return mix(sky,vec3(1.,.60,.38),dusk()*(1.-env.y*.67)*.73);
}
out vec4 result;
vec4 tile(int id,vec2 p){
 vec4 uv=rect[id];
 vec2 a=uv.xy+clamp(fract(p)*uv.zw,vec2(.6),uv.zw-.6);
 return textureGrad(atlasTex,a/4096.,dFdx(p)*uv.zw/4096.,dFdy(p)*uv.zw/4096.);
}
vec3 sky(vec3 dir){
 vec2 uv=vec2(atan(dir.x,-dir.z)/6.283185,clamp(.79-1.25*dir.y/max(.001,length(dir.xz)),.001,.998));
 vec3 c=tile(0,uv).rgb;
 if(strait.w>=0.){
  float h=max(0.,normalize(dir).y),m=clamp(1.3*h,0.,1.);
  float cloud=smoothstep(.32,.86,c.r)*smoothstep(.015,.19,h);
  float sun=max(0.,dot(normalize(dir),strait.xyz));
  float noon=smoothstep(-.13,.49,strait.y);
  vec3 zenith=mix(vec3(.035,.079,.17),vec3(.065,.36,.56),noon);
  vec3 base=mix(airColor(),zenith,sqrt(m));
  base=mix(base,mix(vec3(.35,.35,.47),vec3(.98,.97,.92),noon),cloud*.54);
  base+=vec3(1.,.66,.32)*(.37*pow(sun,17.)+.8*pow(sun,380.)+1.7*smoothstep(.99945,.9997,sun))*(1.-.9*env.y);
  return mix(base,vec3(.52,.65,.71)*(.2+.8*env.x),env.y*.43);
 }
 if(eveningGlow>0.){
  float west=max(0.,-normalize(dir.xz).x);
  float haze=clamp((uv.y*512.-88.)/166.,0.,1.)*clamp((348.-uv.y*512.)/65.,0.,1.);
  c=clamp(c+vec3(.408,-.051,-.306)*eveningGlow*west*west*west*haze,0.,1.);
 }
 return c*(vec3(.12,.20,.29)+env.x*vec3(.94,.84,.73));
}
`
const fragment='#version 300 es\n'+common+`
in vec3 world;
in vec2 st;
in vec3 tint;
flat in ivec2 kind;
uniform highp usampler2D shadowMap;
uniform sampler2D reflectionTex;
uniform bool lightMirror;
uniform vec2 size;
float shade(vec3 p){
 ivec2 uv=ivec2((p.xz-vec2(.54,.35)*p.y)*6.+768.);
 if(any(lessThan(uv,ivec2(1)))||any(greaterThanEqual(uv,ivec2(1535))))return 0.;
 if(strait.w>=0.&&p.y<.1)return 0.;
 if(reflected<0.||distance(eye,p)>36.)return step(p.y*100.+52.,float(texelFetch(shadowMap,uv,0).r));
 float f=0.;
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)
 f+=step(p.y*100.+52.,float(texelFetch(shadowMap,uv+ivec2(x,y),0).r));
 return f/9.;
}
void main(){
 int m=kind.x;
 bool pavement=m>=5&&m<=7;
 if(reflected<0.&&pavement)discard;
 vec4 texel=kind.y==0?vec4(1.):tile(kind.y,st);
 if(texel.a<.39)discard;
 vec3 c=tint*texel.rgb;
 vec3 dir=world-eye;float distanceToEye=length(dir);dir=normalize(dir);
 vec3 normal=normalize(cross(dFdx(world),dFdy(world)));
 if(dot(normal,dir)>0.)normal=-normal;
 float day=env.x,wet=env.y,clock=env.w;
 float rough=(m==1||m==9)?0.:shade(world);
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
 if(pavement){
 bool water=m==7;
 vec2 uv=world.xz;
 vec2 noise=tile(1,uv*(water?.027:.123)+vec2(0,water?.017*clock:0.)).rg-.5;
 float puddle=smoothstep(.34,.63,tile(1,uv*.013).r+noise.r*.31);
 float shine=water?.68:wet*(.16+.28*puddle+.28*pow(1.-abs(dir.y),3.))*(m==6?1.:.82);
 vec2 offset=vec2(noise.y*.006,(noise.y*.86+noise.x)*(water?.065:.021)*(1.2-.7*puddle));
 if(water&&strait.w>=0.){
  offset.x*=.46;
  offset.y*=.51+.32*sin(uv.y*2.6+clock*2.+uv.x*.8);
  lit=mix(vec3(.012,.137,.18),vec3(.014,.37,.40),day)*.79;
  shine=.52+.33*pow(1.-abs(dir.y),3.);
 }
 vec2 screen=gl_FragCoord.xy/size+offset;
 vec3 mirror=texture(reflectionTex,screen).rgb;
 if(!lightMirror){
 mirror+=texture(reflectionTex,screen+vec2(.002,.003)).rgb;
 mirror+=texture(reflectionTex,screen-vec2(.002,.003)).rgb;
 mirror/=3.;
 }
 lit=lit*(1.-shine*.81)+mirror*shine*(.84+.9*smoothstep(.41,.95,mirror.r));
 lit+=vec3(noise.x*.059+noise.y*.048);
 if(water&&strait.w>=0.){
  vec3 wave=normalize(vec3(noise.x*.084,1.,noise.y*.28));
  float glint=pow(max(0.,dot(reflect(dir,wave),strait.xyz)),230.);
  lit+=vec3(1.,.74,.36)*glint*(1.-env.y*.83);
   float along=world.z+26.;
   float drift=abs(world.x)-9.-.078*along;
   float wake=(1.-smoothstep(.03,2.7+max(0.,along)*.021,abs(drift)+noise.x*1.2))*smoothstep(-2.,5.,along)*(1.-smoothstep(53.,156.,along));
   lit=mix(lit,vec3(.75,.94,.92)*(.34+.66*day),wake*clamp(.5+noise.y+noise.x,0.,1.));
 }
 }
 float mist=distanceToEye*env.z;
 mist=(1.-1./(1.+mist*(mist+.50)))*(m==1?.62:1.);
 vec3 air=(vec3(24,41,63)+day*vec3(168,175,172))/255.;
 if(strait.w>=0.){
  air=airColor();
  if(m!=7&&m!=1){
   float side=clamp(.48+.5*dot(strait.xyz,normal),.0,1.);
   lit*=mix(vec3(.87,1.,1.02),vec3(1.49,1.,.70),dusk()*side);
   lit+=dusk()*side*c*vec3(.37,.12,.025);
   lit+=c*vec3(.10,.16,.19)*(1.-smoothstep(-.4,.11,strait.y));
  }
  mist*=m==7?.58:.79;

 }
 result=vec4(mix(lit,air,mist),m==4?.37:1.);
}`
const screen=`#version 300 es
precision highp float;
out vec2 v;
void main(){
 v=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
 gl_Position=vec4(v*2.-1.,1.,1.);
}`
const skyFrag='#version 300 es\n'+common+auroraGLSL+`
in vec2 v;
void main(){
 vec2 q=(v*2.-1.)/scale;
 float z=orientation.w-q.y*orientation.z;
 vec3 dir=vec3(z*orientation.x+q.x*orientation.y,(q.y*orientation.w+orientation.z)*reflected,q.x*orientation.x-z*orientation.y);
 result=vec4(northernLights(sky(dir),dir),1.);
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
 for(int i=0;i<5;i++){
 float a=2.4*float(i);
 vec2 off=vec2(cos(a),sin(a))*(1.+float(i)*1.37)/size;
 float d=.0725/max(.000001,1.-texture(depthTex,v+off).r);
 occ+=smoothstep(.025,.13,z-d)*(1.-smoothstep(.14,.95,z-d));
 vec3 b=texture(colorTex,v+off*2.).rgb;glow+=b*smoothstep(.66,.97,b.r);
 }
 c=c*(1.-.085*occ)+glow*.086;
 float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583))))-.5;
 c=(c-vec3(.023,.019,.009)+.018*grain)*(1.13-.55*dot(v-.5,v-.5));
 result=vec4(c,1.);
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
 let mesh=program(vert,fragment),sky=program(screen,skyFrag),final=program(screen,post)
 const entries=new Map()
 function createEntry(o){
 let vao=g.createVertexArray(),vbo=g.createBuffer()
 g.bindVertexArray(vao);g.bindBuffer(g.ARRAY_BUFFER,vbo)
 ;[[3,0],[2,12],[3,20],[2,32]].forEach(([a,b],i)=>{g.enableVertexAttribArray(i);g.vertexAttribPointer(i,a,g.FLOAT,false,40,b)})
 const v=new Float32Array(o.n*30),a=new Float32Array(memory.buffer,o.p,o.n*20)
 for(let i=0,d=0;i<a.length;i+=20)for(let j=i;j<i+15;j+=5){
 v[d++]=a[j];v[d++]=a[j+1];v[d++]=a[j+2];v[d++]=a[j+3];v[d++]=a[j+4]
 v[d++]=a[i+15];v[d++]=a[i+16];v[d++]=a[i+17];v[d++]=a[i+18];v[d++]=a[i+19]
 }
 g.bufferData(g.ARRAY_BUFFER,v,g.STATIC_DRAW);g.bindVertexArray(null)
 entries.set(o,{vao,vbo})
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
 let sun=texture(1536,1536,g.R32UI,false),rect=new Float32Array(192*4),loaded=[]
 function target(w,h){
 let fb=g.createFramebuffer(),color=texture(w,h),z=texture(w,h,g.DEPTH_COMPONENT24,false)
 g.bindFramebuffer(FB,fb);g.framebufferTexture2D(FB,g.COLOR_ATTACHMENT0,TT,color,0);g.framebufferTexture2D(FB,g.DEPTH_ATTACHMENT,TT,z,0)
 if(g.checkFramebufferStatus(FB)!=g.FRAMEBUFFER_COMPLETE)throw Error('Target unavailable')
 return {fb,color,z}
 }
 let main,mirror,check=true
 function upload(world,actors,refreshShadow=true){
 bind(0,atlas)
 // Recycled labels have new descriptors even when the same slot and
 // WebAssembly address are reused. Update only changed atlas regions.
 let changed=false
 for(let i=0;i<textures.length;i++){
 if(loaded[i]===textures[i])continue
 loaded[i]=textures[i];changed=true
 let [p,w,h]=textures[i],x=i==0?0:i<7?(i-1)*512:i<9?(i-7)*1024:i<12?2048+(i-9)*512:(i-12)%8*512,y=i==0?0:i<7?512:i<12?1024:2048+Math.floor((i-12)/8)*64
 rect.set([x,y,w,h],i*4)
 g.texSubImage2D(TT,0,x,y,w,h,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(memory.buffer,p,w*h*4))
 }
 if(changed)g.generateMipmap(TT)
 if(refreshShadow){bind(1,sun);g.texSubImage2D(TT,0,0,0,1536,1536,g.RED_INTEGER,g.UNSIGNED_INT,new Uint32Array(memory.buffer,shadow,1536*1536))}
 const live=new Set([...world,...actors])
 for(let o of world)if(o.lod)live.add(o.lod)
 for(let [o,a] of entries)if(!live.has(o)){g.deleteBuffer(a.vbo);g.deleteVertexArray(a.vao);entries.delete(o)}
 for(let o of live)if(!entries.has(o))createEntry(o)
 if(g.getError()!==g.NO_ERROR)throw Error('Unable to upload geometry')
 check=true
 }
 function draw(ctx,W,H,f,eye,yaw,pitch,day,wet,t,objects,city,reflections,ghosts,capture=false,mirrorY=0,aurora=0,minute=-1,glow=0,lightMirror=false){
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
 for(let {p,u} of [sky,mesh]){
 g.useProgram(p);g.uniform4fv(u('rect[0]'),rect)
 g.uniform1i(u('atlasTex'),0);g.uniform1i(u('shadowMap'),1);g.uniform1i(u('reflectionTex'),2)
 g.uniform1f(u('reflected'),which);g.uniform4f(u('orientation'),Math.sin(yaw),Math.cos(yaw),Math.sin(pitch),Math.cos(pitch))
 // On deck the waterline can be well below the street plane.
 g.uniform3f(u('eye'),eye.x,half?eye.y-2*mirrorY:eye.y,eye.z);g.uniform2f(u('scale'),2*f/W,2*f/H);g.uniform2f(u('size'),W,H)
 const angle=(minute-360)*Math.PI/720
 g.uniform1f(u('eveningGlow'),glow)
 g.uniform4f(u('strait'),.84*Math.cos(angle),Math.sin(angle),-.5426*Math.cos(angle),minute)
 g.uniform4f(u('env'),day,wet,(minute<0?.0031+.0039*wet:.00235+.00155*wet)/(1+eye.y*.008),t)
 if(p==sky.p){g.uniform2f(u('polarSky'),aurora,t);g.drawArrays(g.TRIANGLES,0,3);continue}
 g.uniform1i(u('lightMirror'),lightMirror?1:0)
 g.enable(g.DEPTH_TEST);g.enable(g.BLEND);g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA)
 g.uniform3f(u('shift'),0,0,0);g.uniform2f(u('spin'),0,1)
 for(let o of half?reflections:city)send(o)
 for(let [o,x,y,z,a] of half?ghosts:objects){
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
 return {draw,upload,surface}
}

