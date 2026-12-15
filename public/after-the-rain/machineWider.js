// Field photographs are registered against permanent walking stops. These
// outcrops do not occupy parcels or change a settlement's collision map.
import {byWalk} from './sound.js'
import {season} from './seasons.js'

const sites=[
 {
  key:'berry',town:'Alder Flats',name:'The root cellar',offset:3.8,
  clue:'Beside the picking clock, roots have lifted a sheet of black stone from the old cellar floor.',
  take:'Trace the groove beneath the roots',
  note:'The groove goes straight through a knot of fossil wood. The same three bends carry the antenna cable inside Pip’s shell.',
  when:'Berry harvest in rain',live:s=>season(s).harvest&&s.weather===0,
  rare:'Drops run uphill along the groove. Out in the rows, the picking clock ticks backwards three times.',
  path:'M50 73V43Q50 20 74 20H182Q206 20 206 43V73M128 20V9H144'
 },
 {
  key:'iceprint',town:'Stillwater',name:'The second sill',offset:2.8,
  clue:'Sight through the lodge frame. Meltwater has exposed a black sill below the line of the old glacier.',
  take:'Trace the twin hollows',
  note:'Each hollow holds a little amber light. Scaled to the No. 2 photograph, their centers sit 34 mm apart. The first machine would fit here.',
  when:'Winter Lights under clear skies',live:s=>season(s).lights&&s.weather===2,
  rare:'The two hollows turn dark. Far up the ice, a second pair opens, then a third.',
  path:'M111 48V65M145 48V65M40 53H31V69H40M216 53H225V69H216'
 },
 {
  key:'salt',town:'Port Ellis',name:'The oldest pan',offset:3,
  clue:'Below the tasting table, a slab cut for the first salt pan has a scalloped lower edge.',
  take:'Trace the lip of the pan',
  note:'The lip locks onto the side pivots of the No. 2 faceplate. One edge has been polished smooth by something turning in its socket.',
  when:'Clear morning from 06:00 to 08:00',live:s=>s.weather===2&&s.minute>=360&&s.minute<480,
  rare:'Fine salt lifts free of the lip. It hangs for four seconds in a perfect circle before the breeze takes it.',
  path:'M50 73Q50 91 69 91H187Q206 91 206 73M83 92V99H173V92'
 }
]
const local=({town,near},site)=>byWalk[site.key].d===town&&near===site.key
export function restore(raw){
 const found=sites.map(site=>site.key).filter(k=>Array.isArray(raw?.found)&&raw.found.includes(k))
 const live=found.filter(k=>Array.isArray(raw?.live)&&raw.live.includes(k))
 return {found,live,joined:raw?.joined===true&&found.length===sites.length}
}
export const count=m=>restore(m?.wider).found.length

export function act(ctx,id){
 if(!ctx.met||!ctx.m.enabled)return false
 const w=ctx.m.wider
 if(id==='join'){
  if(w.joined||count(ctx.m)!==sites.length)return false
  w.joined=true
  return true
 }
 const site=sites.find(site=>id==='trace-'+site.key)
 if(!site||!local(ctx,site))return false
 const rare=site.live(ctx.s)&&!w.live.includes(site.key)
 if(rare)w.live.push(site.key)
 if(!w.found.includes(site.key))w.found.push(site.key)
 else if(!rare)return false
 return true
}

