import {storeFrame} from './groceries.js'

const {PI}=Math
// Arrivals and departures are in civic minutes. Lunches are staggered so
// both airlines never leave the check-in hall at the same time.
const terminal={
 island:{x:-48.7,z:-145.12,a:0,view:[-49.9,-141.7],label:'Island Air check-in',work:'Checking floatplane tickets',task:'notes',start:370,lunch:660,end:920},
 ellis:{x:-43.3,z:-145.12,a:0,view:[-44.5,-141.7],label:'Ellis Air check-in',work:'Issuing boarding passes',task:'notes',start:465,lunch:730,end:1030},
 coffee:{x:-55,z:-156.31,a:PI,view:[-53.7,-159.7],label:'Tidepool Coffee',work:'Serving coffee',task:'serve',start:350,lunch:620,end:900},
 bags:{x:-23.8,z:-143,a:PI/2,view:[-25.7,-140.8],label:'Baggage claim',work:'Collecting unclaimed bags',task:'bags',start:420,lunch:695,end:990},
 maintenance:{x:-16.98,z:-154,a:PI/2,view:[-19.1,-152.1],label:'Observation lift',work:'Servicing the lift controls',task:'repair',start:475,lunch:765,end:1020}
}
const warehouse={
 checkout:{work:'Scanning groceries',task:'scan',start:480,lunch:735,end:1050},
 stock:{work:'Restocking bulk goods',task:'pack',start:420,lunch:675,end:990},
 produce:{work:'Sorting fresh produce',task:'pack',start:530,lunch:795,end:1100}
}
export function servicePost(s,p){
 if(!p?.post||p.status!=='housed'||p.age<18||p.age>=66)return
 const job=terminal[p.post]
 if(job){
  const {x,z,a,view:[cx,cz]}=job
  return {...job,seat:{x,z,a,camera:{x:cx,z:cz},counter:true,walk:0,y:.11},
   outside:{x:-46,z:-128},meal:{x:-54,z:-161}}
 }
 const list=s.region.plots[p.d],site=list.findIndex(q=>q.costco&&q.style===16)
 if(site<0)return
 const q=list[site],{point,front,side,a}=storeFrame(q)
 const at=(u,v)=>{const [x,z]=point(u,v);return {x,z}}
 const post=(u,v,angle,cx,cz)=>({...at(u,v),a:a+angle,camera:at(cx,cz),counter:true,walk:0,y:.11})
 const till=side*.56,bin=-side*.63
 const seat=p.post==='checkout'?post(till,front-2.3,0,till+2.34,front-.56):
  p.post==='produce'?post(bin+2.04,front-1.27,-PI/2,bin+4.18,front-.55):
  post(side*.2-1.39,0,PI/2,0,2.6)
 return {...warehouse[p.post],site,seat,label:q.customName||'Costco Wholesale',
  outside:at(-side*.76,front+1),meal:at(side*.7,front+1)}
}

export function serviceDay(s,p,home,job){
 const {d}=p,{seat,site,start,lunch,end}=job
 const work={d,x:seat.x,z:seat.z,label:job.label}
 let here=home
 const day=[{t:0,to:home,label:'At home',how:'private'}]
 function walk(t,to,duration,label,extra){
  day.push({t,to:here,label:'Walking to '+to.label,how:'walk'},
   {t:t+duration,to,label,how:'stay',...extra})
  here=to
 }
 const duty={task:job.task,seat,site}
 walk(start-15,work,15,job.work,duty)
 if(p.age>=21&&(p.post==='stock'||p.post==='bags')&&s.day%3===0){
  const outside={...job.outside,d,label:site==null?'Terminal forecourt':'Outside '+job.label}
  walk(start+150,outside,4,'Cigarette break',{task:'smoke'})
  walk(start+161,work,4,job.work,duty)
 }
 walk(lunch,{...job.meal,d,label:site==null?'Tidepool Coffee':'Under the Costco canopy'},5,'Lunch break',{task:'lunch'})
 walk(lunch+45,work,5,job.work,duty)
 walk(end,home,15,'Home for the evening',{how:'private'})
 return day
}
