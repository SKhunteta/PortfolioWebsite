// The long façade faces the pick-up lane. The forecourt is open in both
// versions so the same approach shot shows the change in foot traffic.
const ochre=0xe4a24a,blue=0x396773,slate=0x26383e,white=0xffffff
const cedar=0xb27440,cream=0xe0d5ba,green=0x315d4b,red=0xb95033

function campus(a){
 const {flat,box,facade,quad,wall,sign,tree,lamp,bench,block,concrete,paving,brick,win,warm,end,id}=a
 const accent=[0,0,red,green,blue,ochre][id]||green
 flat(-24,.016,88,31.9,46,0x849156,0,concrete,5,9)
 flat(-20,.04,84,7,33,white,5,paving,2,8)
 flat(-25,.038,100,28,11,0xcac7af,5,paving,5,3)
 block(-29,82,6.05,12.15)
 facade(-29,82,Math.PI/2,()=>{
  box(0,2.57,0,24,5.14,12,cream,0,brick)
  box(0,5.29,0,25.7,.28,13.6,slate)
  // A strip of north light above the classrooms.
  box(0,5.91,-1.5,21.2,1.08,5.54,slate)
  for(let j=-5;j<=5;j++){
   wall(j*1.87,5.95,1.29,1.72,.8,white,2,win[1],.124,.124,j/8,.25)
  }
  quad([-11,6.77,1.86],[11,6.77,1.86],[11,5.66,-4.9],[-11,5.66,-4.9],0x697573,0,concrete,5,2)
  box(0,6.72,1.87,22.14,.17,.19,slate)
  for(let side of [-1,1]){
   box(side*6.8,2.35,6.05,9.29,3.04,.16,slate)
   box(side*6.8,.77,6.21,9.58,.17,.45,cream)
   for(let j=0;j<5;j++){
    const x=side*(3.18+1.81*j)
    wall(x,2.35,6.15,1.72,2.8,white,2,win[1],.125,.125,j/8,side/8)
    box(x+side*.882,2.76,6.37,.105,4.51,.56,cedar)
   }
   box(side*1.76,1.68,8.85,.21,3.36,.24,accent)
   box(side*.822,1.46,6.18,1.53,2.91,.23,accent)
   box(side*.822,1.9,6.31,1.26,1.58,.05,slate)
   box(side*.17,1.14,6.39,.04,.43,.048,cream)
  }
  box(0,3.35,7.54,5.61,.27,3.84,accent)
  box(0,3.19,8.66,3.21,.058,.16,warm,1)
  sign(0,4.32,6.16,6.43,.92,'C O M M U N I T Y    S C H O O L','#273e3e','#fce6ba')
 })
 for(let k of [-1,1]){
  facade(-29,82+12.03*k,k<0?Math.PI:0,()=>{
   wall(0,2.5,0,10.82,2.9,white,2,win[0],.5,.125)
   box(0,1,.06,11,.16,.29,cream)
  })
  facade(-21.42,82+6.27*k,Math.PI/2,()=>bench(0,0))
  tree(-20.12,82+10.17*k,7.21,k===1?2:1)
  lamp(-18.5,82+5.28*k,3.36)
 }
 end()
 // Recess yard. A half court, a banked backboard and a chalk hopscotch trail.
 flat(-30,.058,101.83,15.8,11.5,0x69817b,0,concrete,3,2)
 for(const k of [-1,1]){
  flat(-30+k*7.5,.065,101.83,.083,10.4,cream)
  flat(-30,.065,101.83+5.2*k,15.1,.083,cream)
  flat(-30+k*2.1,.067,104.1,.08,5.84,cream)
 }
 flat(-30,.065,101.29,4.24,.081,cream)
 box(-30,1.88,107.62,.14,3.76,.14,slate)
 box(-30,3.39,107.09,.125,.14,1.18,slate)
 box(-30,3.31,106.48,1.84,1.11,.087,cream)
 box(-30,3.25,106.42,.66,.53,.035,red)
 box(-30,3.25,106.39,.54,.4,.035,cream)
 box(-30,3,106.17,.47,.055,.47,red)
 for(let j=0;j<8;j++)for(let k of (j%3===2?[-1,1]:[0])){
  flat(-20+.23*k,.079,96+j*.49,.414,.435,[ochre,blue,red,green][j%4])
 }
 end()
}

