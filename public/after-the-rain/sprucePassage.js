// A single stretch of coast, measured from Spruce Narrows. The ship sits
// at the origin, so turn the entire passage through π on the return run.
import {routesNorth,nowNorth,spruceRoute} from './northernRoutes.js'
const {PI,sin,cos,abs,sqrt,atan2,hypot,max,min,floor,round}=Math
const clamp=x=>max(0,min(1,x))
const smooth=x=>clamp(x)**2*(3-2*clamp(x))
const lengths={8:930,9:1480,10:2020}
const marks=[
 [92,48,13,'Spruce Point Light','The keeper’s house catches the first sun.'],
 [277,-37,3,'Humpback Reach','Look for a pair of dark backs in the kelp channel.'],
 [474,80,30,'Bridal Veil Falls','Three silver streams fall straight into the tide.'],
 [738,-110,29,'Glasswater Glacier','Watch for blue fractures and drifting ice.'],
 [1030,58,9,'Packing House No. 6','The last cannery on the outer shore.'],
 [1280,-78,23,'The Needles','Black columns of basalt shelter nesting gulls.'],
 [1580,85,17,'Cathedral Gate','There is a window in the cliff at high tide.'],
 [1872,-55,9,'Lantern Cove','A few roofs and a line of lights mark the way home.']
].map(([mile,x,y,name,detail],id)=>({mile,x,y,name,detail,id}))
function routeLength(r){return lengths[max(r.from,r.to)]}
export function passageWatch(s){
 const j=s.north.trip,r=routesNorth[j?.id]
 if(!spruceRoute(r))return
 const dir=r.from===7?1:-1,length=routeLength(r)
 const u=clamp((nowNorth(s)-j.depart)/r.minutes)
 const distance=(dir>0?u:1-u)*length
 let sight
 for(const m of marks)if(m.mile<length&&(!sight||abs(m.mile-distance)<abs(sight.mile-distance)))sight=m
 const ahead=(sight.mile-distance)*dir
 const bearing=atan2(dir*sight.x,ahead),elevation=atan2(sight.y-7,hypot(sight.x,ahead))
 return {dir,distance,length,sight,bearing,elevation,duration:length/9,ahead}
}
export function watchBow(v){
 const {ahead,bearing,elevation,sight,dir,distance}=v
 // Return to a view down the channel between points of interest.
 const blend=smooth((98-ahead)/55)*smooth((ahead+56)/46)
 const horizon=.1*sin(distance*.021)*dir
 return {x:Math.sign(bearing)*7.97*blend,yaw:horizon+(max(-1.71,min(1.71,bearing))-horizon)*blend,pitch:.075+(elevation+(sight.id===2?.06:0)-.075)*blend}
}
export function passageGuide(n,r,v){
 const order=marks.filter(m=>m.mile<routeLength(r))
 if(r.to===7)order.reverse()
 const count=order.filter(m=>n.views&(1<<m.id)).length
 return '<hr><small>Coast sightings · '+count+' / '+order.length+'</small><p>Look out from the open bow as we pass. Your sightings stay in this log across trips.</p>'+
  order.map(m=>'<div class="row"><span>'+(n.views&(1<<m.id)?'✓ ':'○ ')+m.name+'</span><b>'+
  (m.x*(r.from===7?1:-1)>0?'Right':'Left')+'</b></div>'+(v?.sight===m?'<p>'+m.detail+'</p>':'')).join('')+'<hr>'
}
export function passageKit({tri,quad,box,pole,end}){
 const done=()=>end(0,0,0,0,false)
 let seed=71
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const pick=a=>a[floor(rand()*a.length)]
 const grey=[0x324954,0x495d66,0x596870,0x253c47],forest=[0x133937,0x194239,0x205141,0x2e6044]
 const chalk=0xece5cf,red=0xcb442f,amber=0xffc270
 // Jagged snow line, rock ribs and apron of moraine around the whole horizon.
 const ridge=(i,h)=>{
  const a=i*PI/120
  const top=127+55*sin(7*a)+37*cos(13*a)+22*cos(23*a)+16*sin(41*a)+12*sin(79*a)
  const radius=400+130*h+18*cos(37*a)+35*cos(9*a)
  return [radius*sin(a),h<0?-12:top*h,radius*cos(a)]
 }
 for(let i=0;i<240;i++){
  const edge=k=>.64+.12*cos(k*1.8)+.12*sin(k*.76)
  const foot=ridge(i,-1),toe=ridge(i+1,-1),a=ridge(i,edge(i)),b=ridge(i+1,edge(i+1))
  const peak=ridge(i,1),next=ridge(i+1,1)
  tri(foot,toe,b,0x304b58);tri(foot,b,a,pick(grey))
  tri(a,b,peak,0x9ebcc8);tri(peak,b,next,i%3?0xfff9e7:0xdfeef2)
  if(i%2)tri(peak,[a[0]*.97,a[1]*.61,a[2]*.97],b,0xb1cddb)
 }
 const peaks=done()
 // Scalloped cedar silhouettes, with distinct tiers on the nearest trees.
 function fir(x,y,z,h,near=false){
  const c=pick(forest)
  for(let i=near?0:2;i<3;i++){
   const w=h*(near?.21-.036*i:.17),b=y+(near?.22*i:0)*h
   const tip=[x,b+h*(near?.56:1),z]
   tri([x-w,b,z],tip,[x+w,b,z],c)
   tri([x,b,z-w],tip,[x,b,z+w],c,0,0,.76)
   if(near)tri([x-w,b,z],[x,b+h*.5,z],[x,b,z+w],c,0,0,1.26)
  }
 }
 function crag(x,z,rx,rz,h,base=-3,trees=0){
  const n=13,points=[]
  for(let i=0;i<n;i++){
   const a=2*PI*i/n,r=.68+.24*rand()
   const p=(d,y)=>[x+rx*d*sin(a),y,z+rz*d*cos(a)]
   points.push([p(1,base),p(r,h*(.49+rand()*.42))])
  }
  for(let i=0;i<n;i++){
   const [a,b]=points[i],[c,d]=points[(i+1)%n]
   tri(a,b,c,pick(grey));tri(b,d,c,pick(grey))
   tri(b,d,[x,h,z],trees?0x4d693e:pick(grey))
   if(i<trees)fir(b[0],b[1]-.3,b[2],4+rand()*10,true)
  }
 }
 const hills=[]
 for(let k=0;k<4;k++){
  const h=[82,54,122,67][k]
  const point=(i,q)=>{
   const a=i/36,b=sin(PI*a),p=h*(.83+.17*cos(i*.53+k*10)+.05*sin(i*1.97))
   return [b*(-28+q*105+6*sin(i*.82+k)),b*q*p-3,320*a-160]
  }
  for(let i=0;i<36;i++){
   for(const [low,high,col] of [[0,.19,0x355354],[.19,.62,0x24463a],[.62,1,0x36524b],[1,1.04,0x42645c]]){
    const a=point(i,low),b=point(i+1,low),c=point(i+1,high),d=point(i,high)
    tri(a,b,d,col,0,0,.77+rand()*.42);tri(b,c,d,col,0,0,.7+rand()*.35)
   }
   for(let j=0;j<10;j++){
    const [x,y,z]=point(i+rand(),[.018,.34,.6,1][j%4])
    fir(x,y-1.7,z,6+rand()*16)
   }
   const a=point(i,1.04),b=point(i+1,1.04)
   quad(a,b,[165,-5,b[2]],[165,-5,a[2]],0x25413e)
  }
  hills.push(done())
 }
 crag(0,0,16,28,6,-3,12);crag(7,24,10,14,3,-2,7)
 const skerry=done()
 function house(x,y,z,w,d,h,c){
  box(x,y+h*.5,z,w,h,d,c)
  for(const k of [-1,1]){
   const e=z+k*d*.5
   tri([x-w/2,y+h,e],[x,y+h+2,e],[x+w/2,y+h,e],c)
   const f=x+k*(w/2+.67)
   quad([x,y+h+2.1,z-d*.56],[x,y+h+2.1,z+d*.56],[f,y+h-.1,z+d*.56],[f,y+h-.1,z-d*.56],0x662b25)
   for(let i=-1;i<=1;i++){
    box(x+k*(w/2+.03),y+h*.56,z+d*i*.27,.1,h*.46,1.29,0x242e34)
    box(x+k*(w/2+.09),y+h*.59,z+d*i*.27,.06,h*.3,1,amber,1)
   }
   box(x,y+h*.45,e,1.46,h*.81,.12,0x1c3d43)
  }
 }
 crag(0,0,22,37,6.2,-3,0)
 for(let i=0;i<14;i++)fir(10+rand()*6,3.1,rand()*34-17,6+rand()*10,true)
 house(2,5,12,9,10,5,chalk)
 for(let i=0;i<14;i++){
  const r=3.7-i*.105,y=4+i*1.18
  pole(-4,y,0,r*2,1.2,i>=9&&i<=11?red:chalk)
 }
 pole(-4,20.7,0,6.7,.74,0x26323a)
 pole(-4,22.4,0,4.4,2.9,amber,1)
 for(let i=0;i<8;i++){
  const a=i*PI/4
  pole(-4+2.27*cos(a),22.4,2.27*sin(a),.19,3.2,0x222d30)
  pole(-4+3*cos(a),21.36,3*sin(a),.095,.91,0x222d30)
 }
 pole(-4,24,0,5.9,.5,red);pole(-4,24.5,0,4,.64,red);pole(-4,25.7,0,.19,2.9,0x253943)
 const light=done()
 // Cliff and hanging falls. The spray is a separate looping set of particles.
 for(let i=-10;i<=10;i++){
  const z=i*7,h=71+21*cos(i*.51)+rand()*7,x=13+rand()*6
  box(x,h/2-3,z,24,h+4,8,pick(grey))
  for(let k=0;k<5;k++)fir(x-11+rand()*12,h-2,z+rand()*7,7+rand()*12,true)
  crag(3,z,9,9,5+rand()*12,-2,abs(i)>3?6:0)
 }
 for(const [z,w] of [[-16,2.6],[0,6.3],[12,1.49]]){
  for(let i=0;i<10;i++){
   const a=z+w*(i/5-1),b=a+w/4.88,x=-1-.26*rand()
   const edge=(u,v)=>[x-8*v*v,88-88*v,u*(1+v*.11)]
   for(let k=0;k<7;k++)quad(edge(a,k/7),edge(b,k/7),edge(b,(k+1)/7),edge(a,(k+1)/7),i%3?0xc7edf0:0xf4ffff)
  }
 }
 const falls=done()
 for(let i=0;i<65;i++){
  const y=rand()*15,x=-.002*(88-y)**2-1,z=rand()*9-4.5
  tri([x,y,z],[x,y+2,z+.21],[x,y,z+.29],0xe8fcfe)
 }
 const stream=done()
 // Glacier tongue. Separate faces, dark crevasses, split caps and tilted seracs.
 for(let i=-28;i<=28;i++){
  const z=i*4.7,h=19+rand()*14+11*cos(i*.34)+abs(i)*.61,x=-6-12*cos(i*.22)-rand()*5
  const a=[x,-2,z-3],b=[x,-2,z+3],c=[x+rand()*6,h,z+2.35],d=[x+rand()*5,h+3,z-2.35]
  const f=[x+27,h+9,z+4],g=[x+27,h+8,z-4]
  tri(a,b,c,pick([0x3a9fc0,0x52c4dc,0x2186ad]));tri(a,c,d,pick([0x83dbea,0xa1e3f3,0x64cde4]))
  tri(d,[x-1,h*.53,z-.21],c,0xc7fbff);tri(d,c,f,0xe4f9ff);tri(d,f,g,0xaddef1)
  quad(a,d,g,[x+27,-2,z-4],0x2c7797);quad(b,c,f,[x+27,-2,z+4],0x3988a0)
  quad(g,f,[120,70+6*sin(i*.22),z+4],[120,70+6*sin(i*.22),z-4],i%4?0xb7dfef:0xe2faff)
 }
 const ice=done()
 for(let i=0;i<9;i++){
  const a=i*PI*2/9,b=a+PI*2/9
  tri([4*cos(a),-.7,3*sin(a)],[4*cos(b),-.7,3*sin(b)],[1,3,-.35],pick([0x76cfdf,0xeaffff,0xb5eaff]))
 }
 const berg=done()
 for(let i=-4;i<=4;i++){
  crag(19,i*8,16,13,6,-3,6)
  for(const x of [-12,-4,5])pole(x,1.5,i*7,.59,6,0x5b4032)
 }
 box(-3,4,0,21,.64,59,0x77442b)
 house(0,4,0,13,32,10,red);house(-3,4,-23,9,10,5,chalk)
 pole(6,16,9,2.3,29,0x713f30);pole(6,30,9,2.4,1.6,0x271b1b)
 const cannery=done()
 for(let i=-4;i<=4;i++)crag(9*cos(i*4),i*13,11,12,14+rand()*37,-4,i%2?0:2)
 const needles=done()
 for(const k of [-1,1]){
  crag(0,k*34,19,22,42,-3,7)
  for(let i=0;i<9;i++){
   const z=i*2*k,h=23*sqrt(1-(i/9)**2)
   box(0,(h+36)/2,z,18,36-h,2.2,pick(grey));fir(0,35,z,6+rand()*10,true)
  }
 }
 const arch=done()
 for(let i=-4;i<=4;i++){
  crag(12,i*12,18,16,5,-3,7)
  house(0,4,i*12,7,9,4+rand()*2,pick([chalk,red,0xd8aa54,0x468a88]))
  box(-7,3.6,i*12,5,.51,12,0x6a4535)
  pole(-8,1.3,i*12,.61,6,0x462b25);pole(-8,4.4,i*12,.43,.5,amber,1)
 }
 const cove=done()
 return {peaks,hills,skerry,stream,berg,sites:[light,null,falls,ice,cannery,needles,arch,cove]}
}

