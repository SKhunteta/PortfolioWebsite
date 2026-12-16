import {fishery} from './salmon.js'
import {bookedToday,contracts,projects,powerReport,yardPhase} from './industry.js'

export function industryPanel(state,town,tab,{row,btn,money}){
 const s=state.region.industry,p=powerReport(state)
 const signed=n=>(n<0?'−':n>0?'+':'')+money(Math.abs(n))
 const meter=(x,max)=>'<div class="distance"><div style="width:'+100*x/max+'%"></div></div>'
 const buy=(k,cls='action')=>btn('invest-'+k,projects[k][0]+' · '+money(projects[k][1]),cls)
 const yard=tab==='yard'
 let h='<small>Regional works &nbsp; / &nbsp; '+money(state.cash)+'</small><h2>'+(yard?'Bellhaven Shipyard':'Stillwater Hydro')+'</h2>'+
  '<div class="tabs">'+btn('yard','Shipyard',yard?'active':'')+btn('hydro','Hydropower',yard?'':'active')+'</div>'
 if(yard){
  if(!s.yard)h+='<p>Extend the fishing pier with a marine lift and repair berth. Earn $5k plus $2k per active ferry route each period, before power.</p>'+buy('yard','primary')
  else{
   h+=btn('yardAuto','Automatic contracts · '+(s.automatic?'On':'Off'),'action','role="switch" aria-checked="'+s.automatic+'"')+
    (s.automatic?'<p>The crew takes available work and pays you the profit at launch.</p>':'<p>Choose jobs yourself. New contracts arrive at midnight.</p>')
   if(s.job){
    const c=contracts[s.job.type],a=yardPhase(s.job)
    h+='<small>'+c.name+'</small>'+row('<span id="workPhase">'+a.label+'</span>','<span id="workTime">'+Math.ceil(s.job.left)+'</span> s')+
     '<div class="distance"><div id="workFill" style="width:'+a.progress*100+'%"></div></div>'+row('On launch',money(c.pay-(s.job.automatic?c.fee:0)))
    if(!state.speed)h+='<p>Resume the city clock to finish the refit.</p>'
   }else if(!s.automatic){
    h+='<small>Open berth</small>'
    contracts.forEach((c,i)=>{
     if(i&&!s.shop)return
     if(bookedToday(state,i)){
      h+=row(c.name,'Next at midnight')
      return
     }
     h+=btn(i?'invest-tug':'invest-trawler',c.name+' · '+money(c.fee),'action')+
      '<p>'+c.seconds+' s of work · +'+c.load+' MW · '+money(c.pay)+' on launch</p>'
    })
   }
   h+=row('Vessels returned',s.done)+row('Service fees / period',signed(p.maintenance))+row('Bellhaven load · '+(s.cable?'Grid':'Diesel'),p.yard+' MW')
   if(!s.shop)h+=buy('shop')+'<p>Unlock larger tug contracts.</p>'
  }
  h+=town===6?btn('worksWalk','Walk the fishing pier','action'):btn('passage','Find a ferry to Bellhaven','action')
 }else{
  if(!s.plant)h+='<p>Use the old power canal to offset imported electricity. Unit 1 produces up to 11 MW. Rain raises output. Snow and dry spells reduce it.</p>'+buy('plant','primary')
  h+=row('Available flow',p.flow+' MW')+row('Generation',p.generated+' / '+p.capacity+' MW')+
   row('Regional demand',p.grid+p.yard+' MW')+meter(p.supplied,p.grid+p.yard)+row('Hydro + stored power',p.supplied+' MW')+
   row('Imports + diesel',p.imports+' MW')
  if(p.forestLoad)h+=row('Longwater mills · grid / total',p.connected+' / '+p.forestLoad+' MW')+btn('forestry','Build a forest transmission line','action')
  if(p.charging)h+=row('Included · EV charging',p.charging+' MW')
  if(p.shore)h+=row('Included · liner at '+(state.minute<720?'the Quay':'Port Ellis'),p.shore+' MW')
  if(s.storage)h+=row('Battery',s.charge+' / 18 MWh')+meter(s.charge,18)+row('Next settlement',p.next+' MWh')
  if(s.plant&&!s.second)h+=buy('second')+'<p>Raise capacity to 20 MW during wet weather.</p>'
  if(s.plant&&!s.storage)h+=buy('storage')+'<p>Store up to 18 MWh of surplus for low flow.</p>'
  h+=town===4?btn('worksWalk','Walk to the spillway','action'):town>=6?btn('passage','Ferry to the mainland','action'):btn('worksTrip','Plan a trip to Stillwater','action')
 }
 if(s.plant&&s.yard&&!s.cable)h+=buy('cable')+'<p>Use spare mainland power at the shipyard instead of diesel.</p>'
 else if(s.cable)h+=row('Bellhaven cable','Connected')
 h+='<hr><small>Daily operating budget · Beta</small>'+row('Service fees',signed(p.maintenance))+row('Power savings less new loads',signed(p.savings))+row('Grid upkeep',signed(-p.upkeep))+row('Net effect',signed(p.net))
 h+=fishery(state,btn,row)
 return h+btn('economy','City budget · Economy (Beta)','action')
}
