import {portsNorth,stampNorth,nowNorth} from './northernRoutes.js'
import {outsidePorts} from './outsidePorts.js'

const ports=[
 {id:5,code:'PEL',name:'Port Ellis'},{id:6,code:'BHV',name:'Bellhaven'},
 {id:7,code:'SPN',name:'Spruce Narrows'},...portsNorth,...outsidePorts
]
const port=id=>ports.find(p=>p.id===id)
const wingCost=300
const carriers={
 EA:{name:'Ellis Air',plane:'Sound 48',rows:12,call:'Fasten your belt and tuck bags under the seat ahead.'},
 IN:{name:'Inlet Air',plane:'Tern 6',rows:3,call:'Buckle up. Leave the aisle clear for the pilot.'},
 IA:{name:'Island Air',plane:'Skiff 8',rows:4,call:'Keep your belt on until we tie up at the float.'}
}
// Keep the ledger independent of timetable indices. Rebuild printed passes from
// trusted route data so a city import can never supply markup to the wallet.
function service({from,to,sea,number}){
 if(sea)return
 const other=from===5?to:to===5?from:0
 if(other===5)return ['EA','21',2,50]
 if(other===6||other===7)return ['IA',(from===5?'0':'1')+other,from===5?1:'Float',50]
 if(other===8||other===9)return ['EA',String((other===8?31:41)+(from===5?0:1)),from===5?other-5:1,other===8?125:175]
 if((from===8&&to===9)||(from===9&&to===8))return ['EA',from===8?'51':'52',1,100]
 if((from===9&&to===10)||(from===10&&to===9))return ['IN',from===9?'11':'12',1,150]
 if(outsidePorts.some(p=>p.id===other)&&typeof number==='string'&&/^EA \d{3}$/.test(number))
  return ['EA',number.slice(3),from===5?2:1,250]
}
export function boardingCall(r){
 const flight=service(r)
 if(!flight)return ''
 const [code,num]=flight
 return code+' '+num+' · '+carriers[code].call
}
const badge=code=>'<svg aria-hidden="true" viewBox="0 0 32 24">'+(code==='EA'?
 '<path fill="#e59637" d="M1 19 13 2h8L9 19Z"/><path fill="#fff" d="M12 19 24 2h6L18 19Z"/>':
 code==='IN'?'<path fill="#f0e9d4" d="M1 5 16 12 31 5 16 21Z"/>':
 '<path fill="#fff" d="M1 10q7-8 15 0t15 0v5q-7 8-15 0T1 15Z"/>')+'</svg>'
function ticket(r,depart,flown){
 const flight=service(r)
 if(!flight||!Number.isFinite(depart))return ''
 const [code,num,gate,points]=flight,c=carriers[code],a=port(r.from),b=port(r.to)
 const seat=r.from===r.to?'10D':(1+(Math.floor(depart/1440)+Number(num))%c.rows)+(r.from<r.to?'A':code==='EA'?'D':'B')
 return '<div class="airPass air'+code+'"><div>'+badge(code)+'<b>'+c.name+'</b><span>'+code+' '+num+'</span></div>'+
  '<section><small>'+(flown?'Flown':'Boarding pass')+' · '+stampNorth(depart)+'</small>'+
  '<strong>'+a.code+' → '+b.code+'</strong>'+
  (a===b?'Sound Loop · Port Ellis':a.name+' → '+b.name)+
  '<div><b>'+(gate==='Float'?gate:'Gate '+gate)+'</b>Seat '+seat+'<span>'+c.plane+'</span></div></section>'+
  '<footer>Coast Club <b>+'+points+' pts</b></footer></div>'
}
export function boardingPass(r,depart){
 const card=ticket(r,depart,false)
 return card?card+'<p class="airCall">“'+boardingCall(r)+'”</p>':''
}

