// Furnish public margins, not private parcels. One batch per cluster.
// All lettering is fixed so the texture table cannot grow each season.
import {quietActors} from './quiet.js'
import {childAt} from './streetlife.js'
import {season,callAt} from './seasons.js'
import {foodByWalk} from './regionalFood.js'
import {byWalk} from './sound.js'
const {PI,sin,cos}=Math
const pine=0x214447,ink=0x24323a,cream=0xf6e7c8,copper=0xb06739,red=0xad4235,gold=0xe7b75e
export function streetObjects(s,d,{facade,box,quad,sign,pole,wood,end}){
 const f=season(s)
 const board=(y,z,w,text,bg='#234045')=>sign(0,y,z,w,Math.max(.26,w*.145),text,bg,'#ffeac0',true)
 const ad=(key,y,z,w)=>{
  const r=foodByWalk[key]
  sign(0,y,z,w,w*.17,r.name,r.color,'#fff1cb',true)
 }
 // A waist-high shelf has a lip that keeps wet paper off the pavement.
 function shelf(w=1.8){
  for(const x of [-1,1])box(x*(w/2-.12),.46,0,.09,.92,.37,pine)
  box(0,.95,0,w,.1,.66,copper,0,wood)
  box(0,1.06,.31,w,.12,.05,ink)
 }
 function books(){
  for(let i=0;i<10;i++){
   const h=.26+(i%4)*.054
   box(-.63+i*.13,1+h/2,.06,.12,h,.36,[red,pine,cream,copper][i%4])
   box(-.63+i*.13,1+h*.76,.25,.10,.024,.02,gold)
  }
 }
 function bills(text,n=4){
  box(0,1.15,0,.14,2.3,.15,pine)
  box(0,1.62,0,2.1,1.33,.14,ink)
  box(0,2.31,0,2.32,.1,.63,copper)
  board(2.02,.08,1.9,text)
  for(let j=0;j<n;j++){
   const x=(j-(n-1)/2)*.46
   box(x,1.42,.085,.39,.58,.014,j===1?0xf3d69a:cream)
   for(let i=0;i<3;i++)box(x-.04,1.58-i*.084,.099,i===2?.15:.25,.028,.01,j===1?red:pine)
   box(x,1.675,.112,.05,.05,.026,red)
  }
 }
 function counter(text,w=2.3){
  box(0,1.23,0,w,2.4,.96,pine)
  box(0,1.54,.49,w-.23,1.11,.06,0x593629)
  box(0,1,.68,w+.15,.1,.54,copper,0,wood)
  box(0,2.5,.27,w+.38,.17,1.72,red)
  board(2.24,.51,w-.08,text)
  for(const x of [-.58,.43]){
   pole(x,1.2,.74,.19,.3,cream)
   pole(x,1.36,.74,.21,.04,ink)
  }
 }
 function display(key,distance,make,side=0,batchNext=false){
  const {x,z,yaw}=byWalk[key]
  facade(x+sin(yaw)*distance+cos(yaw)*side,z-cos(yaw)*distance+sin(yaw)*side,-yaw,make)
  if(!batchNext)end()
 }
 if(!d){
  // Continue the level passenger deck to the gangway.
  box(-92,-.16,-78,16,.37,7.94,copper,0,wood)
  // A covered walk over the existing northern finger pier.
  facade(-72,-78,PI/2,()=>{
   box(0,-.16,-3,7.94,.37,19,copper,0,wood)
   for(let z=-11;z<=5;z+=4)for(const x of [-3.5,3.5]){
    box(x,2.52,z,.21,5,.23,ink)
    box(x,4.59,z,.69,.44,.4,pine)
    box(x,.44,z,.42,.88,.41,ink)
   }
   for(const k of [-1,1])quad([0,6.1,6],[k*4.35,4.9,6],[k*4.35,4.9,-12],[0,6.1,-12],pine)
   box(0,4.6,5,8,.74,.23,ink)
   board(4.6,5.13,4.1,'STEAMER HALL')
   for(const x of [-2.43,2.43]){
    box(x,.51,2,2,1,4,copper,0,wood)
    for(let i=0;i<5;i++)box(x,1.14,.51+i*.68,1.7,.29,.62,i%2?red:gold)
   }
   // The boarding channel through Steamer Hall is open in ship season.
   for(const k of [-1,1])box(k*2.56,1.25,-9,2.18,2.5,.3,pine)
   if(!f.ships)for(let i=0;i<10;i++)box(0,.15+i*.23,-8.8,6.98,.16,.08,0x6b8383)
   board(2.92,-8.8,6,'GULL & PENNANT')
   sign(-2.54,1.6,-8.73,2.06,.5,f.ships?'COASTAL  /  06 – 12':'SEE YOU IN MAY','#8a382a','#ffeac0',true)
  })
  end()
  display('clock',4.45,()=>{
   box(0,1.43,0,.24,2.86,.24,pine)
   box(0,.32,0,.73,.64,.63,ink)
   box(0,2.8,0,1.7,1.7,.33,pine)
   // Clock face in the local XY plane.
   for(let i=0;i<24;i++){
    const a=i*PI/12,b=a+PI/12
    quad([0,2.8,.21],[.79*sin(a),2.8+.79*cos(a),.21],[.79*sin(b),2.8+.79*cos(b),.21],[0,2.8,.21],cream,1)
    if(i%2===0)box(sin(a)*.65,2.8+cos(a)*.65,.23,.072,.072,.03,ink)
   }
   board(1.53,.19,2.15,'HARBORMASTER')
  })
  display('clock',4.2,()=>counter('HALYARD’S'),3.2)
  display('market',2.45,()=>bills('BUSKER BOARD',2),-1.1)
  display('exchange',1.42,()=>{
   shelf()
   for(const x of [-.42,.42]){
    box(x,1.35,0,.72,.7,.17,x>0?red:pine)
    for(let i=-5;i<=5;i++)box(x,1.35+i*.05,.1,.1*Math.sqrt(31-i*i),.054,.015,ink)
    box(x,1.35,.12,.16,.16,.02,gold)
   }
   board(.77,.36,1.8,'SECOND TIDE')
  },-.95)
  display('green',5.5,()=>{counter('PIER COFFEE');ad('green',.66,.49,2.15)},-3.95)
  display('green',6,()=>{
   box(0,.14,0,3.4,.28,2.8,copper,0,wood)
   for(const x of [-1.55,1.55])for(const z of [-1.2,1.2])box(x,1.61,z,.12,3,.12,cream)
   box(0,3.14,0,3.86,.26,3.2,red)
   box(0,3.39,0,3,.25,2.4,pine)
   if(f.lights||f.festival===2){
    for(let i=0;i<13;i++){
     const h=.15+.42*sin(i*PI/12),x=-1.5+i*.25
     box(x,3-h/2,1.34,.035,h,.035,ink)
     box(x,2.91-h,1.34,.16,.21,.16,i%3?gold:red,1)
    }
   }
   if(f.festival===1)for(let i=0;i<5;i++)box(-.8+i*.4,.035,2.1,.4,.04,1.2,i%2?gold:red)
  })
  display('debate',2,()=>bills('TERMINAL YARD'),.9)
  display('music',2.05,()=>{
   bills('STAY LOUD',3)
   for(let i=0;i<8;i++)box(-.81+i*.23,1.03,.1,.16,.036*(1+i%4),.04,red,1)
  },-4.15)
  display('arcade',1.43,()=>{
   for(const x of [-.94,.94]){
    box(x,1.24,0,.09,2.48,.09,copper)
    pole(x,1.94,.22,.31,.5,gold,1)
    pole(x,2.21,.22,.4,.05,ink)
   }
   box(0,1.56,0,1.89,.47,.09,ink)
   board(1.56,.06,1.8,'LANTERN ROOM','#52202b')
  },-4.15)
  display('porch',1.78,()=>{
   for(const x of [-17,15])for(const z of [-2,-4,-6]){
    pole(x,.5,z,.21,1,red)
    pole(x,.87,z,.22,.1,cream)
   }
   shelf();books()
   for(const k of [-1,1])box(k*.85,1.37,0,.1,.75,.57,pine)
   box(0,1.75,0,2,.13,.93,red)
   board(.77,.35,1.66,'TAKE A BOOK')
  },-.9)
  display('hotel',1.45,()=>{
   for(const x of [-.76,.76])box(x,.84,0,.08,1.68,.11,copper)
   box(0,1.56,0,2,1.54,.08,gold)
   box(0,1.56,.05,1.88,1.42,.04,0x88a9ad)
   for(const [x,h] of [[-.5,1.93],[.16,2.16],[.51,1.81]]){
    quad([x-.42,1.31,.08],[x-.03,h,.08],[x+.02,h,.08],[x+.42,1.31,.08],cream)
   }
   box(0,1.27,.11,1.88,.12,.04,pine)
   board(1.03,.09,1.82,'MONTANE  /  1909')
  },-.96)
  display('stacks',1.18,()=>{shelf();books();board(.77,.35,1.74,'RAIN LOANS')})
  display('eastbank',2.4,()=>{bills('NIGHT MARKET',3);ad('eastbank',1.18,.13,1.97)},1)
  display('basin',4,()=>{shelf();for(let i=0;i<6;i++)pole(0,1.06+i*.078,0,.67,.071,i%2?gold:copper)
   board(.73,.36,2.1,'BASIN ROPEWORKS')})
 }
 if(d===2){
  display('scale',2.1,()=>{
   shelf();box(0,1.17,0,.6,.33,.45,red);box(0,1.38,0,.93,.09,.49,cream)
   for(let j=0;j<4;j++)box(0,1.53+j*.065,0,.88,.049,.45,copper)
   board(.77,.36,1.86,'WET WEIGHT')
  })
  display('berry',5,()=>{bills('PICKING CLOCK',f.festival===3?0:4)
   if(f.festival===3)for(let i=0;i<3;i++)box(1.5,.19+i*.4,0,1,.36,.78,copper,0,wood)})
 }
 if(d===3){
  display('supper',3.15,()=>{
   shelf(4)
   for(let i=-2;i<=2;i++){
    pole(i*.76,1.03,0,.43,.045,cream)
    if(f.harvest)pole(i*.76,1.15,0,.19,.19,i%2?gold:red)
   }
   board(.73,.35,2.35,'PACKHOUSE SUPPER')
  })
  display('cream',2.45,()=>{shelf();ad('cream',.78,.36,1.8);for(const x of [-.51,0,.51])pole(x,1.13,0,.44,.25,gold)})
 }
 if(d===4){
  display('iceprint',3.4,()=>{
   box(0,.69,0,.15,1.38,.16,copper)
   box(0,1.37,0,1.7,.15,.15,pine)
   for(const k of [-1,1])box(k*.8,1.84,0,.1,.88,.1,pine)
   box(0,2.3,0,1.7,.1,.15,pine)
   box(.71,1.46,.09,.094,.1,.11,gold,1)
   board(1.21,.1,2.2,'LODGE   /   1909')
   ad('iceprint',2.3,.1,1.96)
  },-.88)
  display('gauge',3.7,()=>{
   box(0,1.13,0,.29,2.1,.09,cream)
   for(let j=0;j<17;j++)box(-.08,.28+j*.1,.05,j%5?.125:.27,.04,.03,j%5?ink:red)
  },-2.05)
 }
 if(d===5){
  display('salt',4,()=>{
   shelf(3)
   for(let i=-1;i<2;i++){
    box(i,1.09,0,.94,.17,.62,ink)
    box(i,1.19,0,.87,.08,.56,s.weather===2?cream:red)
   }
   board(.75,.35,2.24,'FAMILY SALT')
  },0,true) // Both Salt Gardens stalls share a single mesh.
  display('salt',4,()=>{
   shelf(2.38)
   board(.75,.35,2.27,'ELLIS ANTIQUES')
   box(-.73,1.36,0,.54,.72,.19,gold)
   sign(-.73,1.59,.102,.5,.14,'LOOPS','#274940','#fff0bf')
   for(const k of [-1,1]){
    box(k*.29,1.31,0,.14,.16,.12,red)
    box(k*.084,1.32,.26,.035,.117,.035,cream)
   }
   pole(0,1.31,0,.51,.47,copper)
   box(0,1.32,.23,.37,.24,.06,ink)
   pole(0,1.67,0,.028,.23,pine)
   pole(0,1.79,0,.092,.08,gold)
   box(.77,1.17,0,.55,.32,.4,red)
   sign(.77,1.2,.207,.48,.119,'POSTCARDS','#812817','#ffe6af')
  },3.1)
  display('wings',4,()=>{bills('FLIGHTSEEING');ad('wings',1.18,.13,1.97)},1.41)
 }
 if(d===6){
  display('tin',3,()=>{
   shelf()
   for(let j=0;j<3;j++)for(let i=j;i<5-j;i++){
    pole((i-2)*.3,1.16+j*.33,0,.28,.32,cream)
    pole((i-2)*.3,1.16+j*.33,0,.29,.19,red)
   }
   board(.74,.35,2,'SECOND BELL')
  })
  display('lift',4,()=>{shelf();ad('lift',.76,.36,1.88);for(let i=0;i<6;i++)box(i*.26-.65,1.08,0,.18,.1,.39,gold)},1.5)
 }
 if(d===7){
  display('chair',3.8,()=>{
   for(const x of [-.4,.4])for(const z of [-.32,.32])box(x,.31,z,.08,.6,.08,copper)
   box(0,.6,0,1,.1,.83,copper)
   box(0,1,-.36,1,.8,.12,pine)
   for(const k of [-1,1])quad([0,.93,-.21],[k*.38,.68,-.21],[k*.38,.68,.25],[0,.93,.25],cream)
   board(1.23,-.27,1,'READING')
  })
  display('light',3.6,()=>{bills('FLASH COUNT',3);ad('light',1.18,.13,1.97)},2)
 }
}

