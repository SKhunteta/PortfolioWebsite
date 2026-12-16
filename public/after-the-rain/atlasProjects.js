// All drafts live in the map. Only a confirmed contract or an explicitly
// saved intertown design writes to the shared Longwater survey.
import {inside,surveyForest} from './longwater.js'
import {facilities,alignments,pieces,point,dist} from './forestFootprint.js'
import {corridorQuote,regionalQuote,routePoints,capacityError,startWork,impact} from './forestIndustry.js'
import {footprintSummary} from './forestPolicy.js'
import {roads} from './highways.js'
import {railTotal,workDays} from './rail.js'
import {towns} from './region.js'
import {outlook} from './atlasSettlement.js'

const money=n=>n===Infinity?'Unlimited':'$'+n.toLocaleString('en-US')+'k'
const button=(action,label,primary=false)=>'<button type="button" data-project="'+action+'"'+(primary?' class="primary"':'')+'>'+label+'</button>'
const select=(id,label,options,current)=>'<label>'+label+'<select data-project-option="'+id+'">'+
 Object.entries(options).map(([value,name])=>'<option value="'+value+'"'+(String(current)===value?' selected':'')+'>'+name+'</option>').join('')+'</select></label>'
const types=Object.fromEntries(['road','single','double','highway','cycle','trail','power','airstrip'].map(k=>[k,facilities[k][0]]))
const structures=new Set(['road','single','double','highway'])

