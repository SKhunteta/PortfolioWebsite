import {conflict,detailUsage,preset,priceOf,protectedLand,units} from './plots.js'
import {asking,protectedCount,totals} from './housing.js'
import {corridors} from './streetGrid.js'

// Permanently clear East Road frontage in the mainland towns. Address numbers
// are stable save keys. A permit authorizes one project, never redevelopment.
const sites=[-2,38,-41,77,18,-65,-89,98]
const zone=(life,i)=>life['zone'+i]??(i<4)
const address=i=>(101+2*i)+' East Road'
function plan(d,i){
 const style=(i+d)%3,h=[0,0,3,3,4,5][d]+(i%3)-1
 return {...preset(style),w:16,d:17,h,r:3,x:173,z:sites[i],reserve:2,
  shop:(i+d)%7,cover:!!(i%2),roof:i%3===1,customName:address(i)}
}
function blocked(r,d,p){
 const land=protectedLand(d,[],r.estates[d]).concat(corridors(d,r.grid[d]))
 return conflict({...p,w:p.w+2,d:p.d+2},land,r.plots[d])||
  (detailUsage(r.plots[d],p).remaining<0?'Detail limit':'')
}

export function toggleZone(s,id){
 const match=/^zone-([2-5])-([0-7])$/.exec(id)
 if(!match)return
 const d=+match[1],i=+match[2],life=s.region.life[d],on=zone(life,i)
 if(!on&&blocked(s.region,d,plan(d,i)))return
 life['zone'+i]=!on
 if(life.privateSite===i)clearPlan(life)
}

export function zoningPanel(s,d,btn){
 if(!(d>=2&&d<=5))return ''
 const r=s.region,life=r.life[d]
 let html='<details><summary>Private housing · East Road</summary><p>Builders finance one site at a time when rents cover costs, demand is strong and fewer than 12% of homes are empty. They reserve 20% at affordable rents. Remove zoning to cancel a proposal.</p>'
 for(const i of sites.keys()){
  const p=plan(d,i),name=address(i),on=zone(life,i),reason=blocked(r,d,p)
  if(reason){
   const built=r.plots[d].some(q=>p.x===q.x&&p.z===q.z&&units(q))
   html+='<p>'+name+' · '+(built?'Homes built':reason)+'</p>'
   if(!on)continue
  }
  const progress=life.privateSite===i?' · '+Math.floor(life.privateWork*100)+'%':''
  html+=btn('zone-'+d+'-'+i,(on?'Remove zoning':'Zone for homes')+' · '+name+' · '+units(p)+' homes'+progress,'action')
 }
 return html+'</details>'
}

function clearPlan(life){
 delete life.privateSite
 delete life.privateWork
}

// Discount affordable rents and allow for the cost of land, financing and
// operations. Capital must be recovered within 12 years at expected occupancy.
function profitable(s,d,p,base,occupancy){
 const rent=asking(s,null,base,d,-1,p),quota=protectedCount(p,d)
 const monthly=rent*(units(p)-quota)+Math.min(1050,rent)*quota
 return monthly*occupancy*.65*12*12>=priceOf(p)*1000+units(p)*65000
}

// Advance once per civic day. The caller opens leases through normal handover.
// The town retains a fractional project through a slowdown or save/reload.
export function develop(s,base,opened,pull=()=>0){
 const r=s.region
 for(let d=2;d<=5;d++){
  const life=r.life[d]
  if(life.privateDay===s.day)continue
  life.privateDay=s.day
  const draw=r.demand/420+.35*pull(d)+(r.rail[d]?.13:0)
  if(draw<.22)continue
  const {homes,occupied}=totals(s,d)
  const occupancy=homes?occupied/homes:1
  if(occupancy<=.88)continue
  let i=life.privateSite
  if(i!==undefined&&(!Number.isInteger(i)||sites[i]===undefined||!zone(life,i)||blocked(r,d,plan(d,i)))){
   clearPlan(life)
   i=undefined
  }
  if(i===undefined){
   i=sites.findIndex((_,j)=>{
    if(!zone(life,j))return false
    const p=plan(d,j)
    return !blocked(r,d,p)&&profitable(s,d,p,base,occupancy)
   })
   if(i===-1)continue
   life.privateSite=i
   life.privateWork=0
  }
  const p=plan(d,i)
  if(!profitable(s,d,p,base,occupancy))continue
  const days=[0,0,670,780,710,590][d]+p.h*43
  life.privateWork=Math.max(0,life.privateWork||0)+Math.min(1.4,draw)/days
  if(life.privateWork<1)continue
  const index=r.plots[d].push(p)-1
  life['zone'+i]=false
  clearPlan(life)
  opened(d,index,p)
 }
}