function tracing(w){
 const ink=w.joined?'#ffcf85':'#95e3d9'
 const marks=sites.map((site,i)=>{
  if(!w.found.includes(site.key))return ''
  const shift=w.joined?0:[-9,0,10][i]
  return '<path transform="translate('+shift+',0)" d="'+site.path+'"/>'
 }).join('')
 return '<svg role="img" aria-label="'+(w.joined?'The three tracings form Pip’s face and antenna.':'Collected fragments on the survey grid.')+'" viewBox="0 0 256 110" style="display:block;width:100%;background:#13282c">'+
  '<path d="M8 55H248M128 2V108M48 10V100M208 10V100" stroke="#385058" stroke-dasharray="2 3"/>'+
  '<g fill="none" stroke="'+ink+'" stroke-width="5" stroke-linecap="round">'+marks+'</g></svg>'
}
export function render(ctx){
 const {m,s,met,town,btn,walk}=ctx
 if(!met||!m.enabled)return ''
 const w=m.wider,n=count(m)
 let html='<h3>Beyond the shaft · '+n+' / 3</h3>'+tracing(w)
 if(w.joined){
  html+='<p>Pip puts the three tracings together. A familiar face looks back. The builders at No. 2 used this pattern long before the Cooperative copied it into our forest rangers, freight machines and companion Pips.</p>'+
   '<p><b>Open question · The fourth mark</b><br>On the reverse of each tracing the same little arrow points offshore. Pip turns toward open water. “There’s no island on my chart.”</p>'
 }else if(n===sites.length)html+=btn('join','Align all three tracings','primary')
 else html+='<p>Walk to a street note and look for the twin lights. Open this page beside them to trace the stone. Any order, any weather.</p>'
 html+='<small>Rare observations · '+w.live.length+' / 3</small><p>Optional. Use the city clock to preview a season, weather or hour. The tracings stand on their own.</p>'
 if(w.live.length===sites.length)html+='<p>All three records include a four-second pause. Pip plays the silence from the three sites together. A fourth click comes from inside the recorder.</p>'
 const here=sites.find(site=>local(ctx,site))
 for(const site of here?[here,...sites.filter(o=>o!==here)]:sites){
  const spot=byWalk[site.key],done=w.found.includes(site.key),observed=w.live.includes(site.key)
  html+='<hr><small>'+site.town+' · '+spot.name+'</small><h3>'+(done?'✓ ':'')+site.name+'</h3><p>'+site.clue+'</p>'
  if(done)html+='<p>'+site.note+'</p>'
  html+=observed?'<p><b>Recorded · '+site.when+'</b><br>'+site.rare+'</p>':'<p>Watch for · '+site.when+'</p>'
  if(here===site){
   const active=site.live(s)&&!observed
   if(active)html+='<p role="status">The lights are pulsing amber. Something is moving.</p>'
   if(active||!done)html+=btn('trace-'+site.key,active?'Record the pulse & tracing':site.take,'primary')
  }else if(town===spot.d&&walk)html+=walk(site.key,'Walk to '+spot.name)
 }
 return html
}

// One small stone and two sets of lamps shared across the three stops.
// No terrain writes, timers or per-frame mesh creation.
export function kit({ball,box,end}){
 const finish=()=>end(0,0,0,0,false)
 const stones=sites.map((_,i)=>{
  const rock=[0x4b4435,0x507780,0x776656][i]
  ball(.06,.24,0,1.26,.65,.73,rock)
  ball(-.14,.53,0,.91,.68,.55,rock)
  box(0,.61,.257,.68,.33,.12,0x18272d)
  for(const sign of [-1,1])box(.39*sign,.62,.25,.05,.12,.06,0xb38852)
  return finish()
 })
 const lamps=[0x87efe3,0xffbd57].map(color=>{
  for(const sign of [-1,1])box(.105*sign,.61,.323,.045,.125,.02,color,1)
  return finish()
 })
 return {stones,lamps}
}
export function draw(models,s,town,pos,t,push){
 const machine=s.firstMachine
 if(!machine?.enabled||!machine.wider)return
 const i=sites.findIndex(site=>town===byWalk[site.key].d)
 if(i<0)return
 const site=sites[i],spot=byWalk[site.key]
 if(Math.hypot(spot.x-pos.x,spot.z-pos.z)>28)return
 const x=spot.x+Math.sin(spot.yaw)*site.offset,z=spot.z-Math.cos(spot.yaw)*site.offset
 push(models.stones[i],x,.04,z,-spot.yaw)
 const pulse=site.live(s)&&Math.sin(t*5)>0
 push(models.lamps[+pulse],x,.04,z,-spot.yaw)
}