const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n))
function capacity(a){
 const l=a.life
 const demand=2+a.estates+(a.rail?2+a.stage:0)+(a.project===2?2:0)+(l.crossing?1:0)
 return Math.min(l.rack?9:5,demand+(l.rack?2:0))
}
function bikeCount(a){
 return Math.floor(clamp(a.life.bikes||1,1,9))
}
function reach(a){
 const l=a.life
 return (.5+.14*bikeCount(a)+(l.rack?1.8:0)+(l.crossing?.42:0)+(a.project===2?.58:0)).toFixed(1)
}
export function schoolTick(a){
 const l=a.life,n=bikeCount(a)
 if(!Number.isFinite(l.bikes)||l.bikes<1)l.bikes=1
 const goal=capacity(a),step=(a.dt||0)/23
 l.bikes+=clamp(goal-l.bikes,-step,step)
 if(n!==bikeCount(a))a.dirty=true
}

function bikeRail(a){
 const {flat,box,facade,quad,sign,white,block,landmark,end,concrete,paving,steel,warm,life}=a
 landmark('Cycle rail',-10,36)
 const count=bikeCount(a)
 flat(-12,.043,36,8.08,8.92,white,5,paving,3,3)
 for(let k=0;k<5;k++)box(-14.65,.62,32+k*2,.081,1.18,.081,steel)
 for(let h of [.21,.67,1.16])box(-14.65,h,36,.067,.073,8.06,steel)
 // Wheel rims remain hollow. One broad face per tube keeps the entire set
 // affordable in a street view with the shelter in the background.
 function bicycle(x,z,r,c){
  facade(x,z,r,()=>{
   function tube(u,v,X,Y,w,col,d=0){
    const m=w*.5/Math.hypot(X-u,Y-v),p=(Y-v)*m,q=(u-X)*m
    const edge=(a,b,k)=>[a+k*p,b+k*q,d+.2*(b+k*q)]
    quad(edge(u,v,-1),edge(u,v,1),edge(X,Y,1),edge(X,Y,-1),col)
   }
   for(let k of [-1,1]){
    const t=k*.524
    for(let j=0;j<14;j++){
     let p=(2*Math.PI*j)/14,q=(2*Math.PI*(j+1))/14
     let pt=(t0,r,h)=>[t+r*Math.sin(t0),.406+r*Math.cos(t0),(.406+r*Math.cos(t0))*.2+h]
     quad(pt(p,.35,0),pt(q,.35,0),pt(q,.306,0),pt(p,.306,0),0x152022)
     quad(pt(p,.35,0),pt(q,.35,0),pt(q,.35,.048),pt(p,.35,.048),slate)
    }
    tube(t-.3,.406,t+.3,.406,.017,0x8a999c)
    tube(t,.11,t,.706,.016,0x8a999c)
    tube(t,.406,k>0?.39:-.15,.886,.045,c)
    tube(t,.406,.021,.402,.038,c)
   }
   tube(-.15,.883,.39,.886,.061,c)
   tube(-.15,.94,.021,.402,.054,c)
   tube(.39,.886,.021,.402,.059,c)
   tube(.411,.801,.34,1.088,.044,steel)
   box(.34,1.103,.222,.055,.042,.5,steel)
   box(-.15,.976,.18,.234,.078,.122,slate)
   box(-.613,.694,.121,.274,.229,.254,c)
  })
 }
 if(life.rack){
  for(let k of [-1,1]){
   box(-14.65,1.33,36+k*3.8,.16,2.6,.16,cedar)
   box(-13.02,2.51,36+k*3.8,3.41,.24,.15,cedar)
  }
  box(-13.09,2.69,36,3.93,.187,8.48,green)
  box(-11.53,2.51,36,.078,.076,7.62,warm,1)
  for(let j=0;j<9;j++){
   const z=32.64+j*.84
   box(-13.85,.433,z-.19,.064,.77,.063,steel)
   box(-13.57,.83,z-.19,.636,.084,.065,steel)
   box(-13.3,.433,z-.19,.064,.77,.065,steel)
  }
  block(-13.29,36,1.08,4.03)
 }else block(-14.3,36,.84,4.03)
 facade(-12,36,Math.PI/2,()=>{
  if(life.rack)sign(0,2.23,.74,3.81,.47,'S E C U R E    /    C Y C L E S','#244437')
 })
 for(let i=0;i<count;i++){
  const col=[red,ochre,0x618ea6,cream,green][i%5]
  if(life.rack)bicycle(-13.38,32.64+i*.84,0,col)
  else bicycle(-14.03+.38*(i%2),33.04+1.45*i,Math.PI/2+.22*Math.sin(i*7.14),col)
 }
 end()
}

