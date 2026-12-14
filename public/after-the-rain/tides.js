// Two uneven tides per civic day. This is a compressed Sound clock, not a
// prediction for navigation. New and full moons widen the intertidal zone.
import {ports} from './passage.js'
import {dressWalker,walkLegs} from './streetlife.js'
const {PI,sin,cos,abs,max,min,floor,hypot}=Math
const tau=2*PI
// The width of each local tidal band is limited by the existing quay deck.
// Origin at the cut in the rail. u measures metres west of that cut.
const shores={
 0:{x:-66,z:13.6,span:.64,name:'West Promenade'},
 5:{x:-72,z:19.15,span:.22,name:'Salt Gardens'},
 6:{x:-44,z:-21.3,span:.71,name:'Cannery Reach'},
 7:{x:-44,z:-21.3,span:.8,name:'Lantern Beach'}
}
function level(day,minute){
 const lunar=tau*(day+minute/1440)/29.53059
 const phase=tau*(minute-90)/1440-.27*sin(2*lunar)
 return (.78+.19*cos(2*lunar))*(-.785*cos(2*phase)+.125*cos(phase)+.09*sin(phase))
}
export function tideOffset(s,id){
 return shores[id]?level(s.day,s.minute)*shores[id].span:0
}
const strand=(id,u)=>u<=0?0:u<5?(ports[id].water+.26*shores[id].span)*u/5:
 ports[id].water+shores[id].span*(.26-.09*(u-5))
function width(id,h){
 const p=shores[id],safe=h+.026/p.span
 return safe>.26?5*(ports[id].water+p.span*safe)/strand(id,5):5+(.26-safe)/.09
}
function inBeach(u,v){
 return u>=-1.32&&u<=18&&abs(v)<=(u<2?1.26:min(9,1.26+2.1*(u-2)))
}
export function shoreFloor(s,id,x,z){
 const p=shores[id]
 if(!p)return
 const u=p.x-x,v=z-p.z
 if(inBeach(u,v)&&u<=width(id,level(s.day,s.minute)))return strand(id,u)
}
// A rising tide (or a time jump) can overtake a walker. Follow the exposed
// strand back toward the steps. Stay inside the narrowing mouth of the path.
export function retreatFromTide(s,id,pos){
 const p=shores[id]
 if(!p||!inBeach(p.x-pos.x,pos.z-p.z))return
 const u=width(id,level(s.day,s.minute))-.025
 if(p.x-pos.x<=u)return
 pos.x=p.x-u
 const w=min(9,1.26+2.1*max(0,u-2))-.025
 pos.z=p.z+max(-w,min(w,pos.z-p.z))
 return true
}
export function walk({s,d,pos,mode}){
 if(!mode)retreatFromTide(s,d,pos)
}
export function shoreline(s,d){
 const p=shores[d]
 if(!p)return
 const h=level(s.day,s.minute),w=width(d,h)
 return {x:p.x-w,z:p.z,width:w,level:h}
}

