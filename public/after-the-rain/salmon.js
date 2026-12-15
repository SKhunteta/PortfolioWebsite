import {impact} from './forestIndustry.js'
import {dateOf} from './calendar.js'
import {season} from './seasons.js'
import {walkLegs,walkBody} from './streetlife.js'
import {tideOffset} from './tides.js'
import {ports} from './passage.js'

const {sin,cos,PI,round,min,max}=Math
// West Fork coho. A few bridged sections of the river and the working
// cannery stand in for a watershed. Model units are illustrative, not a
// stock assessment. See The Nature of Southeast Alaska (2014), pp. 192–196.
const yearOf=s=>dateOf(s.day??0).getUTCFullYear()
const blank=()=>({open:false,wood:true,broods:[]})
// Model two winters in fresh water and a year at sea. A new bridge cannot
// retroactively rescue a brood that left the watershed years ago.
export function restore(s){
 const old=s.salmon,year=yearOf(s)
 const x=s.salmon=blank()
 x.open=old?.open===true
 x.wood=old?.wood!==false
 if(Array.isArray(old?.broods))for(const b of old.broods.slice(-4)){
  if(Number.isInteger(b?.year)&&b.year>=year-3&&b.year<=year&&
     Number.isInteger(b.fry)&&b.fry>=10&&b.fry<=100&&!x.broods.some(a=>a.year===b.year))
   x.broods.push({year:b.year,fry:b.fry})
 }
 return x
}
const spawningBonus=s=>min(15,Math.floor((s.fishery?.spawners||0)/450))
export function nursery(s){
 // The editable edge of Stillwater starts 18 metres inland. On the first
 // blocks by West Fork, roofs and paving shed water into the small creeks.
 let shade=0,hard=0
 for(const p of s.region?.plots?.[4]||[]){
  if(p.x> -78)continue
  if(p.style===4)shade+=4
  else if(p.style===10&&p.health>0)shade+=1
  else if(p.style<=8||p.style>=15)hard+=round(p.w*p.d/65)
 }
 for(const [x,,,,kind] of s.region?.grid?.[4]||[])if(kind==='road'&&x<=-78)hard+=6
 const {open,wood}=s.salmon||blank()
 return min(100,max(10,28+spawningBonus(s)+(open?30:0)+(wood?32:0)+min(10,shade)-min(32,hard)-impact(s).fish))
}

export function daily(s){
 const dt=dateOf(s.day)
 if(dt.getUTCMonth()!==5||dt.getUTCDate()!==1)return
 const x=s.salmon||restore(s),year=dt.getUTCFullYear()
 if(x.broods.some(b=>b.year===year))return
 x.broods=x.broods.filter(b=>b.year>=year-3)
 x.broods.push({year,fry:nursery(s)})
 if(s.fishery)s.fishery.spawners=0
}

// Only the view uses the festival calendar. Daily landing fees are always
// based on the civic date, even if a winter player is looking at September.
export function run(s,preview=false){
 const dt=dateOf(s.day??0),year=dt.getUTCFullYear()
 const month=preview?season(s).month:dt.getUTCMonth()+1
 const brood=year-3
 const fry=s.salmon?.broods?.find(b=>b.year===brood)?.fry??60
 const ocean=.93+.11*cos((year-2042)*2.3)
 const strength=round(fry*ocean*([0,0,0,0,0,0,0,.23,.53,1,.94,.44,0][month]||0))
 const allowance=round(strength*1.7),share=(s.fishery?.coho??100)/100
 const cases=round(allowance*share),landed=strength*share
 const shifts=!cases?0:landed>=79?3:landed>=40?2:1
 return {year,brood,fry,strength,allowance,shifts,cases,fees:round(cases/18)}
}

const works={
 span:{open:true,cost:145,label:'Bridge the spring channel'},
 pipe:{open:false,cost:-42,label:'Sell bridge timber and pipe the spring'},
 clear:{wood:false,cost:-35,label:'Sell the stranded cedar'},
 anchor:{wood:true,cost:86,label:'Anchor root wads'}
}
const canDo=(x,p)=>p&&(p.wood!==undefined?p.wood!==x.wood:p.open!==x.open)
export function action(s,d,key,api){
 if(key==='visit')return api.go(4,-135,52.5,.14,-.51)
 if(key==='landing')return api.go(6,-42,18.5,1.1,-.19)
 const p=Object.hasOwn(works,key)&&works[key],x=s.salmon||restore(s)
 if(!canDo(x,p))return
 if(p.cost>0&&s.cash<p.cost)return api.note('West Fork needs $'+p.cost+'k for this work.')
 s.cash-=p.cost
 if(p.wood!==undefined)x.wood=p.wood
 else x.open=p.open
 api.note('West Fork · '+p.label+' · June nursery forecast '+nursery(s)+'/100')
 return true
}

