import {exitsFor} from './highways.js'
import {season} from './seasons.js'

// A district's daily road conditions are fixed for previews and time skips.
// Winter cold affects the uplands most. Heavy rain sometimes floods low approaches.
const conditions=[
 ['November rain',1,.96,1.04],['Low cloud',1,1,1],['Clear roads',1,1,1],
 ['Heavy rain',1.17,.91,1.15],['Snow',1.29,.78,1.24],
 ['Ice on the roads',1.41,.71,1.33],['Flooded approaches',1.52,.86,1.48]
].map(([label,delay,range,wear])=>({label,delay,range,wear}))
export function roadWeather(s,d=0){
 if(d>=6)return conditions[2]
 if(d===1)d=0
 const weather=s.weather??2,day=s.day||0
 if(weather===3&&(d===0||d===4||d===5)&&(day+d)%3===0)return conditions[6]
 if(weather===4){
  const month=season(s).month
  if((month===12||month<3)&&(d===4||(day+d)%3===0))return conditions[5]
 }
 return conditions[weather]||conditions[2]
}

// Noise and pollution are relative game indices. The base corridor runs
// through x=0, while a highway exit concentrates additional traffic locally.
const districts=[0,2,3,4,5]
const id=d=>d===1?0:d
const protectedRoad=(s,d)=>s.region?.life?.[id(d)]?.soundWall===true
const screenPrice=118
const score=v=>Math.max(0,Math.min(100,Math.round(v)))
const quiet={noise:0,exhaust:0,tires:0,rent:0}
function shielding(s,d,x,z,p){
 let cover=p?.trees||0
 const plants=d?s.region?.plots?.[d]:s.gardens
 for(const q of plants||[]){
  if(q.style!==10||!q.health||q.species>2)continue
  if(Math.abs(q.x-x)>=22||Math.abs(q.z-z)>=22)continue
  const distance=Math.hypot(q.x-x,q.z-z)
  if(distance<22)cover+=(1-distance/22)*q.health/100*(.5+(q.growth||0)/100)
 }
 return Math.min(.32,.047*cover)
}

export function roadExposure(s,d,x,z,p){
 d=id(d)
 if(!districts.includes(d)||!Number.isFinite(x)||!Number.isFinite(z))return quiet
 const r=s.region||{}
 let exit=0
 for(const point of r.highways?exitsFor(r,d):[]){
  const distance=Math.hypot(x-point.x,z-point.z)
  if(distance>=85)continue
  const flow=point.age<0 ? .47 : .8+Math.min(90,point.age)/150
  exit+=flow*(1-distance/85)**2
 }
 const shortcut=d&&!r.life?.[d]?.filtered&&z>=59&&z<=110 ? .32/(1+Math.abs(x-26)/9) : 0
 const local=shortcut+(1+((r.roads??1)-1)*.38+(r.estates?.[d]||0)*.09)/(1+Math.abs(x)/23)
 const load=local+1.25*exit
 const green=shielding(s,d,x,z,p)
 const electric=(r.auto??1)/4
 const gas=(1-electric)*(1-(r.humanEV?.[d]??20)/100)
 const noise=(local*32+exit*54)*(1-green)*(protectedRoad(s,d) ? .51 : 1)
 // EVs have no exhaust, but still shed tire material. Acoustic screens
 // only damp sound. Trees also intercept part of the tire/exhaust load.
 const exhaust=score(load*gas*55*(1-green))
 const tires=score(load*24*(1-green))
 const rent=exit?Math.round(Math.min(155,noise*2.05)*Math.min(1,exit*3)):0
 return {noise:score(noise),exhaust,tires,rent}
}

// Concentrated traffic deters a share of nearby walk-in customers.
// Typical mixed streets stay below the threshold. These are game scores.
export const footfallLoss=({exhaust,tires})=>Math.min(24,Math.max(0,Math.round((exhaust+tires-38)/6)))

function schoolGate(s,d){
 const site=roadExposure(s,d,d?-18.47:19,d?82:35)
 const queue=d&&!s.region?.life?.[d]?.crossing?1.18:1
 return {noise:score(site.noise*queue),exhaust:score(site.exhaust*queue),tires:score(site.tires*queue)}
}
export function roadStress(s,d){
 // The school loop and housing along Main Street represent the local impact
 // on public services. The town's crosswalk project clears school queues.
 if(d>=6)return quiet
 d=id(d)
 const school=schoolGate(s,d)
 const main=roadExposure(s,d,15,d?-21:-65)
 return {noise:school.noise,exhaust:score((school.exhaust+main.exhaust)/2),tires:score((school.tires+main.tires)/2)}
}

