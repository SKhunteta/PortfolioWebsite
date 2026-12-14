import {permitFee} from './parking.js'
import {roadWeather} from './roadEnvironment.js'

// The model index is part of the save. Costs are household dollars. Dimensions
// include mirrors, and the fuel rates are per kilometre in calm weather.
export const models=[
 ['Compact',3.83,1.84,1.45,16200,79,.115,.033,310],
 ['Sedan',4.51,2.04,1.52,23900,94,.151,.042,395],
 ['SUV',4.76,2.12,1.84,34300,127,.196,.059,425],
 ['Pickup',5.22,2.18,1.88,39100,132,.224,.072,385],
 ['Electric van',5.08,2.14,2.12,41600,125,0,.063,335],
 ['Luxury',4.88,2.09,1.47,63500,208,.186,.052,460]
].map(([name,length,width,height,price,insurance,gas,electric,range])=>({name,length,width,height,price,insurance,gas,electric,range}))
export const modelOf=c=>Number.isInteger(c?.model)&&models[c.model]||models[1]
export function fitsBay(c,kind){
 const m=modelOf(c)
 if(kind==='lift')return m.height<=1.68&&m.length<=4.95
 if(kind==='curb')return m.length<=4.9
 if(kind==='underground')return m.height<=2&&m.length<=5.1
 return true
}
export function driveCost(c,km,weatherFactor=1){
 const m=modelOf(c)
 return Math.round(100*km*(c.ev?m.electric:m.gas)*weatherFactor)/100
}
export const isAvailable=c=>!c.repairDays
const hash=id=>Math.imul(id^0x8d17,2654435761)>>>0
const bounded=(n,max=1e6)=>Number.isFinite(n)&&n>=0&&n<=max?n:0
const payOf=p=>p?.h?.pay??(3900+hash(p?.id)%2800)
const freeIncome=p=>payOf(p)-(p?.h?.rent??0)
const price=c=>modelOf(c).price+(c.ev&&c.model!==4?3200:0)
export const carValue=c=>Math.round(price(c)*Math.max(.065,.88**(c.age/365)*.997**(c.km/1000)))
const finance=c=>c.age<1825?Math.round(price(c)*.016):0
const reserve=c=>Math.round(26+modelOf(c).price/1800+c.age/140)
const householdByCar=new WeakMap()
function byOwner(s){
 const fleet=s.vehicles
 if(!fleet)return
 let lookup=householdByCar.get(fleet)
 if(!lookup){
  lookup=new Map()
  for(const car of fleet.cars)if(car.owner!=null)lookup.set(car.owner,car)
  householdByCar.set(fleet,lookup)
 }
 return lookup
}
// Energy, short-stay fees and additional repair bills use a rolling 30-day
// estimate. The maintenance reserve covers scheduled routine service.
function expenses(s,c){
 return {insurance:modelOf(c).insurance,finance:finance(c),energy:Math.round(c.energy),
  parking:permitFee(s,c)+Math.round(c.visits),repairs:reserve(c)+Math.round(c.bills)}
}
function total(v){return v.insurance+v.finance+v.energy+v.parking+v.repairs}
export function transportCost(s,h){
 const index=byOwner(s)
 if(!index)return 0
 let cost=0
 for(let n=0;n<4;n++){
  const c=index.get(h.id*4+n)
  if(c)cost+=total(expenses(s,c))
 }
 return cost
}
export function carBudget(s,p){
 const b={pay:payOf(p),rent:p?.h?.rent??0,insurance:0,finance:0,energy:0,parking:0,repairs:0,cars:0}
 const index=byOwner(s)
 for(const id of p.members??[p.id]){
  const c=index?.get(id)
  if(!c)continue
  const costs=expenses(s,c)
  for(const key in costs)b[key]+=costs[key]
  b.cars++
 }
 b.total=total(b)
 b.disposable=b.pay-b.rent-b.total
 return b
}
const money=n=>(n<0?'−':'')+'$'+Math.abs(Math.round(n)).toLocaleString('en-US')
export function budgetRows(s,p,row){
 const b=carBudget(s,p)
 return '<hr><small>Monthly car costs · '+b.cars+' in household</small>'+
 (b.cars?row('Finance · insurance',money(b.finance)+' · '+money(b.insurance))+
 row('Fuel & charging',money(b.energy))+row('Parking & permits',money(b.parking))+
 row('Maintenance & repairs',money(b.repairs))+row('Total for cars',money(b.total)):'')+
 row(p.h?'After rent and cars':'Est. pay after cars',money(b.disposable))+
 (b.cars?'<p>Fuel, visitor parking and repair bills reflect recent driving. Loans run for five years. Cars can be shared when schedules allow.</p>':'')
}
export function vehicleRows(s,c,row){
 const m=modelOf(c),weather=roadWeather(s,c.d)
 return row(m.name+' · '+(c.age/365).toFixed(1)+' yr',Math.round(c.km).toLocaleString('en-US')+' km')+
 row('Resale value',money(carValue(c)))+
 (c.owner!==null?row('Monthly cost',money(total(expenses(s,c)))):'')+
 (c.ev?row('Range today',Math.round(m.range*weather.range)+' km'):'')+
 (c.repairDays?row('In workshop',c.repairDays+(c.repairDays===1?' day':' days')+' · '+money(c.lastBill)):row('Service wear',Math.min(100,Math.floor(c.wear*100/interval(c)))+'%'))+
 (!c.repairDays&&c.lastBill?row('Last repair',money(c.lastBill)):'')
}

