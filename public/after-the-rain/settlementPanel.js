import {modes,address,at,linksAt,network,accessLimit,origins,quoteLink,fundLink,opened,capacity,community,runningCost,retired,linkPath,millRiver} from './settlementLinks.js'
import {supply} from './atlasSettlementModel.js'
import {dist} from './forestFootprint.js'

const safe=name=>name.replace(/[<>&"]/g,'')
const button=(id,label,cls='')=>'<button class="'+cls+'" data-settlement="'+id+'">'+label+'</button>'
const money=n=>'$'+n.toLocaleString('en-US')+'k'
const option=(id,label,current)=>'<option value="'+id+'"'+(current===id?' selected':'')+'>'+label+'</option>'
const heading=l=>modes[l.mode].name
function routeState(f,l,net){
 if(l.paused)return 'Suspended'
 if(!opened(f,l))return 'Opens in '+(l.due-f.day)+' days'
 const source=community(f,l.from)
 if(!source)return 'Origin removed'
 return !source.village||source.village.population&&accessLimit(f,l.from,net)?'Open':'Origin cut off'
}
export function proposals(f){
 const sites=new Map(),net=network(f)
 for(const l of f?.links||[]){
  if(retired(f,l)||f.projects.some(q=>q.village&&at(l,q)))continue
  sites.set(address(l),{x:l.x,z:l.z,id:'landing-'+address(l),kind:'landing',
   name:(accessLimit(f,l,net)?'Ready to settle':routeState(f,l,net))+' · '+heading(l)+' from '+safe(community(f,l.from)?.name||'former town')})
 }
 return [...sites.values()]
}
export function alerts(f){
 if(!f)return ''
 const net=network(f)
 const cut=f.projects.filter(q=>q.village&&!accessLimit(f,q,net))
 return cut.map(q=>button('go-'+address(q),'Restore access · '+safe(q.name),'linkAlert')).join('')+
  proposals(f).map(q=>button('go-'+address(q),q.name,'linkAlert')).join('')
}
function editor(f,p,choice){
 const list=origins(f,p),a=list.find(q=>address(q)===choice.source)||list[0]
 let mode=choice.mode||'road',q=quoteLink(f,p,a,mode)
 if(!choice.mode&&q.error){
  for(const key of ['airstrip','floatplane','ferry','river','trail']){
   const alt=quoteLink(f,p,a,key)
   if(!alt.error){mode=key;q=alt;break}
  }
 }
 choice.source=address(a);choice.mode=mode;choice.path=q.path
 const limit=Math.min(modes[mode].limit,a.village?accessLimit(f,a):4000)
 let html='<label>From<select data-link-source>'+list.map(item=>option(address(item),safe(item.name)+' · '+(dist(p,item)/1000).toFixed(1)+' km',choice.source)).join('')+'</select></label>'+
  '<label>Connection<select data-link-mode>'+Object.entries(modes).map(([id,m])=>option(id,m.name+' · '+m.limit.toLocaleString('en-US')+' residents',mode)).join('')+'</select></label>'
 if(q.error)return html+'<p role="status">'+q.error+'</p>'
 const w=q.work
 return html+'<p>'+q.km.toFixed(1)+' km · '+(q.link.due-f.day)+' days · '+money(q.upkeep)+'/day · Supports '+limit.toLocaleString('en-US')+' residents'+(limit<modes[mode].limit?' (limited upstream)':'')+'.<br>'+
  (w?w.trees+' trees · '+w.old+' old growth · '+w.opposition+'% opposition'+(w.bore?' · '+w.bore+' m tunnel':''):'Service contract · no forest clearing')+
  '</p><div class="atlasPair">'+button('fit','See route')+button('fund','Fund · '+money(q.link.cost),'primary')+'</div>'
}
export function linkPanel(f,p,choice={},town){
 const net=network(f),cap=accessLimit(f,p,net),routes=linksAt(f,p)
 const pending=routes.some(l=>!opened(f,l)&&!l.paused)
 let html='<section class="atlasLinks"><small>'+(town?'Supply routes':cap?'3 / 3 · Connected':pending?'2 / 3 · Under construction':'1 / 3 · Connect this site')+'</small>'
 if(!town&&!routes.length)html+='<p>Fund a route from a populated town. Once it opens, name your village and move in.</p>'
 if(town){
  const v=town.village,{food,building,loss}=supply(v)
  html+=cap?'<p>Network capacity · '+cap.toLocaleString('en-US')+' residents. Add a backup route to protect supplies.</p>':
   '<p class="linkAlert">Isolated · '+v.isolated+' days. '+(v.isolated<3?'Using reserves.':v.isolated<5?'Shortages. Families are leaving.':v.population?'Residents are protesting.':'No residents remain.')+' Reopen service to recover.</p>'
  if(v.isolated)html+='<p>Groceries +'+food+'% · Building +'+building+'% · Business receipts −'+loss+'%.</p>'
 }
 for(const l of routes){
  const id=f.links.indexOf(l),state=routeState(f,l,net),name=safe(community(f,l.from)?.name||'former town')
  html+='<p><b>'+heading(l)+' from '+name+'</b><br>'+state+' · '+capacity(l)+' residents'+(l.paused?'':' · '+money(runningCost(l)+(l.work!=null?Math.ceil(l.cost*.003):0))+'/day')+'</p>'
  if(!opened(f,l)){html+=button('fit-'+id,'Show route')+'<p>The atlas pauses time. Advance the calendar, then return to Map.</p>'+button('calendar-'+id,'Advance to opening…','primary');continue}
  if(state==='Origin cut off')html+=button('go-'+address(l.from),'Inspect '+name)
  html+=button('fit-'+id,'Show route')
  if(l.mode==='ferry'&&!l.paused)html+=button('frequency-'+id,l.frequent?'Daily ferry · $2k/day':'Frequent ferry · 1,600 residents · $5k/day')
  if(l.paused)html+=button('resume-'+id,'Resume service','primary')
  else{
   const after=network(f,l)
   const cut=f.projects.filter(q=>q.village&&accessLimit(f,q,net)&&!accessLimit(f,q,after))
   html+=button('pause-'+id,cut.length?'Suspend · isolates '+cut.length+' settlement'+(cut.length>1?'s':''):'Suspend service')
   if(cut.length)html+='<p>Loss of supply risks shortages and abandonment in '+cut.map(q=>safe(q.name)).join(', ')+'.</p>'
  }
 }
 if(!routes.length||!cap&&!pending||choice.add)html+=editor(f,p,choice)
 else if(town||!cap)html+=button('more','Add another connection')
 return html+'</section>'
}
export function linkAction(s,p,id,choice){
 const f=s.longwater
 if(id==='fund'){
  const a=origins(f,p).find(q=>address(q)===choice.source)
  const error=fundLink(s,p,a,choice.mode)
  return error?{message:error}:{changed:true,message:modes[choice.mode].name+' funded from '+a.name+'.'}
 }
 const [act,n]=id.split('-'),l=f.links[+n]
 if(!l||!at(l,p)||!opened(f,l))return {message:'Select an open connection.'}
 if(act==='frequency'&&l.mode==='ferry')l.frequent=!l.frequent
 else if(act==='pause'||act==='resume')l.paused=act==='pause'
 else return {message:'Unknown route action.'}
 return {changed:true,message:heading(l)+' · '+(l.paused?'Service suspended':l.frequent?'Frequent service':'Service active')}
}

export function drawLinks(g,v,f,preview){
 if(!f)return
 function line(path,color,dash,w){
  g.strokeStyle=color;g.setLineDash(dash);g.lineWidth=w;g.beginPath()
  for(const p of path)g.lineTo(...v.project(p.x,p.z))
  g.stroke()
 }
 g.save()
 if(v.enabled.has('transport')||v.enabled.has('development')||preview){
  line(millRiver(),'#7cbad1a8',[2,5],2)
  const net=network(f)
  for(const l of f.links||[])if(!retired(f,l)){
   const status=routeState(f,l,net)
   line(linkPath(l,f),status==='Open'?'#83e7bc':!opened(f,l)?'#ffcf7a':'#ff817b',status==='Open'?[8,3]:[4,6],3)
  }
 }
 if(preview){
  line(preview,'#122e39',[],5);line(preview,'#ffdc8f',[9,5],3)
  for(const p of [preview[0],preview.at(-1)]){
   g.fillStyle='#ffdc8f';g.beginPath();g.arc(...v.project(p.x,p.z),6,0,Math.PI*2);g.fill()
  }
 }
 g.restore()
}
