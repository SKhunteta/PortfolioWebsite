import * as T from './three.js'
import {hash,region,surveyForest,clamp} from './longwater.js'
const {sin,cos,PI,hypot,floor,min,max,abs}=Math
// Two crossed cutouts per spruce. Branches, secondary sprays and the thinning
// crown are painted once, not regenerated on every streaming boundary.
function needles(snow){
 const c=document.createElement('canvas');c.width=256;c.height=512
 const g=c.getContext('2d')
 let i=0
 const rand=()=>hash(++i,87)
 const stroke=(x,y,u,v,w,color)=>{
  g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.lineWidth=w;g.strokeStyle=color;g.stroke()
 }
 stroke(128,5,128,512,5,'#675342')
 for(let j=0;j<970;j++){
  const t=rand(),y=5+448*t,l=(8+100*Math.pow(t,.72))*(.25+.75*rand())*(rand()<.5?1:-1)
  const shade=rand(),col=shade<.3?'#183933':shade<.6?'#215043':shade<.88?'#38664e':'#5b855f'
  const drop=abs(l)*(.12+rand()*.42)+5
  stroke(128,y,128+l,y+drop,2.8,col)
  for(let k=0;k<16;k++){
   const a=rand(),x=128+l*a,h=y+drop*a
   stroke(x,h,x+l*.17,h+(rand()-.35)*26,1+rand()*3,snow&&k%3===0?'#ccdedc':col)
  }
 }
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace
 return tex
}
// Tileable ripples in world metres. Scroll the texture against camera
// motion to keep the highlights attached to the inlet during a flight.
function ripples(){
 const n=128,data=new Uint8Array(n*n*4)
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const x=i*2*PI/n,z=j*2*PI/n,k=(j*n+i)*4
  data[k]=128+22*cos(3*x+2*z)+17*sin(11*x-7*z)+9*sin(27*x+21*z)
  data[k+1]=128+34*sin(4*z+sin(x*3))+21*cos(9*z-2*x)+13*sin(27*z+4*x)
  data[k+2]=244;data[k+3]=255
 }
 const t=new T.DataTexture(data,n,n)
 t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(1600,3200)
 t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true
 return t
}
// Paint a seamless overcast dome once and rotate it with the distant sky.
// The fade into the fog is driven by the same colour used for the terrain.
function overcast(){
 const c=document.createElement('canvas');c.width=512;c.height=128
 const ctx=c.getContext('2d'),im=ctx.createImageData(c.width,c.height)
 for(let y=0;y<128;y++)for(let x=0;x<512;x++){
  let density=0
  for(let size=64;size>=2;size/=2){
   const u=floor(x/size),v=floor(y/size),a=x/size-u,b=y/size-v
   const row=j=>hash(u,j,31)*(1-a)+hash((u+1)%(512/size),j,31)*a
   density+=((1-b)*row(v)+b*row(v+1)-.5)*Math.sqrt(size)*11
  }
  const t=clamp((127-y)/55,0,1),k=255+(density-93)*t
  im.data.set([k,k+7*t,k+16*t,255],4*(x+y*512))
 }
 ctx.putImageData(im,0,0)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 return map
}
function sceneryTexture(){
 const c=document.createElement('canvas');c.width=c.height=256
 const g=c.getContext('2d')
 g.fillStyle='#cdc7af';g.fillRect(0,0,256,256)
 for(let i=0;i<25000;i++){
  g.fillStyle=i%2?'#513d2559':'#fffff570'
  g.fillRect(hash(i,13)*256,hash(1,i)*256,hash(i,3)*4,hash(5,i)*3)
 }
 const tex=new T.CanvasTexture(c);tex.wrapS=tex.wrapT=T.RepeatWrapping
 return tex
}
export function createView(canvas,state,season){
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:true})
 if(!gl)return null
 gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false)
 gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false)
 const debug=gl.getExtension("WEBGL_debug_renderer_info")
 const software=debug&&/swiftshader|llvmpipe/i.test(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL))
 const renderer=new T.WebGLRenderer({canvas,context:gl,antialias:false,preserveDrawingBuffer:true})
 const scene=new T.Scene(),eye=new T.PerspectiveCamera(68,1,.1,50000),tiles=new Map()
 const {height,sites,gates}=surveyForest(),winter=season===3
 const materials=[],geometry=[],textures=[needles(winter),sceneryTexture()]
 const hold=m=>{materials.push(m);return m}
 const geo=g=>{geometry.push(g);return g}
 const bark=hold(new T.MeshLambertMaterial({color:0x644f3b})),ground=hold(new T.MeshLambertMaterial({vertexColors:true,map:textures[1],side:T.DoubleSide}))
 const spruce=hold(new T.MeshBasicMaterial({map:textures[0],alphaTest:.32,side:T.DoubleSide}))
 const plain=hold(new T.MeshLambertMaterial({side:T.DoubleSide}))
 const timber=geo(new T.CylinderGeometry(.58,1,1,8)),cube=geo(new T.BoxGeometry()),stone=geo(new T.DodecahedronGeometry(1,0))
 const branch=geo(new T.PlaneGeometry(1,1)),cone=geo(new T.ConeGeometry(1,1,5))
 const waves=ripples();textures.push(waves)
 const water=hold(new T.MeshPhongMaterial({color:0x234459,specular:0xb1c6ce,shininess:38,normalMap:waves}))
 const pane=geo(new T.BoxGeometry()),lit=hold(new T.MeshBasicMaterial({color:0xffe2b2}))
 const sea=new T.Mesh(geo(new T.PlaneGeometry(64000,64000,64,64)),water)
 sea.rotation.x=-PI/2;scene.add(sea)
 const sky=new T.Color(0xb3cbd0),hemi=new T.HemisphereLight(0xddeaff,0x80775c,1.65)
 const sun=new T.DirectionalLight(0xffe6b6,2.05);sun.position.set(-.75,.86,.38)
 scene.background=sky;scene.fog=new T.FogExp2(sky,.00045);scene.add(hemi,sun)
 const overcastMap=overcast();textures.push(overcastMap)
 const dome=new T.Mesh(geo(new T.SphereGeometry(35000,32,16,0,2*PI,0,PI/2)),
  hold(new T.MeshBasicMaterial({map:overcastMap,side:T.BackSide,depthWrite:false,fog:false})))
 dome.renderOrder=-1;scene.add(dome)
 const dummy=new T.Object3D(),tint=new T.Color()
 const points=[...sites,...gates.filter(Boolean),...state.projects]
 // A clearing around a landing, or a level building pad blending into the slope.
 function local(x,z){
  const y=height(x,z)
  for(const p of points)if(abs(p.x-x)<55&&abs(p.z-z)<55){
   const d=hypot(p.x-x,p.z-z)
   if(p.use!=null&&d<50)return y+(height(p.x,p.z)-y)*clamp((50-d)/20,0,1)
   if(d<30)return y+(height(p.x,p.z)-y)*clamp((30-d)/12,0,1)
  }
  return y
 }
 const batches=(group)=>{
  const lists=new Map()
  function put(g,color,x,y,z,w,h,d,a=0,b=0,c=0,m=plain){
   if(!lists.has(g))lists.set(g,{m,items:[]})
   lists.get(g).items.push([color,x,y,z,w,h,d,a,b,c])
  }
  function finish(){
   for(const [g,{items,m}] of lists){
    const mesh=new T.InstancedMesh(g,m,items.length)
    items.forEach(([color,x,y,z,w,h,d,a,b,c],i)=>{
     dummy.position.set(x,y,z);dummy.rotation.set(a,b,c);dummy.scale.set(w,h,d);dummy.updateMatrix()
     mesh.setMatrixAt(i,dummy.matrix)
     mesh.setColorAt(i,tint.set(color))
    })
    mesh.computeBoundingSphere();group.add(mesh)
   }
  }
  return {put,finish}
 }
 function chunk(x,z,size,flight){
  const group=new T.Group(),{put,finish}=batches(group)
  const n=size===128?32:size>=2048?12:16,step=size/n,vert=[],uv=[],indices=[],colors=[]
  const near=size<=256,marks=points.filter(p=>p.x>x-60&&p.x<x+size+60&&p.z>z-60&&p.z<z+size+60)
  const groundAt=marks.length?local:height
  for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
   const u=x+i*step,v=z+j*step,y=groundAt(u,v),r=region(u,v),k=j*(n+1)+i
   const onTrail=marks.some(p=>p.r===0&&abs(u-p.x-3*sin((v-p.z)*.052))<2.2&&abs(v-p.z)<60)
   const ice=y>(winter?230:r===3?1350:1510)+hash(u,v)*75
   const col=onTrail?0xb89a71:ice?(r===3?0xc3e8f1:0xf1f4f9):y>1070?0x7c8585:y<3?0xa5997b:r===5?0x99804a:
    winter?0xc2d2cf:size>256?0x35584a:[0x70913d,0x55753e,0x616735][season]
   // Bake the ground shade into existing vertices, preserving tile edges.
   const canopy=y>3&&y<1070&&!winter&&!onTrail&&r!==5
   const dapple=canopy?.8+.13*sin(u*.21+v*.14)+.07*cos(v*.39):1
   tint.set(col).multiplyScalar((.57+hash(u,v)*.53)*dapple)
   colors.push(tint.r,tint.g,tint.b);vert.push(u,y,v);uv.push((u-x)/8,(v-z)/8)
   if(i&&j)indices.push(k-n-2,k-1,k,k-n-2,k,k-n-1)
  }
  // Edge skirts hide differences in resolution at terrain tile seams.
  for(let j=0;j<=n;j++)for(const [i,d] of [[j,1],[n*(n+1)+j,1],[j*(n+1),n+1],[j*(n+1)+n,n+1]]){
   const k=vert.length/3
   vert.push(vert[3*i],vert[3*i+1]-step*2,vert[3*i+2])
   uv.push(uv[2*i],uv[2*i+1]+1)
   colors.push(colors[3*i],colors[3*i+1],colors[3*i+2])
   if(j)indices.push(i-d,k-4,k,i-d,k,i)
  }
  const mesh=new T.BufferGeometry()
  for(const [name,data,len] of [['position',vert,3],['color',colors,3],['uv',uv,2]])mesh.setAttribute(name,new T.Float32BufferAttribute(data,len))
  mesh.setIndex(indices);mesh.computeVertexNormals()
  group.add(new T.Mesh(mesh,ground))
  if(size<=(software?256:512)&&!flight){
   const spacing=size===128?8:size===256?16:32
   for(let i=x;i<x+size;i+=spacing)for(let j=z;j<z+size;j+=spacing){
    const u=i+1+hash(i,j)*(spacing-2),v=j+1+hash(i,j,5)*(spacing-2)
    const y=groundAt(u,v),r=region(u,v),q=hash(i,j,17)
    if(y<1||marks.some(p=>hypot(u-p.x,v-p.z)<(p.use!=null?32:p.r===6||p.r===2||p.r===5?29:16)||p.r===0&&abs(u-p.x-3*sin((v-p.z)*.052))<2.2&&abs(v-p.z)<60))continue
    const tall=y<1070&&q>(r===5?.77:r===7?.36:.09)
    if(tall){
     const h=(r===1?42:r===5?5:18)*(.5+hash(i,j,94)*1.24),w=h*(.32+q*.17)
     const shade=season===2&&q<.25?0xffb963:q<.5?0xa4c7ba:0xe8f3ec
     if(size===128&&!software){
      put(stone,0x32452a,u,y-.16,v,1.68,.24,1.68)
      for(let a=0;a<4;a++)put(timber,0x634939,u+.48*cos(a*1.57),y+.23,v+.48*sin(a*1.57),.21,1.8,.2,0,-a*1.57,.71)
     }
     if(near)put(timber,0x594032,u,y+h*.29-1,v,h*.024,h*.65+2,h*.024)
     for(let a=0;a<2;a++)put(branch,shade,u,y+h*.57,v,w,h*.9,1,0,q*PI+a*PI/2,0,spruce)
    }
    if(size!==128)continue
    const b=hash(i,j,66)
    if(b<.28||y>1070)put(stone,winter?0xe0edeb:0x616d64,u,y,v,b*2+.48,b+.42,1+b,q,b)
    if(y<1070&&!winter){
     for(let a=0;a<6;a++){
      const angle=a*PI/3+q
      put(cone,r===5?0xc49a56:season===2?0x9a8b45:0x6b993e,u+.33*cos(angle),y+.25,v+.33*sin(angle),.17,.94,.13,0,-angle,-.88)
     }
    }
   }
  }
  // Clumps of sword ferns leave the path and the building plots clear.
  if(size===128&&!flight&&!winter){
   const gap=software?8:4
   for(let i=x;i<x+size;i+=gap)for(let j=z;j<z+size;j+=gap){
    const u=i+hash(i,j,49)*3,v=j+hash(i,j,44)*3,y=groundAt(u,v)
    if(y<1||y>1020||hash(i,j,29)<.26||marks.some(p=>p.use!=null?hypot(p.x-u,p.z-v)<28:abs(u-p.x-3*sin((v-p.z)*.052))<1.7))continue
    const s=.34+hash(i,j,90)*.77
    for(let a=0;a<5;a++){
     const angle=a*1.257+s
     put(cone,a%2?0x537431:season===2?0x9b953c:0x78a347,u+.25*cos(angle),y+.26*s,v+.25*sin(angle),.12*s,1.17*s,.14*s,0,-angle,-.78-s*.16)
    }
   }
  }
  for(const p of marks){
   const u=p.x,v=p.z,y=height(u,v)
   if(u<x||v<z||u>=x+size||v>=z+size)continue
   const box=(dx,dy,dz,w,h,d,color,roll=0)=>put(cube,color,u+dx,y+dy,v+dz,w,h,d,0,0,roll)
   const hut=(a,b,col,large=false)=>{
    const h=large?6:3.6
    box(a,h/2-.45,b,7,h+1,6,col)
    for(const s of [-1,1]){
     box(a+2*s,h+.86,b,4.8,.32,7.5,winter?0xeaf3f6:0x36484a,-s*.46)
     box(a+2*s,2,b+3.05,1.68,1.51,.13,0x352d29)
     put(pane,0xffcd87,u+a+2*s,y+2,v+b+3.13,1.48,1.3,.05,0,0,0,lit)
     box(a+2*s,2,b+3.19,.058,1.32,.052,0x473732)
     box(a+2*s,2.31,b+3.19,1.51,.054,.052,0x473732)
     box(a+2*s,1.27,b+3.17,1.86,.12,.41,0xa17d53)
     box(a+3.66*s,1.64,b+4.6,.18,2.91,.18,0x7d5340)
    }
    // Narrow cedar battens and protected side lights facing the boardwalk.
    if(!flight&&size<=256)for(let k of [-1,1]){
     for(let j=-5;j<=5;j++)
      box(a+k*3.51,h/2,b+.57*j,.073,h,.056,0x573d31)
     box(a+k*3.54,h-.13,b,.13,.21,6.05,0x403933)
     box(a+k*3.54,.27,b,.14,.51,6.06,0x413b36)
     box(a+k*3.56,1.98,b, .22,1.55,1.95,0x352d29)
     put(pane,0xffc983,u+a+k*3.69,y+1.98,v+b,.05,1.34,1.71,0,0,0,lit)
     box(a+k*3.74,1.98,b,.058,1.41,.076,0x2e2826)
     box(a+k*3.74,2.26,b,.058,.06,1.83,0x2e2826)
     box(a+k*3.69,1.22,b,.51,.113,2.17,0x594131)
    }
    box(a,3.1,b+3.96,8.14,.21,2.35,0x2b3b40)
    box(a,2.965,b+5.1,8.15,.089,.09,0xce905b)
    put(pane,0xffcd83,u+a,y+2.94,v+b+4,1.41,.08,.18,0,0,0,lit)
    box(a,1.2,b+3.06,1.25,2.4,.13,0x45382d)
    box(a,.15,b+4,8,.3,2,0xb0916d);box(a+2,h+2,b,1,3,1,0x504b47)
   }
   if(p.use!=null){
    const count=[1,1,3,6,8][p.use]
    for(let l=0;l<count;l++)hut(count===1?0:(l%2?9:-9),-7+floor(l/2)*10,l%2?0x9e523b:0xd9b37e,p.use===4&&l<2)
    if(p.use===1)for(let j=0;j<7;j++)put(timber,0x906646,u+8,y+.4+j%2,v-6+floor(j/2),.52,8,.52,0,0,PI/2)
    box(0,.08,7,4,.15,33,0x52493e)
    if(!flight&&size<=256){
     for(let j=0;j<88;j++)box(0,.162,-9.31+j*.375,3.94,.042,.36,j%3?0xa2876c:0x8d7258)
     for(const s of [-1,1]){
      box(2*s,.225,7,.116,.16,33,0x644e38)
      for(let j=-8;j<24;j+=5){
       box(2*s,.56,j,.19,1,.19,0x453c35)
       put(pane,0xffd080,u+2*s,y+.909,v+j,.21,.162,.21,0,0,0,lit)
      }
     }
    }
   }else if(p.r===6){
    put(timber,0xfff5d9,u+4,y+6,v-9,2.3,13,2.3)
    box(4,12,-9,4,1,4,0xa63221);box(4,13.3,-9,2.4,2,2.4,0xffdf91)
    put(cone,0x9a3428,u+4,y+15.2,v-9,2.8,2,2.8)
   }else if(p.r===1){
    put(timber,0x59412f,u,y+.83,v-7,1.2,17,1.2,0,0,1.61)
    for(let i=-5;i<=4;i+=3)put(cone,0x296046,u+i,y+3,v-7,.9,3,1)
   }else if(p.r===4){
    for(let j of [-1,1])for(let k of [-1,1])box(j*2,5,-6+k*2,.45,12,.45,0x795434,j*.2)
    box(0,11,-6,5,1,6,0x492d22);box(0,12,-6,6,.42,6,0x8c4530)
   }else if(p.r===7||p.r===3){
    box(4,5,-6,.22,11,.22,0x464441);box(5,10,-6,2,.66,.23,0xef8442)
    hut(-5,-11,0x994330)
   }else if(p.r===5){
    for(let i=0;i<29;i++)box(0,.12,3-i*.46,2.5,.26,.44,0x946638)
   }else{
    box(3,1.42,-6,2.6,1.2,.2,0x68462d)
    for(let j of [-1,1])box(3+j,.94,-6,.15,2.4,.16,0x47321f)
    const c=document.createElement('canvas');c.width=512;c.height=192
    const ink=c.getContext('2d')
    ink.fillStyle='#2a443b';ink.fillRect(0,0,512,192)
    ink.strokeStyle=ink.fillStyle='#f3e6bd';ink.lineWidth=4;ink.strokeRect(5,5,502,182)
    ink.textAlign='center';ink.font='bold 26px Arial';ink.fillText('L O N G W A T E R',256,62)
    ink.font='52px Georgia';ink.fillText(p.label||p.name,256,135,462)
    const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace
    const sign=new T.Mesh(new T.PlaneGeometry(2.48,1.06),new T.MeshBasicMaterial({map:tex}))
    sign.position.set(u+3,y+1.44,v-5.87);sign.userData.sign=true;group.add(sign)
   }
  }
  finish();return group
 }
 function release(g){
  scene.remove(g)
  for(const obj of g.children){
   if(obj.userData.sign){obj.material.map.dispose();obj.material.dispose()}
   if(obj.isInstancedMesh)obj.dispose();else obj.geometry.dispose()
  }
 }
 let stamp=''
 function stream(x,z,flight){
  const id=[floor(x/64),floor(z/64),flight].join('/')
  if(stamp===id)return
  stamp=id
  const live=new Set()
  function tile(u,v,w){
   const d=hypot(max(0,abs(x-u-w/2)-w/2),max(0,abs(z-v-w/2)-w/2))
   if(d>(flight?24500:software?2100:5600))return
   if(w>(flight?512:128)&&d<w*.49){
    const k=w/2
    tile(u,v,k);tile(u+k,v,k);tile(u,v+k,k);tile(u+k,v+k,k);return
   }
   const key=[u,v,w,flight].join(',')
   live.add(key)
   if(!tiles.has(key)){
    const g=chunk(u,v,w,flight)
    tiles.set(key,g);scene.add(g)
   }
  }
  const k=8192
  for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)tile((floor(x/k)+i)*k,(floor(z/k)+j)*k,k)
  for(const [id,g] of tiles)if(!live.has(id)){release(g);tiles.delete(id)}
 }
 // A small herd walks through the clearing. Legs swing in diagonal pairs.
 const deer=new T.Group()
 const fur=hold(new T.MeshLambertMaterial({color:0x926344})),legs=[]
 function part(g,x,y,z,w,h,d,m=fur){
  const a=new T.Mesh(g,m);a.position.set(x,y,z);a.scale.set(w,h,d);deer.add(a);return a
 }
 part(stone,0,1,0,.8,.42,.32);part(stone,.58,1.4,0,.24,.55,.21).rotation.z=-.38
 part(stone,.86,1.77,0,.31,.18,.16)
 for(const i of [-1,1]){
  part(cone,.73,2,i*.12,.09,.33,.07).rotation.x=.42*i
  for(const j of [-1,1])legs.push(part(timber,.46*i,.49,.15*j,.061,.96,.062,bark))
 }
 scene.add(deer)
 let herd=null
 function draw(p,yaw,pitch,flight,time,weather,hour){
  const {x,z}=p
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  const ratio=min(1.5,Math.sqrt((software?172000:660000)/(w*h)))
  const clip=flight?15:.25
  if(eye.near!==clip){eye.near=clip;eye.updateProjectionMatrix()}
  if(canvas.width!==floor(w*ratio)||canvas.height!==floor(h*ratio)){
   renderer.setSize(floor(w*ratio),floor(h*ratio),false);eye.aspect=w/h;eye.updateProjectionMatrix()
  }
  stream(x,z,flight)
  sea.position.set(x,0,z)
  const y=local(x,z)
  eye.position.set(x,max(0,y)+(flight?1050:y<0?.86:1.74),z)
  eye.rotation.set(pitch,-yaw,0,'YXZ')
  const day=clamp(.6+.9*cos((hour-780)*PI/720),.24,1)
  sky.set(weather===2?0x92bed9:weather===4?0xc5d4df:0x93adc2).multiplyScalar(day)
  dome.position.copy(eye.position)
  dome.material.color.copy(sky)
  const wet=weather===0||weather===3
  waves.offset.set(x/40+time*.009,-z/20+time*.028)
  water.normalScale.setScalar(flight?.14:wet?.86:.47)
  spruce.color.set(0xd9eafa).multiplyScalar(.21+.84*day)
  sun.color.set(day<.66?0xffbe82:weather===2?0xffe8cd:0xdce5ee)
  ground.color.set(wet?0xc8d2df:0xf8f5ec)
  lit.color.set(0xffedcc).multiplyScalar(1.38-day*.69)
  scene.fog.color.copy(sky);scene.fog.density=flight?.000077:weather===2?.0016:weather===3?.0085:.0045
  sun.intensity=day*(weather===2?2.6:1.36);hemi.intensity=day*1.85
  if(!herd||hypot(herd.x-x,herd.z-z)>170)herd={x,z,t:time}
  const a=time-herd.t,u=herd.x-6+a*.55,v=herd.z-7+sin(a*.36)*1.2,b=local(u,v)
  deer.visible=!flight&&b>2&&b<1050&&a<140&&!state.projects.some(q=>hypot(q.x-u,q.z-v)<34)
  deer.position.set(u,b+.045*sin(4*a),v)
  legs.forEach((l,i)=>l.rotation.z=.25*sin(4*a)*(i===0||i===3?1:-1))
  renderer.render(scene,eye)
  return y
 }
 return {draw,dispose(){
  for(const g of tiles.values())release(g)
  for(const o of [...geometry,...materials,...textures])o.dispose()
  renderer.resetState();renderer.dispose()
 }}
}
