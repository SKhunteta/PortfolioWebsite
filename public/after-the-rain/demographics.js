import {portsNorth} from './northernRoutes.js'
import {ageBands,places,populations} from './census.js'
import {profilesFor} from './migration.js'
import {zoningPanel} from './development.js'
import {campusName} from './university.js'
import {towns} from './region.js'
import {ports} from './passage.js'
import {civicDate} from './calendar.js'
import {roster} from './people.js'

const fmt=n=>n.toLocaleString('en-US')
const signed=n=>n?(n>0?'+':'')+fmt(n):'0'
const name=d=>d<0?'Alderton Sound':d===0?'Alderton':d<6?towns[d][0]:ports[d].name
const sum=(ids,f)=>ids.reduce((n,d)=>n+f(d),0)
const option=(k,label,current)=>'<option value="'+k+'"'+(k===current?' selected':'')+'>'+label+'</option>'
const pct=(delta,n)=>n?(delta>0?'+':'')+(100*delta/n).toFixed(2)+'%':'—'

function trend(series){
 const values=series.map(a=>a.n),low=Math.min(...values),high=Math.max(...values)
 const path=values.map((n,i)=>(6+288*i/(values.length-1)).toFixed(1)+','+(high===low?36:62-52*(n-low)/(high-low)).toFixed(1)).join(' ')
 return '<svg class="trendLine" viewBox="0 0 300 72" role="img" aria-label="Population history, low '+low+', high '+high+'">'+
  '<path d="M6 10H294M6 36H294M6 62H294" stroke="#ffffff24"/><polygon points="6,70 '+path+' 294,70" fill="#87d3bf24" stroke="none"/>'+
  '<polyline stroke="#92d6c2" stroke-width="2.5" points="'+path+'"/></svg><div class="censusLegend">'+
  [series[0],series.at(-1)].map(a=>'<span>'+a.label+' · '+fmt(a.n)+'</span>').join('')+'</div>'
}
function pyramid(s,ids){
 const bands=ageBands(s,ids),top=Math.max(1,...bands)
 return '<h3>Age pyramid</h3>'+bands.map((n,i)=>
  '<div class="ageBand"><span>'+(i===8?'80+':10*i+'–'+(10*i+9))+'</span><span><b style="width:'+100*n/top+'%"></b></span><span>'+fmt(n)+'</span></div>').reverse().join('')+
  '<p>Residents in managed homes are counted individually, including families seeking a new home. Other neighborhoods and dormitories use age estimates.</p>'
}
function routes(y,ids,row){
 const paths=Object.entries(y.moves).filter(([k])=>ids.includes(+k[0])||ids.includes(+k[1])).sort((a,b)=>b[1]-a[1])
 const point=d=>{
  const [x,y]=d<6?towns[d].slice(1,3):ports[d].at
  return [49+(x-195)*.316,24+(y-202)*.32]
 }
 let svg='<svg class="censusMap" role="img" aria-label="Moves between towns in '+y.year+'" viewBox="0 0 320 195"><defs><marker id="migrate" viewBox="0 0 8 8" refX="8" refY="4" markerUnits="userSpaceOnUse" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8Z" fill="#f3ce94" stroke="none"/></marker></defs>'
 for(const [key,n] of paths){
  const [x,y]=point(+key[0]),[u,v]=point(+key[1]),length=Math.hypot(x-u,y-v)
  const dx=(u-x)/length,dy=(v-y)/length
  svg+='<path d="M'+x+' '+y+' Q'+((x+u)/2-dy*13)+' '+((y+v)/2+dx*13)+' '+(u-dx*9)+' '+(v-dy*9)+'" stroke="#90cbbd" stroke-width="'+Math.min(4,1+Math.sqrt(n)*.6)+'" marker-end="url(#migrate)"/>'
 }
 for(const d of places){
  const [x,y]=point(d)
  svg+='<circle cx="'+x+'" cy="'+y+'" r="4" fill="'+(ids.includes(d)?'#f3ce94':'#8caaa6')+'"/><text x="'+x+'" y="'+(y+(d===6||d===3||d===2?-10:18))+'">'+name(d)+'</text>'
 }
 return svg+'</svg>'+(paths.length?paths.map(([k,n])=>row(name(+k[0])+' → '+name(+k[1]),fmt(n))).join(''):'<p>No moves between these towns recorded this year.</p>')
}
export function demographics(s,metrics,view,btn,row){
 const {current,years}=s.census,periods=[...years,current]
 const d=view.town,ids=d<0?places:[d],y=years.find(a=>a.year===view.year)||current
 const live=y===current,counts=populations(s),now=sum(ids,i=>counts[i])
 const total=k=>sum(ids,i=>y.areas[i][k]),start=total('start'),end=live?now:total('end')
 const delta=end-start,tab=view.tab
 let out='<section class="census"><small>People of the Sound</small><h2>Population</h2>'+
  '<div class="censusPick"><select aria-label="Population area" id="censusTown">'+[-1,...places].map(k=>option(k,name(k),d)).join('')+'</select>'+
  (tab<2?'<select aria-label="Census year" id="censusYear">'+periods.slice().reverse().map(a=>option(a===current?-1:a.year,a.year+(a===current?' · live':''),live?-1:y.year)).join('')+'</select>':'')+'</div>'+
  '<div class="tabs">'+['Growth','Moves','Ages','Housing'].map((label,i)=>btn('census-'+i,label,i===tab?'active':'')).join('')+'</div>'
 if(tab<2){
  out+='<small>'+(live&&s.day===y.from?civicDate(s.day):civicDate(y.from)+' – '+(live?civicDate(s.day):'31 Dec '+y.year))+'</small>'+
   '<div class="censusTotal">'+fmt(end)+'<span>'+signed(delta)+' &nbsp; '+pct(delta,start)+'</span></div>'
 }
 if(tab===0){
  const series=[{label:'Start',n:sum(ids,i=>(years[0]||current).areas[i].start)},
   ...years.filter(a=>a.year<y.year).map(a=>({label:a.year,n:sum(ids,i=>a.areas[i].end)})),{label:live?'Today':y.year,n:end}].slice(-21)
  out+=trend(series)+row('Opening population',fmt(start))+row('Births',signed(total('births')))+row('Deaths',signed(-total('deaths')))+
   row('Immigration',signed(total('arrivals')))+row('Emigration',signed(-total('departures')))+
   (d>=0?row('From other towns',signed(total('inward')))+row('To other towns',signed(-total('outward'))):'')+row(live?'Residents today':'Year-end population',fmt(end))
  const past=years.filter(a=>a.year<y.year).slice(-4)[0]||y
  const days=(live?s.day:years[years.indexOf(y)+1]?.from??current.from)-past.from
  if(days>=90){
   const rate=(end-sum(ids,i=>past.areas[i].start))*365.2425/days
   out+='<hr>'+row('Five-year projection',fmt(Math.max(0,Math.round(end+rate*5))))+'<p>Continues the average daily change over '+fmt(days)+' days. Future projects and housing limits may change the trend.</p>'
  }else out+='<p>A five-year projection appears after 90 days of records.</p>'
  if(d<0)out+='<hr><small>Compare towns</small>'+places.map(i=>btn('censusTown-'+i,name(i)+' · '+fmt(live?counts[i]:y.areas[i].end)+' &nbsp; ('+signed((live?counts[i]:y.areas[i].end)-y.areas[i].start)+')','action')).join('')
  if(d<0&&live&&s.north){
   const settlements=s.longwater?.projects?.filter(p=>p.village)||[]
   const total=portsNorth.reduce((a,q)=>a+s.north.towns[q.id].count,0)+sum(settlements,p=>p.village.population)
   out+='<hr><small>Longwater · Northern communities</small>'+portsNorth.map(q=>row(q.name,fmt(s.north.towns[q.id].count))).join('')+
    (settlements.length?'<small>Longwater · Settlements</small>'+settlements.map(p=>row(p.name,fmt(p.village.population))).join('')+btn('worldMap','Manage settlements','action'):'')+
    row('Longwater residents',fmt(total))+row('Sound and Longwater',fmt(total+now))+btn('north-board','Northern routes','action')
  }
 }else if(tab===1){
  out+='<h3>Moves within the Sound</h3>'+routes(y,ids,row)+'<hr><small>From outside the Sound</small>'+
   row('New residents',fmt(total('arrivals')))+row('Former visitors',fmt(total('visitors')))+row('Recruited workers in rentals',fmt(total('workers')))+
   row('New students',fmt(total('students')))+row('Graduates who stayed',fmt(total('stayed'))+' / '+fmt(total('graduates')))+
   '<p>Moving between towns changes the local count only. New students, workers and visitors are included in arrivals.</p>'
  if(live){
   const recent=[...roster(s).values()].filter(p=>p.h?.route&&!p.part&&ids.includes(p.d)&&p.h.arrivalDay>=y.from).sort((a,b)=>b.h.arrivalDay-a.h.arrivalDay).slice(0,3)
   if(recent.length)out+='<small>Meet recent arrivals</small>'+recent.map(p=>btn('ps-'+p.id,p.name+' · '+p.h.route,'action')).join('')
  }
 }else if(tab===2){
  out+=row('Residents today',fmt(now))+pyramid(s,ids)
  for(const i of ids)if(campusName(i))out+=row(campusName(i),s.census.towns[i].students+' in dorms')
 }else{
  const profiles=profilesFor(s,metrics),homes=sum(ids,i=>profiles[i].homes),vacant=sum(ids,i=>profiles[i].vacant)
  const waiting=s.housing.queue.filter(h=>ids.includes(h.from)).length
  out+='<small>Managed homes today</small>'+row('Occupied / total',fmt(homes-vacant)+' / '+fmt(homes))+row('Vacant',fmt(vacant))+
   row('Households seeking a home',fmt(waiting))+row('Paying over 35% of income',fmt(sum(ids,i=>profiles[i].strained)))+
   row('Additional homes for 5% vacancy',fmt(Math.max(0,Math.ceil((homes-vacant+waiting)/.95)-homes)))
  if(d<0)out+='<hr><small>Housing and private zoning</small>'+places.map(i=>btn('censusTown-'+i,name(i)+' · '+(profiles[i].homes?profiles[i].vacant+' vacant':i>=2&&i<=5?'View zoning':'No managed homes'),'action')).join('')
  else{
   const p=profiles[d]
   out+=zoningPanel(s,d,btn)+'<hr><small>'+name(d)+' · estimates</small>'+row('Jobs',fmt(p.jobs))+row('Hiring sector',p.sector)+
    row('Job loss pressure',Math.round(p.severity*100)+'%')+row('Quality of life',p.score+' / 100')+
    Object.entries(p.factors).map(([k,v])=>row(k,v+' / 100')).join('')+
    '<p>Services, streets and local businesses influence these scores. Street safety reflects lighting, crossings, vacancy and traffic.</p>'
  }
 }
 return out+'</section>'
}