const stamp=(key,text,btn)=>btn('nature-salmon-'+key,text,'action')
const shiftsText=n=>n===0?'Off season':n+' shift'+(n===1?'':'s')+' · 05:00–'+['','11','17','23'][n]+':00'
export function panel(s,d,btn){
 if(d!==4&&d!==6&&d!==0)return ''
 const a=run(s,true)
 return '<p><b>West Fork coho</b> · '+(a.shifts?a.cases+' cases at Bellhaven. Look for red backs under the bridge and the coho special at Drift Coffee.':a.strength?'Fishing is closed. Watch the run under the bridge.':'Fish return July through November. Try Autumn to catch the run.')+'</p>'+
  stamp('visit','Watch from West Fork Bridge',btn)+stamp('landing','Visit Bellhaven Cannery',btn)+
  btn(d===4?'hydro':'yard','Manage the salmon run','action')
}
export function fishery(s,btn,row){
 const a=run(s),x=s.salmon||blank()
 const year=a.year+(dateOf(s.day??0).getUTCMonth()>=5?1:0)
 let h='<hr><small>Stillwater to Bellhaven · West Fork coho</small>'+
  row('Landings today',a.cases+' cases · +$'+a.fees+'k')+row('Cannery',a.strength&&!a.cases?'Conservation closure':shiftsText(a.shifts))+btn('fisheries','Fishing fleet, quotas & pier markets','action')+
  '<p>'+a.brood+' fry shelter index · '+a.fry+'/100. Coho run July–November, strongest in September and October. Ocean conditions vary each year.</p>'
 if(s.sound?.view)h+='<p>Season preview changes the scene. Accounts follow the civic date.</p>'
 h+=stamp('landing','Visit the cannery',btn)+stamp('visit','Watch from West Fork Bridge',btn)+
  '<p>On 1 June '+year+', we count the young fish. After two winters in the river and a year at sea, survivors return in '+(year+3)+'.</p>'+
  row('Next fry count · forecast',nursery(s)+'/100')+
  (spawningBonus(s)?row('Coho protected by quotas','+'+spawningBonus(s)+' points'):'')+
  (impact(s).fish?row('Longwater sediment','−'+impact(s).fish+' points'):'')+
  '<p>'+ (x.open?'A small bridge keeps the spring channel open in winter.':'A steep pipe cuts off the warm spring refuge.')+' '+
  (x.wood?'Stranded cedar shelters fry in floods.':'Young fish have lost the calm pools under the roots.')+
  ' Parks and trees near the west bank help. Paving it hurts.</p>'
 for(const [k,p] of Object.entries(works))if(canDo(x,p))
  h+=stamp(k,p.label+' · '+(p.cost<0?'+':'')+'$'+Math.abs(p.cost)+'k',btn)
 if(x.broods.length){
  h+='<details><summary>Return years · June counts</summary>'
  for(const b of x.broods)h+=row('Run of '+(b.year+3),b.year+' · '+b.fry+'/100')
  h+='</details>'
 }
 return h
}

export function observations(s,d,pos){
 if(d!==4&&d!==6)return []
 const a=run(s,true)
 if(a.shifts&&d===6&&Math.hypot(pos.x+33,pos.z+12)<6)
  return [{id:'drift-coho',title:'Fresh at Drift Coffee',kind:'fish',x:-33,z:-12,phase:String(a.year),
   text:'The chalk fish is back on the board at Drift. Ida saves the collars for the crew coming off shift.'}]
 const fork=d===4,x=fork?-135:-36,z=fork?52:15
 if(!(fork?a.strength:a.shifts)||Math.hypot(pos.x-x,pos.z-z)>13)return []
 const phase=a.year+'-'+a.shifts
 return [{id:fork?'fork-coho':'bellhaven-catch',title:fork?'The bridge count':'Tam’s second bell',kind:'fish',x,z,phase,
  text:fork?'A silver back turns red in the shallows. These fish first came up through the gravel in '+a.brood+'.':
   a.cases+' cases landed today. '+(a.shifts>1?'The second shift is on. Someone left a dry shirt by the door.':'One shift. The seamer falls quiet before lunch.')}]
}

