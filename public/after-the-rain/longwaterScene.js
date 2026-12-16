import {drawPolicy} from './machinePolicy.js'
import {villageScene,villageWalkers} from './atlasSettlementScene.js'
import {onCircuit} from './forestRangers.js'
import {rangerScene} from './rangerScene.js'
import {station,range} from './listening.js'
import {listeningScene} from './listeningScene.js'
import {animalParts} from './lastChanceWildlife.js'
import {inTown,lastChance,deckHeight,grade,stairCut,bunker} from './lastChance.js'
import {drawLastChance} from './lastChanceScene.js'
import {auroraGLSL} from './aurora.js'
import {forestScenery} from './forestScenery.js'
import {standReader} from './forestLife.js'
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
export function createView(canvas,state,season,berry=()=>null,low=false,cars=[],machine=null){
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:true})
 if(!gl)return null
 gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false)
 gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false)
 const debug=gl.getExtension("WEBGL_debug_renderer_info")
 const software=debug&&/swiftshader|llvmpipe/i.test(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL))
 const renderer=new T.WebGLRenderer({canvas,context:gl,antialias:false,preserveDrawingBuffer:true})
 const scene=new T.Scene(),eye=new T.PerspectiveCamera(68,1,.1,50000),tiles=new Map()
 const {height,sites,gates}=surveyForest(),winter=season===3
 const woodland=standReader(state)
 const stand=(x,z,r,y)=>woodland.at(x,z,r,y,sites[0])
 const materials=[],geometry=[],textures=[needles(winter),sceneryTexture()]
 const hold=m=>{materials.push(m);return m}
 const geo=g=>{geometry.push(g);return g}
 const bark=hold(new T.MeshLambertMaterial({color:0x644f3b})),ground=hold(new T.MeshLambertMaterial({vertexColors:true,map:textures[1],side:T.DoubleSide}))
 const spruce=hold(new T.MeshBasicMaterial({map:textures[0],alphaTest:.32,side:T.DoubleSide}))
 const plain=hold(new T.MeshLambertMaterial({side:T.DoubleSide}))
 const timber=geo(new T.CylinderGeometry(.58,1,1,8)),cube=geo(new T.BoxGeometry()),stone=geo(new T.DodecahedronGeometry(1,0))
 const branch=geo(new T.PlaneGeometry(1,1)),cone=geo(new T.ConeGeometry(1,1,5))
 const works=forestScenery(state,{cube,timber,stone,scene,cars})
 const water=hold(new T.MeshPhongMaterial({color:0x216074,specular:0x98d5d1,shininess:28}))
 const sea=new T.Mesh(geo(new T.PlaneGeometry(64000,64000,64,64)),water)
 sea.rotation.x=-PI/2;scene.add(sea)
 const sky=new T.Color(0xb3cbd0),hemi=new T.HemisphereLight(0xddeaff,0x80775c,1.65)
 // Camera-centred sky, behind the canopy and mountains. Match the original
 // background colour at the fog line, then add the same light as over the Sound.
 const polarSky=new T.Vector2()
 const dome=new T.Mesh(cube,hold(new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,
  uniforms:{polarSky:{value:polarSky},horizon:{value:sky}},
  vertexShader:`
   varying vec3 ray;
   void main(){
    ray=position;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    gl_Position.z=gl_Position.w;
   }`,
  fragmentShader:auroraGLSL+`
   varying vec3 ray;
   uniform vec3 horizon;
   void main(){
    vec3 base=linearToOutputTexel(vec4(horizon,1.)).rgb;
    gl_FragColor=vec4(northernLights(base,ray),1.);
   }`
 })))
 dome.scale.setScalar(20000);scene.add(dome)
 const sun=new T.DirectionalLight(0xffe6b6,2.05);sun.position.set(-.75,.86,.38)
 scene.background=sky;scene.fog=new T.FogExp2(sky,.00045);scene.add(hemi,sun)
 const dummy=new T.Object3D(),tint=new T.Color()
 let receiver,ranger,walkers
 const villages=state.projects.filter(p=>p.village?.population)
 const turnout=(x,z)=>abs(x-station.x+9)<4&&z>station.z+7&&z<station.z+46
 const points=[station,...sites,...gates.filter(Boolean),...state.projects]
 // A clearing around a landing, or a level building pad blending into the slope.
 function local(x,z){
  const y=height(x,z)
  for(const p of points)if(abs(p.x-x)<55&&abs(p.z-z)<55){
   const d=hypot(p.x-x,p.z-z)
   if(p===station&&d<44)return y+(height(p.x,p.z)-y)*clamp((44-d)/18,0,1)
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
     dummy.position.set(x,y,z);dummy.rotation.set(a,b,c,'YXZ');dummy.scale.set(w,h,d);dummy.updateMatrix()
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
  const graded=size<=512&&works.roads.nearby(x,z,size)
  const n=graded?min(64,size/4):size===128?32:size>=2048?12:16,step=size/n,vert=[],uv=[],indices=[],colors=[]
  const near=size<=256,marks=points.filter(p=>p.x>x-60&&p.x<x+size+60&&p.z>z-60&&p.z<z+size+60)
  const base=marks.length?local:height
  const groundAt=graded?(u,v)=>works.roads.sample(u,v,step*1.5)??base(u,v):base
  const onRoad=(u,v)=>graded&&works.roads.sample(u,v,1.8)!=null
  for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
   const u=x+i*step,v=z+j*step,y=groundAt(u,v),r=region(u,v),k=j*(n+1)+i
   const onTrail=turnout(u,v)||inTown(u,v)&&abs(u-lastChance.x)<5||marks.some(p=>p.r===0&&abs(u-p.x-3*sin((v-p.z)*.052))<2.2&&abs(v-p.z)<60)
   const ice=y>(winter?230:r===3?1350:1510)+hash(u,v)*75
   const col=onTrail?0xb89a71:ice?(r===3?0xc3e8f1:0xf1f4f9):y>1070?0x7c8585:y<3?0xa5997b:r===5?0x99804a:
    winter?0xc2d2cf:size>256?0x35584a:[0x70913d,0x55753e,0x616735][season]
   const a=!onTrail&&!ice&&(!winter||works.at(u,v))&&(size<=512||works.at(u,v))&&y>3&&stand(u,v,r,y)
   tint.set(a?a.floor:col).multiplyScalar((.57+hash(u,v)*.53)*(a?.closed?.54:1))
   colors.push(tint.r,tint.g,tint.b);vert.push(u,y,v);uv.push((u-x)/8,(v-z)/8)
   // Omit only the two quads above the stairwell. The intact terrain
   // over the room is its roof. Coarser flight tiles keep the surface.
   if(i&&j&&!(step===4&&stairCut(u-2,v-2)))indices.push(k-n-2,k-1,k,k-n-2,k,k-n-1)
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
    if(y<1||onRoad(u,v)||turnout(u,v)||abs(u-bunker.x)<7&&abs(v-bunker.z)<8||inTown(u,v)&&abs(u-lastChance.x)<(v<8950&&v>8880||v>27872||v<8735&&v>8650?32:17)||marks.some(p=>onCircuit(p,u,v)||hypot(u-p.x,v-p.z)<(p===station?26:p.use!=null?32:p.r===6||p.r===2||p.r===5?29:16)||p.r===0&&abs(u-p.x-3*sin((v-p.z)*.052))<2.2&&abs(v-p.z)<60))continue
    const a=stand(u,v,r,y)
    const tall=y<1070&&q>(a?1-a.density:r===5?.77:r===7?.36:.09)
    if(a&&size===128&&hash(i,j,74)<a.logs){
     // The same bole sinks into moss, then carries a row of spruce.
     const decay=a.down?a.age/95:hash(i,j,78)
     const radius=.59-.3*decay,top=y+radius*(1-.64*decay)
     const angle=.43+hash(i,j,71)*2.2
     const dx=cos(angle),dz=-sin(angle)
     const tilt=Math.atan((groundAt(u+dx*3,v+dz*3)-groundAt(u-dx*3,v-dz*3))/6)
     put(timber,decay<.16?0x78533f:0x554832,u,top,v,radius,7,radius,0,angle,tilt-PI/2)
     if(decay>.16){
      put(stone,winter?0xe1e9df:0x658542,u,top+radius*.78,v,3,.22,radius,0,angle,tilt)
      if(decay>.32)for(const offset of [-1.8,0,1.3]){
       const h=(.8+decay)*(1+offset*.2)
       put(cone,winter?0xbad2c3:0x245d43,u+dx*offset*cos(tilt),top+radius+offset*sin(tilt)+h*.44,v+dz*offset*cos(tilt),h*.31,h,h*.31)
      }
     }
    }
    if(tall){
     const t=hash(i,j,94)
     const h=a?a.height*(a.closed?.87+t*.25:a.old?.28+t*1.34:.57+t*.8):(r===5?5:18)*(.5+t*1.24)
     const w=h*(a?.closed?.46:.32+q*.17)
     const shade=season===2&&q<.25?0xffb963:q<.5?0xa4c7ba:0xe8f3ec
     if(size===128&&!software&&h>8){
      put(stone,0x32452a,u,y-.16,v,1.68,.24,1.68)
      for(let a=0;a<4;a++)put(timber,0x634939,u+.48*cos(a*1.57),y+.23,v+.48*sin(a*1.57),.21,1.8,.2,0,-a*1.57,.71)
     }
     if(near)put(timber,0x594032,u,y+h*.29-1,v,h*.024,h*.65+2,h*.024)
     if(a?.alder&&q>.41){
      // Broad deciduous crowns and slim split trunks, bare in winter.
      for(const dir of [-1,1]){
       put(timber,0x837565,u+h*.06*dir,y+h*.61,v,h*.012,h*.5,h*.012,0,0,-dir*.33)
       if(!winter)put(stone,season===2?0xb18a47:q>.67?0x7c9c4a:0x587c43,u+h*.095*dir,y+h*(.76+dir*.044),v,h*.173,h*.24,h*.195)
      }
     }else for(let plane=0;plane<2;plane++)put(branch,a?.closed?0x91aa9c:shade,u,y+h*.57,v,w,h*.9,1,0,q*PI+plane*PI/2,0,spruce)
    }
    if(size!==128)continue
    const b=hash(i,j,66)
    if(b<.28||y>1070)put(stone,winter?0xe0edeb:0x616d64,u,y,v,b*2+.48,b+.42,1+b,q,b)
    if(y<1070&&!winter&&(!a||b<a.browse)){
     if(a&&a.browse>.6&&q<.63){
      put(stone,season===2?0xaf583c:0x63844a,u,y+.58,v,.86,.66,.79)
      if(season===1)for(let n=0;n<4;n++)put(stone,0x46537d,u+.7*cos(n*1.57),y+.85,v+.61*sin(n*1.57),.073,.083,.079)
     }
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
    if(y<1||onRoad(u,v)||turnout(u,v)||abs(u-bunker.x)<7&&abs(v-bunker.z)<8||inTown(u,v)&&abs(u-lastChance.x)<16||y>1020||hash(i,j,29)<.26||marks.some(p=>onCircuit(p,u,v)|| (p===station?hypot(p.x-u,p.z-v)<21:p.use!=null?hypot(p.x-u,p.z-v)<28:abs(u-p.x-3*sin((v-p.z)*.052))<1.7)))continue
    const groundCover=stand(u,v,region(u,v),y)
    if(groundCover&&hash(i,j,26)>groundCover.browse)continue
    const s=.34+hash(i,j,90)*.77
    for(let a=0;a<5;a++){
     const angle=a*1.257+s
     put(cone,a%2?0x537431:season===2?0x9b953c:0x78a347,u+.25*cos(angle),y+.26*s,v+.25*sin(angle),.12*s,1.17*s,.14*s,0,-angle,-.78-s*.16)
    }
   }
  }
  for(const p of marks){
   if(p===station)continue
   const u=p.x,v=p.z,y=height(u,v)
   if(u<x||v<z||u>=x+size||v>=z+size)continue
   const box=(dx,dy,dz,w,h,d,color,roll=0)=>put(cube,color,u+dx,y+dy,v+dz,w,h,d,0,0,roll)
   const hut=(a,b,col,large=false)=>{
    const h=large?6:3.6
    box(a,h/2-.45,b,7,h+1,6,col)
    for(const s of [-1,1]){
     box(a+2*s,h+.86,b,4.8,.32,7.5,winter?0xeaf3f6:0x36484a,-s*.46)
     box(a+2*s,2,b+3.05,1.5,1.3,.13,0xffcf83)
    }
    box(a,1.2,b+3.06,1.25,2.4,.13,0x45382d)
    box(a,.15,b+4,8,.3,2,0xb0916d);box(a+2,h+2,b,1,3,1,0x504b47)
   }
   if(p.village)villageScene(p,y,group,box,near,winter)
   else if(p.use!=null){
    const count=[1,1,3,6,8,1,1][p.use]
    for(let l=0;l<count;l++)hut(count===1?0:(l%2?9:-9),-7+floor(l/2)*10,l%2?0x9e523b:0xd9b37e,p.use===4&&l<2)
    if(p.use===5||p.use===6){
     box(11,2,-6,10,4,16,p.use===5?0x9b4933:0x556569)
     box(11,4.3,-6,11,.55,17,0x353d40)
     if(p.use===5)put(timber,0x303638,u+14,y+5,v-11,.55,12,.55)
     for(let j=0;j<7;j++)box(-9,.3+j*.34,-3,4,.24,7,0xd2a261)
    }
    if([1,5,6].includes(p.use))for(let j=0;j<7;j++)put(timber,0x906646,u+8,y+.4+j%2,v-6+floor(j/2),.52,8,.52,0,0,PI/2)
    if(p.use===3)box(0,.035,0,5,.12,48,0xa59271)
    else box(0,.08,7,4,.15,33,0xa59271)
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
    if(p.r===0&&near){
     // Just left of the trail sign, the fork that anchors Pip's survey.
     const phase=berry(),grown=phase==='fruit'||phase==='canes'
     const a=stand(u,v,p.r,y)
     put(stone,winter?0xe4eceb:0x46512c,u-2.7,y,v-2.8,1.4,.18,.95)
     for(const side of [-1,1])put(timber,0x715338,u-3,y+.13,v-2.8+side*.3,.14,1.6,.14,0,side*.45,-PI/2)
     if(a.down)put(timber,0x704933,u-7.9,y+.51,v-2.8,.6,8,.58,0,0,-PI/2)
     else put(timber,0x644c39,u-4.1,y+4,v-2.8,.53,8.2,.52)
     if(!a.down)for(const h of [7,10,13])put(cone,0x1d453d,u-4.1,y+h,v-2.8,2.5-(h-7)*.16,7,2.3)
     if(!winter&&phase==='seeds')put(stone,0x32212a,u-2.57,y+.19,v-2.8,.19,.11,.23)
     if(!winter&&phase&&phase!=='seeds')for(let n=0;n<(phase==='ring'?32:5);n++){
      const h=grown?.88:phase==='opening'?.42:.13
      const x=u-2.48+.29*cos(n*2.51),z=v-2.8+.24*sin(n*2.51)
      put(stone,season===2?0xb96637:0x77a049,x,y+.16+h*.48,z,h*.27,h*.55,h*.22,0,0,n*.83)
      if(phase==='fruit')put(stone,0x495c9f,x,y+.23+h*.66,z+.12,.062,.059,.063)
      if(phase==='ring'&&n%2)put(stone,0xbc844b,x+.21*cos(n*2.51),y+.21,z+.21*sin(n*2.51),.055,.06,.055)
     }
    }
    // Keep the town marker on the shoulder of the access road.
    const post=onRoad(u+3,v-6)?[10,-10,15,-15].find(dx=>!onRoad(u+dx,v-6))??10:3
    box(post,1.42,-6,2.6,1.2,.2,0x68462d)
    for(let j of [-1,1])box(post+j,.94,-6,.15,2.4,.16,0x47321f)
    const c=document.createElement('canvas');c.width=512;c.height=192
    const ink=c.getContext('2d')
    ink.fillStyle='#2a443b';ink.fillRect(0,0,512,192)
    ink.strokeStyle=ink.fillStyle='#f3e6bd';ink.lineWidth=4;ink.strokeRect(5,5,502,182)
    ink.textAlign='center';ink.font='bold 26px Arial';ink.fillText('L O N G W A T E R',256,62)
    ink.font='52px Georgia';ink.fillText(p.label||p.name,256,135,462)
    const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace
    const sign=new T.Mesh(new T.PlaneGeometry(2.48,1.06),new T.MeshBasicMaterial({map:tex}))
    sign.position.set(u+post,y+1.44,v-5.87);sign.userData.sign=true;group.add(sign)
   }
  }
  drawLastChance({group,put,cube,stone,cone,winter,height},x,z,size)
  drawPolicy(machine,{T,group,put,cube,height},x,z,size)
  works.draw(put,x,z,size,flight)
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
 // Match the triangles of the 4 m terrain grid under the ranger’s boots.
 function rangerGround(x,z){
  const a=floor(x/4)*4,b=floor(z/4)*4,u=(x-a)/4,v=(z-b)/4
  const nw=local(a,b),se=local(a+4,b+4)
  return u>v?nw*(1-u)+local(a+4,b)*(u-v)+se*v:nw*(1-v)+local(a,b+4)*(v-u)+se*u
 }
 // Share two draw calls across the visible animals. Their positions are
 // local to the street so that small features survive float32 rounding.
 let animals=null
 function animateTown(list){
  if(!animals&&!list?.length)return
  if(!animals){
   animals=[stone,cone].map(g=>{
    const mesh=new T.InstancedMesh(g,plain,512)
    mesh.position.set(lastChance.x,height(lastChance.x,lastChance.z),lastChance.z)
    mesh.frustumCulled=false
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    scene.add(mesh)
    return mesh
   })
  }
  for(const mesh of animals)mesh.count=0
  for(const a of list||[]){
   const c=cos(a.yaw),s=sin(a.yaw)
   animalParts(a,(point,color,x,y,z,w,h,d,roll,tilt)=>{
    const mesh=animals[+point],i=mesh.count++
    dummy.position.set(a.x-lastChance.x+c*x+s*z,a.y+y+height(a.x,a.z)-animals[0].position.y,a.z-lastChance.z-s*x+c*z)
    dummy.rotation.set(tilt,a.yaw,roll,'YZX')
    dummy.scale.set(w,h,d);dummy.updateMatrix()
    mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,tint.set(color))
   })
  }
  for(const mesh of animals){
   mesh.visible=mesh.count>0
   if(mesh.visible){mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true}
  }
 }
 // A single additive batch for the fourteen lanterns, allocated on approach.
 let lamps
 function bridgeLights(p,day){
  const visible=Math.abs(p.x-lastChance.x)<145&&Math.abs(p.z-lastChance.z+510)<185
  if(!visible){if(lamps)lamps.visible=false;return}
  if(!lamps){
   const img=document.createElement('canvas')
   img.width=img.height=64
   const ctx=img.getContext('2d'),halo=ctx.createRadialGradient(32,32,0,32,32,32)
   for(const [stop,alpha] of [[0,1],[.17,.98],[.3,.34],[.6,.083],[1,0]])halo.addColorStop(stop,'rgba(255,255,255,'+alpha+')')
   ctx.fillStyle=halo;ctx.fillRect(0,0,64,64)
   const map=new T.CanvasTexture(img);textures.push(map)
   const pos=[]
   for(let m=492;m<=528;m+=6)for(const side of [-1,1]){
    pos.push(side*2.23,deckHeight(lastChance.x,lastChance.z-m)-grade(510)+1.86,510-m)
   }
   const dots=geo(new T.BufferGeometry())
   dots.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   const mat=hold(new T.PointsMaterial({map,color:0xffb457,depthWrite:false,transparent:true,size:2.9,blending:T.AdditiveBlending}))
   lamps=new T.Points(dots,mat);lamps.position.set(lastChance.x,grade(510),lastChance.z-510);scene.add(lamps)
  }
  lamps.visible=true;lamps.material.opacity=.15+(.99-day)*.99
 }
 let herd=null
 function draw(p,yaw,pitch,flight,time,weather,hour,aurora=0,patrol=null,lift=0,animalsInView){
  const {x,z}=p
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  const ratio=min(1.5,Math.sqrt((software?172000:660000)/(w*h)))
  const clip=flight&&!low?15:.25
  // Keep the full pair of dishes in frame in portrait orientation.
  const fov=68+clamp((h/w-1)*28,0,36)*clamp((50-range(p))/25,0,1)
  if(eye.near!==clip||eye.fov!==fov){eye.near=clip;eye.fov=fov;eye.updateProjectionMatrix()}
  if(canvas.width!==floor(w*ratio)||canvas.height!==floor(h*ratio)){
   renderer.setSize(floor(w*ratio),floor(h*ratio),false);eye.aspect=w/h;eye.updateProjectionMatrix()
  }
  stream(x,z,flight&&!low)
  works.animate(p,time,flight)
  const village=!flight&&villages.find(q=>hypot(q.x-x,q.z-z)<80)
  if(village)walkers??=villageWalkers(scene,cube,plain)
  walkers?.draw(village,village?height(village.x,village.z):0,time,hour)
  if(patrol&&!flight){
   ranger??=rangerScene({scene,cube,geo,hold,ground:rangerGround})
   ranger.draw(patrol,time)
  }else ranger?.hide()
  const nearStation=range(p)<(flight?1700:650)
  if(nearStation){
   receiver??=listeningScene({scene,cube,geo,hold,height:local,winter,textures})
   receiver.draw(time,hour)
  }else receiver?.hide()
  animateTown(animalsInView)
  sea.position.set(x,0,z)
  const y=(!flight?deckHeight(x,z):null)??works.roads.sample(x,z)??local(x,z)
  eye.position.set(x,max(0,y)+lift+(flight?low?90:1050:y<0?.86:1.74),z)
  eye.rotation.set(pitch,-yaw,0,'YXZ')
  const day=clamp(.6+.9*cos((hour-780)*PI/720),.24,1)
  bridgeLights(p,day)
  sky.set(weather===2?0x97c7e2:0xbdcdd0).multiplyScalar(day)
  dome.visible=aurora>0;dome.position.copy(eye.position);polarSky.set(aurora,time)
  scene.fog.color.copy(sky);scene.fog.density=flight?.000077:(weather===2?.0016:weather===3?.0085:.0045)/(1+lift*.02)
  sun.intensity=day*(weather===2?2.6:1.36);hemi.intensity=day*1.85
  if(!herd||hypot(herd.x-x,herd.z-z)>170)herd={x,z,t:time}
  const a=time-herd.t,u=herd.x-6+a*.55,v=herd.z-7+sin(a*.36)*1.2,b=local(u,v)
  const patch=stand(herd.x,herd.z,region(herd.x,herd.z),local(herd.x,herd.z))
  deer.visible=!flight&&!inTown(u,v,6)&&(!patrol||!onCircuit(patrol.site,u,v))&&hypot(u-station.x,v-station.z)>22&&!works.at(u,v)&&(!patch||patch.browse>.35)&&b>2&&b<1050&&a<140&&!state.projects.some(q=>hypot(q.x-u,q.z-v)<34)
  deer.position.set(u,b+.045*sin(4*a),v)
  legs.forEach((l,i)=>l.rotation.z=.25*sin(4*a)*(i===0||i===3?1:-1))
  renderer.render(scene,eye)
  return y
 }
 return {draw,dispose(){
  walkers?.dispose()
  ranger?.dispose()
  receiver?.dispose()
  works.dispose()
  if(animals)for(const mesh of animals)mesh.dispose()
  for(const g of tiles.values())release(g)
  for(const o of [...geometry,...materials,...textures])o.dispose()
  renderer.resetState();renderer.dispose()
 }}
}