export function projectPlanner(s,{refresh,commit,end,fit,regional},initial){
 const f=s.longwater,r=s.region,{gates,sites}=surveyForest()
 const links={'':'Local infrastructure'}
 if(regional){
  for(const i of [2,3,4,5])if(!r.rail[i]&&r.railWork[i]==null)links['r'+i]='Rail · Alderton – '+gates[i].name
  for(const [i,{a,b,number}] of roads.entries())if(r.highways[i]==null)links['h'+i]='Hwy '+number+' · '+gates[a].name+' – '+gates[b].name
 }
 let link='',type='road',style=0,points=initial&&inside(initial.x,initial.z)?[point(initial)]:[]
 const village=points.length&&f.projects.find(q=>q.village&&dist(q,initial)<64)
 let message='',review=false,done=false
 if(points.length&&[...gates.filter(Boolean),...sites,...f.projects].some(q=>dist(q,initial)<(q.use==null?30:51))){
  points=[]
  message=village?'Local works improve the area. Manage supply routes from the settlement panel.':'Start beyond the buildings or trailhead.'
 }
 function approach(){
  // Look for a short surface approach clear of the occupied village centre.
  for(const radius of [120,240,360])for(let a=0;a<8;a++){
   const x=Math.cos(a*Math.PI/4),z=Math.sin(a*Math.PI/4)
   const length=type==='airstrip'?320:160
   const path=[-length,length].map(d=>({x:Math.round(village.x+radius*x-d*z),z:Math.round(village.z+radius*z+d*x)}))
   const q=corridorQuote(f,type,path,style)
   if(!q.error&&q.bore===0)return path
  }
  return []
 }
 const alignment=()=>link&&points.length?5:style
 const draft=()=>points.length&&link?{...f,design:{...f.design,[link]:points}}:f
 function survey(){
  if(!link)return points.length<2?null:corridorQuote(f,type,points,style)
  return regionalQuote({...s,longwater:draft()},link,alignment())
 }
 let quote=survey()
 const path=()=>quote?.points||(link?routePoints(draft(),link,alignment()):points)
 function update(){
  quote=survey()
  refresh()
 }
 function tap(p){
  if(done)return
  review=false
  message=''
  if(!inside(p.x,p.z))message='Place points inside the survey boundary.'
  else if(points.length>=(link?14:type==='airstrip'?2:18))message='Point limit reached. Undo the last point to adjust the route.'
  else if(points.length&&dist(points.at(-1),p)<10)message='Place the next point at least 10 m away.'
  else points.push(point(p))
  update()
 }
 function estimate(){
  if(!quote)return ''
  const issue=capacityError(f,quote)
  if(issue)return '<p role="alert">'+issue+'</p>'
  const before=impact(s),after=impact({...s,longwater:{...f,works:[...f.works,quote]}})
  const effects=[]
  if(after.fish>before.fish)effects.push('Salmon habitat −'+(after.fish-before.fish))
  if(after.fragmentation>before.fragmentation)effects.push('Fragmentation +'+(after.fragmentation-before.fragmentation))
  if(after.erosion>before.erosion)effects.push('Erosion +'+(after.erosion-before.erosion))
  let h=footprintSummary(quote)+(effects.length?'<p>'+effects.join(' · ')+'</p>':'')
  // Show how open access affects the same migration target used at midnight.
  const future={...f,works:[...f.works,{...quote,open:true}]}
  const segments=pieces(quote)
  for(const p of f.projects)if(p.village&&segments.some(a=>!a.bore&&Math.abs(a.m.x-p.x)<1050&&Math.abs(a.m.z-p.z)<1050)){
   const now=outlook(f,p).target,later=outlook(future,p).target
   if(!outlook(f,p).access)h+='<p>Local works alone cannot restore supplies. Choose a connection in the settlement panel.</p>'
   else if(later!==now)h+='<p>'+p.name.replace(/[<>&]/g,'')+' · Projected residents '+now+' → '+later+' once open</p>'
  }
  if(link){
   const i=+link[1]
   if(link[0]==='r'){
    const deposit=towns[i][5]+quote.cost
    h+='<p>Deposit '+money(deposit)+' · '+money(deposit+railTotal(i))+' over '+workDays(i)+' days with a shoulder closure.</p>'
   }else{
    const road=roads[i]
    h+='<p>'+money(road.cost+quote.cost)+' with existing junctions · '+road.days+' days · '+money(road.upkeep)+'/day once open.</p>'
   }
   return h+button('regional',points.length?'Save bends & review funding':'Review funding',true)
  }
  h+='<p>'+money(quote.cost)+' · '+(quote.due-quote.day)+' days · '+money(Math.ceil(quote.cost*.003))+'/day once open.</p>'
  if(s.cash<quote.cost)return h+'<p>Short by '+money(Math.ceil(quote.cost-s.cash))+'.</p>'
  return h+(review?'<p>Clearing starts immediately. Removing a route won’t bring back mature trees.</p>'+
   button('fund','Fund for '+money(quote.cost),true)+button('edit','Keep editing'):button('review','Review construction',true))
 }
 function panel(){
  let html='<small>Infrastructure · '+money(Math.floor(s.cash))+' available</small><h3>Draw a route</h3>'
  if(message)html+='<p role="status">'+message+'</p>'
  if(!review){
   if(Object.keys(links).length>1)html+=select('connection','Connection',links,link)
   if(!link)html+=select('type','Build',types,type)
   if(link||structures.has(type)){
    const options={0:alignments[0],2:alignments[2],3:alignments[3]}
    if(link)options[1]=alignments[1]
    if(link&&points.length)options[5]='Drawn bends'
    html+=select('style','Alignment',options,alignment())
   }
   html+='<p>'+(link?'Tap to add bends in order between the two fixed approaches.':
    type==='airstrip'?'Tap both ends of a straight runway at least 600 m long.':
    'Tap the start, bends and end.'+(Object.keys(links).length>1?' Choose a named connection for intertown service.':''))+
    (quote?.bore?' Dashes mark tunnels.':'')+'</p>'
   if(points.length)html+=button('undo','Undo point')+button('reset','Reset')
   if(fit&&path().length)html+=button('fit','Fit route')
   if(fit&&!link&&!points.length)html+=village?button('approach','Preview a village approach'):button('example','Try a Mill River route')
  }
  return html+estimate()+button('end','Exit planner')
 }
 function click(action){
  if(done)return
  const [key,value]=action.split(':')
  if(key==='end'){done=true;return end()}
  if(key==='fit'){if(path().length)fit?.(path());return}
  const confirmed=review
  message='';review=false
  if(key==='connection'&&Object.hasOwn(links,value)){
   link=value;style=0
   points=link&&f.design[link]?f.design[link].map(point):[]
   if(link)fit?.(routePoints(draft(),link,alignment()))
  }else if(key==='type'&&Object.hasOwn(types,value)){
   type=value;style=0
   if(type==='airstrip'&&points.length>2)points=[points[0],points.at(-1)]
  }else if(key==='style'&&[0,1,2,3].includes(+value)){
   style=+value
   if(link)points=[]
  }else if(key==='undo')points.pop()
  else if(key==='reset'){points=[];style=0}
  else if(key==='approach'&&village&&!link){
   points=approach()
   if(points.length)fit?.([...points,village])
   else message='No clear approach here. Draw a route by hand or change the alignment.'
  }else if(key==='example'&&!link){
   const {x,z}=sites[0]
   points=[{x:x-620,z:z+255},{x:x+260,z:z+235}]
   if(type!=='airstrip')points.splice(1,0,{x:x-340,z:z+135})
   fit?.(points)
  }else if(key==='regional'&&link&&quote&&!capacityError(f,quote)){
   done=true
   if(points.length){
    f.design[link]=points.map(point)
    commit(links[link]+' · Route design saved')
   }
   return regional(link,alignment())
  }else if(key==='review'&&!link&&quote&&!capacityError(f,quote)&&s.cash>=quote.cost)review=true
  else if(key==='fund'&&confirmed&&!link){
   const current=survey()
   if(JSON.stringify(quote)!==JSON.stringify(current))message='Survey changed. Review the updated quote.'
   else if(!(message=startWork(s,current))){
    done=true
    commit(current.name+' · '+money(current.cost)+' funded · Opens in '+(current.due-current.day)+' days')
    return end()
   }
  }
  update()
 }

 function draw(ctx,{project}){
  const route=path()
  if(!route.length)return
  ctx.save()
  ctx.lineJoin='round';ctx.lineCap='round'
  const ink=quote?.error?'#ff9975':'#ffe38b'
  // Use the same 48 m survey pieces as the site inspector. Drawing the
  // valid segments only also bounds the cost of an invalid long route.
  const screen=p=>project(p.x,p.z)
  const segments=quote&&!quote.error?pieces(quote):null
  for(const bore of [false,true]){
   if(bore&&!quote?.bore)continue
   ctx.beginPath()
   if(segments){
    let move=true
    for(const seg of segments){
     if(!!seg.bore!==bore){move=true;continue}
     if(move)ctx.moveTo(...screen(seg.a))
     ctx.lineTo(...screen(seg.b));move=false
    }
   }else route.forEach((p,i)=>i?ctx.lineTo(...screen(p)):ctx.moveTo(...screen(p)))
   ctx.setLineDash(bore?[5,7]:[])
   ctx.strokeStyle='#102931';ctx.lineWidth=6;ctx.stroke()
   ctx.strokeStyle=ink;ctx.lineWidth=3;ctx.stroke()
  }
  ctx.setLineDash([])
  ctx.font='bold 11px system-ui';ctx.textAlign='center';ctx.textBaseline='middle'
  for(const [i,p] of route.entries()){
   const [x,y]=screen(p)
   ctx.beginPath();ctx.arc(x,y,10,0,Math.PI*2)
   ctx.fillStyle=ink;ctx.fill();ctx.strokeStyle='#102931';ctx.lineWidth=2;ctx.stroke()
   ctx.fillStyle='#102931';ctx.fillText(i+1,x,y)
  }
  ctx.restore()
 }
 return {panel,tap,click,draw}
}
