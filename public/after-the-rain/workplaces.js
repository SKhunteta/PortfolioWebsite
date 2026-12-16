import {menuFor} from './restaurants.js'
import {groundCount,upper,sectors,active,frontage,signs} from './premises.js'
import {bookseller,bookRoom,bookWalls,spruce} from './bookshop.js'
import {gardenAt,gardenSites} from './gardenSites.js'

const {sin,cos,PI}=Math
export const ellisOffice={x:-26,z:-40,w:7.6,d:7.6,angle:PI/2,sx:1,sz:1,y:.065,name:'Ellis Port Office'}
export const office=p=>p.style<4&&p.layout===4
// The room follows the actual operator. A bakery shares the coffee facade,
// and a vacant storefront can retain the previous tenant's shop number.
export function venueType(p,d){
 if(!frontage(p,d)||office(p)||bookseller(p,d))return
 const b=p.tenants?.[0]
 const primary=active(b)&&({0:'cafe',5:'bar',28:'bar',35:'bar'})[b.k]
 if(primary)return primary
 if(active(b)&&menuFor(b)?.taproom)return 'taproom'
 if(p.tenants?.some(b=>active(b)&&menuFor(b)))return 'restaurant'
 if(!signs(p).length)return p.shop===6?'bar':p.shop===0?'cafe':undefined
}
// Access follows the ground-floor occupants at every address. Upstairs office
// tenants do not open a vacant shop, and an occupied second bay stays usable.
export const openShop=(p,_i,d=0)=>frontage(p,d)&&
 (!signs(p).length||p.tenants?.slice(0,groundCount(p)).some(active))

export function shopWalls(r){
 const {w,d}=r
 return bookWalls(r,[[0,-1,w*.3,.62],[0,.6-d/2,w/2,.55]])
}

export function shopEntry(p,coord){
 const r=bookRoom(p,coord)
 if(p.plan?.ground){
  const g=p.plan.ground,i=g.findIndex((c,j)=>c===2&&g[j+6]!==2)
  if(i<0)return
  return {...point(r,(i%6-2.5)*r.w/6,(Math.floor(i/6)-2)*r.d/6-.55/r.sz),angle:-r.angle}
 }
 return {...point(r,0,r.d/2-1.1/r.sz),angle:-r.angle}
}
// Reuse vacant Eastbank addresses once. Never reclaim a player's garden,
// protected site, pending job or completed project on load or after demolition.
export function seedOffices(s,coords){
 if(s.workplaces)return
 s.workplaces=true
 const sites=gardenSites(s,coords)
 let uid=Math.max(0,s.economy?.serial||0)
 for(const list of [s.lots,...s.region.plots])for(const p of list||[])for(const b of Array.isArray(p.tenants)?p.tenants:[])if(Number.isSafeInteger(b?.uid))uid=Math.max(uid,b.uid)
 for(const [preferred,name,style,k,l] of [[27,'Eastbank House',3,8,7],[28,'Alder Press Building',0,20,14]]){
  const eligible=i=>{
   const p=s.lots[i]
   return p?.style===6&&p.author==='City archives'&&!p.trees&&!p.newWork&&!p.customName&&!p.protected&&
    !s.jobs.some(j=>j.i===i)&&!s.gardens.some(g=>gardenAt(g,sites)?.i===i)
  }
  const i=eligible(preferred)?preferred:coords.findIndex((_,i)=>i>=24&&eligible(i))
  if(i<0)continue
  const tenants=[k,l].map(k=>({uid:++uid,k,name:sectors[k].name,jobs:sectors[k].jobs}))
  Object.assign(s.lots[i],{customName:name,style,mat:style,shop:3,h:style?6:4,light:true,layout:4,offices:2,tenants})
 }
}
export function point(r,u,v){
 const {x,z,angle:a,sx,sz}=r
 return {x:x+u*sx*cos(a)+v*sz*sin(a),z:z+v*sz*cos(a)-u*sx*sin(a)}
}
// Front desks face one another, side-on to the street. Reuse these coordinates
// for the furniture, worker animation, walk collision and follow camera.
export function desks(w,d){
 return (w>=14&&d>=12?[1,-1,0]:[1,-1]).flatMap(row=>[-1,1].map(side=>({
  u:side*w*(row?.32:.22),v:row*(d/2-1.48),side
 })))
}
export function officeWalls(r){
 const {w,d,sx,sz,angle:a}=r
 const parts=[[0,-d/2,w/2,.26]]
 for(const k of [-1,1])parts.push([k*w/2,0,.18,d/2],[k*w/3,d/2,w/6,.13])
 for(const {u,v,side} of desks(w,d))parts.push([u-side*.28,v,.88,.89])
 return parts.map(([u,v,h,l])=>{
  const {x,z}=point(r,u,v)
  return [x,z,Math.abs(cos(a))*h*sx+Math.abs(sin(a))*l*sz,Math.abs(sin(a))*h*sx+Math.abs(cos(a))*l*sz]
 })
}
export function deskSeat(r,n,level=0){
 const {u,v,side}=desks(r.w,r.d)[n]
 const camera=point(r,u-side*1.26,v+(v>0?-1.87:1.87))
 const entry=level?null:point(r,u-side*1.79,v+(v>0?-1.28:1.28))
 return {...point(r,u,v),camera,entry,room:r,a:r.angle-side*PI/2,y:r.y+(level?4.14+(level-1)*3.18:0),walk:0,desk:true}
}
export function officeLevel(p,j){
 if(j===0&&office(p))return 0
 const level=j-groundCount(p)+1
 if(!p.plan&&level>0&&level<=upper(p))return level
}
export function station(p,i,c,b,id){
 const j=p.tenants.indexOf(b),n=b.staff.indexOf(id)
 const r=bookRoom(p,c)
 const level=officeLevel(p,j)
 if(level!==undefined&&c){
  const count=desks(r.w,r.d).length
  return {...deskSeat(r,n%count,level),reserve:n>=count}
 }
 if(n<2&&(bookseller(p,c?0:1)===b||(c?openShop(p,i):venueType(p,1))&&!office(p)&&!j)){
  return counterSeat(r,n)
 }
}
export function counterSeat(r=spruce,n=0){
 return {...point(r,n?1.42:-.78,-2.13),room:r,a:r.angle,y:r.y??.065,walk:0,counter:true}
}

// Skills describe a resident's background. The work in view follows the
// current employer, including when a resident takes a job outside that trade.
export function taskFor(p,b){
 if(b){
  if([0,2,5,6,22,25,27,28,29].includes(b.k))return 'serve'
  if([1,20,24,26].includes(b.k))return 'books'
  if([11,12,13,15,18,23,33,34].includes(b.k))return 'repair'
  if([4,10,17,19,30].includes(b.k))return 'pack'
  return 'notes'
 }
 if(/cook|baker|bar manager|roaster/i.test(p.job))return 'serve'
 if(/book|librarian|archivist|reader|copyist/i.test(p.job))return 'books'
 if(/fitter|carpenter|electrician|engineer|mechanic|shipwright|seamer/i.test(p.job))return 'repair'
 if(/courier|handler|weigher|storekeeper|florist|orchardist|carrier/i.test(p.job))return 'pack'
 return 'notes'
}
