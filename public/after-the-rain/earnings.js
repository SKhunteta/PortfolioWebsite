import {contracts,projects,bookedToday} from './industry.js'

// The quoted net is for the contract alone. Power and standing service fees
// already flow through the daily operating budget.
function shipyard(state,money){
 const yard=state.region.industry
 if(yard.job){
  const job=contracts[yard.job.type]
  return job.name+' is underway. The fee is paid. Collect '+money(job.pay)+' when the vessel launches.'
 }
 const jobs=contracts.filter((_,i)=>(!i||yard.shop)&&!bookedToday(state,i))
 if(!jobs.length)return 'Today’s contracts are booked. New jobs arrive at midnight.'
 return (yard.yard?'':'Open Bellhaven Shipyard for '+money(projects.yard[1])+'. ')+jobs.map(j=>
  j.name+' pays '+money(j.pay)+' at launch. After the '+money(j.fee)+' booking fee you keep '+money(j.pay-j.fee)+' before power.'
 ).join(' ')
}

export function earnings(state,town,brief,b,forecast,{money,signed,btn,row,open,closing}){
 const note=b.shortfall?'Today’s budget leaves '+money(b.shortfall)+' unfunded. Cut upkeep or add income.':
  b.rebate?'Residents get '+money(b.rebate)+' of surplus above the '+money(b.reserve)+' reserve limit. You keep grants and shipyard payouts.':
  forecast.net<0?(b.income<0?'Upkeep exceeds receipts. Review the daily costs below.':
   closing.net<0?'Tonight’s settlement draws on savings. Check the income already paid and loan payments below.':'Rail construction costs more than the remaining income tonight.'):
  'Daily income is what remains after upkeep and public services. The midnight forecast includes remaining income, debt payments and rail work.'
 const summary='<p>'+note+'</p>'+(!state.speed?btn('weather','Clock paused · Set speed','action'):'')
 let h='<h3>How to earn money</h3>'
 if(brief){
  const start=!town&&!state.awards.length&&state.lots[2].style===6&&!state.lots[2].protected&&!state.jobs.some(j=>j.i===2)
  h+='<article class="report"><small>Next grant · '+money(brief[3])+'</small><p>'+(start?'Turn the lot at Alderton Quay into a park or plaza.':brief[2])+' The grant pays automatically.</p>'+
   (start?btn('firstSite','Design the station lot','primary'):'')+
   btn('mail','Read the brief · '+brief[0],'action')+'</article>'
 }
 h+='<article class="report"><small>Shipyard contracts</small><p>'+shipyard(state,money)+'</p>'+
  btn('yard','View Bellhaven Shipyard','action')+'</article>'+
  '<article class="report"><small>Daily income</small><p>Improve parks and streets to raise beauty and satisfaction. Both add to daily income. Apartments contribute through residents and occupied homes. The city does not collect each tenant’s rent. Fill vacant storefronts to collect business taxes. Place grocers near homes that lack a store to increase sales tax.</p>'+
  btn('commerce','Invite businesses','action')+btn('groceries','Find gaps in grocery access','action')+
  (town<6?'<p>Charge visitors by the hour and residents for public parking permits. Apartment garages cost upkeep and earn no permit fees.</p>'+
    btn('parking','Set parking rates','action'):'')+'</article>'
 const f=b.factors
 const line=(name,n)=>n?row(name,signed(n)):''
 return '<div class="landSummary">'+row('Land tax per day',signed(b.landTax))+btn('values','View land values on the map','action')+'</div>'+summary+'<details id="dailyBudget"'+(open?' open':'')+'><summary>Daily budget breakdown</summary>'+
  '<small>Income & adjustments</small>'+
  row('Land tax',signed(b.landTax))+row('Business taxes',signed(b.shopsTax))+row('Grocery sales tax',signed(b.foodIncome))+
  line('Local rents, loans & policies',b.local)+row('Ferry fares',signed(b.fares))+
  line('Shipyard & power, net',b.power)+line('Longwater projects',b.forest)+line('Coho landings',b.salmon)+line('Shellfish, markets & smokehouse',b.fishFees)+
  line('Coast Road taxes',b.coastTax)+line('Charging & gas',b.fuel.fees)+line('Parking lifts',b.fees)+row('Meters & permits',signed(b.curb.fees))+
  '<details><summary>City & town operations · '+signed(b.civic)+'</summary><small>Before rounding</small>'+
  row('Alderton population',signed(f.population))+line('Housing & waiting list',f.housing)+line('Town development',f.towns)+
  row('Active frontages & parks',signed(f.frontages))+row('Beauty & culture',signed(f.culture))+row('Satisfaction',signed(f.satisfaction))+
  line('Connections & projects',f.links+f.projects+f.roads)+line('Bus & bike service',f.buses+f.bikes)+
  line('Robotics crews',f.crews)+line('Congestion',f.traffic)+'</details>'+row('Balance before upkeep',signed(b.receipts))+
  '<hr><small>Daily costs</small>'+line('Forest works, settlement routes & cleanup',-b.forestCare)+line('Station upkeep',-b.fuel.upkeep)+
  line('Coast Road services',-b.coastCare)+line('Highway upkeep',-b.highways)+line('Parking lift upkeep',-b.parking)+line('Weather & noise protection',-b.roadCare)+
  line('Curbs, decks & required bays',-b.curb.upkeep)+line('Apartment garages',-b.garages)+
  row('Buildings & grounds',signed(-b.sites))+row('Rail upkeep',signed(-b.rail))+row('Ferry upkeep',signed(-b.ferries))+
  row('Public services',signed(-b.services))+line('Resident rebates',-b.rebate)+line('Unfunded costs',b.shortfall)+
  row('Full day operating balance',signed(b.income))+line('Already paid today',-state.finance.advanced)+
  line('Loan payments',-closing.paid)+row('Rail construction',signed(-forecast.paid))+
  row('Midnight forecast',signed(forecast.net))+row('Operating reserve limit',money(b.reserve))+
  '<p>Public services take 75% of the surplus after upkeep. The reserve grows with infrastructure, up to $6M. Residents receive new surplus above the limit. Grants and contract payouts are separate.</p></details>'+h
}
