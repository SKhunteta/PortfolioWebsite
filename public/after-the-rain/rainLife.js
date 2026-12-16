import {feedbackButton} from './feedback.js'
// Carstensen, Armstrong & O’Clair, pp. 220, 230–232. Two little worlds at
// the edge of a shower. Durations are compressed for the Sound's clock.
import {minutesPerSecond} from './calendar.js'
import {season} from './seasons.js'
import {record} from './journal.js'

const sites={
 0:[-58.68,27.2,'Promenade cottonwood'],
 2:[-64.7,-38,'Field margin'],
 3:[34.78,-3.29,'Orchard row'],
 4:[31.22,-44,'Millrace seep'],
 5:[-45.75,23,'Net Loft tree'],
 6:[123.26,30,'South Cedar Walk'],
 7:[123.26,-30,'North Cedar Walk']
}
const wet=w=>w===0||w===3
const labels={before:'Before the rain',rain:'Fine rain',storm:'Downpour',after:'First hour after rain',
 damp:'Drying out',dry:'Dry spell',snow:'Under snow'}
const log={
 before:'A midge settles in the mouth of the cup. The beads inside are still. What will the first big drop do?',
 rain:'A slug grazes beside the cane. Small, pale discs sit loose in a jelly inside the fungus. Watch for a splash.',
 storm:'A runnel cuts through the moss. Drops strike the cup and flip little packets of spores out onto the wood.',
 after:'Under a dripping frond, a last packet arcs out of the cup. An amber mushroom shines beside the broken cane.',
 damp:'The cane is damp at the cut. A few packets still cling inside the cup. A slug has left a silvery line across the wood.',
 dry:'The margins of the cup curl in. No glistening trail across the wood today. Try the first shower.',
 snow:'A curl of bark marks where the cane lies under snow. The tiny cups have disappeared from view.'
}
const seep={
 before:'The larva keeps close to the trickle. A midge tests the dry stone beside it.',
 rain:'A film of water spreads over the rock. A caddisfly larva carries its case of stone chips out into the new grazing ground.',
 storm:'A little waterfall pours down the rock. In the shallows a larva inches up against the current, pausing between steps.',
 after:'The rock is drying from the outside in. Watch that little case make its way back toward the trickle.',
 damp:'The film has narrowed. One larva has nearly reached the stream, carrying flakes of rock and algae on its back.',
 dry:'A line of green marks the old edge of the water. Only the deepest groove is wet. Could a larva still be down there?',
 snow:'The outer film has frozen. A fine stream still runs under the ice. Nothing is moving on the exposed face.'
}

// Use accumulated simulation time. Setting the clock to an earlier hour for
// a walk must not un-dry a rock. A season preview has its own transient sky.
export function restore(s){
 const r=s.rainLife
 s.rainLife=r&&Number.isFinite(r.since)&&r.since>=0&&r.since<=s.seconds&&typeof r.wet==='boolean'?
  {since:r.since,wet:r.wet,shower:r.shower===true}:{since:s.seconds,wet:wet(s.weather),shower:false}
 s.rainLife.storm=typeof r?.storm==='boolean'?r.storm:s.weather===3&&!s.sound?.view
 if(Number.isFinite(r?.repairAt)&&r.repairAt>=0&&r.repairAt<=s.seconds)s.rainLife.repairAt=r.repairAt
 trackWeather(s)
}
export function trackWeather(s){
 if(!s.rainLife)return restore(s)
 if(s.sound?.view)return
 const r=s.rainLife,now=wet(s.weather)
 // A downpour can taper to drizzle without changing the wet/dry flag.
 if(r.storm&&s.weather!==3)r.repairAt=s.seconds
 r.storm=s.weather===3
 if(r.storm)delete r.repairAt
 if(r.wet===now)return
 r.shower=!now&&s.weather!==4
 r.wet=now
 r.since=s.seconds
}
export const daily=trackWeather
export function phase(s){
 if(s.weather===4)return 'snow'
 if(wet(s.weather))return s.weather===3?'storm':'rain'
 if(s.sound?.view)return s.weather===1?'damp':'dry'
 const r=s.rainLife
 const elapsed=(s.seconds-(r?.since??0))*minutesPerSecond
 if(r?.shower&&elapsed<60)return 'after'
 if(!s.lockWeather&&s.minute>=1260){
  const next=s.day+1,f=season({day:next})
  if(!f.lights&&(f.ships||next%7!==3)&&wet(next*7%4))return 'before'
 }
 return elapsed>=2880?'dry':'damp'
}

