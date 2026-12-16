import {parkingPanel} from './parking.js'
import {environmentPanel,roadWeather} from './roadEnvironment.js'
import {sprawlPanel} from './sprawl.js'
import {councilPanel} from './roadCouncil.js'
import {travelPlan} from './travelChoices.js'
import {traffic,plate} from './vehicles.js'
import {clock} from './people.js'

export const transportPanels=['transport','parking','roadEnvironment','access','hearing']
const labels=['Getting around','Parking policy','Air, noise & weather','Growth & access','Transport hearing']
export function transportPanel(s,d,key,helpers){
 const {btn,row,head,people}=helpers,plan=travelPlan(s)
 const top=head(labels[transportPanels.indexOf(key)])
 if(d>=6)return top+'<p>These islands use ferry and air connections.</p>'+btn('passage','Plan ferries','action')
 const back=btn('transport','All transport options','storyLink')
 if(key==='hearing')return top+back+councilPanel(s,d,{...helpers,plan})
 if(key==='access')return top+back+sprawlPanel(s,helpers.coords,d,helpers)
 if(key==='roadEnvironment')return top+back+environmentPanel(s,d,helpers)
 if(key==='parking')return top+back+parkingPanel(s,d,plan.parking[d],helpers)
 const stats=plan.towns[d],fleet=traffic(s,d),weather=roadWeather(s,d)
 const groups=[['walk','Walk'],['bike','Bike'],['transit','Transit'],['drive','Drive']]
 const total=groups.reduce((n,[k])=>n+stats[k],0)
 const share='<div class="modeBand" aria-hidden="true">'+groups.map(([k])=>'<span class="mode-'+k+'" style="flex:'+stats[k]+'"></span>').join('')+'</div>'+
  '<div class="modeLegend">'+groups.map(([k,label])=>'<span><i class="mode-'+k+'"></i>'+label+' <b>'+stats[k]+'</b></span>').join('')+'</div>'
 const service=plan.parking[d].summary(s.minute)
 const next=s.roadCouncil[d].pledge
 let html=top+'<small>Today’s plans · '+total+' residents</small>'+share+
 row('Road conditions',weather.label)+row('Cars out · parked','<span id="transportFleet">'+fleet.active.length+' · '+fleet.parked.length+'</span>')+
 row('Borrowing a household car',stats.shared)+row('Average parking search',service.visits?(service.search/service.visits).toFixed(1)+' min':'—')+
 btn('hearing',next?.missed?'Open petition · Promise overdue':next?'Council promise · '+(next.due-s.day)+' days left':'Hear from residents','primary')+
 '<div class="buttons">'+btn('cars','Vehicle register')+btn('parking','Parking policy')+'</div>'+
 btn('access','Growth & access to jobs','action')+btn('roadEnvironment','Air, noise & weather','action')+
 '<div class="buttons">'+btn('highways','Highways & exits')+btn('fuel','Charging & gas')+'</div>'+
 '<div class="buttons">'+btn('buses','Bus routes')+btn('bikes','Bike lanes')+btn('metro','Map')+'</div>'
 const trips=[]
 for(const c of fleet.cars)for(const t of plan.cars.get(c.id)||[])trips.push(t)
 trips.sort((a,b)=>a.start-b.start)
 if(trips.length){
  html+='<hr><small>Planned car journeys · '+trips.length+'</small>'
  for(const t of trips){
   const driver=people.get(t.driver)
   if(!driver)continue
   html+='<article class="report">'+row(clock(t.start)+' – '+clock(t.end),plate(t.car))+
    '<b>'+t.destination+'</b><p>'+t.km.toFixed(1)+' km'+(t.search?' · '+t.search+' min finding parking':'')+(t.fee?' · $'+t.fee.toFixed(2):'')+'</p>'+
    btn('ps-'+driver.id,driver.name+' · View itinerary','storyLink')+'</article>'
  }
 }else html+='<p>No household car trips planned today. Check the vehicle register or open a resident’s journal for their travel choices.</p>'
 return html
}
