import {alignmentPicker} from './forestPolicy.js'
import {roads,carDemand,exitTypes,junctions,savings,upkeepFor} from './highways.js'
import {acquisitions,highwayQuote,removalQuote} from './interchanges.js'

const money=n=>n===Infinity?'Unlimited':'$'+n.toLocaleString('en-US')+'k'
const row=(name,value)=>'<div class="row">'+name+'<b>'+value+'</b></div>'
const option=(value,title,selected)=>'<option value="'+value+'" '+(selected===value?'selected':'')+'>'+title+'</option>'
const button=(id,title,disabled=false,style='primary')=>'<button class="'+style+'" data-map="'+id+'" '+(disabled?'disabled':'')+'>'+title+'</button>'
export function highwayPanel({state,coords,region:r,cash,speed,metrics},index,towns,removing,kinds=[0,0],consent=null,style=0){
 const h=r.highways,age=h[index],road=roads[index]
 const {number,bypass,days}=road
 const label=id=>id?towns[id][0]:'Alderton'
 const quote=age==null?highwayQuote(state,index,kinds,coords):null
 const pair=quote?.pair||junctions(r,index),upkeep=upkeepFor(index,pair)
 const saving=t=>savings(index,t,pair)+'%'
 const demand=(k,t)=>'+'+(carDemand(t)+exitTypes[pair[k].kind].demand)
 let html='<div role="status" id="mapStatus"></div><small>Highways · '+money(Math.floor(cash))+' available</small>'+
 '<select id="highwayRoute" class="full" aria-label="Highway route">'+roads.map(({a,b},i)=>
  option(i,label(a)+' – '+label(b)+(h[i]==null?'':h[i]<0?' · Works':' · Open'),index)).join('')+'</select>'+
 '<p>Route '+number+' · '+(bypass?'New four-lane bypass':age==null?'Widen to four lanes':age<0?'Widening to four lanes':'Four-lane highway')+'</p>'
 if(age==null){
  html+='<small>Choose an exit at each end</small>'
  for(const [k,d] of [road.a,road.b].entries()){
   const sites=acquisitions(state,d,coords)
   html+='<label>'+label(d)+'<select aria-label="'+label(d)+' exit" id="exit'+k+'">'+
    option(0,'Existing junction',kinds[k])+option(1,(d?'East Road':'Eastbank')+' · +$110k',kinds[k])+
    sites.map(p=>option(p.site+2,'Acquire '+p.name+' · '+p.households+' households',kinds[k])).join('')+
    '</select></label>'
  }
  html+='<p>Outer exits save 2% more travel time and add 2 points of car demand. A direct ramp through a residential site saves 5% and adds 3 points. Only eligible sites near the center are listed.</p>'
  if(!quote)return html+'<p>The selected exit is unavailable. Choose another junction.</p>'
  for(const p of quote.taken){
   html+='<hr><small>Purchase · '+p.name+'</small>'+
    row('Homes removed',p.homes)+row('Households displaced',p.households)+row('Businesses closed',p.shops)+
    row('Direct ramp',money(exitTypes[2].cost))+row('Property purchase',money(p.buyout))+row('Relocation assistance',money(p.relocation))+
    (p.signatures?row('Opposing signatures',p.signatures):'')+
    (p.landmark?row('Landmark demolition','−1 neighborhood character permanently'):'')
  }
  if(quote.taken.length)html+='<p role="alert">Approving acquisition clears the sites immediately. Displaced households enter the housing queue. Cancelling construction cannot restore their homes.</p>'
  const survey=alignmentPicker(state,'h'+index,style)
  html+=survey.html
  if(survey.error)return html
  quote.cost+=survey.premium
  html+=row('Pay up front',money(quote.cost))+row('Construction',days+' days')+
   row('Upkeep once open',money(upkeep)+' / day')+
   row('Car time saved',saving(0)+' → '+saving(90))+
   '<p>'+(bypass?'The old route stays clear.':'Car rides take 15% longer during works.')+' Both towns lose 2 street safety points during construction.</p>'
  const short=cash<quote.cost,approval=!!quote.consent
  if(approval&&consent===quote.consent){
   const homes=quote.taken.reduce((n,p)=>n+p.homes,0)
   const displaced=quote.taken.reduce((n,p)=>n+p.households,0)
   html+='<p role="alert"><strong>Confirm permanent clearance of '+homes+' homes.</strong> '+displaced+' households will need new housing.</p>'
  }
  if(approval&&consent!==quote.consent)html+=button('reviewHighway',short?'Short by '+money(Math.ceil(quote.cost-cash)):'Review acquisition · '+money(quote.cost),short)
  else html+=button('fundHighway',short?'Short by '+money(Math.ceil(quote.cost-cash)):(approval?'Approve clearance & build':'Build highway')+' · '+money(quote.cost),short)+
   (approval?button('declineHighway','Keep homes',false,'action'):'')
 }else{
  for(const [side,d] of [road.a,road.b].entries()){
   const entry=pair[side]
   html+=row(label(d),entry.kind===1&&!d?'Eastbank':exitTypes[entry.kind].name)
  }
  if(age<0)html+=row('Construction',-age+' days left')+
   '<progress max="'+days+'" value="'+(days+age)+'" aria-label="Highway construction"></progress><p>Paid in full. Close the map and '+(speed?'advance the calendar':'resume the clock')+'. '+(bypass?'Existing routes stay clear.':'Allow 15% longer for car rides.')+'</p>'
  else html+=row('Open · car time saved',saving(age))+row('After induced demand',saving(90))+row('Upkeep',money(upkeep)+' / day')
  const action=age<0?'Cancel works':bypass?'Remove bypass':'Restore two lanes'
  const {cost,parcels}=removalQuote(r,index)
  html+=removing?'<p>End this project immediately for '+money(cost)+'? Construction costs will not be refunded. '+
   (age>=0?'Pedestrian connections return at both ends. ':'')+(parcels?'Former ramp sites become editable public greens. Displaced residents stay in the relocation system.':'')+'</p>'+
   button('removeHighway','Confirm · '+money(cost),cash<cost)+button('keepHighway','Keep project',false,'action'):
   button('undoHighway',action+' · '+money(cost),cash<cost,'action')
  if(cash<cost)html+='<p>Short by '+money(Math.ceil(cost-cash))+' for removal.</p>'
 }
 return html+'<hr><small>Induced demand · First 90 days</small>'+
  [road.a,road.b].map((d,k)=>row(label(d)+' car trips',demand(k,Math.max(0,age??0))+' → '+demand(k,90)+' pts')).join('')+
  '<p>More drivers take the highway over time, reducing the initial time savings. Each town loses 3 walkability, 3 street safety and 4 nature points while the highway is open.</p>'+
  row('Highways open',h.filter(v=>v!=null&&v>=0).length)+row('Network upkeep',money(metrics.budget.highways)+' / day')+
  '<p>Tap a route number or use the list. Blue circles show the selected exits. Gold marks ordinary roads, orange marks works and white marks open highways.</p>'+
  '<small>More parking</small><p>Choose Surface lot in Alderton or Parking lot in a mainland town. Filter Willow Lane in Town projects to keep through traffic off that street.</p>'
}