function close(d,pos){
 const p=sites[d]
 return p&&Math.hypot(pos.x-p[0],pos.z-p[1])<2.9&&pos.y<3
}
export function focus(s,d,pos){
 return close(d,pos)?(d===4?'Millrace seep':'Mossy cane'):''
}
export function observations(s,d,pos){
 if(!close(d,pos))return []
 const [x,z]=sites[d],k=phase(s),rock=d===4
 return [{x,z,phase:k,id:rock?'rain-seep':'rain-cane',kind:rock?'insect':'fungus',
  title:rock?'A case of stone':'Bird’s nest fungus',text:(rock?seep:log)[k]}]
}
export function panel(s,d,btn){
 if(!sites[d])return ''
 return '<small>Hand lens · '+labels[phase(s)]+'</small><p>'+sites[d][2]+
  (d===4?' · Look along the wet edge of the stone.':' · A dead cane lies in the moss.')+
  ' Crouch nearby and inspect. Visit again when the sky changes.</p>'+
  btn('nature-rainLife-visit','Walk to the '+(d===4?'seep':'moss'),'action')
}
export function action(s,d,key,api){
 if(key!=='visit'||!sites[d])return
 const [x,z]=sites[d]
 api.walkAt(x-1.6,z,Math.PI/2,d===4?-.62:-.74)
 api.note('Look down. Crouch here to use Pip’s hand lens.')
}

// One reusable landmark per district. The insect itself is small enough to
// disappear at street scale. Its wet rock and a rotting cane are the cues.
export function kit({box,ball,pole,tri,end}){
 const finish=()=>end(0,0,0,0,false)
 const m={}
 pole(0,.145,0,.245,1.24,0x503727,0,Math.PI/2)
 m.base=finish()
 for(let i=0;i<9;i++){
  const x=i*.132-.52,y=.22+.03*Math.sin(i*4)
  ball(x,y,0,.28,.14,.32,i%2?0x456031:0x638245)
  for(let j=0;j<5;j++){
   const a=j*1.25+.8*i
   tri([x-.04,y,0],[x+.04,y,.05],[x+Math.sin(a)*.18,y+.16+.06*Math.sin(i+j),Math.cos(a)*.18],j%2?0x709441:0x93af58)
  }
 }
 pole(0,.268,.089,.081,1.08,0x906036,0,Math.PI/2)
 for(let i=-1;i<=1;i++){
  pole(i*.055,.321,.09,.042,.049,0xc9a36b)
  pole(i*.055,.346,.09,.031,.003,0x59332b)
 }
 m.cane=finish()
 for(const x of [-.38,-.23]){
  pole(x,.33,.02,.031,.17,0xf1d69d)
  ball(x,.425,.02,.157,.092,.136,0xdd833c)
 }
 m.caps=finish()
 ball(0,0,0,.15,.05,.044,0xe1b945)
 ball(.063,.015,0,.053,.05,.047,0xc8a13c)
 m.slug=finish()
 for(let i=0;i<3;i++)box((i-1)*.38,.18,0,.4,i===1?.93:.62,.44,i===1?0x46514f:0x63716b)
 m.rock=finish()
 box(0,.34,.225,.046,.62,.009,0x6eaaa5)
 m.rill=finish()
 ball(0,0,0,.018,.074,.018,0xd1faf6,9)
 m.drop=finish()
 ball(0,0,0,1.26,.21,.5,0xeaf4f4)
 m.snow=finish()
 ball(0,0,0,.018,.01,.023,0xf9e1af)
 m.midge=finish()
 return m
}
export function draw({s,d,pos,t,push,models:m}){
 if(!sites[d])return
 const [x,z]=sites[d]
 if(Math.hypot(pos.x-x,pos.z-z)>24)return
 const k=phase(s),rock=d===4,h=rock?.67:.36,a=-Math.PI/2
 if(rock)push(m.rock,x,0,z,a)
 else{
  push(m.base,x,0,z,a)
  push(m.cane,x,0,z,a)
  if(k==='rain'||k==='after')push(m.slug,x-.11,.312,z+.28*Math.sin(t*.47),a)
  if(k==='after'||k==='damp')push(m.caps,x,0,z,a)
 }
 if(k==='snow')push(m.snow,x,h,z,a)
 if(k==='before')push(m.midge,x-.19,h+.1+.06*Math.sin(8*t),z+.09*Math.cos(t*4),0)
 const n=k==='storm'?7:k==='rain'?3:1
 if(rock)for(let i=0;i<n;i++)push(m.rill,x,0,z-.15+i*.042,a)
 if(k==='after'||wet(s.weather))for(let i=0;i<n;i++){
  const step=(t*(k==='after'?.45:2)+i*.311)%1
  push(m.drop,x-(rock?.24:.09),h+(rock?0:.43)-.43*step*step,z+(rock?-.15+i*.042:Math.sin(i*2)*.26),a)
 }
}