export function passageActors({actors,push,t},v){
 const {dir,distance:d}=v,k=actors.spruce,sea=-5
 const put=(m,x,mile,y=0,a=0)=>push(m,x*dir,sea+y,dir*(d-mile)-25,a+(dir===1?0:PI))
 push(k.peaks,0,sea,-25)
 for(const side of [-1,1]){
  const section=floor(d/257)
  for(let i=section-3;i<=section+3;i++){
   const mile=i*257+side*56
   const shelter=side<0&&abs(mile-738)<270
   put(k.hills[(i+8+(side>0?2:0))%4],side*(shelter?220:155+38*sin(i*5+side)),mile,0,side<0?PI:0)
  }
  for(let i=0;i<5;i++){
   const z=(t*8+i*40)%200
   push(actors.longwaterShip.foam,side*(9.47+z*.063),sea+.06,z-7,.051*side)
  }
 }
 for(const [x,mile] of [[-64,31],[-106,126],[83,237],[74,335],[-86,425],[-54,541],[71,635],[99,731],[60,850],[-67,943],[-57,1094],[95,1196],[59,1345],[-63,1500],[-99,1680],[64,1768],[72,1934]]){
  if(abs(d-mile)<550)put(k.skerry,x,mile)
 }
 for(const m of marks)if(k.sites[m.id]&&abs(d-m.mile)<620)put(k.sites[m.id],m.x,m.mile,0,m.x<0?PI:0)
 if(abs(d-474)<240)for(const off of [-16,0,12]){
  for(let i=0;i<5;i++){
   const h=(t*16+17*i)%85
   if(h<73)put(k.stream,80+.0017*(85-h)**2,474-off,72-h)
  }
  put(actors.ocean.foam[floor((t+off+20)*8)%16],71,474-off,.21)
 }
 if(abs(d-738)<420)for(let i=0;i<24;i++){
  const mile=606+i*11.5
  put(k.berg,-26-41*(.5+.5*cos(i*45)),mile,.28*sin(t*1.5+i)-1.2+cos(i),i+.09*sin(t))
 }
 // Two staggered dives followed by one breach. Their progress follows the
 // ship's log so resuming, changing speed or sailing south preserves the cue.
 for(const [offset,x,breach] of [[-59,-55,false],[-40,-33,false],[5,-37,true]]){
  const u=(dir*(d-277)-offset)/9+(breach?3.6:4)
  if(u<0||u>8)continue
  const b=2.47,phase=breach?(u-1.8)/3.6:u/8
  const run=(u-(breach?3.6:4))*(breach?3.08:1.73)
  const y=breach?1.85-4.905*((u-3.6)*.79)**2:-.46-3*max(0,1-u/1.6)**2-7*clamp((u-5.1)/2.9)**2
  const X=x*dir+sin(b)*run,Z=(d-277)*dir-25+cos(b)*run+(breach?0:x===-55?24:15)
  if(phase>=0&&phase<=1)push((breach?actors.watch.breach:actors.watch.dive)[round(40*phase)],X,sea+y,Z,b)
  const age=u-(breach?4.27:6.62)
  if(age>=0&&age<1.96)push(actors.ocean.foam[floor(age*8)],X-age*2,sea+.09,Z+age*2,b)
 }
 for(let i=0;i<9;i++){
  const angle=t*.21+i*1.37
  push(actors.marine.gulls[floor(t*7+i)%5],35*cos(angle)+13,8+sin(angle*3)*3+i*.88,-50+sin(angle)*31-i*4,-angle)
 }
}
