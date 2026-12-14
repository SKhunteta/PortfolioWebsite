import {nameText} from './stationDesign.js'
// Pip's long way home. Keep the original vantage points, even when a street changes.
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const valid=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.z)&&typeof p.name==='string'
const memories=life=>Array.isArray(life.memories)?life.memories.filter(valid).slice(0,12):[]
const nearest=(list,p)=>list.reduce((a,b)=>!a||distance(b,p)<distance(a,p)?b:a,null)

function remember({life,pos,mode,landmarks}){
 if(!life||mode!==0||pos.y>3)return
 const near=nearest(landmarks,pos)
 const name=near&&distance(near,pos)<32?near.name:'Your viewpoint'
 const p={x:Math.round(pos.x*10)/10,z:Math.round(pos.z*10)/10,name}
 life.memories=[p,...memories(life).filter(q=>distance(p,q)>7)].slice(0,12)
}

function itinerary({pos,landmarks,life,garden}){
 // Visit up to two distinct recent views and a local landmark before the ride home.
 const home=landmarks.find(p=>p.station||/ station$|^Coach stop$/i.test(p.name))
 const stops=[],distinct=p=>(!home||distance(p,home)>8)&&stops.every(q=>distance(p,q)>12)
 for(const p of memories(life)){
  if(distance(p,pos)>8&&distinct(p))stops.push({...p,view:true})
  if(stops.length===2)break
 }
 const bench={name:"Your orchard bench",x:-28,z:3,garden:true}
 if(garden&&distance(bench,pos)>8&&distinct(bench))stops.push(bench)
 const places=landmarks.filter(p=>valid(p)&&distance(p,pos)>10)
 while(stops.length<3){
  const options=places.filter(distinct)
  const next=nearest(options,stops.at(-1)||pos)
  if(!next)break
  stops.push(next)
 }
 // Respect a player's most recent photo, then choose shorter legs on the way back.
 if(stops.length===3&&distance(stops[0],stops[2])+(home?distance(stops[1],home):0)<
   distance(stops[0],stops[1])+(home?distance(stops[2],home):0))stops.push(stops.splice(1,1)[0])
 if(home&&(stops.length||distance(home,pos)>8))stops.push(home)
 return stops
}

export function scenic(){
 const root=document.createElement('section')
 root.id='scenicWalk';root.hidden=true
 root.setAttribute('aria-label','Pip’s long way home')
 // Only structural markup is static. Saved place names are assigned as text.
 root.innerHTML=`<style>
 #scenicWalk .walkStrip{position:absolute;left:var(--pad);top:calc(var(--pad) + 63px);display:flex;align-items:center;padding-left:12px;max-width:calc(100% - var(--pad)*2);gap:6px;pointer-events:none}
 #scenicWalk .walkStrip div{min-width:0;padding:8px 0}
 #scenicWalk small{font-size:10px;letter-spacing:.1em}
 #scenicWalk strong{display:block;font-weight:500;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;max-width:185px}
 #scenicWalk output{margin:0 5px;font-size:13px;white-space:nowrap;font-variant-numeric:tabular-nums}
 #scenicWalk button{height:44px;min-width:44px;border-left:var(--line);font-size:13px}
 #scenicWalk button:last-child{font-size:21px}
 #scenicWalk .pin{position:absolute;transform:translate(-50%,-50%);padding:0 6px;min-width:30px;line-height:28px;text-align:center;background:#111e24d9;border:1px solid #f6d7a5b0;color:var(--gold);border-radius:18px;box-shadow:0 2px 9px #07111742;font-size:18px;pointer-events:none}
 #hud:has(#panel:not(:empty)) #scenicWalk{display:none}
 @media(max-width:1080px){#message:not(:empty)~#scenicWalk .walkStrip{top:calc(var(--pad) + 130px)}}
 @media(max-height:470px){#message:not(:empty)~#scenicWalk .walkStrip{display:none}}
 </style>
 <div class="glass walkStrip"><div><small></small><strong></strong></div><output></output><button type="button" aria-label="Skip this stop">Skip</button><button type="button" aria-label="End walk">×</button></div><span class="pin" aria-hidden="true"></span>`
 document.getElementById('hud').append(root)
 const q=s=>root.querySelector(s)
 const title=q('strong'),count=q('small'),meter=q('output'),pin=q('.pin')
 const [skip,cancel]=root.querySelectorAll('button')
 let active=false,route=null,index=0,town,shown=null,priorMeters=-1
 function start(){active=true;route=null;index=0;shown=null;priorMeters=-1}
 function stop(){root.hidden=true;route=null;active=false}
 cancel.onclick=stop
 skip.onclick=()=>{if(!route||++index>=route.length)stop()}
 function tick(a){
  if(!active)return
  if(a.photo||a.mode!==0||a.pos.y>3){if(!root.hidden)root.hidden=true;return}
  if(!route){
   town=a.id;route=itinerary(a)
   if(!route.length){stop();a.note('Walk a little farther and I’ll find us a route.');return}
   a.react('curious',1.7)
  }
  if(a.id!==town){stop();return}
  let p=route[index]
  if(distance(a.pos,p)<(p.view?3:5)){
   a.react('pleased',1.4)
   if(++index>=route.length){stop();a.note('Pip · Back at '+nameText(p.name)+'.');return}
   if(p.view)a.note('Pip · This is where you took that photograph.')
   if(p.garden)a.note('Pip · I saved us a seat under your trees.')
   p=route[index]
  }
  if(root.hidden)root.hidden=false
  if(shown!==p){
   shown=p;title.textContent=nameText(p.name)
   count.textContent='Pip · '+(p.view?'Photo':'Walk')+'  '+(index+1)+' / '+route.length
   skip.hidden=index===route.length-1
   skip.style.display=skip.hidden?'none':''
  }
  const meters=Math.ceil(distance(a.pos,p))
  if(priorMeters!==meters){priorMeters=meters;meter.textContent=meters+' m'}
  // Projection reverses behind the camera. Pin to the appropriate edge until visible.
  const [u,v,d]=a.project(p.x,1.15,p.z)
  let x=u/a.W,y=v/a.H,arrow='◇'
  if(d<=.01||!Number.isFinite(x))x=(x<.5)===(d<0)?1:0
  if(x<.07||x>.93){arrow=x<.5?'←':'→';x=x<.5?.06:.94;y=.51}
  else if(y<.27||y>.70){arrow=y<.27?'↑':'↓';y=y<.27?.27:.70}
  if(pin.textContent!==arrow)pin.textContent=arrow
  pin.style.left=(100*x).toFixed(1)+'%';pin.style.top=(100*y).toFixed(1)+'%'
 }
 return {start,stop,tick,remember}
}
