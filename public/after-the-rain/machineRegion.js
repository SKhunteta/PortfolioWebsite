// Five independent field stops. Use the same coordinates as the public walks,
// so a rebuilt block or a change of tenants cannot strand a notebook.
import {byWalk} from './sound.js'

const leads=[
 {
  key:'stacks',town:'Alderton',title:'The sealed survey',
  intro:'Inés Vega sets a lamp behind a Ministry file. “They blacked out the destination on every copy. Try the desk blotter.”',
  inspect:'Lift the carbon sheet',stamp:'MINISTRY OF WORKS   /   1938',
  lines:['LC–2     Survey party     6 berths','Destination     ██████████','Blotter     400 m north of freight gate','Return     two empty cradle frames'],
  question:'The attached Last Chance plat puts the school at 196 m, the post office at 284 m and No. 2 at 400 m. Where did the party go?',
  options:['Schoolhouse','No. 2 headframe','Post office'],answer:1,
  hint:'Use the distance from the freight gate on the blotter. The crew walked past the post office.',
  finding:'A government team returned to Shaft No. 2 in 1938, the year Ada Bell died. A loose photograph shows six crew members lowering the cradles. Both frames were full on the way down.',
  next:'The load ticket went to Port Ellis.'
 },
 {
  key:'wings',town:'Port Ellis',title:'The missing weight',
  intro:'At the float pier, a warehouse clerk slides the timetable off the old coal tally. “The manifest only lists a survey winch. Check what we actually put on the boat.”',
  inspect:'Compare the warehouse slips',stamp:'GRAIN WHARF   /   17 JUN 1938',
  lines:['LC–2     Northbound     2,100 lb','Winch     900 lb','Two cradles     200 lb each','Return     1,300 lb     same winch'],
  question:'How much cargo stayed behind when the winch and both empty cradles came back?',
  options:['400 lb','1,200 lb','800 lb'],answer:2,
  hint:'Subtract the whole return load from the whole outbound load. The steel frames came back too.',
  finding:'The party left 800 lb underground. The duplicate invoice names two 400 lb recording cabinets. A return envelope, light enough for the mail, held their films.',
  next:'Spruce Point logged the mail boat.'
 },
 {
  key:'light',town:'Spruce Narrows',title:'An unscheduled crossing',
  intro:'Retired captain Sid Wren has his mother’s wheelhouse book. “She ran the lamp oil north. That summer she brought back six silent passengers. Only one of them carried anything.”',
  inspect:'Ask Sid to unfold the tide chart',stamp:'SPRUCE POINT   /   JUNE 1938',
  lines:['18   Low tide    05:10   4 aboard','19   High tide   06:40   6 aboard','20   Low tide    07:15   6 aboard','Mail receipt    LC–2     dry pouch'],
  question:'“She tied the wheelhouse door to the top rung of the landing ladder. You could only reach that rung at high water.” Which crossing carried the films?',
  options:['June 19','June 20','June 18'],answer:0,
  hint:'Six passengers narrows the dates to two. Check the tide against the height of the landing.',
  finding:'Sid finds a dry pouch stitched inside the chart for June 19. “She always saved the address in case someone asked.” Deliver to the glacier lodge, Stillwater. Keep away from light.',
  next:'A lodge researcher kept the contact prints.'
 },
 {
  key:'iceprint',town:'Stillwater',title:'A moving shadow',
  intro:'Dr. Mara Lin, retired from the ice survey, lays her predecessor’s notebook against the brass nail. “These six frames were exposed underground. I thought the camera had slipped.”',
  inspect:'Register the prints on the nail',stamp:'GLACIER LODGE   /   LC–2',
  lines:['Frame     Beam     Shell     Floor','01          0         12         62','03          0         26         62','06          0         41         62'],
  question:'The numbers measure each mark’s distance below the nail. The lower edge of the shell has a clear gap under it in all six frames. What moved?',
  options:['The entire camera','The suspended shell','The floor'],answer:1,
  hint:'Follow one column at a time. The beam and floor stay in exactly the same place.',
  finding:'A round shell descended through the air without touching the floor. Mara opens the last page. “1964. First successful copy of the balancing ring. Four seconds clear of the bench.”',
  next:'The drawings went to Brookhaven University’s lab in Bellhaven.'
 },
 {
  key:'lift',town:'Bellhaven',title:'A family resemblance',
  intro:'Brookhaven University’s waterfront lab shares a workbench with the shipwrights. A technician puts an old sensor plate beside a forest ranger’s face. “Line up the sockets. Ignore the paint.”',
  inspect:'Unroll the three shop drawings',stamp:'BROOKHAVEN UNIVERSITY   /   1991',
  lines:['LC–2     twin ports     34 mm apart','A     single port     34 mm across','B     twin ports      43 mm apart','C     twin ports      34 mm apart'],
  question:'Which commercial plate takes both recovered sensor mounts without drilling new holes?',
  options:['Plate A','Plate B','Plate C'],answer:2,
  hint:'Match both the number of ports and the space between their centers.',
  finding:'Plate C entered commercial production in 1991. Sound Robotics Cooperative kept its paired optical sockets and side pivots. The shapes still fit a ranger, a construction unit and a companion Pip.',
  next:'The Quay Pip Museum in Alderton keeps the public version of this history.'
 }
]
const includes=(a,key)=>Array.isArray(a)&&a.includes(key)
export function restore(raw){
 const found=[],opened=[]
 let retry=''
 for(const {key} of leads){
  if(includes(raw?.found,key))found.push(key)
  else if(includes(raw?.opened,key)){
   opened.push(key)
   if(raw.retry===key)retry=key
  }
 }
 return {found,opened,retry}
}
export const count=m=>restore(m?.region).found.length
const local=ctx=>leads.find(l=>byWalk[l.key].d===ctx.town)
const onSite=(ctx,key)=>!ctx.walk||ctx.near===key

