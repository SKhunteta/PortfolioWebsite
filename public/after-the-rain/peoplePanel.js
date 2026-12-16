import {profile} from './pips.js'
import {travelPlan,modeName} from './travelChoices.js'
import {canDrive} from './sprawl.js'
import {roadWeather} from './roadEnvironment.js'
import {budgetRows} from './ownership.js'
import {plate} from './vehicles.js'
import {mobility,accessNames} from './communitySites.js'
import {localDay} from './community.js'
import {attachment} from './attachment.js'
import {titles,byResident,favorite} from './editions.js'
import {roster,dayLabel,clock,placeName,friends,pid,relatives,relation} from './people.js'
import {activity,itinerary,serviceNames,evening} from './routines.js'
const escapeText=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
// Building names are encoded in saves. Decode once before search or escaping text.
const plain=v=>String(v??'').replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&')
const hue=v=>'#'+v.toString(16).padStart(6,'0')
export const starred=s=>Object.values(s.people.pages).filter(e=>e.star)
export const badge=s=>{
 const pages=starred(s),unread=pages.filter(e=>e.unread&&!e.muted).length
 return 'People of the Sound'+(unread?' · '+unread+' new':pages.length?' · ★ '+pages.length:'')
}
export function impact(s,r,n){
 if(!r||!n)return ''
 const risk=r.leases.slice().sort((a,b)=>b.limited-a.limited||b.tenure-a.tenure).slice(-n)
 const list=risk.flatMap(h=>roster(s).get(pid(h))?.members||[])
 const known=list.filter(id=>s.people.pages[id]?.star)
 const names=[...known,...list.filter(id=>!known.includes(id))].slice(0,4)
 return '<p class="petition">'+names.map(id=>(known.includes(id)?'★ ':'')+roster(s).get(id).name).join(' · ')+(list.length>4?' and '+(list.length-4)+' others':'')+' could lose their current home.</p>'
}
export function peoplePanel(s,v,{btn,row,dollars,coords,actors}){
 const all=roster(s),book=s.people,p=all.get(v.id),pages=book.pages
 const button=(key,text,style='action')=>btn('ps-'+key,text,style)
 const person=(q,extra='')=>{
  const e=pages[q.id],a=activity(s,q,coords)
  const sub=q.status==='remembered'?'In memory':q.status==='away'?'Moved away':q.status==='seeking'?'Seeking a home':a?.label
  return button(q.id,portrait(q)+'<span><b>'+(e?.star?'★ ':'')+q.name+(e?.unread&&!e?.muted?' •':'')+'</b><em>'+escapeText(plain(extra||sub))+'</em></span>','neighbor')
 }
 function portrait(q){
  const m=actors.regulars[q.role]||actors.people[q.model],coat=hue(m.coat),skin=hue(m.skin)
  return '<svg class="portrait" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="24" fill="#40555b"/><path d="M4 37Q24 15 44 37Q24 59 4 37" fill="'+coat+'"/><path d="M11 30V19Q10 5 24 5T37 19V30" fill="'+coat+'"/><rect x="15" y="11" width="18" height="21" rx="9" fill="'+skin+'"/><path d="M14 21Q11 7 24 8T34 20L28 13Q22 17 14 21" fill="'+(q.age>=65?'#e8dfcd':'#342827')+'"/><path d="M20 21h1m6 0h1m-6 5q2 2 4 0" stroke="#36241e" fill="none" stroke-width="1.6"/><path d="M16 32l8 5 8-5M24 37v10" stroke="#edebe6" opacity=".65" fill="none"/></svg>'
 }
 const top='<small>Pip’s field journal &nbsp; / &nbsp; '+dayLabel(s.day)+'</small>'
 if(v.tab===3){
  const b=evening(s),yard=s.region.industry.yard,lines=s.region.sea.levels
  const route=(q,t,enabled)=>q?.status!=='housed'||q.age>=66?'Off shift':enabled?t:'Local routine'
  const [maya,leon,nell]=book.cast.map(id=>all.get(id))
  return top+'<h2>The 17:10 from Bellhaven</h2>'+button('all','← People')+
   '<p>Plan the daily commuter sailings. One spare vessel serves either Bellhaven or Spruce Narrows. Changes update today’s routines immediately. Public ferry controls stay separate.</p>'+
   serviceNames.map((n,i)=>button('run'+i,n,i===book.service?'primary':'action')).join('')+
   (book.service===1?button('hold',book.hold?'✓ Hold until 17:47':'Hold the 17:39 shuttle for Leon',book.hold?'primary':'action'):'')+
   '<hr><small>Evening forecast</small>'+row('Maya · choir by 18:00',route(maya,b.choir>1080?'Misses choir':clock(b.choir),lines[0]&&yard))+
   row('Leon · dinner by 18:00',route(leon,clock(b.home),lines[0]))+
   row('Nell · choir by 18:00',route(nell,b.nell?'17:52':'Stays home',lines[1]))+
   (b.wait?'<p class="petition">Holding the shuttle eight minutes costs eight other riders a combined 64 minutes. This is an estimate.</p>':'')+
   (!lines[0]||!lines[1]?'<p>Activate direct ferries from Alderton to '+[!lines[0]?'Bellhaven':'',!lines[1]?'Spruce Narrows':''].filter(Boolean).join(' and ')+' for these trips.</p>'+btn('passage','Plan public ferry lines','action'):'')+
   (!yard?'<p>Maya works on the mainland until Bellhaven Shipyard opens.</p>'+btn('yard','Open shipyard plans','action'):'')+
   [maya,leon,nell].filter(Boolean).map(q=>person(q)).join('')
 }
 if(!p){
  const list=[...all.values()],cast=book.cast.map(id=>all.get(id)).filter(Boolean)
  const ordered=[...cast,...list.filter(q=>q.house!==undefined),...list.filter(q=>q.role<0&&q.house===undefined)]
  const query=v.search.toLowerCase().trim()
  const entries=ordered.filter(q=>(v.tab===0?!['away','remembered'].includes(q.status):v.tab===1?pages[q.id]?.star:pages[q.id]?.met||['away','remembered'].includes(q.status))&&
    [q.name,q.job,q.forestry?.job,q.forestry?.name,plain(q.home),placeName(q.d)].join(' ').toLowerCase().includes(query))
  const start=Math.min(v.page,Math.max(0,Math.ceil(entries.length/16)-1))*16
  const preview=entries.slice(start,start+16)
  return top+'<h2>People of the Sound</h2><div class="tabs">'+['People','★ Favorites','Journal'].map((t,i)=>button('tab'+i,t,v.tab===i?'active':'')).join('')+'</div>'+
   '<input id="residentSearch" type="search" placeholder="Name, address or work" aria-label="Search people" value="'+escapeText(v.search)+'">'+
   (v.tab===0&&!query&&!start?'<p>Follow a day or star someone to keep their story. Tap a regular out on the street to meet them.</p>'+button('service','The 17:10 · Coordinate ferries'):'')+
   '<div class="pages"><small>'+entries.length+' '+(v.tab===1?'favorites':v.tab===2?'memories':'people')+'</small>'+
   (start?button('prev','Previous',''):'')+(start+16<entries.length?button('next','Next 16 →',''):'')+'</div>'+
   (preview.map(q=>person(q,pages[q.id]?.unread&&!pages[q.id].muted?pages[q.id].events[0]?.[1]:'')).join('')||
   '<p>'+(query?'No matching people.':v.tab===1?'Star someone from People to see their updates here.':'Open a resident to start a journal page.')+'</p>')
 }
 const e=pages[p.id],a=activity(s,p,coords),steps=itinerary(s,p,coords),pics=book.photos.filter(f=>f.id===p.id)
 const h=p.h,links=friends(s,p.id),family=relatives(s,p)
 let out=top+'<div class="profile">'+portrait(p)+'<div><h2>'+p.name+', '+p.age+'</h2>'+(p.forestry?p.forestry.job+' · '+p.forestry.name:p.job)+'</div></div>'+
  '<div class="buttons">'+button('all','← People','')+button('star',e.star?'★ Starred':'☆ Favorite',e.star?'selected':'')+'</div>'+
  '<p class="quote">'+p.habit+'</p>'+(p.want?'<p><small>One wish</small><br>'+p.want+'</p>':'')
 if(a){
  out+='<div class="now"><small>'+clock(s.minute)+' · '+placeName(a.d)+'</small><h3>'+a.label+'</h3>'+
   (a.next?'Next · '+clock(a.next.t)+' '+a.next.to.label:'Tomorrow · '+clock(steps[1].t)+' '+steps[1].label)+'</div>'+
   button('follow','Follow '+p.name.split(' ')[0]+' · '+placeName(a.d),'primary')+'<p>The camera follows them across towns. Stop to return to your starting view.</p>'
 }else out+='<p class="petition">'+(p.status==='remembered'?'In memory · '+dayLabel(e.died):p.status==='away'?'Moved away · '+dayLabel(e.left):'In the housing queue · '+(8-s.housing.cycle+h.since)+' periods remaining')+'</p>'
 out+='<div class="tabs">'+['Day','Household','Journal'].map((n,i)=>button('view'+i,n,v.view===i?'active':'')).join('')+'</div>'
 if(v.view===0){
  if(s.community&&p.status==='housed'){
   const v=localDay(s,p.d,coords),school=v.enrollment.get(p.id),aid=mobility(p)
   if(aid>=0)out+=row('Getting around',accessNames[aid])
   if(school)out+=row('Education',school.place?.label||(school.blocked?'Route barrier':'Waiting for a seat'))
   if(v.band.includes(p))out+=row('Music',v.a.band+(v.a.apart?' · on hiatus':''))
  }
  const work=byResident(p),pick=favorite(p)
  if(work)out+=btn('read-'+work,(p.name==='Kit Rivera'?'Illustrated':'Wrote')+' · '+titles[work-1].title,'action literary')
  out+='<p class="quote">“'+pick.review+'”</p>'+btn('read-'+pick.id,'Favorite · '+pick.title,'action literary')
  out+=row(a?'Home':'Last home',escapeText(plain(p.home))||'Unknown')+row('Companion',['Gold','Mint','Coral','Lavender','Blue','Pink'][p.pip]+(p.pip%2?' · flying':' · wheels'))
  out+=btn('pipLife-'+p.id,'Meet '+escapeText(profile(s,p).name)+' · Pip profile','action')
  if(p.role>=0&&p.role<=2)out+=button('service','The 17:10 · Coordinate ferries')
  if(!steps.length)return out+'<p>Daily trips are on hold. Your saved memories stay in the journal.</p>'
  const choice=travelPlan(s)?.people.get(p.id)
  if(choice){
   out+='<hr><small>Getting around today</small>'+row('Main travel mode',modeName[choice.mode])
   const today=roadWeather(s,p.d)
   out+=row('Road conditions',today.label)+(today.delay>1?row('Driving delay','+'+Math.round((today.delay-1)*100)+'%'):'')
   if(choice.car){
    out+=row(choice.shared?'Shared household car':'Personal car',plate(choice.car))+
     row('Parking search',choice.search+' min')+row('Parking fees','$'+choice.fees.toFixed(2))
   }
   if(choice.minutes!=null)out+=row('Estimated travel time',choice.minutes+' min')+
    row(choice.mode==='transit'?'Round-trip fare':choice.mode==='drive'?'Fuel and parking':choice.mode==='bike'?'Bike trip':'On foot',choice.cost?'$'+choice.cost.toFixed(2):'Free')
   out+='<p>'+choice.reason+'</p>'
   if(choice.access){
    const access=choice.access
    out+=row('Driving',canDrive(s,p)?'Eligible':'Doesn’t drive')+
     row('Job access without a car',access.jobs+' / 100')+
     row('Social access without a car',access.social+' / 100')
   }
  }
  out+='<hr><small>Today’s itinerary</small><p>Select a stop to follow from that time. Time jumps set the city clock without running budgets or recording missed events.</p>'+steps.map(k=>button('time'+k.t,'<time>'+clock(k.t)+'</time><span>'+k.label+(k.how==='stay'?'<em>'+k.to.label+'</em>':'')+'</span>','ritem '+(a.t===k.t?'current':''))).join('')
 }else if(v.view===1){
  out+=row(a?'Home':'Last home',escapeText(plain(p.home))||'Unknown')
  if(h)out+=row('Household income',dollars(h.pay))+(a?row('Monthly rent',dollars(h.rent))+row('Rent burden',Math.round(h.rent/h.pay*100)+'%')+row('Lease',h.limited?'Protected':h.stress?'At risk':'Market')+row('Transit access',p.access==='yes'?'Served':'Underserved'):'')
  if(a&&p.d<6&&(h||p.house!=null))out+=budgetRows(s,p,row)
  if(h){
   if(h.background)out+='<p>'+escapeText(h.background)+'</p>'
   if(h.route)out+=row('Arrived by',escapeText(h.route))
   if(h.preference)out+=row('Housing preference',escapeText(h.preference))
   if(h.campus)out+=row(h.graduated?'Graduated from':'Studying at',escapeText(h.campus))
   if(h.commuteFrom!=null)out+=row('Rail commute to',escapeText(placeName(h.commuteFrom)))
   out+=row('Local ties',Math.round(attachment(s,h,p.d)*100)+' / 100')
  }
  if(family.length)out+='<hr><small>Family</small>'+family.map(q=>person(q,relation(p,q)+(q.status==='remembered'?' · In memory':q.status==='away'?' · Moved away':''))).join('')
  out+='<hr><small>People they know</small>'+(links.map(({person:q,count})=>person(q,(count>=3?'Friend':'Acquaintance')+' · '+count+' shared days')).join('')||'<p>Repeated encounters can turn into friendships.</p>')
 }else{
  out+='<small>First met · '+dayLabel(e.met[0])+'</small><p>'+escapeText(e.met[1])+'</p><input id="residentNote" aria-label="Personal note" maxlength="180" placeholder="Add a personal note" value="'+escapeText(e.memo)+'">'+button('memo','Save note')
  if(e.star)out+=button('mute',e.muted?'Resume updates':'Mute updates')
  if(pics.length)out+=pics.map((f,i)=>'<img alt="Journal photograph" src="'+f.img+'"><small>'+dayLabel(f.day)+' · '+escapeText(f.place)+'</small>'+button('share'+i,'Share photo')).join('')+button('remove','Remove newest photo')
  else if(a)out+='<p>Follow and select Photo to keep a picture. The album holds 12 photos across the city.</p>'
  if(e.past?.length)out+='<hr><small>Former homes</small>'+e.past.map(r=>row(escapeText(plain(r[3])),dayLabel(r[2]))).join('')
  out+='<hr><small>Recent history</small>'+e.events.map(([d,t])=>'<p>'+escapeText(plain(t))+'<br><em>'+dayLabel(d)+'</em></p>').join('')
 }
 return out
}