// Reuse the valley game, rotating its 26,83 centre onto the filtered
// section of Willow St. The same transform applies to hands and puck.
export function eveningKit({box,end}){
 for(const z of [-1,1])box(0,.6,z,.07,1.2,.07,red)
 box(0,1.2,0,.07,.07,2.07,red)
 for(let i=-6;i<=6;i++)box(.47,.56,i*.15,.02,1.12,.025,cream)
 for(let i=0;i<6;i++)box(.47,.1+i*.19,0,.02,.02,1.95,cream)
 const net=end(0,0,0,0,false)
 for(const z of [-1,1])box(0,1.3,z,.064,2.6,.064,ink)
 box(0,2.54,0,1.9,.13,2.46,red)
 box(0,.54,0,1.35,1.08,2,copper)
 for(let i=0;i<5;i++){
  box(0,1.15,-.8+i*.4,1.14,.15,.37,i%2?pine:gold)
  box(.7,2.33,-.8+i*.4,.09,.19,.15,cream,1)
 }
 return {net,stall:end(0,0,0,0,false)}
}
function evenings(m,t,pos,actors,push){
 if(m>=960&&m<1260&&Math.hypot(pos.x-28,pos.z)<42){
  for(const k of [-1,1])push(actors.evening.net,28+k*10.75,.03,0,k<0?PI:0)
  quietActors({t,minute:m,life:{filtered:true},hockey:actors.hockey,
   push:(mesh,x,y,z,a)=>push(mesh,z-55,y,26-x,a+PI/2),
   walk:(i,x,z,a,walking,speed)=>{
    const u=t*5.1*speed+i
    childAt(actors.residents,push,i,z-55,.04,26-x,a+PI/2,walking?sin(u):0,walking?cos(u):0)
   }})
 }
 if(m>=1020&&m<1380&&Math.hypot(pos.x-97,pos.z+29)<55)
  for(const z of [-32,-27,-24])push(actors.evening.stall,95.35,.04,z)
}