export function act(ctx,id){
 const l=local(ctx)
 if(!l||!onSite(ctx,l.key))return false
 const {key,answer,options}=l,r=restore(ctx.m.region)
 if(r.found.includes(key))return false
 const open=r.opened.includes(key)
 if(!open&&id==='read-'+key)r.opened.push(key)
 else if(open){
  const choice=options.findIndex((_,i)=>id==='solve-'+key+'-'+i)
  if(choice<0)return false
  if(choice===answer){
   r.found.push(key)
   r.opened=r.opened.filter(k=>k!==key)
   r.retry=''
  }else r.retry=key
 }else return false
 ctx.m.region=r
 return true
}

// Text and ruled ledger stay readable at narrow panel widths and high zoom.
function slip(l){
 const rows=l.lines.map(line=>line.split(/  +/))
 const body=l.key==='iceprint'
  ?'<table style="width:100%;font:inherit;color:inherit;text-align:left"><thead><tr>'+
   rows[0].map(c=>'<th scope="col">'+c+'</th>').join('')+'</tr></thead><tbody>'+
   rows.slice(1).map(row=>'<tr>'+row.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
  :rows.map(row=>'<div style="border-top:1px solid #b9b7a5;padding:4px 0">'+row.join(' · ')+'</div>').join('')
 return '<div style="margin:12px 0;padding:12px;background:#efe3c9;color:#243839;border-left:4px solid #b3734a;font:14px/1.5 monospace;overflow-wrap:anywhere">'+
  '<b style="color:#77432b">'+l.stamp+'</b>'+body+'</div>'
}

function family(){
 return '<article class="tracing"><small>LC–2 · The same two eyes</small>'+
  '<svg viewBox="0 0 300 98" role="img" aria-label="The original, a ranger and a companion share a pair of optical sockets.">'+
  '<rect width="300" height="98" rx="6" fill="#e9dbbe"/>'+
  [52,150,248].map((x,i)=>'<g transform="translate('+x+' 41)">'+
   (i===1?'<path d="M-37 29V3H37V29M-31 18V39M31 18V39" stroke="#3b544e" stroke-width="7" fill="none"/>':
    '<circle r="27" fill="'+(i?'#fffaf0':'#c7ab78')+'"/><path d="M0 -27V-33" stroke="#685b48" stroke-width="2"/>')+
   '<rect x="-23" y="-14" width="46" height="28" rx="14" fill="#152b32"/>'+
   '<path d="M-9 -4V4M9 -4V4" stroke="'+(i?'#8fefe1':'#ffce7b')+'" stroke-width="5" stroke-linecap="round"/>'+
   '<text text-anchor="middle" y="50">'+['No. 2','Ranger','Pip'][i]+'</text></g>').join('')+'</svg>'+
  '<p>Follow the drawings back from Port Ellis and every branch meets at Shaft No. 2. The 1938 films gave engineers a moving reference. It took another 26 years to reproduce the hover ring.</p>'+
  '<p>Manufacturers licensed the optical plate in 1991. The medicine cart at the Quay Pip Museum wore it in 2018. The cooperative kept it for the modern companion line in 2028. Even robots that never leave the ground have the old machine’s face.</p>'+
  '<p class="quote">Pip turns its head sideways. “So which one of us is the family portrait?”</p></article>'
}

export function render(ctx){
 const r=restore(ctx.m.region),here=local(ctx)
 let h='<section class="fieldBook"><h3>The 1938 expedition</h3><small>'+r.found.length+' / '+leads.length+' records matched</small>'
 if(here&&!r.found.includes(here.key)){
  const l=here,p=byWalk[l.key]
  h+='<article class="report"><small>'+l.town+' · '+p.name+'</small><h3>'+l.title+'</h3>'
  if(!onSite(ctx,l.key))h+=ctx.walk(l.key,'Walk to '+p.name)+'<p>Read the street note there and reopen this investigation.</p>'
  else{
   h+='<p class="quote">'+l.intro+'</p>'
   if(!r.opened.includes(l.key))h+=ctx.btn('read-'+l.key,l.inspect,'primary')
   else h+=slip(l)+'<p>'+l.question+'</p>'+(r.retry===l.key?'<p role="status"><b>Check again.</b> '+l.hint+'</p>':'')+
    l.options.map((v,i)=>ctx.btn('solve-'+l.key+'-'+i,v,'action')).join('')
  }
  h+='</article>'
 }
 if(here&&r.found.includes(here.key))h+='<article class="report"><small>Filed · '+here.town+'</small><h3>'+here.title+'</h3><p>'+here.finding+'</p></article>'
 if(r.found.length===leads.length)h+=family()
 else h+='<p>Visit the stops in any order. Travel normally, then open this page in town to walk to the record. You can leave a puzzle unfinished.</p>'
 for(const l of leads){
  const p=byWalk[l.key]
  if(r.found.includes(l.key)){
   h+='<details><summary>✓ '+l.town+' · '+l.title+'</summary><p>'+p.name+'</p>'+slip(l)+'<p>'+l.finding+'</p><p>'+l.next+'</p></details>'
  }else if(l!==here)h+='<p><b>'+l.town+'</b> · '+p.name+(r.opened.includes(l.key)?' · Open record':'')+'</p>'
 }
 return h+'</section>'
}
