import {walkCode,walkHint} from './walkControls.js'
import {dragX,lookY} from './cameraDrag.js'
import {sharingPhoto} from './photoShare.js'
import * as machine from './firstMachine.js'
import {byId} from './chanceArchive.js'
import {paintVillage} from './atlasSettlementScene.js'
import {nearbyVillage,villageSolid,projectIncome} from './atlasSettlementModel.js'
import {transitionScale,planHeight,wheelFactor,revealCamera} from './atlasZoom.js'
import {rangers,patrol,nearbyRanger,cameraFor,rangerPanel,observeDuty,paintPatrol} from './forestRangers.js'
import {sketchBunker} from './chanceBunker.js'
import {sketchSpan} from './spruceSpan.js'
import {journal,localChoices} from './chanceJournal.js'
import {at,bunker,bunkerDepth,onStairs,chain,district,insideLot,deckHeight,spruceSpan,mileposts,districts} from './lastChance.js'
import {station,range,receiver,solid} from './listening.js'
import {feedbackButton} from './feedback.js'
import {townAnimals,animalParts,species,inFocus} from './lastChanceWildlife.js'
import {lastChance,traces,coda,inTown,traceAt,blocked,safeLanding,buildings} from './lastChance.js'
import {openMaps} from './mapViewer.js'
import {auroraStrength,paintAurora} from './aurora.js'
import {standReader,describe,reclaim} from './forestLife.js'
import {footprint} from './forestFootprint.js'
import {forestryPanel} from './forestryPanel.js'
import {visitBerry} from './journal.js'
import {walkPace,cycleWalkPace,walkSpeed} from './walking.js'
import {surveyForest,classes,colors,seasons,key,region,regions,clamp,width,length,uses,commission,forestLot,checkSite,income,centre} from './longwater.js'
import {season as citySeason} from './seasons.js'
import {atlas} from './longwaterAtlas.js'
import {settlementRoads} from './forestScenery.js'
import {createView} from './longwaterScene.js'
const {sin,cos,PI,hypot,min,max,round,abs}=Math
const btn=(id,label,style='action')=>'<button type="button" data-lw="'+id+'" class="'+style+'">'+label+'</button>'
const bar=(...buttons)=>'<div class="lwbar">'+buttons.join('')+'</div>'
const money=n=>'$'+n.toLocaleString('en-US')+'k'
const distance=(p,q)=>hypot(p.x-q.x,p.z-q.z)
const coords=p=>(p.x/1000).toFixed(2)+' E · '+(p.z/1000).toFixed(2)+' S'
const dot=p=>({x:p.x,z:p.z})
// When WebGL 2 is unavailable, sample the same heightfield front to back.
// The atlas and all trip and development controls work in both modes.
function fallback(canvas,f,season){
 const {height,sites}=surveyForest(),stands=standReader(f),roads=settlementRoads(f)
 const g=canvas.getContext('2d')
 canvas.width=480;canvas.height=280
 let strip,lastSky=-1
 return {dispose(){},draw(p,yaw,pitch,flight,time,weather,hour,aurora,ranger,lift=0,animals=[]){
  const village=nearbyVillage(f,p.x,p.z)
  const pad=village?height(village.x,village.z):null
  const room=flight?null:insideLot(p)
  const y=deckHeight(p.x,p.z)??roads.sample(p.x,p.z)??pad??height(p.x,p.z),camera=max(y,0)+lift+(flight?1500:room===bunker?1.74:2)
  g.fillStyle='#b6d2d9';g.fillRect(0,0,480,280)
  const horizon=140+max(-.42,pitch)*290
  if(aurora){
   if(!strip){
    strip=document.createElement('canvas');strip.width=2048;strip.height=270
   }
   g.fillStyle='#192d47';g.fillRect(0,0,480,280)
   if(time-lastSky>.25){
    const c=strip.getContext('2d'),im=c.createImageData(2048,270)
    paintAurora(im.data,aurora,time)
    for(let j=3;j<im.data.length;j+=4)im.data[j]=255
    c.putImageData(im,0,0);lastSky=time
   }
   g.globalCompositeOperation='lighter'
   const left=240-yaw*310,width=2*PI*310
   for(let x=left%width-width;x<480;x+=width)g.drawImage(strip,x,horizon-196,width,131)
   g.globalCompositeOperation='source-over'
  }
  const points=[station,...f.projects,...surveyForest().sites]
  if(inTown(p.x,p.z,600)){
   points.push(...buildings,{...traces.at(-1),z:lastChance.z-409},...animals)
   points.sort((a,b)=>Math.hypot(b.x-p.x,b.z-p.z)-Math.hypot(a.x-p.x,a.z-p.z))
  }
  for(let i=0;i<480;i+=2){
   const a=(i-240)/310,dx=sin(yaw)+a*cos(yaw),dz=-cos(yaw)+a*sin(yaw)
   let bottom=280
   for(let d=flight?150:.8;d<20000&&bottom>0;d*=1.084){
    const x=p.x+dx*d,z=p.z+dz*d
    const square=village&&hypot(x-village.x,z-village.z)<30
    const pavement=roads.grades.size?roads.sample(x,z):undefined
    const h=pavement??(square?pad:height(x,z))
    const top=round(horizon+(camera-max(h,0))*310/d)
    if(top<bottom){
     const stand=pavement==null&&!square&&d<600&&season!==3&&stands.at(x,z,region(x,z),h,sites[0])
     g.fillStyle=pavement!=null?'#474d4d':stand?'#'+stand.floor.toString(16):h<0?'#2c6375':h>1300||season===3?'#e2ebeb':h>950?'#818b88':d>1600?'#507268':d>220?'#33554c':'#476349'
     g.fillRect(i,top,2,bottom-top);bottom=top
    }
   }
  }
  if(!flight)sketchSpan(g,p,yaw,camera,horizon,season===3)
  for(const q of points){
   if(q.side&&room===q&&q!==bunker)continue
   const locker=q===bunker&&room===bunker&&distance(p,byId.crawler)<2.3
   const offset=q===bunker?(room===bunker?-3.7:12):0
   const u=(locker?byId.crawler.x:q.x+offset)-p.x,v=(locker?byId.crawler.z:q.z)-p.z,d=u*sin(yaw)-v*cos(yaw)
   if(q.village)continue
   if(d<=(q.kind ? .6 : 1)||d>600)continue
   const left=240+310*(u*cos(yaw)+v*sin(yaw))/d,b=horizon+(camera-height(q.x,q.z))*310/d
   if(q===bunker){
    sketchBunker(g,left,b+(room===bunker?bunkerDepth*310/d:0),310/d,locker?'locker':room===bunker,season===3)
    continue
   }
   if(q===station){
    g.save();g.translate(left,b);g.scale(310/d,310/d)
    g.fillStyle='#8e513b';g.fillRect(-4,-3,8,3)
    g.fillStyle='#ffc980';g.fillRect(-3,-2,2,1);g.fillRect(1,-2,2,1)
    for(const k of [-1,1]){
     g.fillStyle='#2a4244';g.fillRect(k*6-.45,-7,1,7)
     g.fillStyle='#d3dddd';g.beginPath();g.ellipse(k*6,-7,4,1.6,k*.54,0,Math.PI);g.fill()
    }
    g.restore();continue
   }
   if(q.kind){
    // Project a side view of the same articulated parts on low-power devices.
    const scale=310/d,dir=cos(q.yaw-yaw)<0?-1:1
    g.save();g.translate(left,b-q.y*scale);g.scale(dir*scale,scale)
    animalParts(q,(point,color,x,y,z,w,h,depth,roll,tilt)=>{
     g.fillStyle='#'+color.toString(16).padStart(6,'0')
     g.beginPath()
     g.ellipse(x,-y,w,h*(point ? .5 : 1)+abs(sin(tilt))*depth,-roll,0,2*PI)
     g.fill()
    })
    g.restore()
    continue
   }
   if(q.side||q.id==='hoist'){
    const scale=310/d,w=(q.w||6)*scale,h=(q.side?q.floors*3.44+.7:16)*scale
    g.fillStyle=q.color?'#'+q.color.toString(16):'#66503c';g.fillRect(left-w/2,b-h,w,h)
    g.fillStyle='#352f2b';g.fillRect(left-w/2,b-h,w,.4*scale)
    if(q.floors)for(const k of [-1,1])g.fillRect(left+k*w*.25-scale,b-2.6*scale,2*scale,1.6*scale)
    continue
   }
   g.fillStyle='#965c3e';g.fillRect(left-600/d,b-1200/d,1200/d,1200/d)
  }
  for(const q of f.projects)if(q.village&&distance(p,q)<600)
   paintVillage(g,q,p,yaw,camera-height(q.x,q.z),horizon)
  if(ranger)paintPatrol(g,ranger,p,yaw,horizon,camera,height)
  return y
 }}
}
export function openForest(root,s,town,mode,{save,close,record,snap,guide,people=()=>new Map(),staff=()=>{},returnMap,person,northern,backToMap,returnAtlas,unmuted=false}){
 const {sites,zone,height,gates,land}=surveyForest(),f=s.longwater
 const lead=mode?.lead
 if(lead)mode='explore'
 const target=mode?.atlasPoint
 const fromAtlas=target&&Number.isFinite(target.x)&&Number.isFinite(target.z)
 const worldButton=returnAtlas&&(!fromAtlas||backToMap)?btn('world','World map',''):''
 const returnLabel=backToMap?'Back to map':fromAtlas&&returnAtlas?'World map':'Return'
 const month=citySeason(s).month,civic=month<3||month===12?3:month<6?0:month<9?1:2
 let season=civic
 const q=sel=>root.querySelector(sel)
 root.innerHTML=feedbackButton+'<div class="lwmap"><canvas aria-label="Longwater survey map"></canvas><div class="lwtools">'+btn('plus','＋','')+btn('minus','−','')+btn('fit','Fit','')+btn('land','Land use','')+'</div>'+btn('exit',returnLabel,'lwclose')+'<small class="lwnorth">▲<br>N</small></div><aside></aside><div class="lwfield" hidden><canvas aria-label="Explore Longwater in 3D"></canvas><div class="lwhud"></div><div class="lwrelic" hidden></div>'+btn('exit',returnLabel,'lwclose')+'<div class="lwstick"><i></i></div><div class="lwtip"></div><div class="lwstrip"></div></div>'
 const aside=q('aside'),field=q('.lwfield'),canvas=q('.lwfield canvas'),stick=q('.lwstick'),tip=q('.lwtip')
 field.insertAdjacentHTML('beforeend',btn('deck','Listen to tapes','lwdeck'))
 const deck=q('.lwdeck'),archive=receiver(field,btn)
 deck.hidden=true
 field.insertAdjacentHTML('beforeend',btn('track','','lwtrack'))
 const track=q('.lwtrack')
 track.hidden=true
 let following=null,near=null,elapsed=0,angle=.93,tilt=-.14
 function follow(r){
  following=r
  reset();controls()
  if(r){angle=.93;tilt=-.14;tip.hidden=true;timer=0}
 }
 function rangerCamera(q){
  const c=cameraFor(q,angle,tilt,root.clientWidth<root.clientHeight)
  yaw=c.yaw;pitch=c.pitch
  return dot(c)
 }
 function leaveDeck(){archive.close();canvas.focus()}
 let page=typeof mode?.link==='string'?'forestry':mode==='ruins'?'explore':mode,selection=mode==='ruins'?lastChance:sites[0],use=0,overlay=page==='build'||page==='forestry',alert='',view=null,flight=false,auto=false
 const relic=q('.lwrelic')
 let nearby=null,reading=false,watching,watched=0
 const tally=()=>f.traces.length+' / '+traces.length
 function notebook(){
  return '<h3>Last Chance · '+tally()+'</h3>'+btn('ruins','Visit the ghost town')+btn('lcstart','1901 journal · '+f.chance.found.length+' objects')+
   '<details class="lwreport"><summary>Wildlife · '+f.sightings.length+' / '+Object.keys(species).length+'</summary>'+
   '<p>On foot, keep an animal in view for a moment. Look over the freight gate, down by the school and across from the post office.</p>'+
   f.sightings.map(id=>'<div class="lwcard"><h3>'+species[id][0]+'</h3><p>'+species[id][1]+'</p></div>').join('')+'</details>'+
   traces.filter(t=>f.traces.includes(t.id)).map(t=>'<div class="lwcard"><small>'+t.name+'</small><h3>'+t.title+'</h3><p>'+t.text+'</p>'+btn('trace'+t.id,'Walk here')+'</div>').join('')+
   (f.traces.length===traces.length?'<p class="lwguide">'+coda+'</p>':'')
 }
 let caseOpen=false
 function visitLead(id){
  if(book.open)book.close()
  if(view)end(true)
  selection=id==='station'?station:id==='hoist'?traces.at(-1):lastChance
  enter(false)
  if(byId[id]&&id!=='hoist'&&id!=='station')book.click('lc:go:'+id,pos,wildlife)
  say(id==='hoist'?'Look for the lift at the headframe. Choose Investigate here.':id==='station'?'Choose Investigate here to compare the dishes.':'Enter the doorway or inspect the marker. Choose Investigate here to log a clue.')
 }
 function openCase(){
  const place=view&&!flight?machine.location(pos):''
  if(book.open)book.close()
  if(archive.open)leaveDeck()
  caseOpen=true;reset()
  machine.open(s,{save,unmuted:unmuted||book.audible,weather,place,page:place?'here':'home',go:visitLead,
   done(failed){
    caseOpen=false;last=performance.now()
    if(view){canvas.focus();findTrace();controls();if(failed)say('Save failed. Export your city from Controls.')}
    else panel(true)
   }})
 }
 let wildlife=[],focused=null,wasTown=false
 const showCase=()=>!s.firstMachine?.started||s.firstMachine.enabled
 const book=journal(field,f,{showCase,unmuted,save:keep,say,today:()=>new Date(Date.UTC(2042,10,13+s.day)).getUTCFullYear(),
  reset(){reset();tip.hidden=true;reading=false;relic.hidden=true},
  resume(){last=performance.now();nearby=null;findTrace();controls();canvas.focus()},
  go(p,a){move(p,a);say('Look around, then choose a nearby object or doorway.')},move})
 function move(p,a,tilt=-.09){
  reset();flight=false;pos=safeLanding(dot(p));yaw=a;pitch=tilt;watching=focused=null;watched=0;wildlife=[]
  f.last=dot(pos);keep();controls();findTrace();canvas.focus()
 }
 function findTrace(){
  if(reading||book.open||caseOpen)return
  const here=inTown(pos.x,pos.z)
  if(wasTown!==here){wasTown=here;controls()}
  nearby=flight?null:traceAt(pos.x,pos.z)||null
  let actions=flight||!here?'':localChoices(pos,wildlife).join('')
  const place=flight||!showCase()?'':machine.location(pos)
  if(place&&place!=='cemetery')actions+=btn('machine',s.firstMachine?.enabled?'Investigate here':'The First Machine · Optional','')
  relic.hidden=!actions
  if(relic.dataset.list!==actions||relic.querySelector('h3')){
   relic.dataset.list=actions;relic.innerHTML=actions
  }
 }
 function inspect(){
  if(!nearby)return
  if(reading){reading=false;nearby=null;findTrace();canvas.focus();return}
  const t=nearby
  reset();controls();reading=true;tip.hidden=true
  if(!f.traces.includes(t.id)){f.traces.push(t.id);keep()}
  relic.innerHTML='<small>Last Chance · '+tally()+'</small><h3>'+t.title+'</h3><p>'+t.text+'</p>'+
   (f.traces.length===traces.length?'<p class="lwguide">'+coda+'</p>':'')+btn('inspect','Back to the street','primary')
  relic.scrollTop=0;relic.querySelector('button').focus({preventScroll:true})
 }
 if(fromAtlas){
  const p={x:clamp(target.x,0,width*1000-1),z:clamp(target.z,0,length*1000-1)}
  selection=[...f.projects,...sites,station,...f.pins,...gates].find(q=>q&&distance(p,q)<.05)||p
  page=['build','forestry'].includes(mode.page)?mode.page:'explore'
  overlay=page!=='explore'
 }
 const touches=new Map()
 let lift=0,targetLift=0
 let lowerFlight=false
 let yaw=0,pitch=0,pos,last,frame,keys={},drag=null,axis=[0,0],timer=0,weather=s.weather,hour=s.minute,started=0
 let travel=0,nextSave=0,checkedBerry=false,stands=standReader(f)
 const readStand=p=>stands.at(p.x,p.z,region(p.x,p.z),height(p.x,p.z),sites[0])
 const precipitation=document.createElement('canvas')
 precipitation.style.pointerEvents='none'
 canvas.after(precipitation)
 const drops=precipitation.getContext('2d')
 function stopRain(){drops.clearRect(0,0,precipitation.width,precipitation.height)}
 function rain(t){
  if(weather!==0&&weather!==3&&weather!==4){stopRain();return}
  if(precipitation.width!==canvas.width||precipitation.height!==canvas.height){
   precipitation.width=canvas.width;precipitation.height=canvas.height
  }
  stopRain()
  const w=canvas.width,h=canvas.height,snow=weather===4
  drops.strokeStyle=snow?'#f4fcffc0':'#c6dfec55';drops.lineWidth=snow?2.3:1
  drops.beginPath()
  for(let i=0;i<(weather===3?520:240);i++){
   const q=(i%17)/17
   const x=((i*.617+t*(snow?.013:.1)+sin(t+i)*.004)%1)*w
   const y=((i*.3471+t*(.52+q)*(snow?.145:1.4))%1)*h
   drops.moveTo(x,y);drops.lineTo(x+(snow?0:1.3),y+(snow?2:12)*q+1)
  }
  drops.stroke()
 }
 const map=atlas(q('.lwmap canvas'),f,p=>{
  if(p.code&&page==='explore'){exit();return northern()}
  if(page==='forestry'){selection=p;work.tap(p);panel(true)}
  else choose(p)
 })
 const work=forestryPanel(s,mode,{btn,bar,people,staff,save:keep,record,
  select:(p,k)=>{selection=p;map.focus(p,k)},zoom:()=>map.focus(selection,160),
  build:(n,p)=>{page='build';use=n;overlay=true;if(p)choose(p,220);else click('near')},
  returnMap:(link,style)=>{exit();returnMap(link,style)},
  person:id=>{exit();person(id)},
  visit:(p,air)=>{selection=p;enter(air)}
 })
 const location=()=>region(selection.x,selection.z)
 function choose(p,zoom=0){
  alert='';selection=p
  if(page!=='build')page='explore'
  if(zoom===1)map.fit(selection)
  else if(zoom)map.focus(selection,zoom)
  panel()
 }
 function panel(keepScroll=false){
  const scroll=keepScroll?aside.scrollTop:0
  const p=selection,r=location(),c=zone[key(p.x,p.z)],project=f.projects.indexOf(p),pin=f.pins.indexOf(p)
  const terrain=height(p.x,p.z)<0?'Open water':classes[c]||'Coastal margin'
  const label=p.label||p.name||(inTown(p.x,p.z)?lastChance.name:regions[r][0])
  const list=(array,id,render)=>array.map((a,i)=>a?btn(id+i,'<span>'+render(a,i)+'</span><b>'+(id==='site'&&f.seen.includes(i)?'✓':'→')+'</b>','lwloc'+(a===selection?' selected':'')):'').join('')
  let h='<small>After the Rain &nbsp; / &nbsp; Forest atlas</small><h2>Longwater</h2>'+
   bar(...['explore','build','journal'].map((id,i)=>btn(id,['Explore','Land use','Field notes'][i],page===id?'current':'')))
  if(worldButton)h+=bar(worldButton)
  h+=btn('forestry','Forestry & routes',page==='forestry'?'lwactive':'lwtree')
  if(page==='explore'||page==='journal')h+=btn('rangers','Robotic forest rangers · Patrols & notes','lwtree')
  if(page==='rangers'){
   h+='<h3>Robotic forest rangers</h3>'+rangerPanel(f,sites,btn)
  }else if(page==='forestry'){
   h+=work.panel(p)+'<div role="status" class="lwalert">'+alert+'</div>'
  }else if(page==='journal'){
   h+='<h3>Field notes · '+f.seen.length+' / 8</h3><p>Visit each trailhead to record Pip’s observation.</p>'+
    f.seen.map(i=>'<div class="lwcard"><small>'+sites[i].name+'</small><p>'+sites[i].tip+'</p>'+btn('site'+i,sites[i].label)+'</div>').join('')+
    notebook()+'<h3>Saved places</h3>'+list(f.pins,'pin',p=>p.name+'<em>'+coords(p)+'</em>')+
    '<h3>Projects · +'+money(income(f))+' per budget</h3>'+list(f.projects,'project',p=>p.name+'<em>'+uses[p.use][0]+'</em>')
  }else{
   if(page==='build')h+='<p>70% protected · 17,400 km² open to proposals. Tap the map to place a project.</p><div class="lwkey">'+classes.map((v,i)=>'<div><i style="background:'+colors[i]+'"></i> '+[45,25,20,10][i]+'% '+v+'</div>').join('')+'</div>'
   h+='<div class="lwcard"><small>'+terrain+'</small><h3>'+label+'</h3><p>'+coords(p)+' km · '+max(0,round(height(p.x,p.z)))+' m</p>'
   if(p.village)h+='<p>'+p.village.population+' residents · Open the world map to rename or expand this settlement.</p>'
   if(page==='explore'){
    if(p.tip)h+='<p>'+p.tip+'</p>'
    const rangerIndex=rangers.findIndex(r=>p===sites[r.site])
    if(rangerIndex>=0)h+=btn('patrol'+rangerIndex,'Follow '+rangers[rangerIndex].name+' · Forest ranger')
    const stand=readStand(p)
    if(inTown(p.x,p.z))h+='<p>Population 0 · Field notes '+tally()+'</p>'
    else if(stand&&project<0)h+='<p>'+describe(stand)+'</p>'
    if(p===sites[0])h+='<p>Compare the slope 64 m west with the river bottom 64 m east. Follow the old road north after a winter storm.</p>'
    if(gates.includes(p))h+='<p>Forest approach outside '+p.name+'. Return takes you back to '+gates[town].name+'.</p>'
    h+=bar(btn('walk',height(p.x,p.z)<0?'Paddle here':'Walk here','primary'),btn('flight','Fly over','action'))+
     bar(btn('zoom','Zoom here',''),btn('mark',pin>=0?'Remove pin':'Save pin',''))+
     (project>=0?btn('build','Manage project'):'')
    if(inTown(p.x,p.z))h+=bar(btn('lcstart','1901 journal','primary'),btn('lcbridge','Two Baskets Bridge'))+
     '<p>Explore ten districts. Hold wildlife in view, then tap Photo. Turn on local sound on the walking bar.</p>'+
     '<details class="lwreport"><summary>Districts &amp; mile stops</summary>'+[...districts,...mileposts].map((d,i)=>btn('lcd'+i,d.name,'lwloc')).join('')+'</details>'
   }else if(project>=0){
    h+='<p>'+uses[p.use][0]+' · +'+money(projectIncome(p,uses[p.use][2],f))+' per budget</p>'+btn('walk','Visit project','primary')+(returnAtlas&&(p.village||p.use===3)?btn('supply','Settlement connections · Map'):'')+btn('remove','Remove and begin regrowth')
   }else{
    const error=checkSite(f,p,use)
    h+='<select aria-label="Project type" id="lwuse">'+uses.map(([name,cost],i)=>'<option value="'+i+'" '+(use===i?'selected':'')+'>'+name+' · '+money(cost)+'</option>').join('')+'</select><p>'+uses[use][4]+' +'+money(uses[use][2])+' per budget.</p>'
    const quote=error?null:forestLot(s,p,use)
    if(!error&&use===4&&returnAtlas)h+='<p>Connect this site to a populated town before founding.</p>'+btn('supply','Plan connection · Map','primary')
    else h+=error?'<p class="lwalert">'+error+'</p>':'<p>Clears '+quote.felled+' trees · '+quote.wood+' m³ of timber'+(quote.discount?' · local boards save '+money(quote.discount):'')+'</p><input maxlength="36" aria-label="Forest project name" placeholder="Name this project">'+btn('place','Build · '+money(quote.cost),'primary')
    if(use===3)h+='<p>Connect the housing to a town and open a workplace nearby to form a hamlet.</p>'
    h+=btn('near','Find nearby suitable land')+btn('zoom','Inspect on map')
   }
   h+='</div><div role="status" class="lwalert">'+alert+'</div>'
   if(page==='explore'){
    if(p!==lastChance)h+=btn('ruins','Last Chance · Gold Rush ghost town','lwtree')
    h+=btn('machine',machine.label(s))+btn('station','Visit Longwater Listening Station')+btn('maps','Illustrated maps')+btn('northern','Longwater towns · Flights & ferries')
    h+=bar(btn('season',seasons[season]+(season===civic?' · City':' · Preview')+' ↻',''),btn('gate'+town,gates[town].name+' trail',''))
    if(f.last)h+=btn('resume','Resume last outing')
    h+='<h3>Trailheads · '+f.seen.length+' / 8</h3>'+list(sites,'site',p=>p.name+'<em>'+p.label+'</em>')+
     '<h3>Town approaches</h3>'+list(gates,'gate',p=>p.name)+'<p>58,000 km² · 510 km north to south. Drag to pan, pinch or scroll to zoom. Tap anywhere for an outing.</p>'
   }else h+='<p>Treasury '+money(s.cash)+' · Longwater +'+money(income(f))+' per budget. The city clock pauses on outings.</p>'+list(f.projects,'project',p=>p.name)
  }
  aside.innerHTML=h
  aside.scrollTop=scroll
  q('[data-lw=land]').textContent=overlay?'Relief':'Land use'
  map.draw(p,overlay,page==='forestry'?work.preview():null)
 }
 function keep(){
  if(!save())alert='Storage full. Export the city from Controls before leaving.'
 }
 function reset(){touches.clear();keys={};auto=false;drag=null;axis=[0,0];stick.firstChild.style.transform=''}
 function end(leaving=false){
  if(!view)return
  book.stop();wildlife=[];focused=null;archive.close();deck.hidden=track.hidden=true;near=following=null
  cancelAnimationFrame(frame)
  f.last=dot(pos);keep();view.dispose();view=null;stopRain()
  reset();nearby=null;reading=false;relic.hidden=true;field.hidden=true
  q('.lwmap').hidden=aside.hidden=false
  if(leaving)return
  if(page==='forestry'){selection=f.last;map.focus(f.last,120);panel()}else choose(f.last,12)
 }
 function exit(){
  end(true);keep();root.close();observer.disconnect()
  window.removeEventListener('blur',reset);root.replaceChildren();root.onclick=root.onkeydown=root.onkeyup=root.onchange=root.oncancel=null
  close()
 }
 function worldMap(){
  const point=dot(view?pos:selection)
  const scale=transitionScale(innerHeight,innerWidth)*(view?(flight?.16:.87):.18)
  exit()
  returnAtlas({...point,scale,fromCamera:true})
 }
 function goBack(){
  if(fromAtlas&&returnAtlas&&!backToMap)return worldMap()
  exit()
  backToMap?.()
 }
 function stationLanding(){
  if(!flight&&villageSolid(f,pos.x,pos.z))pos.x=nearbyVillage(f,pos.x,pos.z).x
  if(!flight&&solid(pos.x,pos.z))pos={x:pos.x,z:station.z+3}
 }
 function toggleFly(){
  following=null
  lift=targetLift=0
  flight=!flight;pitch=flight?-.55:0
  stationLanding()
  if(!flight){safeLanding(pos,true);observe()}
  findTrace()
  controls()
 }
 function controls(){
  const paddling=height(pos.x,pos.z)<0
  q('.lwstrip').innerHTML=worldButton+btn('back','Forest map','')+(s.firstMachine?.enabled?btn('machine','Casebook',''):'')+(inTown(pos.x,pos.z)?btn('lc:route','1901 journal','')+btn('lc:sound',book.audible?'Mute':'Sound on',''):'')+btn('guide','Read guide','')+btn('flying',flight?'Land':'Fly','')+btn('auto',auto?'Stop':flight?'Auto-fly':paddling?'Auto-paddle':'Auto-walk','')+(flight||paddling?'':btn('walkPace',walkPace(),''))+btn('weather',['Rain','Cloud','Clear','Storm','Snow'][weather],'')+btn('time',['Dawn','Noon','Dusk','Night'][hour<540?0:hour<990?1:hour<1230?2:3],'')+btn('picture','Photo','')
 }
 function say(message){
  tip.textContent='Pip  /  '+message;tip.hidden=false;timer=performance.now()+7500
 }
 function observe(){
  sites.forEach((q,i)=>{
   if(!f.seen.includes(i)&&distance(q,pos)<50){
    f.seen.push(i);say(q.tip);keep()
   }
  })
  if(!checkedBerry&&distance(sites[0],pos)<=35){
   checkedBerry=true
   const note=season===civic?visitBerry(s,readStand(sites[0]).windDay):'Return in the city season to record this patch.'
   if(note){say(note);keep()}
  }
 }
 function enter(air,ranger=null,descend=false){
  lift=descend&&!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?planHeight:0;targetLift=0
  flight=air;pos=dot(selection);yaw=selection.r===2?-PI/2:.03;pitch=flight?-.72:-.07
  if(!air&&selection.r!=null&&selection.r!==2){
   pos.z+=[3,5,0,5,7,2,6,5][selection.r]+.6
   pitch=[-.05,.23,0,.09,.48,-.25,.47,.13][selection.r]
  }
  if(selection===station&&!air){
   const portrait=root.clientWidth<root.clientHeight
   pos.z+=portrait?22:16;yaw=0;pitch=portrait?.17:.245
  }
  stationLanding()
  if(!air&&selection.village){pos.z+=24.5;pitch=.04}
  else if(!air&&selection.use!=null)pos.z+=12.4
  const job=footprint(f)(pos.x,pos.z)
  const ruins=inTown(pos.x,pos.z)
  if(ruins){
   if(weather===2)weather=1
   yaw=0
   if(!air){
    safeLanding(pos)
    if(selection===traces.at(-1)){pos.z+=12;pitch=.24}
    if(selection===lastChance){
     pos.z+=clamp(6.8*root.clientHeight/root.clientWidth-8,1,12)
     pitch=0
    }
   }
  }
  lowerFlight=!!job||ruins
  if(air&&ruins){pos.z+=62;pitch=-.71}
  if(air&&job){pos.z+=60;pitch=-.96}
  if(!air&&job){
   pos.z+=12;pitch=-.055
  }
  q('.lwmap').hidden=aside.hidden=true;field.hidden=false;reset()
  watching=null;watched=0;elapsed=0
  if(ranger){
   follow(ranger)
   pos=rangerCamera(patrol(ranger,sites[ranger.site],0))
  }
  checkedBerry=false;travel=0;started=last=performance.now();nextSave=0
  const berry=()=>s.journal?.pages.find(p=>p.id==='berry')?.entries[0]?.phase
  view=createView(canvas,f,season,berry,lowerFlight,s.vehicles?.cars,s.firstMachine)||fallback(canvas,f,season)
  controls()
  findTrace()
  if(!air&&range(pos)<25)say('The public tapes are under the eaves. Try Noon for the lunch shift or Dusk for the shuttle home.')
  else if(ruins&&air)say('Fly north along the freight road. Land to inspect the ruins.')
  else if(ruins)say('Tap a doorway'+(walkCode('KeyE')==='KeyE'?' or press E':'')+' to inspect. Open the 1901 journal'+(walkCode('KeyJ')==='KeyJ'?' with J':'')+' for the Gazette, dogs, cemetery and bridge.')
  else if(job?.w.retired!=null||job?.w.open&&job.w.points.length===1)say('Watch for returning seedlings. Open Sites in the atlas to replant or build here.')
  else if(job)say(job.w.open?'Follow the clearing to inspect this route. Tap Atlas to see its impact.':'Watch the crews here. Return to town to advance the construction clock.')
  else say('Drag to look. Use the stick or '+walkHint()+' to move. Tap Pace or hold Shift for 4×. Water launches your kayak.')
  if(!air)observe()
  if(ranger)say('Drag to look around. Walk to leave the patrol. I’ll save observations in Field notes.')
  canvas.tabIndex=0;canvas.focus()
  if(descend)revealCamera(canvas)
  frame=requestAnimationFrame(step)
 }
 function step(now){
  if(sharingPhoto())keys={}
  if(caseOpen||sharingPhoto()){last=now;frame=requestAnimationFrame(step);return}
  if(book.open){
   if(!flight)book.tick(pos,wildlife,weather,false)
   last=now;frame=requestAnimationFrame(step);return
  }
  if(archive.open||reading||document.querySelector('#bookReader')?.open){last=now;frame=requestAnimationFrame(step);return}
  const dt=min(.2,(now-last)*.001),time=(now-started)*.001;last=now
  elapsed+=dt
  const turn=((keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0))*dt*1.6
  if(following)angle-=turn
  else yaw+=turn
  const forward=(keys.KeyW||keys.ArrowUp||auto?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-axis[1]
  const side=(keys.KeyD?1:0)-(keys.KeyA?1:0)+axis[0]
  if(following&&(forward||side))following=null
  const paddling=height(pos.x,pos.z)<0
  const speed=flight?96:paddling?4.5:walkSpeed(keys,1.9)
  const delta=dt*speed/max(1,hypot(side,forward))
  let x=clamp(pos.x+delta*(forward*sin(yaw)+side*cos(yaw)),0,width*1000-1)
  let z=clamp(pos.z+delta*(side*sin(yaw)-forward*cos(yaw)),0,length*1000-1)
  if(!flight){
   // Substeps keep the player inside the bridge rails and doorway jambs at 4x.
   const count=Math.max(1,Math.ceil(Math.hypot(x-pos.x,z-pos.z)/.28))
   const dx=(x-pos.x)/count,dz=(z-pos.z)/count
   x=pos.x;z=pos.z
   for(let j=0;j<count;j++){
    if(!blocked(x+dx,z))x+=dx
    if(!blocked(x,z+dz))z+=dz
   }
  }
  if(following){
   const next=rangerCamera(patrol(following,sites[following.site],elapsed))
   travel+=distance(next,pos);pos=next
  }else if(!flight&&(solid(x,z)||villageSolid(f,x,z))){
   if(auto){auto=false;controls()}
  }else{travel+=hypot(x-pos.x,z-pos.z);pos={x,z}}
  deck.hidden=flight||range(pos)>25
  near=flight?null:nearbyRanger(sites,pos,elapsed)
  const close=near&&distance(near,pos)<18
  track.hidden=!close
  if(close){
   const title=following?'Stop following':'Follow '+near.r.name
   if(track.textContent!==title)track.textContent=title
   if(distance(near,pos)<8&&observeDuty(f,near)){
    keep();say('Field notes · '+near.r.name+' · '+near.label)
   }
  }
  if(now>nextSave){f.last=dot(pos);if(!flight)observe();keep();nextSave=now+5000}
  const aurora=auroraStrength(s.day,hour,weather,season===civic?month:[4,7,10,1][season])
  lift+=(targetLift-lift)*(1-Math.exp(-dt*5))
  if(Math.abs(lift-targetLift)<.1)lift=targetLift
  const rise=min(1,lift/95),bearing=Math.atan2(sin(yaw),cos(yaw))
  const here=inTown(x,z)
  const moving=hypot(side,forward)>.1
  const party={dog:f.chance.dog,walker:{x:x+2.18*sin(yaw-.38),z:z-2.18*cos(yaw-.38),moving:moving?1:0}}
  const animals=wildlife=townAnimals(pos,time,season,hour,flight,party,book.alarm)
  findTrace()
  const previousSound=book.audible
  if(here&&!flight)book.tick(pos,animals,weather,true)
  else if(book.audible)book.silence()
  if(previousSound!==book.audible)controls()
  const y=view.draw(pos,bearing*(1-rise),pitch-(PI/2+pitch)*rise,flight,time,weather,hour,aurora,near,lift,animals)
  const focus=focused=animals.length?inFocus(animals,pos,yaw,pitch,canvas.width/canvas.height):null
  if(focus!==watching){watching=focus;watched=0}
  if(focus&&!f.sightings.includes(focus)){
   watched+=dt
   if(watched>=.65){f.sightings.push(focus);keep()}
  }
  if(!flight&&paddling!==(height(pos.x,pos.z)<0))controls()
  if(here&&insideLot(pos)&&!flight)stopRain();else rain(time);if(now>timer)tip.hidden=true
  const ruins=inTown(x,z)
  const village=nearbyVillage(f,pos.x,pos.z)
  const name=ruins?(insideLot(pos)?.sign||(onStairs(pos)?'Bunker 06 · Stairwell':Math.abs(chain(pos)-510)<19?'Two Baskets Bridge':district(chain(pos)))):village?village.name+' · '+village.village.population+' residents':range(pos)<40?'Listening station':regions[region(x,z)][0],c=zone[key(x,z)]
  const place=focus?species[focus][0]+(f.sightings.includes(focus)?' ✓':' …'):y<0?'Open water':classes[c]||'Coast'
  const text='<small>'+seasons[season]+' · '+(flight?'Flight':y<0?'Kayak':'On foot')+' · '+((round(yaw*180/PI)%360+360)%360)+'°</small><h3>'+name+'</h3><div>'+place+' · '+round(max(0,y))+' m · '+(travel>=1000?(travel/1000).toFixed(1)+' km':round(travel)+' m')+' travelled</div>'
  const a=!ruins&&!flight&&!village&&readStand(pos)
  const next=ruins&&!flight&&traces.find(t=>!f.traces.includes(t.id)&&t.z<pos.z-14)
  let hud=text
  if(ruins)hud+='<div>Last Chance · '+f.chance.found.length+' finds · '+tally()+(next?' · '+next.name+' '+round(distance(pos,next))+' m N':'')+'</div>'
  else if(a)hud+='<div>'+a.label+' · '+a.age+' yr · '+round(a.light*100)+'% sky</div>'
  if(close&&following)hud='<small>'+name+' · Ranger</small><h3>'+near.r.name+'</h3><div>'+near.label+'</div>'
  if(s.firstMachine?.enabled&&!flight&&(ruins||range(pos)<=25)){
   const place=machine.location(pos),echo=machine.companion(s.firstMachine,place,time)
   if(echo)hud+='<div class="fm-echo"><i style="color:'+(echo.amber?'#ffbf60':'#88ffff')+'">▮ ▮</i> Pip '+(place==='cemetery'?'pauses at the graves':place==='plates'?'scans the negative':place==='hoist'?'turns toward the lift':'listens')+'</div>'
  }
  if(q('.lwhud').innerHTML!==hud)q('.lwhud').innerHTML=hud
  frame=requestAnimationFrame(step)
 }
 function pin(){
  if(f.pins.includes(selection)){
   f.pins.splice(f.pins.indexOf(selection),1);selection=dot(selection)
  }else{
   if(f.pins.length>=48){alert='Remove a pin before saving another.';panel();return}
   const box=q('.lwcard')
   box.innerHTML='<small>New field note</small><input aria-label="Name this place" maxlength="36" placeholder="Name this place">'+bar(btn('confirmPin','Save pin','primary'),btn('explore','Cancel',''))
   box.querySelector('input').focus();return
  }
  keep();panel()
 }
 function click(id){
  if(id==='machine')return openCase()
  if(id==='rangers'){page='rangers';overlay=false;return panel()}
  if(/^patrol\d$/.test(id)&&rangers[Number(id.at(-1))]){
   const r=rangers[Number(id.at(-1))]
   selection=sites[r.site];return enter(false,r)
  }
  if(id==='track'&&near&&!flight){follow(following?null:near.r);canvas.focus();return}
  if(id==='lcstart'){selection=lastChance;enter(false);click('lc:route');return}
  if(id==='lcbridge'){selection=spruceSpan;return enter(false)}
  if(id.startsWith('lcd')){selection=[...districts,...mileposts][+id.slice(3)];return enter(false)}
  if(id.startsWith('lc:')){
   book.click(id,pos,wildlife);controls();return
  }
  if(book.open)return
  if(id==='station'){choose(station,20);return enter(false)}
  if(id==='deck'&&!deck.hidden){reset();controls();return archive.show(hour)}
  if(id==='leaveDeck')return leaveDeck()
  if(archive.open)return archive.click(id,hour)
  if(id==='inspect')return inspect()
  if(reading&&id!=='exit'&&id!=='back')return
  if(id==='ruins'){page='explore';overlay=false;return choose(lastChance,450)}
  if(id.startsWith('trace')){selection=traces.find(t=>t.id===id.slice(5));return enter(false)}
  if(id==='maps')return openMaps('longwater')
  if(id==='northern'){exit();return northern()}
  if(id==='guide'){reset();controls();return guide()}
  if(id==='supply'&&returnAtlas){
   const point=dot(selection)
   exit();return returnAtlas({...point,scale:.25,connection:true,selected:point})
  }
  if(id==='world'&&returnAtlas)return worldMap()
  if(id==='exit')return goBack()
  if(id==='back')return end()
  if(id==='flying')return toggleFly()
  if(id==='walkPace'){cycleWalkPace();q('[data-lw=walkPace]').textContent=walkPace();return}
  if(id==='auto'){following=null;auto=!auto;return controls()}
  if(id==='picture'){
   if(focused){
    const photo=document.createElement('canvas')
    photo.width=192;photo.height=round(192*canvas.height/canvas.width)
    if(photo.height>192){photo.width=round(192*canvas.width/canvas.height);photo.height=192}
    photo.getContext('2d').drawImage(canvas,0,0,photo.width,photo.height)
    f.chance.album[focused]=photo.toDataURL('image/jpeg',.68)
    if(!f.sightings.includes(focused))f.sightings.push(focused)
    if(!f.chance.photos.includes(focused))f.chance.photos.push(focused)
    keep()
   }
   snap(canvas);return say(focused?species[focused][0]+' added to Wildlife.':'Photograph saved.')
  }
  if(id==='time'){hour=hour<540?750:hour<990?1100:hour<1230?1300:420;return controls()}
  if(id==='weather'){weather=(weather+1)%5;return controls()}
  if(id==='zoom')return map.focus(selection,160)
  if(id==='fit')return map.fit(selection)
  if(id==='plus'||id==='minus')return map.magnify(id==='plus'?2:.5)
  if(id==='land'&&page==='forestry'){overlay=!overlay;return panel()}
  if(id==='land')return click(overlay?'explore':'build')
  if(id==='forestry'){page=id;overlay=true;alert='';map.focus(selection,110);return panel()}
  if(id.startsWith('fw-')){
   alert='';work.click(id.slice(3),selection)
   if(!root.open||view)return
   stands=standReader(f)
   const keepPosition=['fw-find','fw-undo','fw-reset','fw-focus','fw-example','fw-local','fw-cancel'].includes(id)
   return panel(keepPosition||work.confirming())
  }
  if(['build','explore','journal'].includes(id)){page=id;overlay=id==='build';alert='';return panel()}
  if(id==='season'){season=(season+1)%4;return panel()}
  if(id==='walk'||id==='flight')return enter(id==='flight')
  if(id==='resume'){selection=f.last;return enter(false)}
  if(id==='mark')return pin()
  if(id==='confirmPin'){
   const name=q('input').value.replace(/[<>&]/g,'').trim()
   if(!name)return q('input').focus()
   selection={...dot(selection),name};f.pins.push(selection);keep();return panel()
  }
  if(id==='near'){
   let nearest=null,d=Infinity
   for(const k of land){
    const p=centre(k),v=distance(p,selection)
    if(v>=d||v<5||zone[k]<uses[use][3]||checkSite(f,p,use))continue
    d=v;nearest=p
   }
   if(nearest)return choose(nearest,90)
   alert='No suitable site available.';return panel()
  }
  if(id==='place'){
   alert=commission(s,selection,use,q('input').value)
   if(!alert){
    selection=f.projects.at(-1);record('Longwater · '+selection.name+' opened','project')
    alert='Project opened. See Forestry & routes → Timber for production.';staff();keep()
   }
   return panel()
  }
  if(id==='remove'){
   q('.lwcard').innerHTML='<p>Remove this project? Young trees will take years to grow. There is no refund.</p>'+bar(btn('restore','Restore forest','primary'),btn('build','Cancel',''));return
  }
  if(id==='restore'&&f.projects.includes(selection)){
   f.links=f.links.filter(l=>l.from.x!==selection.x||l.from.z!==selection.z)
   f.projects.splice(f.projects.indexOf(selection),1);record('Longwater · '+selection.name+' removed')
   reclaim(f,selection);staff();stands=standReader(f)
   selection=dot(selection);alert='Clearing returned to the forest. Save a pin to follow regrowth.';keep();return panel()
  }
  for(const [prefix,list] of [['site',sites],['gate',gates],['pin',f.pins],['project',f.projects]]){
   if(id.startsWith(prefix))return choose(list[+id.slice(prefix.length)],prefix==='site'?1:18)
  }
 }
 root.onclick=e=>{
  const id=e.target.closest('[data-lw]')?.dataset.lw
  if(id)click(id)
 }
 root.onchange=e=>{if(work.change(e.target.id,e.target.value))return panel(true);if(e.target.id==='lwuse'){use=+e.target.value;alert='';panel()}}
 root.oncancel=e=>{e.preventDefault();archive.open?leaveDeck():book.open?book.close():reading?inspect():view?end():goBack()}
 root.onkeydown=e=>{
  e.stopPropagation()
  if(!view||archive.open)return
  if(book.open)return
  if(e.ctrlKey||e.altKey||e.metaKey||e.isComposing||e.target.matches('input,select,textarea,[contenteditable]'))return
  const code=walkCode(e.code)
  if(!code)return
  if(code!==e.code)e.preventDefault()
  if(code==='KeyJ'&&!e.repeat&&inTown(pos.x,pos.z)&&!reading)return click('lc:route')
  if(code==='KeyE'&&!e.repeat&&!relic.hidden)return relic.querySelector('button')?.click()
  if(reading)return
  keys[code]=true
  if(code.startsWith('Arrow'))e.preventDefault()
  if(code==='KeyM')end()
  if(code==='KeyF'&&!e.repeat)click('picture')
 }
 root.onkeyup=e=>{e.stopPropagation();keys[walkCode(e.code)]=false}
 // The first part of the gesture lifts the live terrain camera. The last
 // part passes the same coordinates to the national map, even over water.
 function zoomField(factor){
  if(!returnAtlas||!view||archive.open||following||!Number.isFinite(factor)||factor<=0)return
  if(flight)return factor>1?worldMap():undefined
  targetLift=max(0,(targetLift+28)*factor-28)
  if(targetLift>planHeight)return worldMap()
 }
 canvas.onwheel=e=>{e.preventDefault();zoomField(wheelFactor(e,innerHeight))}
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,e);drag=e}
 const spread=()=>{
  const [a,b]=touches.values()
  return max(1,hypot(a.clientX-b.clientX,a.clientY-b.clientY))
 }
 canvas.onpointermove=e=>{
  if(!touches.has(e.pointerId))return
  const before=touches.size===2?spread():0
  touches.set(e.pointerId,e)
  if(before)return zoomField(before/spread())
  if(drag?.pointerId!==e.pointerId)return
  const dx=dragX(e.clientX-drag.clientX),dy=lookY(e.clientY-drag.clientY,e.pointerType)
  drag=e
  if(following){
   angle-=dx*.005
   tilt=clamp(tilt-dy*.005,-1.3,1.25)
   return
  }
  yaw+=dx*.005
  pitch=clamp(pitch-dy*.005,-1.52,1.45)
 }
 canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>{
  touches.delete(e.pointerId)
  drag=touches.size===1?touches.values().next().value:null
 }
 stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);stick.onpointermove(e)}
 stick.onpointermove=e=>{
  if(!stick.hasPointerCapture(e.pointerId))return
  const b=stick.getBoundingClientRect(),u=e.clientX-b.x-b.width/2,v=e.clientY-b.y-b.height/2,d=max(32,hypot(u,v))
  axis=[u/d,v/d];stick.firstChild.style.transform='translate('+axis[0]*32+'px,'+axis[1]*32+'px)'
 }
 stick.onpointerup=stick.onpointercancel=()=>{axis=[0,0];stick.firstChild.style.transform=''}
 const observer=new ResizeObserver(()=>{if(!view)map.draw(selection,overlay)})
 window.addEventListener('blur',reset);observer.observe(q('.lwmap'))
 root.showModal()
 if(fromAtlas&&mode.enter)return enter(false,null,true)
 if(fromAtlas||mode==='forestry')map.focus(selection,fromAtlas?380:120)
 if(mode==='ruins')map.focus(selection,450)
 panel()
 if(mode==='build')click('near')
 if(mode==='station')click('station')
 if(lead)visitLead(lead)
}
