import {diningDay,kitchenShift} from './dining.js'
import {restaurants,restaurant,menuFor,service,regionalGroup} from './restaurants.js'
import {markets,balance,policies,upkeep,packages,bids,choices,suitability,founders,accounts} from './economy.js'
import {businessFor,sectors,layouts,publiclyRun,fitCost,spaces,upper,layoutOf,frontage,adaptable} from './premises.js'
import {placeName,roster,clock} from './people.js'
import {commercePanel,trade} from './commerce.js'
const fronts=['Coffee house','Bookshop','Restaurant','Gallery','Florist','Market','Bar']
export function fittings(p,prefix,field,choose){
 if(p.plan?.ground&&!frontage(p,0))return '<p>Paint shop bays on the ground floor to lease shops or offices. Parking also takes up ground-floor space.</p>'
 const units=spaces(p),layout=layoutOf(p),offices=upper(p),cost=fitCost(p)
 const areas=new Map()
 for(const {area} of units)areas.set(area,(areas.get(area)||0)+1)
 const sizes=Array.from(areas,([area,n])=>(n>1?n+' × ':'')+area+' m²').join(' / ')
 const layers=p.plan?.layers
 // Option values are physical floor numbers. Skip specialist modules
 // without renumbering the remaining choices.
 const floors=['None']
 for(let i=1;i<=p.h;i++){
  if(layers&&!adaptable(layers[i-1]))continue
  floors[i]=layers?'Through floor '+i:i===p.h?'All '+i:String(i)
 }
 const count=layers?layers.filter(adaptable).length:p.h
 const officeCount=layers?layers.slice(0,offices).filter(adaptable).length:offices
 return field('Commercial use',choose(prefix+'layout',layouts,layout))+
 (layout?'<p>Changing use brings in a matching operator. Extra units remain available to lease.</p>':field('Storefront',choose(prefix+'shop',fronts,p.shop)))+
 (p.style<4&&count?field('Office floors',choose(prefix+'offices',floors,offices))+
 '<p>'+officeCount+' of '+count+(layers?' room or cottage':' upper')+' floors for offices · '+(count-officeCount)+' for housing</p>':'')+
 '<p>'+units.length+' commercial '+(units.length===1?'unit':'units')+' · '+sizes+
 (cost?' · $'+cost+'k fit-out':'')+'. Changing the ground-floor use replaces existing leases.</p>'
}
export function localPanel(s,d,c,view,offer,kit){
 const {row,btn,money,address}=kit
 const towns=markets(s,c),m=towns[d],people=roster(s),e=s.economy
 // A lease route retains the parcel and unit through proposal and terms changes.
 const parts=view.split('-'),focused=parts[0]==='lease'
 const [,lot,slot]=parts
 const route=focused?'lease-'+lot+'-'+slot:'opportunities'
 const tab=focused?'opportunities':parts[0]
 const [sub,a,b]=parts.slice(focused?3:1),k=+a,f=sectors[k]
 const go=(id,label,primary=false,disabled=false)=>btn('eco-'+id,label,primary?'primary':'action',disabled?'disabled':'')
 const card=(title,body)=>'<article class="report"><h3>'+title+'</h3>'+body+'</article>'
 const line=text=>'<p>'+text+'</p>'
 const at=u=>address(d,u.i)+' · '+u.label
 const cash=n=>(n<0?'−':'')+money(Math.abs(n))
 const slots=f=>f.uses.map(j=>layouts[j]).join(', ')+' · '+f.min+' m² minimum'
 const build=(l=0)=>go('plan-'+l,'Plan '+layouts[l].toLowerCase())
 const dining=go(route+'-dining','Restaurants & fast food · '+restaurants.length+' menus',true)
 const menuLine=r=>line(r.type+' · '+(r.end===24?r.hours:'<span data-service="'+r.id+'">'+(service(r,s.minute)?'Open':'Closed')+'</span> · '+r.hours))+line(r.menu)+(r.story?line(r.story):'')
 const options=founders(m,towns)
 const current=trade(d?s.region.plots[d]:s.lots,c,d,m.food.points,s.region)
 const here=['overview','opportunities','businesses','policies']
 let h='<small>'+placeName(d)+' &nbsp; / &nbsp; '+money(s.cash)+'</small>'
 if(sub==='menus'||sub==='dining')h+='<h2>'+(sub==='menus'?'Restaurant menus':'Restaurants & fast food')+'</h2>'
 else if(focused)h+='<h2>Recruit a business · Beta</h2>'
 else h+='<h2>Local economy · Beta</h2>'+
 '<div class="econTabs">'+here.map((id,i)=>btn('eco-'+id,['Overview','Opportunities','Businesses','Policies'][i],tab===id?'active':'')).join('')+'</div>'
 if(tab==='overview'){
  const pay=m.jobs?Math.round(m.busy.reduce((n,u)=>n+sectors[u.b.k].pay*u.b.jobs,0)/m.jobs):0
  const risk=m.busy.filter(u=>u.b.bad>=2)
  const best=sectors.filter(q=>!m.counts[q.k]&&m.wait[q.k]<=m.cycle).map(q=>({q,spot:choices(m,q)[0]})).filter(v=>v.spot).sort((a,b)=>b.spot.score-a.spot.score)[0]
  h+=line(m.policy[0]?'Businesses apply automatically every four days. You can also choose a tenant yourself.':'Automatic leasing is off. Turn it on under Policies or choose tenants yourself.')+
   row('Open businesses',m.busy.length)+row('Available units',m.free.length)+
   dining+go('businesses-space','Build commercial space')+
   '<details><summary>Jobs, trade &amp; recruitment</summary>'+row('Jobs · average annual pay',current.jobs+' · '+(pay?money(pay):'—'))+
   row('Sectors represented',m.counts.filter(Boolean).length)+
   row('Net per budget',cash(current.income+balance(s,d)))+row('Housing rent pressure','+'+m.pressure+'%')
  const stops=m.busy.filter(u=>u.excursionCustomers)
  if(stops.length)h+=card('Cruise day · projected shop visits',
   stops.map(u=>row(u.b.name,u.excursionCustomers+' visitors')).join('')+
   line('Visitor purchases enter the daily business accounts. Only normal taxes reach the treasury.'))
  if(m.free.length)h+=line('Tap a FOR LEASE sign on the street to recruit for that unit.')
  if(risk.length)h+=go('businesses',risk.length+' struggling · Review rent relief',true)
  if(options.length)h+=card('From '+options[0].p.name,line('“I’d like to start a '+sectors[options[0].k].type.toLowerCase()+'. Can we find a space I can afford?”')+go('opportunities-founder-'+options[0].p.id,'Review proposal',true))
  if(best)h+=card('Room for a '+best.q.type.toLowerCase(),line(at(best.spot.u)+' scores '+best.spot.score+'/100. '+best.spot.reasons.filter(r=>r.n>0).slice(0,3).map(r=>r.label).join(' · '))+go('opportunities-firm-'+best.q.k+'-0','Compare proposals'))
  else h+=build(d===4?9:d===6?7:3)
  h+=go('opportunities','Recruit a business')+btn('groceries','Groceries · '+(m.food.homes-m.food.served)+' homes beyond reach','action')
  h+='<hr><small>Regional trade</small>'+row('Freight reliability',Math.round(100*m.freight)+'%')+row('Power demand',m.power.grid+m.power.yard+' MW')
  h+=line('Produces '+(Object.keys(m.output).join(', ')||'no traded goods')+'. Needs '+(Object.keys(m.needs).join(', ')||'no traded inputs')+'.')
  for(const key of new Set([...Object.keys(m.output),...Object.keys(m.needs)])){
   const sources=towns.filter(t=>t?.output[key]).map(t=>placeName(t.d))
   h+=row(key+' · supply / demand',Math.round(m.supply[key]||0)+' / '+(m.demand[key]||0))+line((sources.join(', ')||'Outside suppliers')+' → '+(towns.filter(t=>t?.needs[key]).map(t=>placeName(t.d)).join(', ')||'Exports'))
  }
  h+=btn(d>=6?'passage':'metro',d>=6?'Review ferry service':'Review transport','action')
  h+='</details>'
  for(const n of e.news.filter(n=>n.d===d).slice(0,4))h+=line(n.text)
 }else if(tab==='opportunities'){
  const unit=focused?m.free.find(u=>u.i===+lot&&u.j===+slot):null
  if(focused){
   if(!unit)return h+line('This unit is no longer available for recruitment.')+go('businesses','Review leases')
   h+='<h3>'+at(unit)+'</h3>'+line(layouts[unit.layout]+' · '+unit.area+' m²')
   if(sub)h+=go(route,'Back to candidates')
   if(!sub){
    const canDine=restaurants.some(r=>suitability(m,unit,businessFor({k:2,cuisine:r.id})))
    if(canDine)h+=dining
    const ideas=options.filter(v=>suitability(m,unit,sectors[v.k]))
    const fits=sectors.map(q=>({q,fit:suitability(m,unit,q),wait:m.wait[q.k]-m.cycle}))
     .filter(v=>v.fit).sort((a,b)=>Number(a.wait>0)-Number(b.wait>0)||b.fit.score-a.fit.score)
    if(!fits.length&&!canDine)return h+line('No businesses fit this layout and floor area. Try another unit or redesign this building.')+go(tab,'All opportunities')
    if(ideas.length)h+='<details><summary>Resident proposals ('+ideas.length+')</summary>'+
     ideas.map(({p,k})=>go(route+'-founder-'+p.id,p.name+' · '+sectors[k].type)).join('')+'</details>'
    h+='<hr><small>Businesses by site score</small>'
    for(const {q,fit,wait} of fits){
     h+=go(route+'-firm-'+q.k+'-0',q.name+' · '+q.type+' · '+(wait>0?'Returns in '+wait+' budgets':fit.score+'/100'),false,wait>0)
    }
    return h+go(tab,'All opportunities')
   }
  }
  const forUnit=v=>!focused||v.u===unit
  if(sub==='menus'){
   const list=m.units.filter(u=>menuFor(u.b)&&(a==null||u.i===k))
   if(!list.length)h+=line('No restaurant menus at this address.')
   for(const u of list){
    const r=menuFor(u.b)
    const shifts=u.b.staff.map((id,n)=>({id,...kitchenShift(r,n)})).sort((a,b)=>a.start-b.start)
    const visitors=(diningDay(s,d).bySite.get(u.i)||[]).filter(v=>v.b===u.b)
    const person=(id,t)=>btn('ps-'+id,t+' · '+people.get(id)?.name,'storyLink')
    const schedule=shifts.length||visitors.length?'<details class="diningDay"><summary>Today’s shifts & guests</summary>'+
     line('Choose a resident, then tap a stop in their day to follow them.')+
     (shifts.length?'<small>Staff</small>'+shifts.map(q=>person(q.id,clock(q.start)+'–'+clock(q.finish))).join(''):'')+
     (visitors.length?'<small>Customers</small>'+visitors.map(q=>person(q.id,clock(q.time)+' '+q.meal)).join(''):'')+'</details>':''
    h+=card(u.b.name,line(at(u))+(u.b.opening?line('Opening soon · '+r.type):menuLine(r))+
     '<div class="cuisineGroups">'+btn('shopVisit-'+u.i,'Visit storefront','action')+
     (u.b.opening?'':btn('dineIn-'+u.i,'Step inside','action'))+'</div>'+schedule)
   }
   return h+dining+go('businesses','Review leases')
  }
  if(sub==='dining'){
   const root=route+'-dining',r=restaurant(a)
   const groups=[...new Set(restaurants.map(q=>q.group))]
   const fits=q=>!unit||suitability(m,unit,businessFor({k:2,cuisine:q.id}))
   const item=q=>go(root+'-'+q.id,(q.product?q.name:q.type)+' · '+money(q.grant),false,!fits(q))
   if(!r){
    if(!focused&&m.units.some(u=>menuFor(u.b)))h+=go('opportunities-menus','Local menus & hours',true)
    if(groups[k]){
     h+=go(root,'All cuisines')+'<h3>'+groups[k]+'</h3>'
     return h+restaurants.filter(q=>q.group===groups[k]).map(item).join('')
    }
    h+=line(focused?'Choose a menu for this unit. Dimmed options need more space.':'Choose a menu, then a location. One grant opens the kitchen immediately.')
    h+=go(root+'-'+groups.indexOf(regionalGroup),regionalGroup+' · 7 local kitchens',true)
    h+='<div class="cuisineGroups">'+groups.map((g,i)=>g===regionalGroup?'':go(root+'-'+i,g)).join('')+'</div>'
    h+='<hr><small>Featured kitchens</small>'+['indian','thai','chinese','ethiopian','diner','rail','drive','vadapav'].map(id=>item(restaurant(id))).join('')
    return h+(focused?'':go('opportunities','All business opportunities'))
   }
   const f=businessFor({k:2,cuisine:r.id}),sites=choices(m,f).filter(forUnit)
   h+='<div class="cuisineGroups">'+go(root+'-'+groups.indexOf(r.group),r.group)+go(root,'All cuisines')+'</div>'
   h+=card(r.name,menuLine(r)+row('Opening grant',money(r.grant))+row('Minimum space',r.min+' m²')+
    row('Up to '+r.jobs+' jobs','Uses '+r.input))
   if(!focused)h+='<div class="cuisineGroups">'+build(2)+build(11)+'</div>'
   if(!sites.length)h+=line('No suitable space. Try a larger unit or plan a new kitchen.')
   else h+=line('Choose a storefront. Staff start today. Sales settle next budget.'+(s.cash<r.grant?' The treasury cannot cover this grant yet.':''))
   for(const {u,score} of sites){
    h+=card(at(u),line(layouts[u.layout]+' · '+u.area+' m² · Site score '+score+'/100')+
     go('kitchen-'+r.id+'-'+u.i+'-'+u.j,'Open here · '+money(r.grant),true,s.cash<r.grant))
   }
   return h
  }
  if(sub==='quick')return h+commercePanel(s,d,c,m.food.points,offer,kit)
  if(sub==='founder'){
   const idea=options.find(v=>v.p.id===k)
   if(!idea)return h+line('This resident is no longer looking.')+go(route,'Other proposals')
   const {p,k:id}=idea,q=sectors[id],sites=choices(m,q).filter(forUnit)
   h+='<h3>'+p.name+' · '+q.type+'</h3>'+line(slots(q))+btn('ps-'+p.id,'Meet '+p.name,'action')+(focused?'':build(q.uses[0]))
   if(!sites.length)h+=line('No suitable vacancy yet. Build a unit or wait for a vacancy.')
   for(const {u,score} of sites){
    const key='start-'+id+'-'+u.i+'-'+u.j+'-'+p.id+'-'
    h+=card(at(u),line(score+'/100 · '+u.area+' m²')+go(key+0,'Loan · $24k, repaid over 12 budgets',true,s.cash<24)+go(key+1,'12 budgets rent-free · $36k',false,s.cash<36)+go(key+2,'Worker co-op · $12k',false,s.cash<12))
   }
   return h
  }
  if(sub==='firm'&&f){
   const deal=+b||0,{local,rival,cost,jobs,pressure,target,bonus}=bids(towns,d,k,deal)
   const wait=e.wait[d][k]-s.housing.cycle
   const atRisk=m.busy.filter(u=>u.b.revenue-u.b.cost-u.b.tax<Math.ceil(u.b.rent*pressure/30)).length
   h+='<h3>'+f.name+'</h3>'+line(f.type+' · '+slots(f))+row('Up to '+jobs+' jobs',money(f.pay)+' / year')+
    row('Est. added rent pressure','+'+pressure+'%')+row('Existing firms at risk',atRisk)+row('Estimated tax ceiling',deal===1?'Waived for 8 budgets':money(Math.round(jobs*(f.pay/24+2.85)*.09)))+
    line(pressure>=5?'Renters expect higher rents. Consider a housing covenant.':'Local employers welcome the jobs. '+([2,3,4].includes(deal)?'Residents back these terms.':''))+
    line(rival?'Best alternative · '+placeName(rival.u.d)+' at '+rival.score+'/100.':'No competing regional site.')+
    '<small>Negotiate terms</small>'+kit.choose('deal',packages.map(v=>v[0]),deal,'full')+line(packages[deal][3])+
    row('Upfront cost',money(cost))+row('Required bid score',target)
   if(wait>0)return h+line('Returns in '+wait+' budgets.')+go(route,'Other opportunities')
   if(!local.length)h+=line('No suitable vacant unit. Plan a compatible space to attract this company.')
   if(!focused)h+=build(f.uses[0])+go('pass-'+k,'Decline for 12 budgets')
   for(const v of local.filter(forUnit)){
    const score=v.score+bonus,win=score>=target
    h+=card(at(v.u),row('Site + offer',score+' points')+line(v.reasons.map(r=>r.label+' '+(r.n>0?'+':'')+r.n).join(' · '))+
     line(win?'Opening in '+(f.jobs>25?3:2)+' budgets.':rival?.score>=48?'This bid loses to '+placeName(rival.u.d)+'.':'The company would decline.')+
     go('bid-'+k+'-'+v.u.i+'-'+v.u.j+'-'+deal,win?'Sign · '+money(cost):'Submit losing bid',win,s.cash<cost))
   }
   return h
  }
  h+=dining+go(tab+'-quick','Quick invitations · storefront grants')+btn('groceries','Build a grocery or supermarket','action')
  if(options.length){
   const idea=({p,k})=>go(tab+'-founder-'+p.id,p.name+' · '+sectors[k].type)
   h+='<hr><small>Resident proposals</small>'+options.slice(0,3).map(idea).join('')
   if(options.length>3)h+='<details><summary>'+ (options.length-3)+' more resident proposals</summary>'+options.slice(3).map(idea).join('')+'</details>'
  }
  h+='<hr><small>Recruit across the Sound</small>'+line('Compare suitable units, negotiate terms and check competing towns before signing.')
  for(const q of sectors.slice().sort((a,b)=>Number(b.towns.includes(d))-Number(a.towns.includes(d)))){
   const best=choices(m,q)[0]
   const wait=m.wait[q.k]-m.cycle
   h+=go(tab+'-firm-'+q.k+'-0',q.type+' · '+(wait>0?'Returns in '+wait+' budgets':best?best.score+'/100':'Needs space'))
  }
 }else if(tab==='businesses'){
  if(sub==='space'){
   h+=line('Fit-out costs are added to construction. Public markets, food halls and incubators collect rent and cost $2k per budget to run.')
   for(const [j,l] of layouts.entries())h+=go('plan-'+j,l+(publiclyRun.includes(j)?' · Municipal':''))
   return h
  }
  h+=go(tab+'-space','Build commercial space',true)+go('opportunities','Fill a vacancy')
  const occupied=m.units.filter(u=>u.b).sort((a,b)=>b.b.bad-a.b.bad)
  if(!occupied.length)h+=line('No active leases yet. Any recent quick invitations enter the register at the next budget.')
  for(const u of occupied){
   const v=u.b,q=businessFor(v),a=accounts(m,u)
   const label=v.opening?'Opening in '+v.opening+(v.opening===1?' budget':' budgets'):v.bad>=2?'Struggling · '+v.bad+'/6 losses':v.good>=8?'Thriving':v.age<3?'New':'Established'
   const owner=people.get(v.owner)
   h+=card(v.name,line(at(u)+' · '+label)+
    (menuFor(v)&&!v.opening?menuLine(q)+go('opportunities-menus-'+u.i,'Menus, shifts & guests'):'')+
    (owner?btn('ps-'+owner.id,'Founder · '+owner.name,'storyLink'):'')+
    (v.opening?'':row('Jobs · local hires',v.jobs+' · '+v.staff.length)+row('Sales / costs / tax',[v.revenue,v.cost,v.tax].map(money).join(' / '))+row('Operating result',cash(v.revenue-v.cost-v.tax))+
     line([v.coop?'Worker cooperative':'',v.sponsor?'Market sponsor':'',v.local?'Local hiring':'',v.green?'Clean equipment':'',v.homes?'Housing allowance':'',v.relief?v.relief+' periods rent relief':'',v.holiday?v.holiday+' periods tax-free':'',v.loan?v.loan+' loan payments left':'',a.seasonal?'Low season':'',v.loss<0?'Station footfall +'+(-v.loss)+'%':v.loss?'Rail works −'+v.loss+'%':'',q.input?'Uses '+q.input:'',q.output?'Supplies '+q.output:''].filter(Boolean).join(' · '))+
     '<details><summary>Next budget & staff</summary>'+line('Payroll '+money(a.wages)+' · Rent '+money(a.rent)+' · Power '+money(a.energy)+' · Supplies '+money(a.supplies))+
     v.staff.map(id=>btn('ps-'+id,people.get(id)?.name||'Local resident','storyLink')).join('')+'</details>'+
     (v.bad&&!v.relief?go('relief-'+v.uid,'Six budgets of rent relief · $18k',false,s.cash<18):''))+
    btn('shopVisit-'+u.i,'Visit storefront','action'))
  }
  if(m.free.length)h+='<hr><small>Available units · Select to recruit</small>'+m.free.map(u=>go('lease-'+u.i+'-'+u.j,at(u)+' · '+layouts[u.layout]+' · '+u.area+' m²')).join('')
 }else{
  h+=row('Ongoing cost',money(upkeep(s,d))+' / budget')+line('These decisions apply only to '+placeName(d)+'.')
  for(const [j,[name,cost,description]] of policies.entries())h+=card(name,line(description)+go('policy-'+j,(m.policy[j]?'On · Disable':'Off · Enable')+' · '+money(cost),m.policy[j]))
 }
 return h
}
