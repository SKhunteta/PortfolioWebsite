import {menuFor,service} from './restaurants.js'
import {roster} from './people.js'
import {bookRoom,bookseller} from './bookshop.js'
import {point} from './workplaces.js'
import {tableX,tableZ} from './venue.js'

// Keep commutes on the same civic day. Overnight kitchens have a separate
// early crew, with the venue's relief server covering the change of day.
export function kitchenShift(menu,n){
 const intervals=menu.start>menu.end?[[menu.start*60,1425],[15,menu.end*60]]:
  [[Math.max(15,menu.start*60),Math.min(1425,menu.end*60)]]
 const shifts=[]
 for(const [a,b] of intervals){
  const count=Math.ceil((b-a)/480)
  for(let j=0;j<count;j++)shifts.push({
   start:a+Math.floor((b-a)*j/count),finish:a+Math.floor((b-a)*(j+1)/count)
  })
 }
 return shifts[n%shifts.length]
}

// Share two tables and one service counter, including rotated stalls.
// Back-of-house staff use their kitchen's post when the player follows them.
export function serviceSeat(p,coord,b){
 const r=bookRoom(p,coord)
 if(bookseller(p,coord?0:1))return
 const menus=p.tenants.filter(q=>q&&!q.opening&&menuFor(q))
 const slot=menus.indexOf(b),u=((slot+.5)/menus.length-.5)*r.w*.5
 return {...point(r,u,-1.62-.48/r.sz),a:r.angle,y:r.y,walk:0,room:r,counter:true,
  camera:point(r,u,.85/r.sz),post:slot}
}
export function guestSeat(p,coord,chair){
 if(bookseller(p,coord?0:1))return
 const r=bookRoom(p,coord),side=chair%2?1:-1,k=chair<2?-1:1
 const u=k*tableX(r.w)+side*.75/r.sx,v=tableZ(r.d)
 return {...point(r,u,v),a:r.angle-side*Math.PI/2,y:r.y,walk:0,room:r,counter:true,
  camera:point(r,k*tableX(r.w)*.25,v-1.65/r.sz),chair,mobile:true}
}

// Reserve a few real visits per address. These are examples drawn from
// existing demand, never extra receipts. Rotate the diners each day.
const cache=new WeakMap()
export function diningDay(s,d){
 const people=roster(s)
 let memo=cache.get(s)
 if(!memo||memo.day!==s.day||memo.people!==people||memo.revision!==s.economy?.revision){
  memo={day:s.day,people,revision:s.economy?.revision,towns:[]}
  cache.set(s,memo)
 }
 if(memo.towns[d])return memo.towns[d]
 const guests=new Map(),bySite=new Map(),stock=d?s.region.plots[d]:s.lots
 const today=memo.towns[d]={guests,bySite}
 if(!people||!stock.some(p=>p.tenants?.some(menuFor)))return today
 const workers=new Set()
 for(const p of stock)for(const b of p.tenants||[])if(menuFor(b))for(const id of b.staff)workers.add(id)
 const pool=[...people.values()].filter(p=>p.d===d&&p.status==='housed'&&p.house==null&&p.age>=18&&
  p.role<0&&!p.forestry&&p.h?.commuteFrom==null&&!workers.has(p.id)&&!['Teacher','University student'].includes(p.job))
 let cursor=s.day*13
 stock.forEach((p,i)=>{
  const kitchens=p.tenants?.filter(b=>b&&!b.opening&&menuFor(b))
  if(!kitchens?.length)return
  const bookings=[]
  bySite.set(i,bookings)
  for(const [time,meal] of [[735,'Lunch'],[1145,'Dinner'],[1365,'Late bite']]){
   let chair=0
   for(const b of kitchens){
    const r=menuFor(b)
    if(!service(r,time)||!service(r,time+35)||guests.size===pool.length)continue
    const guest=pool[cursor++%pool.length]
    const visit={id:guest.id,b,i,time,meal,chair:chair++}
    bookings.push(visit)
    guests.set(guest.id,visit)
   }
  }
 })
 return today
}
