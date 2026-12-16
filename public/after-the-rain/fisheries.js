import {dateOf,civicDate} from './calendar.js'
import {run} from './salmon.js'
import {ports} from './passage.js'

const {round,min,max,floor,ceil}=Math
export const boats=[
 {name:'Second Bell',captain:'Ruth',town:6,catch:'Coho',season:'Jul–Nov',gear:'lift the net'},
 {name:'Copper Kettle',captain:'Kit',town:6,catch:'Dungeness crab',season:'Nov–Mar',gear:'haul a pot'},
 {name:'Little Wren',captain:'Ana',town:7,catch:'Pacific oysters',season:'All year',gear:'lift a basket'}
]
const projects={
 racks:['Seed two more oyster rafts',85],
 market:['Expand both pier markets',95],
 smoke:['Open Bellhaven smokehouse',125],
 grass:['Restore eelgrass beds',65]
}
const fish=['Pacific herring','Kelp greenling','Striped perch','Coho salmon']
const initial=()=>({coho:100,limit:16,spawners:0,stock:8500,rebuilding:false,market:false,smoke:false,grass:false,racks:null,
 casts:0,log:[],sailed:[0,0,0],last:-1})
const count=(n,cap=1e8)=>Number.isSafeInteger(n)&&n>=0&&n<=cap

export function restore(s){
 const old=s.fishery,f=s.fishery=initial()
 if(!old)return f
 for(const k of ['market','smoke','grass'])f[k]=old[k]===true
 if(count(old.racks,s.day))f.racks=old.racks
 if([0,50,100].includes(old.coho))f.coho=old.coho
 if([0,8,16,32].includes(old.limit))f.limit=old.limit
 if(count(old.spawners,20000))f.spawners=old.spawners
 if(count(old.stock,10000))f.stock=old.stock
 f.rebuilding=f.stock<3000||(old.rebuilding===true&&f.stock<4500)
 if(count(old.last,s.day))f.last=old.last
 if(count(old.casts))f.casts=old.casts
 f.sailed=f.sailed.map((_,i)=>count(old.sailed?.[i])?old.sailed[i]:0)
 if(Array.isArray(old.log))for(const item of old.log.slice(0,10)){
  if(count(item?.day,s.day)&&count(item.kind,3)&&count(item.cm,100)&&[6,7].includes(item.town))
   f.log.push({day:item.day,kind:item.kind,cm:item.cm,town:item.town})
 }
 return f
}

// The co-op counts a landing once. Sell fresh first, then smoke surplus
// coho and send the balance to the existing cannery and mainland buyers.
export function report(s,day=s.day){
 const f=s.fishery||initial(),month=dateOf(day).getUTCMonth()+1
 const salmon=run(day===s.day?s:{...s,day})
 const winter=month>=11||month<=3
 const crab=winter&&!f.rebuilding&&f.stock>=3000?min(f.limit,floor(f.stock/260)):0
 const mature=f.racks!==null&&day-f.racks>=30
 const rafts=mature?3:1,marketLimit=f.market?10:4
 const oyster=rafts*(month>=6&&month<=8?3:5)
 const cases=[salmon.cases,crab,oyster]
 const fresh=cases.map(n=>min(n,marketLimit))
 const oysterFloor=ceil(max(0,rafts*3-marketLimit)/6)
 const smoked=f.smoke?min(24,cases[0]-fresh[0]):0
 const canned=cases[0]-fresh[0]-smoked
 const packed=crab+oyster-fresh[1]-fresh[2]
 const sales=fresh.reduce((a,b)=>a+b,0)
 const shellFees=round((crab*1.5+oyster)/12)
 const marketFees=floor(sales/7),processing=floor(smoked/6)
 const fees=shellFees+marketFees+processing
 return {salmon,winter,cases,mature,oysterFloor,fresh,smoked,canned,packed,sales,fees,shellFees,marketFees,processing,
  // Wholesale units use the same scale as private fleet and processor output.
  supply:{6:ceil((canned+crab-fresh[1])/12),7:ceil((oyster-fresh[2])/6)},provisions:ceil(smoked/8)}
}

// Settle the previous day's pressure once, after firms have bought their fish.
// Stock is a simulated index in hundredths. The fishery reopens after recovery.
export function daily(s){
 const f=s.fishery
 if(!f||f.last>=s.day)return
 const {cases:[,crab],salmon}=report(s,s.day-1)
 f.spawners=min(20000,f.spawners+salmon.allowance-salmon.cases)
 f.stock=max(0,min(10000,f.stock+(f.grass?24:12)-crab*3))
 f.rebuilding=f.stock<3000||(f.rebuilding&&f.stock<4500)
 f.last=s.day
}

export function change(s,key){
 const f=s.fishery
 if(/^coho-(0|50|100)$/.test(key)){f.coho=Number(key.slice(5));return 'Coho allowance · '+f.coho+'%'}
 if(/^limit-(0|8|16|32)$/.test(key)){f.limit=Number(key.slice(6));return 'Crab limit · '+f.limit+' cases a day'}
 if(!Object.hasOwn(projects,key)||f[key]!==initial()[key])return
 const [label,cost]=projects[key]
 if(s.cash<cost)return
 s.cash-=cost
 f[key]=key==='racks'?s.day:true
 return label+' · $'+cost+'k'
}

