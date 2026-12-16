import {regionalFood,foodByWalk} from './regionalFood.js'
import {dayTrips} from './valley.js'
import {iceContour} from './glacierLife.js'
import {season,callAt,calls} from './seasons.js'
import {byWalk,localWalks,album,localMoment,yardOptions} from './sound.js'
import {localRoll} from './locals.js'
import {roster,clock} from './people.js'

const complete=(s,key)=>s.found.includes('sound-'+key)
export function nearby(d,x,z){
 return localWalks[d].find(p=>Math.hypot(x-p.x,z-p.z)<3.6)
}
const cash=n=>'$'+n.toLocaleString('en-US')
const spreads=[
 ['Quay · Passenger register','The clerk recorded a box of glass plates on the morning steamer. A torn label reads “Glacier Room.”'],
 ['Montane · Dance card','A hotel guest traced the ice in pencil. On the back, a small instruction. “Fit the nick to the nail.”'],
 ['Stillwater · Guide’s print','The brass nail lines up with a split in the ridge. Hold the right edge still.']
]
function plate(s){
 const seen=album.map(k=>complete(s,k)),count=seen.filter(Boolean).length
 // A two-colour guide's tracing. The ridge, camera and registration nick stay fixed.
 return '<article class="tracing"><small>From the same nail · '+count+' / 3</small>'+
 '<svg role="img" aria-label="Glacier tracing. Each print adds part of the comparison." viewBox="0 0 300 128">'+
 '<path fill="#c5d8d5" d="M0 0H300V128H0Z"/><path fill="#577077" d="M0 50L47 16L68 40L98 23L135 62L186 20L209 41L235 9L300 56V128H0Z"/>'+
 '<path fill="#354c50" d="M0 65L47 47L123 77L224 48L281 65L300 50V128H0Z"/>'+
 (seen[1]?'<path d="M0 76L33 70L88 81L137 70L187 75L259 62L300 71V128H0Z" fill="#ead5ab"/><text x="8" y="101">1909</text>':'')+
 (seen[2]?'<path d="M54 128L96 112L127 102L148 90L192 85L217 97L204 114L228 128Z" fill="#eef7ee"/><text x="144" y="116">2042</text>':'')+
 (seen[2]?iceContour(s):'')+
 (seen[0]?'<path d="M289 70h11m-6-6v12M8 8h16M8 8v16" stroke="#983e21" stroke-width="2"/>':'')+
 '</svg>'+spreads.map(([place,line],i)=>'<p><b>'+place+'</b><br>'+(seen[i]?line:'Find this print on foot.')+'</p>').join('')+
 (count===3?'<p class="quote">“The pale strip was ice. All that stone has come out in the space between two holidays.”</p><small>Inés Vega · Municipal archive</small>':'')+'</article>'
}
export function fieldBook(s,d,key,btn){
 const list=localWalks[d],p=byWalk[key],f=season(s),call=callAt(s,d)
 const link=(id,text)=>btn(id,text,'action')
 const pin=p=>link(p.go,(complete(s,p.key)?'✓  ':'')+p.name)
 let h='<section class="fieldBook"><small>Field walks &nbsp; / &nbsp; '+f.name+'</small>'
 if(p&&p.d===d){
  h+='<h2>'+p.name+'</h2><p class="quote">'+localMoment(s,p)+'</p><p>'+p.story+'</p>'
  const local=foodByWalk[key]
  if(local)h+='<h3>'+local.name+'</h3><p>'+local.story+'</p>'+link('foodGuide','Food of the Sound · See all seven')
  if(p.key==='porch')h+=link('seeHockey','Watch hockey · Set clock to 17:47')
  if(p.key==='debate')h+='<small>Preview at the design desk</small>'+yardOptions.map(([label],i)=>link('proposal-'+i,label)).join('')+'<p>The ticket hall is a covered plaza. Berth agreements stay with the port.</p>'
  if(album.includes(key))h+=plate(s)
  h+=link('walk-'+key,'Look again')+link('field','All local walks')
 }else{
  h+='<h2>On foot with Pip</h2><p>Choose a place to walk there. Open the street note beside you to see what has changed.</p>'
  if(f.call){
   const [id,start,end,,,stop]=calls.find(row=>row[0]===d)
   const inland=id>=2&&id<=4,mid=(start+end)/2
   h+='<small>'+stop+' · '+clock(start)+' – '+clock(end)+'</small>'
   if(id===7)h+=link('watchCall','Watch the sail-by · '+clock(mid))
   else h+=link('watchCall',(inland?'Meet the coaches':'Watch passengers arrive')+' · '+clock(start+9))+
    link('shoreWalk','Follow a shore excursion · '+clock(mid))+
    link('shipReturn',(inland?'Return coaches':'All aboard')+' · '+clock(end-9))+
    '<p>Each view sets the local clock. Look for the guides carrying bright pennants.</p>'
  }
  if(call)h+='<article class="report"><small>Aurora Coastal · '+call.label+'</small>'+
   (call.visitors?'<p>'+call.visitors.toLocaleString('en-US')+' scheduled visitors · estimated spending for this stop</p><p>Stays here &nbsp; '+cash(call.retained)+'<br>Goes outside the Sound &nbsp; '+cash(call.outside)+'</p><small>Visitor spending, separate from city revenue</small>':'<p>Past the light at dusk. No landings.</p>')+'</article>'
  h+=list.map(pin).join('')+link('weather','Change season or hour')
  if(!d||d===4)h+=plate(s)
  if(!d||d>=5)h+='<details><summary>Aurora Coastal · Route card</summary><p>“Leave the city behind.” The ink has changed twice in 130 years. The six hours have stayed the same.</p>'+
   calls.map(([port,a,,,,stop])=>'<p><b>'+clock(a)+' · '+['Alderton','','Alder Flats','Foxglove','Stillwater','Port Ellis','Bellhaven','Spruce Narrows'][port]+'</b><br>'+stop+(port===7?' · No landing':'')+'</p>').join('')+
   '<p>The inland parties split at Port Ellis. Ship days run May through September. Public ferries keep their own timetable.</p></details>'
 }
 const locals=localRoll[d].filter(v=>roster(s).get(v.id)?.status==='housed')
 if(locals.length)h+='<hr><small>People here</small>'+locals.map(v=>link('ps-'+v.id,v.name+' · '+v.job)).join('')
 return h+'</section>'
}

