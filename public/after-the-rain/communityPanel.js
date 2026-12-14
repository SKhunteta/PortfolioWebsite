import {localDay,barriers,homePoint} from './community.js'
import {facilities,improvements,accessNames,mobility,worksDone} from './communitySites.js'
import {placeName} from './people.js'
const tabs=['Schools','Accessibility','Music']
export function communityPanel(s,d,c,tab,{btn,row}){
 const v=localDay(s,d,c),a=v.a
 const button=(id,text,style='action')=>btn('community-'+id,text,style)
 const person=(p,label)=>btn('ps-'+p.id,p.name+' · '+label,'action')
 const build=k=>button('build'+k,facilities[k].name+' · $'+facilities[k].cost+'k')
 const visit=(spot,title)=>button('visit'+spot.i,title+' →')
 let html='<small>'+placeName(d)+' &nbsp; / &nbsp; Day '+(s.day+1)+'</small><h2>'+tabs[tab]+'</h2>'+
  '<div class="tabs">'+tabs.map((name,i)=>button(i,name,tab===i?'active':'')).join('')+'</div>'
 if(tab===0){
  html+='<p>Enrollments include the older neighborhoods. Children try the nearest school they can reach first. Follow a pupil to see their day.</p>'
  for(const [k,g] of v.totals.entries()){
   html+='<h3>'+['Childcare · ages 0–4','Elementary · 5–11','Secondary · 12–17'][k]+'</h3>'+
    row('Enrolled / places',g.placed+' / '+g.seats)+row('Waiting',g.need-g.placed)+build(k)
   for(const b of v.campuses.filter(b=>b.k===k))html+=visit(b,b.label+' · '+b.enrolled+' / '+b.seats)
  }
  for(const [id,school] of v.teachers)html+=btn('ps-'+id,'Meet a teacher · '+school.label,'action')
  html+='<hr><small>Class register · managed households</small><p>Weekdays only. Schools take July and August off. Childcare runs year-round.</p>'
  for(const p of v.students){
   const e=v.enrollment.get(p.id)
   html+=person(p,e.place?.label||(e.blocked?'Needs a step-free route':'Waiting list'))
  }
  if(!v.students.length)html+='<p>No school-age households on the editable plots yet.</p>'
 }else if(tab===1){
  const trips=v.residents.map(p=>{
   const e=v.enrollment.get(p.id)
   const to=e?.goal||((v.band.includes(p)||v.live&&v.show&&p.id%9===s.day%9)?v.venue:v.center)
   return {p,to,gaps:barriers(s,p,homePoint(s,p,c),to)}
  })
  html+='<p>Check routes from home to school, the green or tonight’s stage. Estimates use crossing locations, distance, slopes and entrances. Accessible buses can bridge gaps between stops within 32 m of both ends.</p>'+
   row('Trips within reach',trips.filter(t=>!t.gaps.length).length+' / '+trips.length)
  for(const [i,[name,cost]] of improvements.entries()){
   const n=trips.filter(t=>t.gaps.includes(i)).length
   html+=worksDone(s,d,i)?row(name,'✓'):button('work'+i,name+' · $'+cost+'k'+(n?' · '+n+' affected':''))
  }
  html+='<hr><small>Resident routes</small>'
  for(const {p,to,gaps} of trips)html+=person(p,accessNames[mobility(p)]+' → '+to.label)+
   '<p>'+(gaps.length?'Suggested work · '+gaps.map(i=>improvements[i][0]).join(' · '):'Independent route available')+'</p>'
  if(!trips.length)html+='<p>No current trips to review in the resident directory.</p>'
 }else{
  const stage=v.festival?'Summer festival':v.show?'Live set':'Rehearsal'
  html+='<h3>'+a.band+'</h3><p>'+(a.apart?'Split up · reunion planned on day '+(a.apart+1):
   v.live?stage+' · 21:00–22:00 · '+v.venue.label:v.performers.length<2?'The band needs two musicians who can reach the stage.':'Night off · add rehearsal space for more practice.')+'</p>'
  if(v.live)html+=button('gig','Visit at 21:00','primary')+'<p>Sets today’s clock to showtime.</p>'
  html+=row('Shows · rehearsals',a.shows+' · '+a.practice)+row('Fans',a.fans.toLocaleString()+(a.fans>=500?' · Regional act':''))+
   row('Releases · reunions',a.albums+' · '+a.reunions)
  for(const p of v.band)html+=person(p,v.performers.includes(p)?'Band member':'Route blocked')
  html+='<p>Weekend shows start Friday. A bar or concert hall adds Thursdays. Bands cut a record every 24 practices. Local shops help new releases reach listeners. Turn on sound to hear the band.</p>'+
   build(3)+build(4)+build(5)+(a.festival?row('Summer festival','First Saturday in July'):button('work5','Start an annual summer festival · $85k'))
  for(const b of [...v.rooms,...v.stages,...v.stores])html+=visit(b,b.label)
  html+='<hr><small>Band history</small>'+a.history.map(h=>'<p>'+h+'</p>').join('')
 }
 return html
}