// All beaches are built in shore-local coordinates. Only the water plane,
// gangway, its pontoon and the feeding parties need to move each frame.
export function kit({tri,quad,box,end}){
 const stop=()=>end(0,0,0,0,false)
 const iron=0x273c42,gold=0xe6b862,cedar=0x9e7653,chalk=0xe9e1ce
 const models={beds:{}}
 // Faceted stones and small animals. Use a few triangles per shape so that
 // even a shell bank can stay on screen on the software renderer.
 function pebble(x,y,z,w,h,l,c){
  const at=i=>[x+w*cos(i*tau/7),y,z+l*sin(i*tau/7)]
  for(let i=0;i<7;i++){
   tri(at(i),at(i+1),[x,y+h,z],c,0,0,.86+.13*cos(i))
   tri(at(i+1),at(i),[x,y-h,z],c,0,0,.71)
  }
 }
 for(const key in shores){
  const id=Number(key),ground=u=>strand(id,u)
  const sand=id===5?0xb09a70:id===7?0x737268:0x8e826b
  const rim=(i,u)=>i*(u<2?1.57:min(10.5,1.57+(u-2)*2.37)+.3*cos(i*u))
  const bands=[0,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19]
  for(let n=1;n<bands.length;n++){
   const a=bands[n-1],b=bands[n]
   const pt=(u,i)=>[-u,ground(u),rim(i,u)]
   for(let i=-6;i<6;i++){
    const near=i/6,far=(i+1)/6
    quad(pt(b,near),pt(a,near),pt(a,far),pt(b,far),n<5?cedar:sand,0,0,1,1,1-.014*n+.035*sin(i+3*n))
   }
   for(const k of [-1,1])quad(pt(b,k),pt(a,k),[-a,-3,rim(k,a)],[-b,-3,rim(k,b)],0x62574c)
  }
  for(const k of [-1,1]){
   for(let i=0;i<3;i++)box(-i,ground(i)+.44,k*1.46,.08,1.08,.08,iron)
   for(const h of [.42,.94])for(const y of [0,.058]){
    const point=(u,v)=>[-u,ground(u)+h+y,k*1.46+v]
    quad(point(0,-.04),point(2,-.04),point(2,.04),point(0,.04),gold)
    if(!y)quad(point(0,0),point(2,0),[-2,ground(2)+h+.06,k*1.46],[0,h+.06,k*1.46],gold)
   }
  }
  // A black, yellow and white tide staff at the toe of the ramp.
  box(-5,-.96,5,.15,3.28,.15,iron)
  for(let i=0;i<19;i++)box(-5,-2.23+i*.15,5,.165,.073,.165,i%4?chalk:gold)
  for(let i=0;i<57;i++){
   const u=5+i*.227,v=sin(31*i+id)*min(9,rim(1,u)-.42)
   const size=i%6?.04:.19
   pebble(-u,ground(u)+.008,v,size,size*.56,size*1.4,[chalk,0x3f494e,0x54582d,0x353e35][i%4])
  }
  for(const k of [-1,1]){
   for(let i=0;i<7;i++){
    const u=9+i*.96,v=k*(8.97+.53*sin(i))
    pebble(-u,ground(u),v,.87,.28+.18*cos(i),.74,i%2?0x495557:0x5b6257)
   }
  }
  // Pool on the south lip. A rim of rockweed and a stranded sea star.
  const pool=ground(10.5)
  pebble(-10.5,pool+.013,3.8,.96,.035,1.31,0x487b80)
  for(let i=0;i<14;i++){
   const a=tau*i/14
   pebble(-10.5+cos(a),pool+.037,3.8+1.35*sin(a),.26,.108,.36,i%3?0x46503e:0x6a6560)
  }
  for(let i=0;i<5;i++){
   const a=i*tau/5,tip=(b,r)=>[-10.5+r*cos(b),pool+.066,3.8+r*sin(b)]
   tri(tip(a-.63,.091),tip(a,.27),tip(a+.63,.091),0xd2773c)
   tri(tip(a-.63,.091),tip(a+.63,.091),tip(a,0),0xd2773c)
  }
  models.beds[id]=stop()
 }
 box(0,-.12,0,3.54,.24,7.7,cedar)
 for(let i=-2;i<=2;i++)box(0,-.38,i*1.57,3.34,.43,1.43,iron)
 for(const k of [-1,1]){
  box(k*1.73,-.074,0,.095,.24,7.73,chalk)
  for(const j of [-1,1]){
   box(k*1.49,.065,j*3.6,.14,.16,.095,iron)
   box(k*1.49,.17,j*3.6,.29,.066,.12,iron)
  }
 }
 models.float=stop()
 // Articulated slats form the sloping gangway to each floating landing.
 box(0,-.06,0,1.49,.15,.55,cedar)
 for(const k of [-1,1]){
  box(k*.71,.47,0,.048,.98,.048,iron)
  box(k*.71,.95,0,.059,.107,.55,gold)
 }
 models.slat=stop()
 for(const eagle of [false,true]){
  const k=eagle?1.8:1,c=eagle?0x513f30:0x18242b
  pebble(0,.218*k,0,.125*k,.144*k,.227*k,c)
  for(const side of [-1,1]){
   box(.047*side*k,.075*k,0,.025*k,.15*k,.025*k,eagle?gold:iron)
   pebble(.091*side*k,.21*k,-.051*k,.047*k,.093*k,.201*k,eagle?0x352c26:iron)
  }
  pebble(0,.157*k,-.275*k,.08*k,.036*k,.135*k,eagle?chalk:c)
  models[eagle?'eagle':'crow']=stop()
  pebble(0,0,0,.084*k,.096*k,.089*k,eagle?chalk:c)
  for(const side of [-1,1])box(.076*side*k,.018*k,.018*k,.017*k,.022*k,.021*k,eagle?iron:chalk)
  pebble(0,-.018*k,.112*k,.041*k,.035*k,.089*k,eagle?gold:iron)
  models[eagle?'white':'black']=stop()
 }
 pebble(0,.014,0,.026,.023,.129,0xc0cfc7)
 tri([0,.013,-.1],[0,.053,-.158],[0,-.024,-.158],0xa8b8b0)
 models.lance=stop()
 pebble(0,.23,0,.32,.26,.86,0x6a706f)
 for(const k of [-1,1]){
  pebble(k*.28,.134,.24,.118,.074,.246,0x424e50)
  pebble(k*.118,.113,-.815,.126,.057,.255,0x424e50)
 }
 models.seal=stop()
 pebble(0,0,0,.206,.218,.243,0x868981)
 pebble(0,-.027,.183,.132,.11,.151,0xb9b8a6)
 pebble(0,.029,.29,.064,.039,.043,iron)
 for(const k of [-1,1])pebble(.119*k,.04,.153,.038,.044,.04,0x1a2427)
 models.head=stop()
 // A pair of yellow slickers kneeling over the same pool.
 for(const k of [-1,1]){
  pebble(.105*k,.133,0,.093,.108,.243,0x284153)
  box(.12*k,.109,-.183,.14,.16,.25,0x314e43)
  pebble(.164*k,.326,.25,.069,.125,.18,gold)
 }
 pebble(0,.377,.094,.207,.27,.192,0xe69b28)
 pebble(0,.631,.238,.16,.166,.155,gold)
 pebble(0,.591,.316,.118,.109,.119,0xad714b)
 models.child=stop()
 box(0,.107,0,.245,.214,.249,0x983e31)
 models.bucket=stop()
 return models
}

