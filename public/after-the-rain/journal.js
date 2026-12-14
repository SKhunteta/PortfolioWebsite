// Pip's natural history notebook. A page belongs to a subject in one
// landscape. Only a visit can add ink, even across a long calendar jump.
import {dateOf,civicDate} from './calendar.js'
import {clock,placeName} from './people.js'
import {seasons} from './seasons.js'
import {shoreline} from './tides.js'

const locations=[0,2,3,4,5,6,7], names=d=>d===8?'Lower Longwater':placeName(d)
const list=x=>Array.isArray(x)?x:[]
const clean=(x,n)=>typeof x==='string'?x.replace(/[<>]/g,'').trim().slice(0,n):''
const escape=x=>x.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const validDay=(s,n)=>Number.isInteger(n)&&n>=0&&n<=s.day&&Number.isFinite(+dateOf(n))
const preview=s=>s.sound?.view||0
const date=s=>({day:s.day,minute:Math.floor(s.minute),view:preview(s)})
const when=e=>civicDate(e.day)+' · '+clock(e.minute)+(e.view?' · Preview · '+seasons[e.view]:'')
const at=(s,e)=>validDay(s,e?.day)&&Number.isInteger(e.minute)&&e.minute>=0&&e.minute<1440&&
 Number.isInteger(e.view)&&!!seasons[e.view]?{day:e.day,minute:e.minute,view:e.view}:null
const maxPages=96,maxEntries=8
const isImage=x=>typeof x==='string'&&x.length<=32768&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(x)
const isPose=p=>[p.x,p.z,p.yaw,p.pitch].every(Number.isFinite)&&Math.abs(p.x)<=400&&Math.abs(p.z)<=400&&Math.abs(p.pitch)<=1.6
const book=s=>s.journal||restore(s)
const photo=(s,p)=>{
 const stamp=at(s,p)
 if(!stamp||!isImage(p.img))return
 return {...stamp,img:p.img,plots:list(p.plots).slice(0,96).filter(a=>Array.isArray(a)&&a.length===5&&a.every(x=>Number.isFinite(x)&&Math.abs(x)<500))}
}
export function restore(s){
 const old=s.journal,j=s.journal={pages:[],pins:[]}
 for(const p of list(old?.pages).slice(0,maxPages)){
  if(!p||![...locations,8].includes(p.d)||!clean(p.title,96)||!clean(p.id,80))continue
  const entries=[]
  for(const e of list(p.entries).slice(0,maxEntries)){
   const stamp=at(s,e),text=clean(e?.text,360)
   if(stamp&&text)entries.push({...stamp,text,phase:clean(e.phase,80)})
  }
  if(entries.length)j.pages.push({id:clean(p.id,80),d:p.d,title:clean(p.title,96),kind:clean(p.kind,16),entries})
 }
 for(const p of list(old?.pins).slice(0,locations.length)){
  if(!locations.includes(p?.d)||!isPose(p)||j.pins.some(q=>p.d===q.d))continue
  const first=photo(s,p.first),last=photo(s,p.last)
  if(first)j.pins.push({d:p.d,x:p.x,z:p.z,yaw:p.yaw,pitch:p.pitch,crouched:p.crouched===true,first,...(last?{last}:{})})
 }
 if(validDay(s,old?.berry))j.berry=old.berry
 if(validDay(s,old?.gap))j.gap=old.gap
 return j
}
function add(s,d,o,manual){
 const j=book(s),pages=j.pages
 const id=clean(o.id,80),text=clean(o.text,360),title=clean(o.title,96)
 if(!id||!text||!title)return false
 const phase=clean(String(o.phase??''),80)
 const i=pages.findIndex(p=>p.d===d&&p.id===id)
 const p=pages[i]||{d,id,title,kind:clean(o.kind,16),entries:[]}
 // Leave the book closed while passing the same animal over and over.
 // A deliberate visit may add a new day's note even in the same phase.
 const prior=p.entries.find(e=>e.phase===phase&&e.view===preview(s))
 if(prior&&(!manual||prior.day===s.day))return false
 if(i>=0)pages.splice(i,1)
 p.entries.unshift({...date(s),phase,text})
 if(p.entries.length>maxEntries)p.entries.splice(-2,1) // preserve the first sighting
 pages.unshift(p)
 if(pages.length>maxPages){
  const n=pages.at(-1).d===8?pages.length-2:pages.length-1
  pages.splice(n,1)
 }
 return true
}
export function record(s,d,observations){
 if(preview(s)||!locations.includes(d))return
 for(const o of observations)add(s,d,o,false)
}