// Small, untextured models shared by both renderers. A salmon points along
// +Z. Three tail poses flex at the peduncle without stretching the head.
export function kit({tri,box,pole,end}){
 const part=()=>end(0,0,0,0,false)
 const fish=[]
 for(const bend of [-.077,0,.077]){
  const top=0x335a5d,belly=0xffe7c0
  let prev
  for(const [z,x,r] of [[-.29,bend*.43,.03],[-.1,0,.097],[.093,0,.106],[.21,0,.075],[.326,0,.019]]){
   const ring=[[x,r,z],[x+r*.68,.04*r,z],[x,-r,z],[x-r*.68,.04*r,z]]
   if(prev)for(let i=0;i<4;i++){
    const j=(i+1)%4,color=z>.22?top:i===0||i===3?0xbe5845:belly
    tri(prev[i],ring[i],ring[j],color)
    tri(prev[i],ring[j],prev[j],color)
   }
   prev=ring
  }
  for(const k of [-1,1]){
   tri([bend*.43,.03*k,-.285],[bend,.1*k,-.44],[bend*.8,-.025*k,-.38],top)
   tri([.04*k,.011,.123],[.11*k,-.087,.024],[.04*k,-.044,.125],0x95513c)
   box(.044*k,.024,.223,.011,.023,.024,0x182121)
  }
  tri([0,.09,.03],[0,.18,-.108],[0,.075,-.133],top)
  fish.push(part())
 }
 for(const k of [-1,1]){
  tri([0,0,.07],[k*.16,0,-.25],[k*.32,.018,-.5],0xc3e7e5)
  tri([0,0,-.04],[k*.08,.07,-.23],[k*.11,0,-.31],0xdef6f5)
 }
 const wake=part()
 // White head and tail, broad dark wings and splayed primaries.
 for(const k of [-1,1]){
  tri([0,0,.25],[k*1.09,.16,.16],[0,.04,-.22],0x442d21)
  tri([0,.04,-.22],[k*1.09,.16,.16],[k*.89,.1,-.16],0x33261d)
  for(let j=0;j<5;j++)tri([k*.85,.12,.16-.07*j],[k*(1.1-.014*j),.2,.17-.104*j],[k*.82,.11,.08-.07*j],0x231d1e)
  tri([0,0,-.19],[0,0,-.44],[k*.17,0,-.42],0xf9edd6)
 }
 box(0,0,.22,.137,.121,.22,0xf8f5de)
 box(0,-.01,.352,.06,.059,.075,0xf3b52c)
 const eagle=part()
 box(0,0,0,.85,.25,.51,0x276c76)
 box(0,.128,0,.81,.019,.49,0xdde9e7)
 for(const k of [-1,1]){
  box(0,.119,k*.26,.88,.07,.038,0xe5ad4b)
  box(0,.15,k*.115,.69,.066,.087,0x779ba4)
  tri([.31,.18,k*.115],[.39,.18,k*.036],[.39,.18,k*.183],0x324a54)
 }
 const crate=part()
 // A chalk fish and four hand-lettered capitals on the café sandwich board.
 box(0,.63,0,.94,1.13,.08,0x9d7140)
 box(0,.63,.04,.86,1.05,.022,0x223733)
 for(const k of [-1,1])box(k*.38,.18,0,.085,.36,.084,0x87572f)
 tri([-.35,.55,.057],[.17,.41,.057],[.17,.64,.057],0xed966b)
 tri([.12,.51,.059],[.33,.39,.059],[.33,.66,.059],0xf3e0bc)
 const chalk=['111011101010111','100010101010101','100010101110101','100010101010101','111011101010111']
 for(const [j,line] of chalk.entries())for(let i=0;i<line.length;i++)if(line[i]==='1'){
  const x=.044*(i-7),y=1.013-.047*j
  tri([x-.023,y-.024,.056],[x+.023,y-.024,.056],[x+.023,y+.024,.056],0xfcebc7)
  tri([x-.023,y-.024,.056],[x-.023,y+.024,.056],[x+.023,y+.024,.056],0xfcebc7)
 }
 const menu=part()
 pole(0,0,0,.49,4.9,0x73503c,0,PI/2)
 for(const k of [-1,1])pole(k*2.46,0,0,.38,.041,0xc6a076,0,PI/2)
 pole(1.84,.33,0,.16,.9,0x72503b,0,-.81)
 return {fish,wake,eagle,crate,menu,log:part()}
}
function person(actors,push,i,x,z,a,t,walking=false){
 const p=actors.people[i]
 walkBody(p,true,push,x,.06,z,a)
 walkLegs(p,true,push,x,.06,z,a,t*5.2,walking)
}

