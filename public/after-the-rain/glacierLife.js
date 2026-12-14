// The annual survey is taken on the anniversary of the game's opening day.
// This is a fictional, compressed valley profile, not a climate forecast.
// A grounded tongue retreats more slowly above the lake basin.
import {dateOf} from './calendar.js'

const origin=2042
function age(day=0){
 const date=dateOf(day)
 return Math.max(0,date.getUTCFullYear()-origin-Number(date.getUTCMonth()<10||date.getUTCMonth()===10&&date.getUTCDate()<13))
}
const offset=years=>Math.min(48,years<=18?1.5*years:27+(years-18)*.5)
export const retreat=day=>offset(age(day))
const front=days=>164+retreat(days)
const lastStep=days=>front(days)-7
// Invert the survey line to find the time each strip of rubble has had
// for colonisation. Bare cobbles can neighbour a mature grove on moist till.
export function exposure(years,depth){
 const distance=depth-164
 return years-(distance<=27?distance/1.5:18+2*(distance-27))
}
export function succession(years,x){
 if(years<0)return 'ice'
 if(x>32)return 'outwash'
 if(years<6)return 'rubble'
 if(years<14)return 'fireweed'
 if(years<38)return 'alder'
 if(years<82)return 'cottonwood'
 return 'spruce'
}
// Width depends on the rock basin. Newly exposed parts fill with meltwater.
// Keep permanent banks, so a player cannot get stranded on a calendar skip.
function bank(depth){
 const along=depth-112
 const lake=Math.max(0,1-((depth-179)/17)**2)
 return 40.5-8.5*Math.exp(-along*.21)-2.5*(1-Math.exp(-along*.21))
   -4.5*lake+.85*Math.sin(along*.24)+.42*Math.sin(along*.81)
}
export function glacierGround(day,x,z){
 const depth=-z
 if(x<24||x>38.8||depth<112||depth>lastStep(day))return false
 const d=Math.floor(depth)
 return x<bank(d)+(bank(d+1)-bank(d))*(depth-d)-.18
}
export function daily(s){
 return age(s.day)>age(s.day-1)
}
export function restore(s){
 const at=s.glacierLife?.deck
 s.glacierLife={deck:Number.isInteger(at)&&at>=8&&at<=Math.min(60,age(s.day))?at:0}
}
const deckDepth=at=>at?154+offset(at):143
const distance=s=>front(s.day)-deckDepth(s.glacierLife?.deck)
const moveCost=64
const offer=s=>age(s.day)>=8&&distance(s)>=18
export function panel(s,d,btn){
 if(d!==4&&d!==3)return ''
 const years=age(s.day),shift=offset(years)
 const link=(key,label)=>btn('nature-glacierLife-'+key,label,'action')
 let text='<article class="report"><small>Stillwater · Ice survey / '+(origin+years)+'</small><p>'+
  (shift?'The ice has drawn back '+shift+' m since 2042.':'The guides marked the ice front in 2042.')+
  ' Each 13 November the guides measure again.</p>'
 if(d===3)return text+'<p>Across the pass, the same ice feeds Stillwater’s canal.</p></article>'
 text+='<p>Follow the red posts north from the river walk. The west bank grows alder. Look across the path for bare gravel the same age.</p>'+
  link('walk','Walk the moraine')+link('visit','Visit the ice shelter · '+distance(s)+' m from ice')+
  link('nail','Return to the brass nail · Photo point')
 if(offer(s))text+='<p>The guides can move their shelter and extend the boardwalk. The original brass nail stays at the lodge.</p>'+
  link('move','Move shelter to 10 m from ice · $64k')
 return text+'</article>'
}
export function action(s,d,key,api){
 if(d!==4)return false
 if(key==='move'){
  if(!offer(s))return false
  if(s.cash<moveCost){api.note('The guides need $64k for the shelter and boardwalk.');return false}
  s.cash-=moveCost
  s.glacierLife={deck:age(s.day)}
  api.build()
  api.note('Shelter moved. The old footings still mark the first viewpoint.')
  return true
 }
 if(key==='nail')api.walkAt(30,-61,.055,.35)
 if(key==='visit')api.walkAt(30,-deckDepth(s.glacierLife?.deck)-2.48,Math.atan2(5,distance(s)),Math.atan2(35,distance(s))*.45)
 if(key==='walk')api.walkAt(30,-110,.055,.22)
 return false
}
export function observations(s,d,pos){
 if(d!==4)return []
 const delta=retreat(s.day)
 const atNail=Math.hypot(pos.x-30,pos.z+61)<3
 if(!atNail&&(pos.x<23||pos.x>40||pos.z> -112||-pos.z>lastStep(s.day)))return []
 const entries=[{id:'stillwater-ice',title:'The guides’ line',kind:'ice',phase:String(delta),x:30,z:-61,
  text:delta?'The ridge still fits the print. The ice ends '+delta+' m farther up the valley than it did in 2042.':'A blue cliff above the meltwater. The guides will use this November’s line for the next survey.'}]
 if(atNail)return entries
 const depth=-pos.z
 if(depth>=163&&depth<=189)entries.push({id:'stillwater-basin',kind:'water',title:'A lake under the ice',x:32,z:-164,phase:'open',
  text:'On the old tracing there was ice here. The river has widened until it holds the sky.'})
 // Revisit the same survey stakes. Only a close pass opens each page.
 const depthBand=116+Math.round((depth-116)/12)*12
 if(Math.abs(depthBand-depth)>2.8)return entries
 const stage=succession(exposure(age(s.day),depthBand),26)
 const note={rubble:'Rubble dries pale on top. The undersides of the stones are still damp.',
  fireweed:s.weather===4?'Snow has covered the low plants between the boulders. Will the fireweed be here next summer?':'The first pink flowers grow in the fine material between boulders.',
  alder:'There is a layer of wet brown leaves under the alder. A few steps east the rain runs straight through gravel.',
  cottonwood:'Cottonwoods have grown clear of the thicket. Spruce seedlings wait in their shade.',
  spruce:'The spruce have overtopped the cottonwoods. The gravel across the path is still open.'}[stage]
 if(note)entries.push({id:'moraine-'+depthBand,title:'West bank · '+(depthBand-112)+' m up the path',text:note,phase:stage,kind:stage==='alder'||stage==='spruce'||stage==='cottonwood'?'tree':'plant',x:27,z:-depthBand})
 return entries
}

