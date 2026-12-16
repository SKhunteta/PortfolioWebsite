// Original style numbers are stable in imported saves. The two editors have
// different catalogs and share these six additions in the same order.
export const facilities=[
 {name:'Childcare center',cost:82,seats:60,color:0xc96743},
 {name:'Elementary school',cost:165,seats:160,color:0x247568},
 {name:'Secondary school',cost:218,seats:180,color:0x355978},
 {name:'Rehearsal rooms',cost:63,color:0x854666},
 {name:'Concert hall',cost:190,color:0xa74a38},
 {name:'Independent record shop',cost:55,color:0x31565e}
]
export const facility=(p,d)=>facilities[p?.style-(d?17:10)]
// Civic plans count the service floor, unlike the towers above a shared shop.
export const civicFloors=f=>f===facilities[2]||f===facilities[4]?2:1
export function civicPrice(p,f){
 if(!p.plan)return f.cost
 const extra=p.plan.cells.reduce((sum,[n])=>sum+n,0)/p.plan.cells.length-civicFloors(f)
 return f.cost+Math.round(Math.max(0,extra)*13*9*.082)
}
export const improvements=[
 ['Curb ramps at crossings',36],['Repair uneven sidewalks',44],['Level paths around steep grades',62],
 ['Step-free entrances & lifts',95],['Low-floor transit & boarding ramps',72]
]
export const accessNames=['Wheelchair','Walker','Cane','Mobility scooter']
export function mobility(p){
 // Stable across moves and birthdays. Include younger adults and older
 // residents, with a separate smaller set of school-age wheelchair users.
 if(p.age<6)return -1
 const key=(Math.imul(p.id^0x49b5,2654435761)>>>0)
 if(key%25===0)return 0
 if(p.age<18)return -1
 return key%100<(p.age>=65?33:10)?(key>>>12)%4:-1
}
export const worksDone=(s,d,i)=>!!(s.community?.towns[d]?.access&(1<<i))
export function publicBenefits(s,d){
 const local=s.community?.towns[d]
 if(!local)return [0,0,0]
 const n=[0,0,0,0,0,0]
 for(const p of d?s.region.plots[d]:s.lots)if(facility(p,d))n[p.style-(d?17:10)]++
 const works=improvements.filter((_,i)=>worksDone(s,d,i)).length
 return [Math.min(32,n.slice(0,3).reduce((v,k)=>v+Math.min(12,k*8),0)),works*4,
  Math.min(24,n[3]*4+n[4]*8+n[5]*4+(local.festival?4:0)+Math.floor(local.fans/200))]
}
