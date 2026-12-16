// Dollar values per m². A single schedule supplies the map, inspections,
// construction previews and accounts. No stale prices are written to saves.
import {stopsOf,locate} from './bus.js'
import {cityStops,parcelDepth} from './quay.js'
import {ports} from './passage.js'
import {facility} from './communitySites.js'
import {footprint} from './plots.js'

export const districts=[0,2,3,4,5,6,7]
const decay=(distance,reach)=>Math.max(0,1-distance/reach)
export function valuation(s,d,coords,lots=s.lots){
 const r=s.region,sites=d?r.plots[d]:lots
 const stops=d===0?cityStops.slice():r.rail[d]?[[-11,12]]:[]
 if(ports[d])stops.push(ports[d].berth)
 for(const line of r.lines)if(line.id===d)for(const at of stopsOf(line)){
  const {x,z}=locate(line.path,at)
  stops.push([x,z])
 }
 const walks=r.grid[d].filter(link=>link[4]==='walk')
 const sources=[],parcels=[]
 if(d>=2&&d<=5)sources.push([-19,82,85,92])
 for(const [i,p] of sites.entries()){
  if(d&&[10,11,12,13,14].includes(p.style))continue
  const c=coords[i],x=d?p.x:c.x,z=d?p.z:c.z
  const park=p.style===4||p.style===5||d&&p.style===9
  const civic=facility(p,d)
  const school=civic&&civic.seats
  // Use a building's replacement value as the signal for its neighbours.
  // Its own price never feeds back into that calculation.
  const strength=park?95:school?85:p.style===6?0:Math.min(72,12+(p.h||1)*3+(p.trees||0)*2+(p.roof?5:0))
  if(strength)sources.push([x,z,strength,park||school?92:56,i])
  const [, ,a,b]=d?footprint(p):[0,0,parcelDepth(c)/2,(c.frontage||18)/2]
  parcels.push({x,z,a,b,i,taxable:!park&&!civic})
 }
 function at(x,z,exclude=-1){
  let transit=0,nearby=0,amenities=0,walking=0
  for(const [u,v] of stops)transit=Math.max(transit,145*decay(Math.hypot(x-u,z-v),130))
  for(const [u,v,n,radius,i] of sources){
   if(i===exclude||Math.abs(x-u)>=radius||Math.abs(z-v)>=radius)continue
   const impact=n*decay(Math.hypot(x-u,z-v),radius)
   if(radius===92)amenities+=impact
   else nearby+=impact
  }
  for(const [l,t,r,b] of walks)walking=Math.max(walking,58*decay(Math.hypot(Math.max(l-x,0,x-r),Math.max(t-z,0,z-b)),65))
  const parts=[80,Math.round(transit),Math.round(Math.min(150,nearby)),Math.round(Math.min(160,amenities)),Math.round(walking)]
  return {parts,rate:parts.reduce((a,b)=>a+b,0)}
 }
 let tax=0
 for(const lot of parcels){
  Object.assign(lot,at(lot.x,lot.z,lot.i))
  lot.value=Math.round(lot.rate*lot.a*lot.b*4)
  lot.tax=lot.taxable?lot.value*.002:0
  tax+=lot.tax
 }
 return {parcels,at,tax}
}
export function landReceipts(s,coords,lots){
 const total=districts.reduce((sum,d)=>sum+valuation(s,d,coords,lots).tax,0)
 return Math.round(total/1000)
}
const palette=['#3b7796','#369588','#a9ba63','#e7ab4f','#ce6446']
const color=rate=>palette[+(rate>=150)+(rate>=225)+(rate>=300)+(rate>=375)]
export function valueLayer(g,model,bounds,xy,k){
 const [l,t,r,b]=bounds
 g.save()
 g.globalAlpha=.48
 for(let z=t;z<b;z+=10)for(let x=l;x<r;x+=10){
  const [u,v]=xy([x,z])
  g.fillStyle=color(model.at(x+5,z+5).rate)
  g.fillRect(u,v,10*k+.25,10*k+.25)
 }
 g.globalAlpha=.94
 for(const {x,z,a,b,rate} of model.parcels){
  const [u,v]=xy([x-a,z-b])
  g.fillStyle=color(rate);g.strokeStyle='#152b33';g.lineWidth=1
  g.fillRect(u,v,a*2*k,b*2*k);g.strokeRect(u,v,a*2*k,b*2*k)
 }
 g.restore()
}
export function assessment(model,x,z){
 const lot=model.parcels.find(p=>Math.abs(x-p.x)<=p.a&&Math.abs(z-p.z)<=p.b)
 const {rate,parts}=lot||model.at(x,z)
 const money=n=>'$'+Math.round(n).toLocaleString('en-US')
 return '<b>'+money(rate)+'/m²</b> · '+(lot?'Parcel '+(lot.i+1)+' · '+money(lot.value)+(lot.taxable?' · '+money(lot.tax)+'/day':' · Exempt'):'Area estimate')+
  '<p>'+parts.map((n,i)=>['Base','Transit','Buildings','Parks & schools','Pedestrian streets'][i]+' '+money(n)).join(' · ')+'</p>'
}
export const legend=palette.map((c,i)=>'<span style="border-top:5px solid '+c+'">'+['<150','150+','225+','300+','375+'][i]+'</span>').join('')