export function roadSound(s,d,x,z){
 const {noise}=roadExposure(s,d,x,z)
 return Math.min(.22,noise*.00265)
}

function localMaintenance(s,d){
 const {wear}=roadWeather(s,d)
 const open=s.region?.highways?exitsFor(s.region,d).filter(e=>e.age>=0).length:0
 return Math.round((wear-1)*(3+open*2))+(protectedRoad(s,d)?1:0)
}
export function roadMaintenance(s){
 return districts.reduce((total,d)=>total+localMaintenance(s,d),0)
}
export function toggleBarrier(s,d){
 d=id(d)
 const life=s.region?.life?.[d]
 if(!life||!districts.includes(d))return 'No mainland road here.'
 if(protectedRoad(s,d)){
  delete life.soundWall
  return 'Sound walls removed.'
 }
 if(s.cash<screenPrice)return 'Insufficient funds for sound walls.'
 s.cash-=screenPrice
 life.soundWall=true
 return 'Sound walls installed on the town approaches.'
}

export function barrierScene(s,d,{box,facade,block,end}){
 if(d>=6||!protectedRoad(s,d))return
 // Short runs along the approach shoulders, beyond the last crossing.
 for(const z of id(d)?[122]:[-116,66])for(const side of [-1,1]){
  const x=side*5.27
  facade(x,z,Math.PI/2,()=>{
   box(0,.24,0,14,.48,.44,0x919893)
   for(let j=-3;j<=3;j++){
    box(j*2,1.29,0,1.96,1.78,.19,0x465c58)
    for(let i=0;i<4;i++)box(j*2,.68+i*.37,0,1.87,.25,.23,i%2?0xae7758:0x93694e)
    box(j*2-1,1.21,0,.11,2.4,.31,0x334846)
   }
   box(7,1.21,0,.11,2.4,.31,0x334846)
   box(0,2.4,0,14.16,.13,.32,0x304645)
  })
  block?.(x,z,.22,7,2.47)
  end()
 }
}

export function environmentPanel(s,d,{coords,address,row,btn,money}){
 d=id(d)
 if(!districts.includes(d))return '<p>The islands have no highway approaches.</p>'
 const weather=roadWeather(s,d),wall=protectedRoad(s,d)
 const sites=d?s.region.plots[d]:s.lots
 const list=[]
 for(const [i,p] of sites.entries()){
  if(p.style>3&&p.style!==7&&p.style!==8&&p.style!==9&&p.style<15)continue
  if(d&&p.style===9)continue
  const {x,z}=d?p:coords[i]
  const home=p.style<4||p.style===7
  const shop=p.tenants?.some(b=>b&&!b.opening)
  list.push({name:address(d,i),home,shop,...roadExposure(s,d,x,z,p)})
 }
 if(d)list.push({name:'School gate',home:false,...schoolGate(s,d)})
 list.sort((a,b)=>b.exhaust+b.tires+b.noise-a.exhaust-a.tires-a.noise)
 const line=site=>'<article class="report"><b>'+site.name+'</b>'+
  row('Exhaust · tire dust · noise',[site.exhaust,site.tires,site.noise].join(' · '))+
  (site.shop&&footfallLoss(site)?row('Local customer effect','−'+footfallLoss(site)+'%'):'')+
  (site.home&&site.rent?row('Asking rent effect','−$'+site.rent+'/mo'):'')+'</article>'
 return '<small>Driving today</small>'+
 row(weather.label,'+'+Math.round((weather.delay-1)*100)+'% travel time')+
 row('EV range',Math.round(weather.range*100)+'%')+
 row('Road care & walls',money(localMaintenance(s,d))+' / day')+
 '<p>Heavy rain can flood low approaches. Snow and ice slow cars and reduce battery range.</p>'+
 '<small>Noise protection</small>'+
 row('Approach sound walls',wall?'Installed':'None')+
 btn('soundWall',wall?'Remove sound walls':'Build sound walls · '+money(screenPrice),'action')+
 '<p>Walls cost $1k a day and roughly halve traffic noise. Plant trees beside a building to reduce both noise and pollution.</p>'+
 '<small>Road exposure by address</small>'+
 '<p>Higher scores mean more exposure, up to 100. EVs still produce tire dust. Pollution can deter local customers. Noise near highway exits lowers asking rents.</p>'+
 list.slice(0,3).map(line).join('')+
 (list.length>3?'<details><summary>All other addresses · '+(list.length-3)+'</summary>'+list.slice(3).map(line).join('')+'</details>':'')+
 btn('nursery','Plant a roadside tree','action')
}
