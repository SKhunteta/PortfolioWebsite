import {nowNorth,stampNorth} from './northernRoutes.js'
import {outsideBoard,nextOutside,outsidePorts} from './outsidePorts.js'
import {boardingPass,awardFlight} from './airline.js'

const stops={
 KSD:{
  landmark:'An observation spire and a lone volcano above the ferry docks',
  intro:'South across the straits, ferries unload beneath a hilltop market. A single white volcano rises behind the skyline.',
  short:'The gate smells of coffee. Every paper cup carries a little map of the islands, and Pip finds the ferry you saw on approach.',
  visit:'At the market, a fishmonger tosses a parcel over two rows of ice. Pip reads the label first. It came from Port Ellis.',
  sky:'#f2b586',ridge:'M0 70L92 53 173 62 225 40 244 24 257 23 270 35 320 57V88H0Z',
  snow:'M212 46L244 24 257 23 270 35 289 44 257 33 263 42 240 34Z',
  skyline:'M0 85V76H53V84H88V69H96V51H104V60H110V41H125V65H134V56H146V78H150V45H156V39H169V73H175V61H183V80H192V72H223V85Z',
  detail:'<path fill="#163844" d="M50 84L58 44 47 41 58 38 60 15 62 38 73 41 62 44 70 84H66L60 56 54 84Z"/><path stroke="#ffda93" d="M54 41H66M115 48V57M161 45V54"/>'
 },
 CIN:{
  landmark:'A suspension bridge crossing a mountain inlet beside glass towers',
  intro:'A ring of blue glass towers hugs the seawall. Floatplanes taxi under the north shore peaks, just east of the suspension bridge.',
  short:'The airport train glides past, reflected in the terminal windows. A seaplane pilot at the counter orders tea in two languages.',
  visit:'A driverless train carries you above the river flats. On the seawall, a line of cyclists stops to watch a seal floating belly up.',
  sky:'#edcfa6',ridge:'M0 44L54 18 83 42 116 25 134 46 171 21 190 41 221 24 241 38 274 14 320 43V89H0Z',
  snow:'M31 29L54 18 77 37 52 27 48 32 50 25ZM157 30L171 21 183 34 169 28ZM247 34L274 14 299 30 277 24 271 28 270 23Z',
  skyline:'M143 85V69H158V53H169V81H175V65H186V44H196V76H200V50H211V65H219V33H227V52H236V60H244V42H259V68H267V47H276V74H281V39H294V59H303V70H320V85Z',
  detail:'<path stroke="#173e49" stroke-width="3" d="M0 70L154 66M28 43V86M111 40V85"/><path stroke="#173e49" d="M0 62L28 45Q71 91 111 42L153 64"/><path stroke="#83c3b4" d="M190 47V69M223 38V64M250 47V63M286 43V68"/>'
 },
 KNH:{
  landmark:'Two snowbound ranges above a freight yard at the head of a tidal inlet',
  intro:'Northwest, where the inlet forks, cargo aircraft turn over silver mudflats. Snowfields hang above the rail yards.',
  short:'A tug hauls bright red mail bins past a freighter. Pip reads the stencil on the last one. “Widow’s Inlet, via Black Bear.”',
  visit:'The coastal trail runs alongside the railway. A moose stands between the rails while a mile of freight waits for it to move.',
  sky:'#a3d5d8',ridge:'M0 65L38 19 65 45 97 27 143 64 196 19 217 41 240 11 261 38 282 24 320 66V87H0Z',
  snow:'M5 59L38 19 65 45 97 27 117 44 95 37 64 59 40 31 35 45 30 38ZM154 55L196 19 217 41 240 11 261 38 282 24 309 54 281 35 259 53 244 27 236 44 232 36 214 56 195 30Z',
  skyline:'M0 85V78H31V71H68V82H112V69H122V61H130V71H136V65H154V78H160V66H169V57H182V72H189V61H204V78H222V71H245V85Z',
  detail:'<path stroke="#1b3942" stroke-width="3" d="M26 84V58L46 70H10M125 79H289"/><path stroke="#ffc37e" stroke-dasharray="7 5" d="M96 81H236"/><path fill="#c5d7ce" d="M0 90L121 95 60 98 95 103 0 106ZM320 87L203 93 255 95 207 102 320 100Z"/>'
 }
}