function crossing(a){
 const {flat,box,facade,sign,white,asphalt,paving,steel,life,end}=a
 // A short off-street loop. The school crossing lies between the door
 // and the public sidewalk, clear of the regional highway and track piers.
 flat(-14,.046,85,4.37,39,white,6,asphalt,1,8)
 for(const z of [68,102])flat(-10,.047,z,8.8,4.5,white,6,asphalt,2,1)
 for(const x of [-16.1,-11.9])flat(x,.054,85,.095,31,cream)
 for(let j=0;j<6;j++)flat(-16.31,.057,72+5*j,.33,2.55,ochre)
 if(life.crossing){
  for(let x of [-19.35,-9.8])flat(x,.074,82,6.1,2.75,white,5,paving,2,1)
  flat(-17.71,.071,85,2.88,33,white,5,paving,1,9)
  for(let j=-2;j<=2;j++)flat(-14+j*.813,.065,82,.47,2.75,white)
  flat(-14,.064,79.41,4.1,.25,white)
  for(let k of [-1,1]){
   const x=-14+k*2.74,z=82-k*1.8
   box(x,1.19,z,.072,2.34,.074,steel)
   box(x,2.24,z,.48,.53,.19,ochre)
   box(x,2.29,z,.24,.16,.24,0xffcc51,1)
   for(let b=0;b<7;b++)flat(x+k*.76,.084,81+b*.33,.21,.19,ochre)
  }
 }else{
  flat(-9.96,.019,82,4.12,1.13,0xa99157,0,asphalt,1,1)
 }
 facade(-16.69,76,Math.PI/2,()=>{
  box(0,1.1,0,.071,2.15,.07,steel)
  sign(0,1.96,.076,1.97,.36,'SCHOOL   /   20','#e8bc52','#162220')
 })
 end()
}

export function schoolScene(a){
 campus(a)
 crossing(a)
 bikeRail(a)
 a.landmark('School gate',-18.47,82)
}

function bell(a){
 if((a.day+3)%7>=5)return 0
 const m=a.minute
 return m>=455&&m<520?1:(m>=865&&m<955||m>=1050&&m<1100)?-1:0
}
function queue(a){return a.life.crossing?1:4+(a.estates>=2?1:0)}
export function schoolActors(a){
 const {walk,car,t,life}=a,dir=bell(a)
 if(!dir)return
 const cars=queue(a)
 // Cars wait at the kerb instead of driving through the children's path.
 for(let i=0;i<cars;i++)car(i,-14.36,76.6+5.43*i,0)
 walk(10,-17.41,76.6,Math.PI/2,false)
 if(!life.crossing){
  for(let j=0;j<cars;j++){
   const s=(t*.094+j*.33)%1
   let z=76.6+j*5.43
   if(s<.87){
    const u=dir>0?s/.87:1-s/.87
    walk(33+j,-17.19-u*5.24,z+(82-z)*u,Math.atan2(-5.24,82-z)+(dir>0?0:Math.PI),true,.86)
   }
  }
  return
 }
 // Families approach from both directions in pairs. Reverse the same
 // sidewalk path for dismissal and the end of after-school activities.
 for(let g=0;g<4;g++){
  const side=g%2?1:-1
  for(let k=0;k<2;k++){
   const d=(t*1.14+g*12.76+k*.92)%51
   if(d>36)continue
   const u=dir>0?d:36-d
   const x=u<20?-6.42-k*.43:-6.42-(u-20)
   const z=82+side*(Math.max(0,20-u)+.32*k)
   const theta=u<20?(side>0?Math.PI:0):-Math.PI/2
   walk(33+g*2+k,x,z,theta+(dir>0?0:Math.PI),true,.93)
  }
 }
}

export function schoolInfo(a){
 const n=bikeCount(a),cars=queue(a)
 return n+(n===1?' bike':' bikes')+(a.life.rack?' secured':' by the rail')+' · '+reach(a)+' km range. '+(bell(a)?'Now':'School rush')+' · '+cars+(cars===1?' car':' cars')+(a.life.crossing?' and walking groups.':'.')
}