export function canAfford(s,p,other,spot){
 // Avoid a second financed car if it would consume the household cushion.
 return freeIncome(p)*.32>=other+485+permitFee(s,spot)
}
function chooseModel(c,p,kind){
 const n=hash(c.id)%100
 const desired=n<19?0:n<49?1:n<70?2:n<84?3:n<94?c.ev?4:2:5
 for(const index of [desired,1,0]){
  const m=models[index]
  if(!fitsBay({model:index},kind))continue
  if(index===0||!p||freeIncome(p)*.265>=m.price*.016+m.insurance+120)return index
 }
 return 0
}
const interval=c=>11000+hash(c.id)%4000
export function retired(c){
 return c&&(c.age>=365*(14+hash(c.id)%5)||c.km>=235000)
}
export function registerCar(c,old,p,kind,initial){
 const previous=old?.id===c.id?old:null
 const known=Number.isInteger(previous?.model)&&!!models[previous.model]&&(c.ev||previous.model!==4)
 const model=known?previous.model:chooseModel(c,p,kind)
 // A legacy save receives the same used fleet each time it is opened.
 const age=known?Math.floor(bounded(previous.age,365*30)):initial||previous?hash(c.id)%3650:0
 const km=known?bounded(previous.km):age*(12+hash(c.id+1)%22)
 Object.assign(c,{model,age,km,
  wear:known?bounded(previous.wear):km%interval(c),bills:bounded(previous?.bills),
  repairDays:Math.floor(bounded(previous?.repairDays,7)),lastBill:bounded(previous?.lastBill),
  energy:known?bounded(previous.energy):driveCost({model,ev:c.ev},510),visits:bounded(previous?.visits)})
 return total(expensesForPurchase(c))
}
function expensesForPurchase(c){
 return {insurance:modelOf(c).insurance,finance:finance(c),energy:c.energy,parking:0,repairs:reserve(c)}
}
const round=n=>Math.round(n*100)/100
export function ageCars(s,plan){
 const fleet=s.vehicles
 if(!fleet||fleet.settled===s.day)return
 fleet.settled=s.day
 const weather=[]
 for(const c of fleet.cars){
  const w=weather[c.d]??=roadWeather(s,c.d)
  let km=0,fees=0
  if(isAvailable(c))for(const ride of plan?.cars?.get(c.id)??[]){
   km+=bounded(ride.km,2000)
   fees+=bounded(ride.fee,5000)
  }
  // Unbooked pods cover local dispatch shifts. A named booking replaces
  // this mileage, and a pod in the shop never travels on its repair day.
  if(!km&&c.owner===null&&isAvailable(c)){
   const service=34+hash(c.id+s.day)%37+8*(s.region.roads??1)
   km=round(service/w.delay)
  }
  c.age++
  c.km=round(c.km+km)
  c.energy=round(c.energy*29/30+driveCost(c,km,c.ev?1/w.range:1))
  c.visits=round(c.visits*29/30+fees)
  c.bills=round(c.bills*29/30)
  if(c.repairDays){c.repairDays--;continue}
  c.wear=round(c.wear+km*w.wear*(1+c.age/8000)+(c.age>3650?4:1))
  if(c.wear>=interval(c)){
   c.wear=0
   c.lastBill=Math.round((90+hash(c.id+c.age)%220+c.age/35)*modelOf(c).price/24500)
   c.bills+=c.lastBill
   c.repairDays=c.lastBill>=450?2:1
  }
 }
}
