// Market green. The trusses stay clear of the station walk and lift entrance.
const ink=0x253d3b,cream=0xf1e5ca,beam=0x97603d,bulb=0xffdf9b
const awnings=[0x8d412c,0x235d56,0x536b74,0xa5722c,0x495445]
const colors=[0xb4573f,0xd99341,0x849952,0xe4bc62,0x8c4850]
const {PI,sin,floor,min,max,hypot}=Math
function stall(a,x,z,index,label,open=true){
 const {box,quad,sign,wood,block}=a
 const hue=awnings[index%awnings.length]
 for(let k of [-1,1]){
  for(let u of [-1,1])box(x+1.89*k,1.27,z+u*1.09,.088,2.54,.088,beam)
  for(let j=0;j<9;j++){
   const left=x-2.16+j*.48,y=z+k*1.47,c=j%2?hue:cream
   quad([left,3.26,z],[left+.481,3.26,z],[left+.481,2.57,y],[left,2.57,y],c)
   quad([left,2.57,y],[left+.481,2.57,y],[left+.481,2.35,y],[left,2.35,y],c)
  }
  box(x,2.51,z+1.09*k,4.14,.09,.1,beam)
 }
 box(x,.48,z+.72,3.87,.91,1.04,cream,0,wood)
 box(x,.94,z+.72,4.01,.071,1.09,beam)
 if(open){
  box(x,2.43,z+.41,2.95,.042,.055,bulb,1)
  for(let n=-2;n<=2;n++){
   const cx=x+n*.737
   box(cx,1.05,z+.77,.699,.164,.87,0xc99862)
   box(cx,1.145,z+.77,.645,.077,.78,colors[(n+2+index)%5])
   for(let u of [-1,1])for(let k of [-1,1]){
    const p=cx+u*.14,q=z+.77+k*.19,c=colors[(n+index+2)%5]
    box(p,1.205,q,.259,.11,.302,c)
   }
  }
 }else{
  box(x,1.2,z+.74,3.94,.44,1.05,hue)
  for(let u of [-1,1])box(x+u*1.23,1.21,z+.74,.061,.47,1.1,ink)
 }
 sign(x,2.28,z+1.49,3.36,.49,label,'#173b38','#ffebc6',true)
 block(x,z+.69,1.94,.5)
}

const boothX=[-22,-27,-32,-37]
const openNow=a=>a.rail&&a.day%7===1&&a.minute>=960&&a.minute<1320
const setup=a=>a.rail&&a.day%7===1&&a.minute>=930&&a.minute<1350
const count=a=>openNow(a)?min(4,max(1,floor(+a.life.market||0))):0
const sailing=a=>a.id===5&&a.minute>=1020&&a.minute<1380
const clamp=x=>max(0,min(x,1))
const smooth=x=>x*x*(3-2*x)

// Accumulate time spent at the stalls rather than elapsed calendar time.
// Outside market hours the growers retain their pitches until next Friday.
export function marketTick(a){
 const l=a.life,active=openNow(a)
 if(Boolean(l.marketSetup)!==Boolean(setup(a))){l.marketSetup=Boolean(setup(a));a.dirty=true}
 if(Boolean(l.marketOpen)!==Boolean(active)){
  l.marketOpen=Boolean(active)
  a.dirty=true
 }
 if(!active)return
 const before=count(a)
 const demand=.7+Math.min(3,a.stage)*.11+.1*a.estates+.14*a.transit
 const dwell=l.tables?1.94:.79
 const exposure=a.wet>.4&&!l.tables ? .6 : 1
 l.market=min(4,max(1,+l.market||1)+a.dt*demand*dwell*exposure/105)
 if(before!==count(a))a.dirty=true
}

export function marketScene(a){
 const {box,flat,sign,block,facade,wood,table,landmark,paving,lamp,end,life}=a
 const n=count(a)
 if(setup(a)){
  landmark('Friday market',-23,13)
  const booths=n||min(4,max(1,floor(+life.market||0)))
  for(let i=0;i<booths;i++)stall(a,boothX[i],8.3,i,'F R I D A Y    /    G R O W E R S',n>0)
  end()
 }
 if(life.tables){
  for(let x of [-25,-31,-37]){
   table(x,16.5)
   block(x,16.5,1.19,.45)
  }
  end()
 }
 if(a.id!==5)return
 landmark('Island ferry',-105,-21)
 // Maritime ticket shelter on the north pier, left side clear for passengers.
 box(-109,3.15,-23,9.74,.21,4.2,ink)
 for(let k of [-1,1]){
  box(-109+k*4.6,1.57,-24.6,.14,3.13,.14,beam)
  box(-109+k*4.6,1.57,-21.34,.14,3.13,.14,beam)
  box(-109+k*2.4,2.98,-22.95,2.61,.056,.11,bulb,1)
 }
 box(-109,1.24,-24.6,8.89,2.48,.18,cream,0,wood)
 block(-109,-24.6,4.52,.12)
 sign(-109,2.49,-20.8,6.82,.76,'I S L A N D    F E R R Y','#16363a','#ffebc6')
 for(let i=0;i<8;i++)flat(-118+i*.63,.079,-21,.41,4.2,0xdba94e)
 end()
 if(!a.rail||!life.entry)return
 // The north lift joins the existing platform at its pier end.
 flat(-17.84,.033,-10,3.4,12.84,0xe5e2d7,5,paving,1,4)
 box(-15.71,3.8,-4.3,2.53,7.6,2.7,ink)
 block(-15.71,-4.3,1.27,1.35)
 box(-15.42,10.75,-4.22,4.46,.19,4.16,ink)
 for(let k of [-1,1]){
  box(-16.82,9.22,-4.28+k*1.67,.16,3.02,.16,beam)
  box(-15.75,10.56,-4.28+k*1.62,2.64,.086,.084,bulb,1)
 }
 facade(-17,-4.3,-PI/2,()=>{
  box(0,1.26,.023,1.95,2.49,.065,0x849896)
  box(0,1.26,.066,.036,2.49,.035,ink)
  sign(0,2.94,.067,2.45,.44,'P I E R    /    0 2','#16363a','#ffebc6')
 })
 lamp(-19.72,-13,3.81)
 end()
}