// Food walks reuse the seven corresponding street postcards in existing saves.
export function foodGuide(s,d,btn,address){
 const lots=d?s.region.plots[d]:s.lots
 const visited=r=>complete(s,r.walk)
 const here=r=>byWalk[r.walk].d===d
 const link=(id,label)=>btn(id,label,'action')
 const cards=regionalFood.slice().sort((a,b)=>Number(here(b))-Number(here(a)))
 let h='<p>Look for the labels on grocery shelves and kitchen counters. Visit the street notes to collect all seven postcards.</p>'+
  '<small>Food walks · '+cards.filter(visited).length+' / '+cards.length+'</small>'
 for(const r of cards){
  const spot=byWalk[r.walk]
  const branches=lots.flatMap((p,i)=>p.tenants?.some(b=>b?.cuisine===r.id&&!b.opening)?[i]:[])
  h+='<article class="report localFood"><div style="background:'+r.color+'"><small>'+
   (visited(r)?'✓  ':'')+(dayTrips[spot.d]||'Alderton')+'</small><h3>'+r.name+'</h3>'+r.product+'</div>'+
   '<p>'+r.story+'</p><p><b>On the menu</b> · '+r.menu+'</p>'+
   (here(r)?link(spot.go,'Walk to '+spot.name):'<p>Street note · '+spot.name+'</p>')+
   branches.map(i=>link('menus-'+i,'Menu & hours · '+address(d,i))).join('')+
   link('dining-'+r.id,'Open a branch · '+(dayTrips[d]||'Alderton'))+'</article>'
 }
 return h+link('groceries','Find a grocery store')+link('worldMap','Travel to another town')
}