export function draw({s,d,pos,t,push,models:m,actors}){
 const p=shores[d]
 if(!p)return
 const {x,z}=p,{width:w,level:h}=shoreline(s,d)
 const [bx,bz]=ports[d].berth,y=ports[d].water+h*p.span+.28
 const edge=d===5?5:6
 push(m.float,bx+2.1,y,bz+edge+10)
 for(let i=0;i<12;i++)push(m.slat,bx+2.1,.06+(y-.06)*(i+.5)/12,bz+edge+(i+.5)*.52)
 push(m.beds[d],x,0,z)
 if(hypot(pos.x-x,pos.z-z)>113)return
 const ground=u=>strand(d,u)
 if(w>8.5){
  const u=7.75
  for(let i=0;i<4;i++){
   const v=i*1.48-5.65,head=(t*3.1+i)%8,a=sin(t*.29+i)
   const eagle=i===0||i===2,k=eagle?1.8:1
   const hop=eagle?.063*abs(sin(t*8+i)):0,peck=head<6?abs(sin(head*PI)):0
   const base=ground(u)+hop
   push(eagle?m.eagle:m.crow,x-u,base,z+v,a)
   push(eagle?m.white:m.black,x-u+k*.156*sin(a),base+k*(.369-.267*peck),z+v+k*.156*cos(a),a)
   if(head>5.82&&head<7)push(m.lance,x-u+.43*sin(a),ground(u)+.024+.29*sin((head-5.82)*PI/1.18),z+v+.43*cos(a),a+1.57)
  }
 }
 if(w>11.8){
  const u=11.88
  push(m.seal,x-u,ground(u)+.21,z-8.95)
  push(m.head,x-u+.08*sin(.54*t),ground(u)+.63+.076*cos(t),z-8.26,.46*sin(t*.54))
  if(s.minute>=475&&s.minute<1130){
   for(const k of [-1,1])push(m.child,x-9.2,ground(9.2)+.01,z+3.8+k*.57,-1.57-.46*k+.08*sin(t+k))
   push(m.bucket,x-8.87,ground(8.87),z-3)
   for(let i=0;i<2;i++){
    const a=sin(t*.37+i),u=6.1+i*.17,v=i?4.2:-3.7+.72*a
    const j=i?19:23,o=actors.people[j],angle=i?-1.47:-.8+1.3*cos(t*.37)
    dressWalker(o,j,s.minute,false,true,push,x-u,ground(u),z+v,angle)
    walkLegs(o,true,push,x-u,ground(u),z+v,angle,t*3,!i)
   }
  }
 }
}
function status(s,d){
 const {width:w,level:h}=shoreline(s,d)
 const phase=w>11.8?'pools':w>8.5?'sand':w>5?'wrack':'water'
 const rising=level(s.day,s.minute+1)>h
 return {phase,w,rising}
}
export function observations(s,d,pos){
 const p=shores[d]
 if(!p||hypot(p.x-pos.x,p.z-pos.z)>19)return []
 const {phase}=status(s,d)
 const text={
  pools:'The pool holds a small orange star. Out on the rocks a seal lifts its head, then settles again.',
  sand:'The eagles stamp and the crows dig. Little silver sand lance flick out of the wet sand.',
  wrack:'A bright line of shells shows where the rockweed ends. The sand beyond is underwater.',
  water:'Only the head of the ramp is dry. A whole beach fits under that patch of grey water.'
 }
 return [{id:'strand-'+d,title:p.name+' · The tide staff',text:text[phase],phase,kind:'water',x:p.x,z:p.z}]
}
const time=n=>String(floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')
function tideTable(s,d){
 const turns=[]
 let rising=level(s.day,-1)>level(s.day,-2)
 for(let i=0;i<=1440;i++){
  const now=level(s.day,i)>level(s.day,i-1)
  if(now!==rising&&i>0){
   const w=width(d,level(s.day,i-1))
   turns.push(time(i-1)+' '+(now?'low':'high')+(w>11.8?' · pools':''))
  }
  rising=now
 }
 return turns.join(' / ')
}
export function panel(s,d,btn){
 if(!shores[d])return ''
 const {w,rising}=status(s,d)
 return '<small>'+shores[d].name+' · '+(rising?'Flood':'Ebb')+' tide</small><p>'+floor(w)+' m of dry shore. '+(w>11.8?'Look for the seal and the orange sea star.':w>8.5?'Watch the crows dig for sand lance.':'Come back at low water to see what the sea covers.')+'</p><p>'+tideTable(s,d)+'</p>'+btn('nature-tides-visit','Walk to the tide staff','action')
}
export function action(s,d,key,api){
 if(key!=='visit'||!shores[d])return
 const {x,z}=shores[d]
 api.walkAt(x+2,z,-PI/2,-.33)
}