// Distances in world metres. Train doors close at second 10 of a 52 s cycle.
// Passengers use the same itinerary for their screen movement and their result.
function itinerary(short){
 const points=[[-118.5,-20],[-74,-20],[-23,-20],[-18.4,-16.8]]
 if(short)points.push([-18.4,-4.3],[-17.22,-4.3])
 else points.push([-18.4,5.73],[-13.81,5.73],[-13.81,8])
 const legs=[];let length=0
 for(let i=1;i<points.length;i++){
  const [x,z]=points[i-1],dx=points[i][0]-x,dz=points[i][1]-z,d=hypot(dx,dz)
  legs.push({x,z,dx,dz,d,heading:Math.atan2(dx,dz),start:length})
  length+=d
 }
 return {legs,length}
}
const main=itinerary(false),north=itinerary(true)
const depart=62,liftSeconds=1.16,runSpeed=4.36
const startTime=i=>31.74+i*.38
function transfer(a){
 const phase=a.t%52,short=!!a.life.entry,path=short?north:main
 // Draw in from the north, dwell at the berth, then round the breakwater.
 const offset=phase<31?-smooth(1-phase/31):smooth(clamp((phase-43)/9))
 a.ferry(-125.4-190*Math.abs(offset),-21+offset*345,0)
 if(!a.rail)return
 // The previous arrival may still be waiting when the next ferry berths.
 for(let batch=0;batch<3;batch++){
 const clock=phase+52*batch
 if(clock<31||clock>111)continue
 for(let i=0;i<4;i++){
  const elapsed=clock-startTime(i),distance=elapsed*runSpeed
  if(elapsed<0)continue
  if(distance<path.length){
   for(const l of path.legs){
    if(distance>=l.start+l.d)continue
    const q=(distance-l.start)/l.d,s=(i%2-.5)*.58
    a.walk(8+i,l.x+l.dx*q+s*l.dz/l.d,l.z+l.dz*q-s*l.dx/l.d,l.heading,true,1.9,.083)
    break
   }
   continue
  }
  let platformTime=elapsed-path.length/runSpeed-liftSeconds
  if(platformTime<0)continue
  const z=short?-4.3:8,success=startTime(i)+path.length/runSpeed+liftSeconds+1<depart
  if(success){
   // Step out of the lift, then board the first car.
   if(platformTime<1)a.walk(8+i,-15.37+2.48*platformTime,z+i*.51,PI/2,true,1.4,7.81)
  }else{
   // Missed it. Walk down the platform and wait for the following run.
   const waitZ=12+i*2.1
   const dz=min(waitZ-z,platformTime*1.58)
   const boarding=max(0,clock-105.4-i*.41)
   if(boarding<1.25)a.walk(8+i,-15.09+boarding*1.83,z+dz,dz===waitZ-z?PI/2:0,dz<waitZ-z||boarding>0,1,7.81)
  }
 }
 }
}

export function marketActors(a){
 if(sailing(a))transfer(a)
 const n=count(a)
 if(!n)return
 const phase=a.t%52
 for(let i=0;i<n;i++){
  // Vendors behind their counters. Shoppers leave the lift after train arrival.
  const x=boothX[i]
  a.walk(17+i,x+.35*sin(.6*a.t+i),8.04,0,false)
  let age=phase-2-i*1.28
  if(age<0)continue
  const travel=(-x-16.3)/1.38,stay=a.life.tables?15:5
  if(age<travel)a.walk(24+i,-16.3-1.38*age,11.55+i*.43,-PI/2)
  else if(age<travel+stay){
   const atTable=a.life.tables&&age>travel+6&&i<3
   if(atTable){
    const u=clamp((age-travel-6)/4)
    a.walk(24+i,x-(3+i)*u,11.28+4.44*u,-.68,u<1)
   }else a.walk(24+i,x,11.28,PI,false)
  }else{
   const u=age-travel-stay
   const startX=a.life.tables&&i<3?x-3-i:x,startZ=a.life.tables&&i<3?15.72:11.28
   const k=clamp(u/((-16.29-startX)/1.44))
   if(k<1)a.walk(24+i,startX+(-16.29-startX)*k,startZ+(11.71-startZ)*k,1.84)
  }
 }
}

export function marketInfo(a){
 const n=count(a),market=a.rail?n?n+(n===1?' grower':' growers')+' on the green until 22:00.':"Growers meet Friday trains, 16:00–22:00.":'Growers need a Friday train to reach the green.'
 let text=market
 if(a.rail&&n&&n<4)text+=a.life.tables?' Shoppers are staying for supper.':' Tables encourage longer visits.'
 if(a.id===5){
  text+=' Island ferry · 17:00–23:00.'
  if(a.rail){
   const duration=(a.life.entry?north:main).length/runSpeed+liftSeconds+1
   const available=depart-startTime(0)
   text+=' '+Math.round(duration)+' s via '+(a.life.entry?'pier':'main')+' lift, '+Math.round(available)+' s to board.'
  }
 }
 return text
}
