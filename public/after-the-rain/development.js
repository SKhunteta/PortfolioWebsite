import {exitsFor} from './highways.js'
import {parkingMinimum} from './parking.js'
import {conflict,detailUsage,preset,priceOf,protectedLand,units} from './plots.js'
import {asking,protectedCount,totals} from './housing.js'
import {corridors} from './streetGrid.js'

// Permanently clear East Road frontage in the mainland towns. Address numbers
// are stable save keys. A permit authorizes one project, never redevelopment.
const sites=[-2,38,-41,77,18,-65,-89,98]
const zone=(life,i)=>life['zone'+i]??(i<4)
const address=i=>(101+2*i)+' East Road'
// Prefer compact growth with transit-first land use. A built-up interchange
// feeds existing shops. An East Road exit draws more low-density proposals.
function pressure(r,d){
 if(r.life[d].compactOnly||r.roads===0)return 0
 let result=0
 for(const e of exitsFor(r,d))if(e.age>=0){
  const access=[.28,.49,.13][e.kind]??.28
  result+=access*(.75+Math.min(90,e.age)/360)
 }
 return Math.min(.8,result*(r.roads===2?1.4:1)*(r.rail[d]?.75:1))
}
function plan(s,d,i,pull=pressure(s.region,d)){
 const anchor={r:3,x:173,z:sites[i],customName:address(i)}
 const code=i%4
 if(pull>=.15){
  if(code===0||code===3&&pull>=.33)return {...preset(7),...anchor,trees:2}
  if(code===1)return {...preset(8),...anchor,w:16,d:14,layout:1,shop:5,cover:true}
 }
 const style=(i+d)%3,h=[0,0,3,3,4,5][d]+(i%3)-1
 const p={...preset(style),...anchor,w:16,d:17,h,reserve:2,
  shop:(i+d)%7,cover:!!(i%2),roof:i%3===1}
 parkingMinimum(s,d,p,undefined,units)
 return p
}
function blocked(r,d,p){
 const land=protectedLand(d,[],r.estates[d]).concat(corridors(d,r.grid[d]))
 return conflict({...p,w:p.w+2,d:p.d+2},land,r.plots[d])||
  (detailUsage(r.plots[d],p).remaining<0?'Detail limit':'')
}

export function toggleZone(s,id){
 const option=/^zone-compact-([2-5])$/.exec(id)
 if(option){
  const life=s.region.life[+option[1]]
  life.compactOnly=!life.compactOnly
  if(life.privateKind===7||life.privateKind===8)clearPlan(life)
  return
 }
 const match=/^zone-([2-5])-([0-7])$/.exec(id)
 if(!match)return
 const d=+match[1],i=+match[2],life=s.region.life[d],on=zone(life,i)
 if(!on&&blocked(s.region,d,plan(s,d,i)))return
 life['zone'+i]=!on
 if(life.privateSite===i)clearPlan(life)
}

export function zoningPanel(s,d,btn){
 if(!(d>=2&&d<=5))return ''
 const r=s.region,life=r.life[d]
 let html='<details><summary>Private housing · East Road</summary><p>Builders finance one site at a time when rents cover costs, demand is strong and fewer than 12% of homes are empty. Apartment buildings reserve 20% at affordable rents. Highway access can attract detached homes and roadside shops. Removing zoning cancels the proposal.</p>'+
  btn('zone-compact-'+d,life.compactOnly?'Allow detached homes & shops':'Limit new permits to apartments','action')
 for(const i of sites.keys()){
  const p=plan(s,d,i),name=address(i),on=zone(life,i),reason=blocked(r,d,p)
  if(reason){
   const built=r.plots[d].find(q=>p.x===q.x&&p.z===q.z&&(units(q)||q.style===8))
   html+='<p>'+name+' · '+(built?.style===8?'Shops built':built?'Homes built':reason)+'</p>'
   if(!on)continue
  }
  const progress=life.privateSite===i?' · '+Math.floor(life.privateWork*100)+'%':''
  const label=p.style===8?'Two storefronts':p.style===7?'Detached house':units(p)+' homes'+(p.extraBays?' · '+p.extraBays+' required bays':'')
  html+=btn('zone-'+d+'-'+i,(on?'Remove zoning':p.style===8?'Zone for shops':'Zone for homes')+' · '+name+' · '+label+progress,'action')
 }
 return html+'</details>'
}

function clearPlan(life){
 delete life.privateKind
 delete life.privateSite
 delete life.privateWork
}

// Discount affordable rents and allow for the cost of land, financing and
// operations. Capital must be recovered within 12 years at expected occupancy.
function profitable(s,d,p,base,occupancy){
 // A shop needs two prospective tenants to recover the building investment.
 // Detached houses have a driveway and a longer financing horizon.
 if(p.style===8)return base*.95*occupancy*.65*12*12>=priceOf(p)*1000
 if(p.style===7)return asking(s,null,base,d,-1,p)*occupancy*.65*12*15>=priceOf(p)*1000+24000
 const rent=asking(s,null,base,d,-1,p),quota=protectedCount(p,d)
 const monthly=rent*(units(p)-quota)+Math.min(1050,rent)*quota
 const parking=parkingMinimum(s,d,p,undefined,units)
 return monthly*occupancy*.65*12*12>=(priceOf(p)+parking.cost)*1000+units(p)*65000
}

// Advance once per civic day. The caller opens leases through normal handover.
// The town retains a fractional project through a slowdown or save/reload.
export function develop(s,base,opened,pull=()=>0){
 const r=s.region
 for(let d=2;d<=5;d++){
  const life=r.life[d]
  if(life.privateDay===s.day)continue
  life.privateDay=s.day
  const access=pressure(r,d)
  const draw=r.demand/420+.35*pull(d)+(r.rail[d]?.13:0)+access
  if(draw<.22)continue
  const {homes,occupied}=totals(s,d)
  const occupancy=homes?occupied/homes:1
  if(occupancy<=.88)continue
  let i=life.privateSite
  let p=Number.isInteger(i)&&sites[i]!==undefined?plan(s,d,i,access):null
  if(i!==undefined&&(!p||!zone(life,i)||(life.privateKind??((i+d)%3))!==p.style||blocked(r,d,p))){
   clearPlan(life)
   i=undefined
  }
  if(i===undefined){
   i=sites.findIndex((_,j)=>{
    if(!zone(life,j))return false
    p=plan(s,d,j,access)
    return !blocked(r,d,p)&&profitable(s,d,p,base,occupancy)
   })
   if(i===-1)continue
   life.privateSite=i
   life.privateWork=0
  }else if(!profitable(s,d,p,base,occupancy))continue
  life.privateKind=p.style
  const days=p.style===7?125:p.style===8?175:[0,0,670,780,710,590][d]+p.h*43
  life.privateWork=Math.max(0,life.privateWork||0)+Math.min(1.4,draw)/days
  if(life.privateWork<1)continue
  const index=r.plots[d].push(p)-1
  life['zone'+i]=false
  clearPlan(life)
  opened(d,index,p)
 }
}