const count=n=>Number.isSafeInteger(n)&&n>=0?n:0
export function normalizeAirline(s){
 const a=s.airline||{}
 const passes=[]
 if(Array.isArray(a.passes))for(const p of a.passes.slice(0,12)){
  if(!p||!service(p)||!Number.isSafeInteger(p.depart)||p.depart<0||p.depart>=144000000)continue
  const {from,to,depart}=p
  passes.push({from,to,number:from>10||to>10?p.number:undefined,depart})
 }
 return s.airline={points:count(a.points),flights:count(a.flights),wing:a.wing===true,passes}
}
// A completed arrival is the only credit point, including skipped journeys.
// The on-demand floatplanes and loop can fly twice in the same civic minute.
export function awardFlight(s,r,depart=nowNorth(s)){
 const flight=service(r)
 if(!flight||!Number.isFinite(depart)||depart<0)return 0
 const a=s.airline||normalizeAirline(s)
 const {from,to,number}=r
 depart=Math.floor(depart)
 if((from>=8||to>=8)&&a.passes.some(p=>p.from===from&&p.to===to&&p.depart===depart))return 0
 a.passes.unshift({from,to,number,depart})
 if(a.passes.length>12)a.passes.pop()
 a.flights++
 a.points+=flight[3]
 return flight[3]
}
export function redeemAir(s){
 const a=s.airline||normalizeAirline(s)
 if(a.wing)return 'Wingtip view is already yours.'
 if(a.points<wingCost)return 'Earn '+(wingCost-a.points)+' more points to unlock Wingtip.'
 a.points-=wingCost
 a.wing=true
 return 'Wingtip unlocked · Board EA 21 and switch from Window to Wingtip.'
}

export function airlinePanel(s,btn){
 const a=s.airline||normalizeAirline(s)
 const back=s.north?.at>5?btn('north-board','Back to departures','action'):btn('departures','Flight board','action')
 return '<small>Ellis Air & partners</small><h2>Coast Club</h2>'+
  '<div class="airMember">'+badge('EA')+'<b>'+a.points.toLocaleString()+' points</b><span>'+a.flights+' flight'+(a.flights===1?'':'s')+'</span></div>'+
  (a.wing?'<p>Wingtip unlocked. On the Sound Loop, switch from Window to Wingtip to look back across the wing.</p>':
   '<p>Earn points on arrival with all three airlines. Finish the Sound Loop for 50 points. Spend 300 to unlock the EA 21 wingtip camera permanently.</p>'+
   (a.points>=wingCost?btn('redeemAir','Unlock Wingtip · 300 points','primary'):'<small>'+(wingCost-a.points)+' points to Wingtip</small>'))+
  back+'<hr><small>Last 12 boarding passes</small>'+
  (a.passes.length?ticket(a.passes[0],a.passes[0].depart,true)+
   (a.passes.length>1?'<details><summary>Earlier flights ('+(a.passes.length-1)+')</summary>'+a.passes.slice(1).map(p=>ticket(p,p.depart,true)).join('')+'</details>':''):
   '<p>Your first pass will appear here after landing.</p>')+
  '<hr><small>Fleet & history</small><h3>Ellis Air · Sound 48</h3>'+
  '<p>In 1976 two Port Ellis dockworkers bought a mail plane and painted the tail with the gold and white stripes from their crane. Look for those stripes on the teal tails of today’s twin turboprops and the badges on crew vests.</p>'+
  '<p>The high wing gives 48 passengers a view down into the coves. On EA 21, seat 10D looks back across the Sound just behind the wing.</p>'+
  '<h3>Inlet Air · Tern 6</h3><p>When the mail contract ended in 1998, families in Widow’s Inlet bought the six-seater together. The cream gull on its red tail is still on the village postmark. The pilot brings the mail bag to Black Bear every Monday, Wednesday and Friday when the weather holds.</p>'+
  '<h3>Island Air · Skiff 8</h3><p>From Float A, eight-seat floatplanes serve Bellhaven and Spruce Narrows on demand. The first tickets were handwritten on the backs of ferry timetables.</p>'
}