function postcard(port){
 const a=stops[port.code]
 const boat=port.code==='KSD'?
  '<path fill="#f2e6c7" d="M142 97H149V91H162V88H166V91H177V97H185L181 102H147Z"/><path stroke="#173842" stroke-dasharray="2 3" d="M152 94H175"/>':
  port.code==='CIN'?
  '<path fill="#faefce" d="M147 90H164L173 84H187L193 91H198L195 95H171L150 93Z"/><path fill="#c8542c" d="M147 90L144 81H150L157 91ZM165 84L183 81L192 84Z"/><path stroke="#132e3c" d="M185 87H188M172 89H181M176 95L174 99M186 95L188 99M167 100H194L197 98"/>':
  '<path fill="#ae4733" d="M125 96H204L198 103H129Z"/><path fill="#fdf2d8" d="M132 96V88H142V96ZM130 89V86H145V89Z"/><path stroke="#e3c285" stroke-width="4" stroke-dasharray="9 5" d="M150 93H200"/>'
 return '<svg role="img" aria-label="'+a.landmark+'" viewBox="0 0 320 116" style="display:block;width:100%;height:auto;stroke:none;border-radius:5px;margin:10px 0">'+
  '<rect width="320" height="116" fill="'+a.sky+'"/><circle cx="87" cy="34" r="18" fill="#fff1d1"/>'+
  '<path fill="#647987" d="'+a.ridge+'"/><path fill="#f1ebe2" d="'+a.snow+'"/>'+
  '<path fill="#315765" d="M0 55L52 62 93 49 144 71 201 53 270 65 320 50V116H0Z"/>'+
  '<path fill="#173842" d="'+a.skyline+'"/><path fill="#527f88" d="M0 85H320V116H0Z"/>'+a.detail+
  '<path stroke="#f5e3be" opacity=".7" d="M64 89H110M74 93H103M79 97H97M127 100H143M188 95H200M253 103H299M25 104H58"/>'+
  boat+'</svg>'
}

const duration=n=>n<60?n+' min':Math.floor(n/60)+' h'+(n%60?' '+n%60+' min':'')
const ticketKey=f=>f.r.id+'-'+f.depart
// Two stamps per city, indexed by the permanent destination id.
const stamp=(port,visit)=>1<<(2*(port.id-11)+Number(visit))
function gallery(s,btn,expanded){
 let count=0,html=''
 for(const port of outsidePorts){
  const story=stops[port.code]
  let cards=''
  for(const visit of [false,true]){
   const collected=!!(s.airPostcards&stamp(port,visit))
   if(collected)count++
   if(expanded)cards+='<small>'+(visit?'City visit':'Quick return')+'</small>'+
    (collected?'<p class="quote">'+(visit?story.visit:story.short)+'</p>':'<p>Still to collect</p>')
  }
  if(expanded)html+='<h3>'+port.name+'</h3>'+((s.airPostcards&(stamp(port,false)|stamp(port,true)))?postcard(port):'')+cards
 }
 const label='Postcards · '+count+' / 6'
 if(!expanded)return btn('outside-postcards',label,'action')
 return '<small>Beyond the Sound</small><h2>'+label+'</h2>'+
  '<p>Bring back a different story by choosing a quick return or a city visit at each stop.</p>'+
  btn('outside','See departures','action')+html+btn('outside','All departures','action')
}