// The lens is a field illustration. The player can follow one structure
// under higher magnification and play the motion again at reduced speed.
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const circle=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
const flow=(path,time)=>'<animateMotion path="'+path+'" dur="'+time+'s" repeatCount="indefinite"/>'
function nest(k){
 const raining=['storm','rain','after'].includes(k)
 const sec=k==='storm'?2:k==='rain'?3:5
 const cup=(x,y,size,show)=>'<g transform="translate('+x+' '+y+') scale('+size+')">'+
  '<path fill="url(#bark)" stroke="#4f3727" d="M-47 0Q-43 51-24 59Q0 70 26 58Q43 44 47 0Z"/>'+
  repeat(19,i=>'<path stroke="'+(i%2?'#e3c48a':'#63412b')+'" opacity=".45" fill="none" d="M'+(i*5-45)+' 0q0 28 '+(9-i)*2+' 56"/>')+
  '<ellipse rx="47" ry="21" fill="#d7b785"/><ellipse rx="42" ry="17" fill="#503927"/>'+
  repeat(k==='dry'?1:k==='damp'?3:8,i=>'<ellipse cx="'+Math.sin(i*2.42)*Math.sqrt(i)*11+'" cy="'+Math.cos(i*2.42)*Math.sqrt(i)*4.1+'" rx="7.5" ry="4.2" fill="#eadfc1" stroke="#b69c73"/>')+
  (show&&raining?'<g><path d="M0-10Q-9 2 0 4Q9 2 0-10" fill="#cdf4ed"/>'+
  '<animateTransform attributeName="transform" type="translate" values="0 -100;0 -75;0 -3;0 -3" keyTimes="0;.15;.32;1" dur="'+sec+'s" repeatCount="indefinite"/>'+
  '<animate attributeName="opacity" values="1;1;0;0" keyTimes="0;.32;.33;1" dur="'+sec+'s" repeatCount="indefinite"/></g>'+
  '<g><ellipse rx="7.5" ry="4.2" fill="#fff4cc"/>'+
  '<animateTransform attributeName="transform" type="translate" values="0 0;0 0;26 -41;52 -56;78 -46;104 -10;130 52;130 52" keyTimes="0;.32;.4;.48;.56;.64;.72;1" dur="'+sec+'s" repeatCount="indefinite"/>'+
  '<animate attributeName="opacity" values="1;1;0;0" keyTimes="0;.69;.72;1" dur="'+sec+'s" repeatCount="indefinite"/></g>':'')+'</g>'
 return '<path d="M-40 178Q80 145 146 155L390 112V300H-40Z" fill="url(#bark)"/>'+
  repeat(28,i=>'<path fill="none" stroke="#31241d" opacity=".36" stroke-width="'+(i%4+1)+'" d="M-20 '+(190+4*i)+'q80 -32 160 -17l230 -40"/>')+
  cup(79,151,.74,false)+cup(226,114,.59,false)+cup(155,121,1,true)+
  (k==='after'||k==='damp'?'<path fill="#f2d8ad" d="M284 192q12-60 1-93l14 1q10 64-4 92Z"/><path d="M247 117C276 35 332 63 342 102Q310 128 247 117" fill="#c26c32"/><path fill="#fac881" d="M247 117Q298 124 342 102Q283 144 247 117"/>':'')+
  (k==='rain'||k==='after'?'<g><path fill="#d9a341" d="M0 0Q8-9 36-14T68-9Q81-23 87-12Q95 4 0 0"/><path d="M82-10l-4-13m8 15 8-13" stroke="#e6be56" stroke-width="2"/>'+circle(78,-23,2,'#281e1a')+circle(94,-21,2,'#281e1a')+flow('M8 191L150 189L344 172',26)+'</g>':'')
}
function cascade(k){
 const edge=({storm:327,rain:260,before:172,damp:146,dry:105,after:223,snow:106})[k]
 let film='<path d="M0 0H'+edge+'q-17 30 0 81t-9 73t19 107H0Z" fill="#70c4cb" opacity=".29"/>'
 if(k==='after')film='<g>'+film+flow('M26 0L-70 0L-70 0',9)+'</g>'
 return '<rect width="340" height="234" fill="#4d554d"/>'+
  repeat(220,i=>'<ellipse cx="'+(i*37%337)+'" cy="'+(i*61%239)+'" rx="'+(2+i%12)+'" ry="'+(2+i%9)+'" fill="'+['#303a38','#a19a81','#668356','#7c7764'][i%4]+'" opacity=".4"/>')+
  film+repeat(Math.floor(edge/14),i=>'<g><path stroke="#b3e0e1" opacity=".57" d="M0 0Q9 26 1 50" fill="none"/>'+flow('M'+(i*11)+' -54l0 307',1+i%5*.49)+'</g>')+
  (k==='dry'||k==='snow'?'':'<g><g transform="rotate('+(k==='after'?-79:-4)+')">'+
   '<path d="M-7-26l-21-14m17 23-21-5m20 13-15 9m35-26 21-13m-17 22 22-5M9-8l16 8" fill="none" stroke="#e7b468" stroke-width="3"/>'+
   circle(0,-27,10,'#382c26')+circle(-5,-32,1.8,'#ffcb7d')+circle(5,-32,1.8,'#ffcb7d')+
   '<path d="M-20-20L-13 50H13L20-20Z" fill="#2a3029"/>'+
   repeat(29,i=>'<path transform="translate('+((i%4-1.5)*(9-i/8))+' '+(-16+Math.floor(i/4)*9)+') rotate('+(i*23)+')" d="M-5 4L-4-4L2-6L6 2L3 6Z" fill="'+['#7f854f','#bead85','#676e62','#87904f','#625e4e'][i%5]+'" stroke="#37382d"/>')+
   '</g>'+flow(k==='after'?'M171 131L165 131L153 130L151 130L139 130L135 130L121 130L112 130L101 130L91 131L82 131L77 131L77 131':'M109 156l-1-19 1-2 0-24 1-2 0-16 1-2 0-22 -2-2 0-12 1-3 0-33',k==='after'?9:16)+'</g>')
}
export function lensArt(rock,k){
 const flakes=k==='snow'
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 234" role="img" aria-label="'+(rock?'Millrace seep':'Bird’s nest fungus')+' · '+labels[k]+'">'+
  '<defs><linearGradient id="bark" x2=".3" y2="1"><stop stop-color="#af895d"/><stop offset="1" stop-color="#4e3625"/></linearGradient>'+
  '<radialGradient id="rim"><stop offset=".55" stop-color="#031a20" stop-opacity="0"/><stop offset="1" stop-color="#031a20" stop-opacity=".57"/></radialGradient></defs>'+
  '<rect width="340" height="234" fill="#324d3a"/>'+
  repeat(64,i=>circle(i*53%337,i*67%227,3+i%16,['#294b40','#536740','#76834b','#3f5234'][i%4]))+
  (rock?cascade(k):nest(k))+
  repeat(46,i=>'<path transform="translate('+(i*53%337)+' '+(227+i%7)+') rotate('+(-37+i*19%78)+')" d="M0 20Q-14-4 0-'+(31+i%17)+'Q10-12 0 20" fill="'+['#304e3d','#728043','#4b733c','#a1af5c'][i%4]+'"/>')+
  (flakes?'<path fill="#e0eff3" d="M0 130Q64 118 139 87T340 132V234H0Z"/>':'')+
  (k==='before'?'<g>'+circle(0,0,3,'#291910')+'<ellipse cx="4" cy="-4" rx="8" ry="3" fill="#deecf4" opacity=".7"/>'+flow('M159 110q12-31 33-6t9-23T159 110',3)+'</g>':'')+
  '<rect width="340" height="234" fill="url(#rim)"/></svg>'
}
export function inspect(s,d,api){
 if(!close(d,api.pos)||!api.onFoot)return
 const o=observations(s,d,api.pos)[0]
 record(s,d,[o])
 api.close()
 const lens=document.createElement('dialog')
 lens.id='rainLens'
 lens.setAttribute('aria-labelledby','rainSubject')
 lens.innerHTML=feedbackButton+'<small>Hand lens &nbsp; / &nbsp; '+labels[o.phase]+'</small><h2 id="rainSubject">'+o.title+'</h2>'+
  '<div class="rainArt">'+lensArt(d===4,o.phase)+'</div><p>'+o.text+'</p>'+
  '<div><button type="button" aria-pressed="false">Magnify</button><button type="button" aria-pressed="false">Pause</button><button type="button">Put lens away</button></div>'
 document.body.append(lens)
 const [zoom,pause,done]=lens.querySelectorAll('button'),svg=lens.querySelector('svg')
 const toggle=(b,on)=>b.setAttribute('aria-pressed',String(on))
 zoom.onclick=()=>{
  const on=zoom.getAttribute('aria-pressed')!=='true'
  toggle(zoom,on)
  svg.setAttribute('viewBox',on?(d===4?'27 72 170 117':'75 50 170 117'):'0 0 340 234')
 }
 function control(stop){
  if(stop)svg.pauseAnimations()
  else svg.unpauseAnimations()
  pause.textContent=stop?'Play':'Pause'
  toggle(pause,stop)
 }
 pause.onclick=()=>control(!svg.animationsPaused())
 done.onclick=()=>lens.close()
 lens.onclose=()=>lens.remove()
 lens.showModal()
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){
  control(true)
  svg.setCurrentTime(d===4?4.5:o.phase==='storm'?4.96:o.phase==='after'?7.4:7.44)
 }
}