export function cast(s,town){
 const n=++s.fishery.casts
 const seed=(Math.imul(n,2654435761)+s.day*777+town*17)>>>0
 const kind=(seed>>>10)%(run(s).cases?4:3)
 const cm=[12,23,16,42][kind]+(seed>>>17)%[16,24,21,40][kind]
 return {kind,day:s.day,town,cm,wait:2.5+(seed%31)/10}
}
const label=item=>fish[item.kind]+' · '+item.cm+' cm'
export function reel(s,e,t){
 if(!e.cast||e.result)return
 const {kind,cm,day,town,wait}=e.cast,age=t-e.start-wait
 if(age<0||age>4)e.result=age<0?'Too early · Wait for the float to dip':'It slipped away'
 else{
  s.fishery.log.unshift({kind,cm,day,town})
  s.fishery.log.length=min(10,s.fishery.log.length)
  e.release=t
  e.result=label(e.cast)+' · Released'
  return true
 }
}

export function panel(s,town,{btn,row,money}){
 const f=s.fishery,r=report(s),a=r.salmon
 const link=(k,title,cls='action')=>btn('fish-'+k,title,cls)
 const build=k=>{
  const [label,cost]=projects[k]
  return f[k]===initial()[k]?link(k,label+' · '+money(cost)):row(({racks:'Two extra rafts',market:'Market stalls',smoke:'Smokehouse',grass:'Eelgrass beds'})[k],k==='racks'&&!r.mature?'Growing · '+(30+f.racks-s.day)+' d':k==='grass'?'Restored':'Open')
 }
 const choices=(k,values,suffix)=>'<div class="tabs">'+values.map(n=>link(k+'-'+n,n?n+suffix:'Close',n===f[k]?'active':'')).join('')+'</div>'
 const home=town===7?7:6
 return '<small>Sound fisheries · '+civicDate(s.day)+'</small><h2>The working tide</h2>'+
  row('Landing & market fees · Beta',money(r.fees+a.fees)+' / day')+
  '<div class="tabs fishTabs">'+['Fleet','Quotas','Markets','Log'].map((v,i)=>link('jump-'+i,v,'')).join('')+'</div>'+
  '<p>Borrow a rod or join a dawn run. Trips take you to the island and pause the city clock.</p>'+
  link('cast-'+home,'Fish from '+ports[home].name+' pier','primary')+
  link('cast-'+(13-home),'Fish from '+ports[13-home].name+' pier')+
  '<hr><small id="fishSection0">Fleet · Daily landings</small>'+
  boats.map((b,i)=>'<article class="report">'+row(b.name,r.cases[i]+' cases')+
    '<p>'+b.catch+' · '+b.season+' · '+ports[b.town].name+'</p>'+
    (r.cases[i]?link('boat-'+i,'Join '+b.captain+' at dawn · '+b.gear):'<p>'+(i===1&&r.winter&&f.rebuilding?'Recovery closure':'Tied up · No landings')+'</p>')+
    (f.sailed[i]?row('Completed trips',f.sailed[i]):'')+'</article>').join('')+
  '<hr><small id="fishSection1">Conservation · Civic calendar</small>'+
  '<p>West Fork coho · Take a share of the allowable run. Leaving more spawners improves the June fry count and returns three years later.</p>'+
  choices('coho',[0,50,100],'%')+row('Coho · Landed / allowed',a.cases+' / '+a.allowance)+row('Cannery shifts',a.shifts)+link('river','Manage West Fork habitat')+
  '<p>Crab · Daily case limit. Pots come in below 30% stock and reopen at 45%. Rest the grounds or restore eelgrass to rebuild the nursery.</p>'+
  choices('limit',[0,8,16,32],'')+row('Crab stock',(f.stock/100).toFixed(1)+'%')+
  '<div class="distance"><div style="width:'+f.stock/100+'%"></div></div>'+
  row('Recovery per day',f.grass?'0.24 points':'0.12 points')+
  row('Harvest per day','−'+(r.cases[1]*.03).toFixed(2)+' points')+build('grass')+
  '<hr><small id="fishSection2">Waterfront market · Beta · '+money(s.cash)+' available</small>'+
  '<p>Spruce Narrows · One raft produces 5 cases daily, 3 in summer. New beds mature in 30 days.</p>'+build('racks')+
  '<p>Markets take the first '+(f.market?10:4)+' cases per species. A smokehouse can preserve up to 24 surplus coho cases each day. Other landings supply processors and restaurants through the ferry network.</p>'+
  row('Fresh · Both piers',r.sales+' cases')+row('Bellhaven · Canned / smoked',r.canned+' / '+r.smoked)+row('Shellfish packed',r.packed+' cases')+
  row('Coho / shellfish fees',money(a.fees)+' / '+money(r.shellFees))+row('Market / smokehouse',money(r.marketFees)+' / '+money(r.processing))+
  build('market')+build('smoke')+
  link('cannery-6',f.smoke?'Visit the smokehouse · 05:00–17:00':'Visit Bellhaven Cannery')+
  '<p>Pier stalls trade 05:00–19:00 when there’s a catch.</p>'+
  [6,7].map(d=>link('pier-'+d,'Visit '+ports[d].name+' market')).join('')+
  btn('commerce','Local economy · Recruit fleets & processors','action')+
  '<hr><small id="fishSection3">Release log · Last ten catches</small>'+
  (f.log.length?f.log.map(v=>'<p><b>'+label(v)+'</b><br>'+ports[v.town].name+' · '+civicDate(v.day)+'</p>').join(''):'<p>Cast from either pier. Reel in when the orange float dips.</p>')
}