export function draw({s,d,pos,t,push,models:m,actors}){
 if(d!==4&&d!==6)return
 if(d===4){
  if(Math.hypot(pos.x+135,pos.z-45)>92)return
  if(s.salmon?.wood!==false){
   push(m.log,-132,-2.91,37,.42)
   push(m.log,-132.7,-2.86,36.4,-.14)
  }
  const a=run(s,true)
  if(!a.strength)return
  // Upstream on the north side of the deck. Each fish rises briefly,
  // flicks its tail in the faster water, then dives before cycling back.
  for(let i=0;i<5+round(.22*a.strength);i++){
   const v=t*(1.09+.14*cos(i))+i*17.73,z=51.5-v%21
   const x=-135.7+2.37*sin(21.6*i)+.42*sin(v*1.2)
   const u=sin(v*1.51+i),y=-3.025+.089*u+.39*max(0,sin(v*.54+i))**22
   const angle=PI-.33*cos(v*1.2)+.09*sin(t*9+i)
   push(m.fish[round(sin(t*14+i))+1],x,y,z,angle)
   if(y> -3.04)push(m.wake,x,-2.982,z+.26,angle)
  }
  for(let i=0;i<a.shifts;i++){
   const b=t*(.25+i*.026)+i*2.14
   push(m.eagle,-147+11*cos(b),6+3*i+sin(2*b),36+11*sin(b),-b)
  }
  if(s.minute>=420&&s.minute<1160){
   person(actors,push,16,-139,52.44,PI,t)
   person(actors,push,5,-139.72,52.47,PI-.37,t)
  }
  return
 }
 if(Math.hypot(pos.x+40,pos.z-15)>99)return
 const a=run(s,true)
 if(!a.shifts)return
 push(m.menu,-32.64,.05,-11.6,-PI/2)
 // New hands arrive on foot from the ferry six minutes before each bell.
 const before=(s.minute-294)
 if(before>=0&&before<360*a.shifts&&before%360<6){
  const u=before%360
  for(let j=0;j<3;j++){
   const r=(u-j*.14)*5.9
   if(r<0||r>32)continue
   const turning=r>=21
   person(actors,push,20+j,turning?-38-j*.38:-59+r,.76+(turning?r-21:0),turning?0:PI/2,t+j,true)
  }
 }
 // Seasonal boats tie up by the cannery, clear of the ferry and lift.
 // Each dawn the innermost trawler arrives first, with the others following.
 const water=ports[6].water+tideOffset(s,6)
 for(let i=0;i<a.shifts;i++){
  const distance=max(0,275+10*i-s.minute)
  if(distance>29)continue
  const turn=min(1,distance/2)*PI/2
  const x=-49-i*5-6*distance,z=15+i*2
  const y=water+.06*sin(t*1.31+i)
  push(actors.marine.boats[i],x,y,z,turn)
  for(let j=0;j<a.shifts*2;j++){
   const u=(j%2-.5)*.97,v=-1-Math.floor(j/2)*.6
   push(m.crate,x+u*cos(turn)+v*sin(turn),y+1.45,z+v*cos(turn)-u*sin(turn),turn)
  }
 }
 for(let i=0;i<a.shifts;i++){
  const z=[11,17,8][i]
  for(let j=0;j<a.shifts+1;j++)push(m.crate,-32.44,.19+.273*j,z,PI/2)
  if(s.minute<300||s.minute>=300+360*a.shifts)continue
  const u=(t+5*i)%20,carry=u<10,a0=carry?PI/2:-PI/2,x=-42.88+(carry?u:20-u)*.89
  person(actors,push,12+i,x,z+1,a0,t+i,true)
  if(carry)push(m.crate,x+.33,.98+.019*sin((t+i)*10.4),z+1,a0)
 }
}