// One shared actor in the outer water, clear of public slips. The bow tapers
// above the waterline. Continuous ribbons stand in for individual balconies.
export function liner({box,pole,quad,end}){
 const white=0xece4d4
 for(const side of [-1,1]){
  for(const [a,b,x,y] of [[-57,-46,6,11],[-46,41,11,11],[41,64,11,0]]){
   quad([side*x,8,a],[side*y,8,b],[side*y*.88,-1,b-3],[side*x*.88,-1,a-3],ink)
   quad([side*x,8,a],[0,8,a],[0,8,b],[side*y,8,b],white)
  }
  for(let i=0;i<6;i++)box(10.17*side,11,-37+i*13,1.65,1.82,9.24,0xe37b32)
 }
 box(0,3,-58.5,12,10,3,ink)
 for(let i=0;i<8;i++){
  const length=98-Math.max(0,i-4)*7,z=-5+Math.max(0,i-4)*1.8
  box(0,9.42+i*2.83,z,19.8,2.85,length,white)
  box(0,9.87+i*2.83,z,20,1.18,length+.13,i===7?pine:0x45657b)
 }
 box(0,29.8,35,24,2.4,8,white)
 box(0,30.11,35,24.2,1.34,8.2,pine)
 box(0,33,-19,8,7.5,11,red)
 box(0,36.7,-19,8.2,1.25,11.2,ink)
 pole(0,34,24,.42,12,white)
 for(const z of [-32,1,13])pole(0,32,z,5,3,white)
 return end(0,0,0,0,false)
}
export function streetMoment(s,d,t,pos,actors,push,dress,legs){
 // Both hands use the same small mesh. Only submit them at reading distance.
 if(!d&&Math.hypot(pos.x+63.45,pos.z+6)<24){
  for(const [a,n] of [[s.minute*PI/30,10],[s.minute*PI/360,6]])
   for(let i=0;i<=n;i++)push(actors.clockPin,-63.18,2.8+.055*i*cos(a),-6-.055*i*sin(a))
 }
 if(!d)evenings(s.minute,t,pos,actors,push)
 const visit=callAt(s,d),f=season(s),m=s.minute
 if(visit&&d===7){
  const [x,y,z]=[-237,-1.1,146-(m-1110)*4]
  push(actors.liner,x,y+.11*sin(t*.6),z,PI)
 }
 let key=null
 if(!d){
  if(m>=1020&&m<1380)key='eastbank'
  if([1,2,4,6].includes(f.festival)&&m>= (f.lights||f.festival===4?970:660)&&m<1260)key='green'
  if(Math.abs(pos.x-97)<20&&m>=1020&&m<1380)key='eastbank'
 }
 if(d===6&&s.region.industry.job)key='lift'
 if(!key)return
 const {x,z,yaw}=byWalk[key]
 if(Math.hypot(pos.x-x,pos.z-z)>56)return
 for(let i=0;i<6;i++){
  const row=Math.floor(i/3)
  let side=(i%3-1)*1.43,back=2.38+row*1.42
  if(key==='green'){side=(i%3-1)*.83;back=-5.48-row*1.1}
  if(key==='eastbank'){side=[3,-2,-5][i%3];back=row*.83}
  const u=x+cos(yaw)*side-sin(yaw)*back,v=z+sin(yaw)*side+cos(yaw)*back
  if(Math.hypot(pos.x-u,pos.z-v)<1.5)continue
  const j=(i*5+1)%33,a=actors.people[j],angle=(key==='green'?0:PI)-yaw+.17*sin(i+t*.43)
  const height=key==='green'?.28:.075
  dress(a,j,m,s.weather===0||s.weather===3,true,push,u,height,v,angle)
  legs(a,true,push,u,height,v,angle,0,false)
 }
}