// The first walk starts the experiment. Open ground gets a different
// history from the five shaded survivors of Carstensen's field observation.
export function visitBerry(s,lastStormDay){
 if(preview(s))return 'The berry plot follows the city calendar. Come back outside a season preview.'
 const j=book(s)
 j.berry??=s.day
 if(j.gap===undefined&&validDay(s,lastStormDay))j.gap=Math.max(lastStormDay,j.berry)
 const age=s.day-j.berry,open=j.gap!==undefined,early=open&&j.gap-j.berry<1000
 const m=dateOf(s.day).getUTCMonth(),fruit=m===7||m===8
 let phase,text
 if(age<285){
  phase='seeds'
  text='A bear left a dark twist of berry skins here. With the blunt end of a pencil we teased out a single pale seed. I marked the fork in the root.'
 }else if(open&&age>=1100&&s.day-j.gap>=730){
  phase=fruit?'fruit':'canes'
  text=fruit?'Blue berries on the sunniest cane. Something took half the crop before we arrived. A thrush? There are no tracks.':'The canes reach over the fallen trunk. I wonder how many bear trails start in a place this small. Check again in August.'
 }else if(open&&age>=1000){
  phase='opening'
  text=early?'The clearing is thick with young blueberries. How many were here before the bear passed?':'The hemlock has fallen. In the gap a thin branch is reaching up. I had to find the old fork to be sure of the place.'
 }else if(age>=1000){
  phase='five'
  text='I counted twice. Five tiny plants beneath the hemlock. Each could hide beneath a fingernail. Will the canopy ever let in enough light?'
 }else{
  phase='ring'
  text=early?'Daylight beside the windthrow. The moss is stippled with blueberry seedlings. Dozens among the old roots.':'There must be a hundred and fifty sprouts in this patch. The dark moss still holds the shape of the dropping.'
  if(m>=7&&m<=9)text+=' Small mushrooms trace its rim.'
 }
 // Keep the first fruiting milestone, and let the newest visit drive
 // the berries in the scene even after the fruiting season has passed.
 const entries=j.pages.find(p=>p.d===8)?.entries
 if(entries&&entries[0]?.phase!==phase&&entries.filter(e=>e.phase===phase).length>1){
  entries.splice(entries.findIndex(e=>e.phase===phase),1)
 }
 if(entries?.[0]?.phase!==phase)add(s,8,{id:'berry',title:'The fork in the root',phase,kind:'plant',text},true)
 return text+' · Pip’s journal'
}

// One fixed camera mark per town. The first negative stays put. Repeat
// photographs also save a footprint survey of development around the mark.
function survey(s,d,pose){
 const plots=d?s.region?.plots?.[d]:s.gardens
 return list(plots).filter(p=>Math.hypot(p.x-pose.x,p.z-pose.z)<70).slice(0,96).map(p=>
  [p.x,p.z,p.r%2?p.d:p.w,p.r%2?p.w:p.d,p.style])
}
function near(pin,api){
 return pin.crouched===!!api.crouched&&Math.hypot(pin.x-api.pos.x,pin.z-api.pos.z)<.4&&
 Math.abs(pin.pitch-api.pitch)<.025&&Math.cos(pin.yaw-api.yaw)>.9997
}
export function action(s,d,key,api,observations){
 const j=book(s),pin=j.pins.find(p=>p.d===d)
 if(key==='mark'&&pin){
  api.walkAt(pin.x,pin.z,pin.yaw,pin.pitch)
  api.setCrouch?.(pin.crouched)
  api.note('Return to Pip’s field journal to take the next print. If the mark is blocked, keep the old print or start a new pair.')
  return
 }
 if(key==='forget'&&pin){
  if(!confirm('Remove this town’s camera mark and its photographs?'))return
  j.pins.splice(j.pins.indexOf(pin),1)
  return true
 }
 if(key!=='note'&&key!=='photo')return
 if(!api.onFoot||!locations.includes(d))return api.note('Step onto the street first.')
 if(key==='note'){
  let count=0
  for(const o of observations)if(add(s,d,o,true))count++
  if(!count)return api.note('No new observation. Return another day or look for a change.')
  api.note('Pip dated the page'+(preview(s)?' as a season preview.':'.'))
  return true
 }
 if(pin&&!near(pin,api))return api.note('Line up the first print with “Return to camera mark”.')
 const pose={d,x:api.pos.x,z:api.pos.z,yaw:api.yaw,pitch:api.pitch,crouched:!!api.crouched}
 if(!isPose(pose))return api.note('Choose a level spot on the path.')
 const img=api.snapshot()
 if(!isImage(img))return api.note('Couldn’t keep that print. Try another view.')
 const print={...date(s),img,plots:survey(s,d,pin||pose)}
 if(pin)pin.last=print
 else j.pins.unshift({...pose,first:print})
 api.note(pin?'The prints are ready to compare.':'Camera mark saved. Return another day.')
 return true
}