export function outsidePanel(s,view,btn,row){
 const now=nowNorth(s),back=btn('outside','All departures','action')
 if(view?.gallery)return gallery(s,btn,true)
 if(view?.outbound){
  const {outbound,home,visit,arrived,points}=view,{port,r,depart,arrive}=outbound
  const story=stops[port.code],key=ticketKey(outbound)
  if(arrived)return '<small>Back at Port Ellis · '+stampNorth(home.arrive)+'</small><h2>Postcard from '+port.name+'</h2>'+
   postcard(port)+'<p class="quote">'+(visit?story.visit:story.short)+'</p>'+
   row(r.number+' + '+home.r.number,points+' points earned')+
   gallery(s,btn,false)+btn('terminal-bags','Baggage claim','action')+back
  return '<small>Ellis Air · Round trip</small><h2>'+port.name+' · '+port.code+'</h2>'+
   postcard(port)+'<p>'+story.intro+'</p>'+boardingPass(r,depart)+
   row('Land in '+port.name,stampNorth(arrive))+
   '<div class="tabs">'+btn('outside-ticket-'+key,'Quick return',visit?'':'active')+
   btn('outside-ticket-'+key+'-visit','City visit',visit?'active':'')+'</div>'+
   row(visit?'Time in town':'At the airport',duration(home.depart-arrive))+
   row(home.r.number+' home',stampNorth(home.depart))+row('Back at Port Ellis',stampNorth(home.arrive))+
   '<p>This off-map trip advances the city clock through both flights and your stop. You’ll return with an illustrated postcard.</p>'+
   btn('outside-fly-'+key+(visit?'-visit':''),'Fly round trip · '+duration(Math.ceil(home.arrive-now)),'primary')+back
 }
 const {departures,arrivals}=outsideBoard(now)
 return '<small>Port Ellis · Gate 2 · '+stampNorth(now)+'</small><h2>Beyond the Sound</h2>'+
  (view?.missed?'<p>That flight has left. Choose another departure.</p>':'')+
  gallery(s,btn,false)+'<p>Choose a daily flight to plan a round trip. All times use the Port Ellis clock.</p>'+
  '<small>Departures · Next 24 hours</small>'+
  departures.map(f=>btn('outside-ticket-'+ticketKey(f),f.r.number+' · '+f.port.name+'<br>'+stampNorth(f.depart)+' · '+duration(f.r.minutes),'action')).join('')+
  '<hr><small>Arrivals · Next 24 hours</small>'+
  arrivals.map(f=>row(f.r.number+' · '+f.port.name,stampNorth(f.arrive))).join('')+
  btn('terminal-gate','Walk to Gate 2','action')+btn('departures','All Port Ellis services','action')
}

// The panel holds only a quote. Recheck the exact service before moving time.
// Complete both legs together so no save can strand a player off the map.
export function outsideAction(s,id,{advance,reset,visit,history,save,announce}){
 if(id==='outside'||s.location!==5||s.north.at!==5||s.north.trip)return null
 if(id==='outside-postcards')return {gallery:true}
 const key=/^outside-(ticket|fly)-(\d+-\d+)(-visit)?$/.exec(id)
 if(!key)return null
 const outbound=outsideBoard(nowNorth(s)).departures.find(f=>ticketKey(f)===key[2])
 if(!outbound)return {missed:true}
 const stop=!!key[3],{port,r,depart,arrive}=outbound
 const home=nextOutside(port.id,arrive+(stop?300:port.turn),true)
 const view={outbound,home,visit:stop}
 if(key[1]==='ticket')return view
 reset()
 announce?.(r)
 advance(arrive)
 let points=awardFlight(s,r,depart)
 advance(home.arrive)
 points+=awardFlight(s,home.r,home.depart)
 s.airPostcards|=stamp(port,stop)
 visit('bags')
 history('Flew to '+port.name+' and back on '+r.number+' and '+home.r.number+'.','detail')
 save()
 return {...view,arrived:true,points}
}