// The original tracing and the current survey share a fixed scale.
// Only add a new contour after the player has found the lodge print.
export function iceContour(s){
 const years=age(s.day)
 if(!years)return ''
 const rise=offset(years)*.72
 return '<g transform="translate(0 -'+rise+')"><path d="M54 128L96 112L127 102L148 90L192 85L217 97L204 114L228 128" fill="none" stroke="#913c24" stroke-width="2"/><text x="171" y="80" style="fill:#7c2715">'+(origin+years)+'</text></g>'
}

// Cross-sections of a single valley floor. The same west edge used for
// collision is shared by the water, shingle beach and dry walking strip.
export function moraine(a){
 const {day,glacierLife,flat,quad,box,sign,tree,tri,landmark,wood,concrete,snow,end}=a
 const years=age(day),stop=lastStep(day),deck=deckDepth(glacierLife?.deck)
 const peat=snow?0xc8d2d4:0x697154
 const stone=snow?0xdce3e5:0x968976
 const board=0x93694b,red=0xb14937
 const limit=Math.ceil(front(day))+16
 for(let j=112;j<limit;j++){
  const section=k=>{
   const x=bank(k),east=81-x+1.8*Math.sin((k-112)*.15)
   return [[12,-.055,-k],[23,.07,-k],[27.5+1.3*Math.sin(k),.04,-k],[32,.04,-k],
    [x,.02,-k],[x,-.04,-k],[east,-.04,-k],[east,.03,-k],[63,-.05,-k]]
  }
  const p=section(j),q=section(j+1)
  const yearsFree=exposure(years,j)
  const shade=yearsFree>=14?peat:stone
  const colors=[shade,shade,stone,stone,0x5c594b,0x52868a,stone,stone]
  for(let k=0;k<colors.length;k++){
   const water=k===5
   quad([...p[k]],[...p[k+1]],[...q[k+1]],[...q[k]],colors[k],water?7:0,water?0:concrete,.39,.28,.93+.077*Math.sin(j*1.71+k*2),.05,.09)
  }
  if(j%2===0){
   const x=bank(j)+.63
   tri([x,-.035,-j],[x+.61,-.035,-j-.25],[x+.08,-.035,-j-.12],0xadd3cf)
  }
  if(j%16===15)end()
 }
 end()
 // A coordinate hash keeps individual erratics, trees and volunteer
 // seedlings on the same ground across weather and calendar rebuilds.
 for(let j=114;j<=stop+5;j+=2){
  const r=(Math.sin(j*29)+1)/2
  const x=21+r*5,z=-j
  const yearsFree=exposure(years,j)
  const stage=succession(yearsFree,x)
  const shoulder=bank(j)
  // Chipped glacial erratics and gravel left open along the east side.
  for(const u of [x-3,shoulder-.27-1.66*r,83-shoulder+r*5]){
   const size=u<31?.36+r:.15+.69*Math.cos(j*3.76)**4
   const p=[u-size,0,z],q=[u,0,z-size],v=[u+size,0,z+.26],w=[u,0,z+size]
   const top=[u-.3*size,size*(.32+.72*r),z-.26*size]
   tri(p,q,top,0x626064);tri(q,v,top,0x707673)
   tri(v,w,top,0x838581);tri(w,p,top,snow?0xe2ebea:0x979c98)
  }
  if(stage==='spruce'||stage==='cottonwood'||stage==='alder'){
   tree(20-r*6,z-.41,5+9*r,0,.04)
   const h=stage==='alder'?2.6:stage==='cottonwood'?7:12
   tree(x-1,z,h*(.61+r*.82),stage==='spruce'?0:2,.04)
   if(stage!=='spruce')tree(x-2.4,z+.9,1+r*2,0,.04)
  }else if(stage==='fireweed'&&!snow){
   flat(x,.086,z,1.4,.87,0x818b51)
   for(let k=0;k<4;k++){
    const u=x+.18*k,h=.3+.17*Math.sin(j+k)
    tri([u,.06,z],[u+.055,.06,z],[u,h,z],0x58643b)
    tri([u-.05,h-.06,z],[u+.05,h-.06,z],[u,h+.15,z],0xd8608b)
   }
  }
  if(j%16===0)end()
 }
 end()
 // Old guides' platform with removable weather shelter, fixed footings,
 // measured stakes, and a strip of cedar leading up the west bank.
 for(let z=112;z<deck;z+=2){
  const length=Math.min(2,deck-z)
  flat(30,.08,-z-length*.5,2,length,board,5,wood,1,length)
 }
 for(let depth=116;depth<=stop;depth+=8){
  if(Math.abs(depth-deck)<3)continue
  box(31.36,.56,-depth,.11,1.12,.11,board)
  box(31.36,1.06,-depth,.126,.24,.126,red)
 }
 for(let depth=116;depth<=stop;depth+=12){
  const label=depth<164?'PLOT  /  '+(depth-112)+' m':'ICE  /  '+(origin+Math.ceil(years-exposure(years,depth)))
  sign(26.96,1.05,-depth,1.88,.37,label,'#275657','#fff9de',true)
  box(26.96,.5,-depth-.05,.11,1,.11,board)
 }
 if(deck!==143)for(const x of [28,32])for(const z of [-145,-141])box(x,.1,z,.36,.26,.36,0x808687)
 flat(30,.12,-deck,4.4,4.4,board,5,wood,2,2)
 for(const x of [28,32])for(const z of [-deck-2,-deck+2])box(x,1.33,z,.15,2.68,.15,board)
 // Walk onto the north half of the deck for a clear view above the cliff.
 box(30,2.66,-deck,4.7,.13,4.65,0x364e4f)
 sign(30,2.36,-deck+2.23,3.8,.46,'WEST FORK   /   ICE SURVEY','#2c534d','#fff2d2',true)
 landmark('Ice survey shelter',30,-deck)
 end()
}