// Ink studies for the page margins. A track can stand for any mammal.
const studies=new Map([
 ['bird','M5 35Q16 25 18 18Q19 11 26 13L35 16 27 17Q27 26 18 28L5 35M9 30Q13 21 22 20Q20 25 9 30M20 28L20 34H23M23 15h1'],
 ['fish','M4 13L13 18Q25 10 37 20Q27 30 13 22L4 27 6 20ZM17 16L19 11 25 15M24 24L28 28 27 24M29 16Q24 20 29 24M31 19h1M13 20Q21 19 26 20'],
 ['ice','M2 25L11 10 17 16 25 6 38 24 25 27 9 24ZM25 6L21 15 24 18 20 24M11 10L9 19 12 21M16 19L18 23M2 31L21 32M24 30H36M13 35H30'],
 ['tree','M19 33L20 3 21 33M14 12L20 4 26 12 20 10 14 12M16 12L11 19 19 16M24 12L29 19 21 16M14 18L8 26 20 22 32 26 26 18M6 34Q17 31 31 35M15 27L10 31M24 27L28 31'],
 ['plant','M8 37Q14 28 19 14L27 3M19 15Q8 17 6 5Q15 4 19 15L10 8M15 25Q27 28 33 16Q21 12 15 25L27 19M21 13Q29 4 33 8M36 10a4 4 0 1 1-8 0a4 4 0 1 1 8 0M30 11l2-2 2 2M13 28L8 22M11 22a4 4 0 1 1-8 0a4 4 0 1 1 8 0'],
 ['water','M4 18Q12 16 19 10Q28 4 32 13Q24 10 24 16Q26 23 37 21M4 23Q12 24 20 18M3 29Q13 30 18 26Q29 28 36 26M19 33H31'],
 ['fungus','M3 20Q14-5 30 17Q21 21 3 20M3 20Q19 25 30 17M14 22L12 33H20L18 21M24 28Q31 13 37 27ZM29 28L28 34H33L32 27M8 34L34 35M12 13L13 12M19 16l2-1M17 11h1'],
 ['insect','M20 8V34M20 10L16 5M20 10L24 5M20 19Q4 14 4 6Q14 5 20 19Q36 14 36 6Q26 5 20 19M20 20Q2 17 4 25Q9 29 20 20Q38 17 36 25Q31 29 20 20']
])
const track='M10 29Q12 18 20 19Q27 19 30 29Q24 36 20 31Q15 35 10 29ZM8 12Q15 21 10 21Q4 21 8 12M31 12Q24 21 29 21Q35 21 31 12M16 6Q10 17 16 16Q21 16 16 6M23 6Q17 16 23 16Q29 17 23 6'
const sketch=k=>'<svg aria-hidden="true" viewBox="0 0 40 40"><path d="'+(studies.get(k)||track)+'"/></svg>'
const margins=[
 'Arthur Okafor counts crows from the wire. The school tally starts on the ground. They have never agreed on a total.',
 '',
 'Ivo Bell ties wool to the canes the moose miss. He says the gaps tell him where to stand.',
 'Mara Pell keeps the windfalls in little heaps. She checks for tooth marks before breakfast.',
 'Etta Rill marks the river on a bridge plank. Cam trusts his ear at the spillway. Who hears a rise first?',
 'Dina Salt watches the pans for rain. Mo can see it first from the air, or so he says.',
 'Nellie Voss dates the run from the first full shift. The crews start counting weeks earlier.',
 'Alma Wick sees the lights between the trees. Su remembers when the forest hid the point.'
]
function sheet(p,open){
 return '<details class="leaf"'+(open?' open':'')+'><summary>'+sketch(p.kind)+'<span><small>'+names(p.d)+' · '+civicDate(p.entries[0].day)+'</small>'+escape(p.title)+'</span></summary>'+
 p.entries.map(e=>'<section><small>'+when(e)+'</small><p>'+escape(e.text)+'</p></section>').join('')+'</details>'
}
const graphic=(label,body,height=100)=>'<svg role="img" aria-label="'+label+'" viewBox="0 0 260 '+height+'">'+body+'</svg>'
function tracing(pin){
 const {d,first,last}=pin
 if(!last)return ''
 const a=shoreline(first,d),b=shoreline(last,d)
 let html=''
 if(a&&b){
  const x=width=>245-width*12
  html+='<small>Local tideline · West to east</small>'+graphic('Ochre marks the first waterline and blue the last.',
   '<rect x="0" y="0" width="'+x(b.width)+'" height="54" fill="#95bcc0"/>'+
   '<path stroke="#286076" stroke-width="3" d="M'+x(b.width)+' 0v54"/>'+
   '<path stroke="#974423" stroke-width="3" stroke-dasharray="5 3" d="M'+x(a.width)+' 0v54"/>'+
   '<path stroke="#41524c" d="M245 0v54"/>',54)+
   '<p>Exposed shore from the steps. First print (dashes) '+a.width.toFixed(1)+' m, latest (blue) '+b.width.toFixed(1)+' m. The tide moves this line each day.</p>'
 }
 if(first.plots.length||last.plots.length){
  const layer=(e,pen)=>e.plots.map(([x,z,w,h])=>'<rect x="'+(70+x-pin.x-w/2)+'" y="'+(70+z-pin.z-h/2)+'" width="'+Math.abs(w)+'" height="'+Math.abs(h)+'" fill="'+pen+'" fill-opacity=".22" stroke="'+pen+'" stroke-width=".7"/>').join('')
  html+='<small>Survey · 70 metres · North up</small>'+graphic('Old and new footprints around the camera mark.',
   '<g transform="translate(60 2)">'+layer(first,'#974423')+layer(last,'#286076')+'<circle cx="70" cy="70" r="2" fill="#223e39"/></g>',144)+
   '<p>'+(d?'Local projects':'Garden plots')+' near the camera. First print in ochre, latest in blue.</p>'
 }
 return html
}
function prints(pin,here,button){
 const print=(e,label)=>'<figure><img loading="lazy" alt="'+label+' · '+names(pin.d)+'" src="'+e.img+'"><figcaption>'+label+' · '+when(e)+'</figcaption></figure>'
 return '<details class="prints"'+(here?' open':'')+'><summary>'+names(pin.d)+' · '+(pin.last?'Compare prints':'First print')+'</summary>'+
 print(pin.first,'First')+(pin.last?print(pin.last,'Latest')+tracing(pin):'')+
 (here?button('mark','Return to camera mark')+button('photo',pin.last?'Replace latest print':'Take a repeat print')+button('forget','Remove this pair and mark'):'')+'</details>'
}
export function panel(s,d,btn,pos,t,observations=[]){
 const j=book(s),pin=j.pins.find(p=>p.d===d)
 const button=(id,text)=>btn('nature-journal-'+id,text,'action')
 const pages=j.pages,here=pages.filter(p=>p.d===d),away=pages.filter(p=>p.d!==d)
 const newNotes=observations.filter(o=>!here.some(p=>p.id===o.id&&p.entries.some(e=>e.day===s.day&&e.view===preview(s)&&e.phase===String(o.phase??''))))
 return '<div class="pipBook"><small>Field journal · '+names(d)+'</small>'+
 btn('nature','Find a place to observe','action')+
 '<p>Get close on foot. Pip records new sightings and changes. You can date a return visit yourself. The book holds 96 subjects, each with its first entry and seven recent ones.</p>'+
 (preview(s)?'<p>Season preview · Only manual notes and photographs are kept. Pip labels them separately.</p>':'')+
 (newNotes.length?button('note','Date a note · '+newNotes.map(o=>escape(o.title)).join(' · ')):'')+
 (here.length?here.map((p,i)=>sheet(p,!i)).join('')+'<p class="asideInk">'+margins[d]+'</p>':'')+
 '<h3>From the same spot</h3><p>One camera mark in each town. Keep the first and latest views to see what changed.</p>'+
 (pin?prints(pin,true,button):button('photo','Mark this view on foot'))+
 j.pins.filter(p=>p!==pin).map(p=>prints(p,false,button)).join('')+
 '<h3>Across the Sound</h3>'+
 (!away.some(p=>p.d===8)?'<p>Walk to the Mill River trailhead in Lower Longwater. Look closely at the roots and come back another year.</p>'+btn('longwater','Open the forest atlas','action'):'')+
 away.map(p=>sheet(p,false)).join('')+
 '<p class="asideInk">For Richard Carstensen, Robert H. Armstrong and Rita M. O’Clair, who kept going back.</p></div>'
}
