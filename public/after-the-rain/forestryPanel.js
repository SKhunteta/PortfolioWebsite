import {classes,key,surveyForest,checkSite} from './longwater.js'
import {harvestQuote,findStand,readTrees,companies,impact,industryJobs,mills,yards,coops,logLimit,boardLimit,timberPrice,freight,freightError,ship,startWork,retireWork,plantCost,plantBack,routePoints,corridorQuote,regionalQuote,capacityError} from './forestIndustry.js'
import {appearance,workPoint,workPath,labelOf,alignments,facilities,methods,isCut,pieces,point,dist} from './forestFootprint.js'
import {footprintSummary} from './forestPolicy.js'
import {roads} from './highways.js'
const num=n=>n.toLocaleString('en-US')
const funds=n=>n===Infinity?'Unlimited':'$'+num(n)+'k'
const card=h=>'<div class="lwcard">'+h+'</div>'
const note=text=>'<p class="lwguide"><b>Pip</b> &nbsp; '+text+'</p>'
const row=(name,n)=>'<div class="lwrow"><span>'+name+'</span><b>'+n+'</b></div>'
const menu=(id,title,data,key)=>'<label class="lwpick">'+title+'<select id="lw-'+id+'">'+Object.entries(data).map(([v,t])=>'<option value="'+v+'" '+(v==key?'selected':'')+'>'+t+'</option>').join('')+'</select></label>'
const names=data=>Object.fromEntries(Object.entries(data).map(([k,v])=>[k,v[0]]))
const help={
 select:'Keep most of the canopy. Crews remove about a third of the trees over 19 days.',
 clear:'Remove the stand in eight days. Expect exposed soil and a long recovery.',
 thin:'Remove crowded stems over 13 days and leave more light for the understory.',
 salvage:'Recover fallen timber in six days, within eight years of a winter blowdown. Fallen logs shelter wildlife.'
}
const useHelp=['The shortest surface route through the forest.','Compare several bends and favor younger, previously logged stands.','Keep the middle 88% underground. Clear only the approaches.','Leave space for wildlife under a raised deck.','Build along the existing right of way and narrow the new clearing.']
export function forestryPanel(s,initial,{btn,bar,people,staff,save,record,select,zoom,build,returnMap,visit,person}){
 const f=s.longwater,t=f.timber,{sites,gates,height}=surveyForest()
 const links=Object.fromEntries(roads.map(({a,b,number},i)=>['h'+i,'Hwy '+number+' · '+gates[a].name+' – '+gates[b].name]))
 for(const d of [2,3,4,5])links['r'+d]='Rail · '+gates[d].name
 let link=typeof initial?.link==='string'?initial.link:'',tab=link?'routes':'harvest',method='select',company=0,type='trail',style=initial?.style||0
 let ps=[],idx=-1,confirm='',message='',draft=null
 const position=()=>idx<0?null:f.works[idx]
 const chooseTab=k=>{tab=k;confirm=message='';idx=-1}
 const center=w=>{
  const p=workPoint(w)
  const spread=Math.max(1,...workPath(w).map(q=>dist(q,p)))
  select(p,Math.max(3,Math.min(230,168000/spread)))
 }
 function route(){
  if(link){
   const styleId=ps.length?5:style
   const data=ps.length?{...f,design:{...f.design,[link]:ps}}:f
   return regionalQuote({...s,longwater:data},link,styleId)
  }
  return corridorQuote(f,type,ps,style)
 }
 function openLink(){
  const existing=f.works.findIndex(w=>w.link===link&&w.retired==null)
  if(existing!==-1){idx=existing;tab='sites';center(position());return}
  if(style===5){ps=f.design[link]||[];style=0}
  center({points:routePoints(f,link,style),type:link[0]==='r'?'single':'highway',style})
 }
 function estimate(q){
  const error=capacityError(f,q)
  if(error)return '<p class="lwalert">'+error+'</p>'
  const over=Math.max(0,t.logs+q.wood-logLimit(f))
  return card(footprintSummary(q)+
   (over?'<p>Current storage would leave '+num(over)+' m³ in the forest. Add a lumberyard before delivery to keep more.</p>':'')+
   (q.link?row('Extra construction cost',funds(q.cost))+'<p>Fund the full project in the regional planner.</p>':
    row('Contract · '+(q.due-q.day)+' days',funds(q.cost))+
    (s.cash<q.cost?'<p>Short by '+funds(Math.ceil(q.cost-s.cash))+'.</p>':
     btn('fw-approve',confirm==='work'?'Confirm clearing · '+funds(q.cost):'Review clearing','primary')+
     (confirm==='work'?'<p class="lwalert">Felling starts immediately. Removing a project will not restore mature trees.</p>'+btn('fw-cancel','Go back'):'')
    )))
 }
 function panel(p){
  const pick=position(),e=impact(s)
  let h=bar(...['harvest','routes','timber','sites'].map((k,i)=>btn('fw-'+k,['Harvest','Routes','Timber','Sites'][i],tab===k?'current':'')))
  draft=null
  if(message)h+='<div role="status" class="lwalert">'+message+'</div>'
  if(tab==='harvest'){
   const a=readTrees(f,p)
   draft=harvestQuote(f,p,method)
   h+=note('Tap a stand or find one nearby. Gold and cream land allows logging. The other 70% is protected.')+
    btn('fw-find','Find a suitable stand')+menu('method','Harvest method',names(methods),method)+
    '<p>'+help[method]+'</p>'+row(classes[surveyForest().zone[key(p.x,p.z)]]||'Water',a?a.label+' · '+a.age+' yr':'No stand')+
    menu('company','Logging contractor',companies,company)+estimate(draft)+
    bar(btn('walk','Walk here',''),btn('flight','Fly over',''),btn('zoom','Zoom',''))
  }else if(tab==='routes'){
   const choices={'':'Independent forest project',...links}
   for(const id in links)if((id[0]==='r'?s.region.rail[+id[1]]||s.region.railWork[+id[1]]!=null:s.region.highways[+id[1]]!=null)&&id!==link)delete choices[id]
   h+=menu('link','Connection',choices,link)
   if(!link)h+=menu('type','Build in Longwater',names(facilities),type)
   const allow=link||['road','single','double','highway'].includes(type)
   if(allow)h+=menu('style','Alignment',useHelp.map((_,i)=>alignments[i]),style)
   h+=note(link?'Tap the map to add bends between the fixed town approaches. Choose a preset to start over.':"Tap the map to place the start, bends and end. For regional service choose a named connection above.")+
    (allow?'<p>'+(link&&ps.length?'Custom alignment · '+ps.length+' bends':useHelp[style])+'</p>':'')+
    bar(btn('fw-undo','Undo point',''),btn('fw-reset','Reset',''),btn('fw-focus','Fit route',''))
   draft=route()
   if(!draft.error)h+=estimate(draft)
   else if(link||ps.length>=2)h+='<p class="lwalert">'+draft.error+'</p>'
   if(link&&!draft.error)h+=btn('fw-saveRoute',ps.length?'Save route & review funding':'Review funding','primary')
   if(!link&&ps.length<2)h+=btn('fw-example','Preview a valley route')
   h+='<p>Lines with gaps travel underground. Independent projects change the forest, visitor access and upkeep. Regional projects also carry intertown trips.</p>'
  }else if(tab==='timber'){
   const [name,limit,days,fee]=freight[t.freight],error=freightError(s,t.freight)
   h+=note('A cooperative or sawmill cuts logs into boards each midnight. Return to town to run the clock.')+
    card(row('Logs',num(t.logs)+' / '+num(logLimit(f))+' m³')+row('Boards',num(t.lumber)+' / '+num(boardLimit(f))+' m³')+
    row('Mill capacity',(mills(f)*48+coops(f)*6)+' m³/day')+row('Lumberyards',yards(f))+
    bar(btn('fw-mill','Site a sawmill',''),btn('fw-yard','Site a yard','')))+
    '<h3>Local construction</h3><p>Use 3 m³ to save $1k on eligible construction, up to 15% of the base price. Town apartments, houses and shops qualify too.</p>'+
    btn('fw-local',t.useLocal?'Using local boards · Switch off':'Use local boards')+
    '<h3>Port Ellis exports</h3>'+row('Market price today','$'+timberPrice(s)+' / m³')+
    (t.ship?'<p>Watch at Port Ellis · '+name+' · '+t.ship+' m³ due in '+(t.arrival-s.day)+' days · '+funds(t.last)+'</p>':
    menu('freight','Freight service',names(freight),t.freight)+'<p>'+limit+' m³ maximum · '+days+' days · $'+fee+' / m³ freight</p>'+
    (error?'<p>'+error+'</p>':t.lumber?btn('fw-ship','Ship '+Math.min(limit,t.lumber)+' m³ to Port Ellis','primary'):'<p>Mill boards to enable exports.</p>'))+
    row('Export receipts',funds(t.earned))+row('Used locally',t.used+' m³')+row('Exported',t.sold+' m³')
  }else{
   if(pick){
    const place=workPoint(pick),buildIssue=isCut(pick)&&pick.open?checkSite(f,place,0):null
    h+=card('<small>'+appearance(f,pick)+'</small><h3>'+labelOf(pick)+'</h3>'+footprintSummary(pick)+
     (pick.retired==null&&!pick.open?'<p>'+companies[pick.company]+' · '+(pick.link&&pick.link[0]!=='e'?'Follows regional construction':Math.max(0,pick.due-s.day)+' days left')+'</p>':'')+
     bar(btn('fw-walk','Visit site',''),btn('fw-fly','Fly over',''))+
     (buildIssue===null?'':buildIssue?'<p>'+buildIssue+'</p>':btn('fw-buildHere','Build on this clearing'))+
     (pick.retired!=null||isCut(pick)&&pick.open?(pick.planted!=null?'<p>Replanted on day '+pick.planted+'. Old growth takes at least 300 years.</p>':btn('fw-plant','Reforest · '+funds(plantCost(pick)))):
      isCut(pick)?'':pick.link?'<p>Manage regional infrastructure on the Map.</p>':btn('fw-retire',(confirm==='retire'?'Confirm removal':'Remove and restore')+' · '+funds(Math.ceil(pick.cost*.22)))))
   }
   h+='<h3>Work sites · '+f.works.length+'</h3>'+
    (f.works.length?f.works.map((w,i)=>btn('fw-site-'+i,'<span>'+labelOf(w)+'<em>'+appearance(f,w)+' · Day '+w.day+'</em></span><b>→</b>','lwloc')).reverse().join(''):note('Start a harvest or build a route, then come here to visit the crew and watch the forest change.'))
  }
  const jobs=industryJobs(f),staffed=[...people().values()].filter(p=>p.forestry)
  h+='<details class="lwreport"><summary>Forest jobs · '+staffed.length+' / '+jobs.reduce((n,j)=>n+j.count,0)+'</summary>'+
   (staffed.map(p=>btn('fw-person-'+p.id,p.name+' · '+p.forestry.job+' · '+p.forestry.name)).join('')||'<p>Open a mill or begin a harvest to employ residents.</p>')+'</details>'+
   '<details class="lwreport" '+(tab==='sites'?'open':'')+'><summary>Watershed & wildlife</summary>'+
   row('Trees removed',num(e.removed))+row('Carbon debt',num(e.carbon)+' t CO₂')+row('Fragmentation',e.fragmentation+' / 100')+
   row('Erosion',e.erosion+' / 100')+row('West Fork fry shelter','−'+e.fish+' points')+row('Tourism',(e.tourism<0?'+':'−')+Math.abs(e.tourism)+'%')+
   row('Slides · floods',t.slides+' · '+t.floods)+row('Maintenance',funds(e.upkeep)+' / day')+
   '<p>Storms can trigger cleanup costs. Erosion harms future salmon runs. Young forest recovers over decades. All figures are game estimates.</p></details>'+
   '<p>City budget · Beta · '+funds(Math.floor(s.cash))+' · Return to town to advance time.</p>'
  return h
 }
 function change(id,value){
  if(!id.startsWith('lw-'))return false
  confirm=message=''
  if(id==='lw-method')method=value
  if(id==='lw-company')company=+value
  if(id==='lw-style'){style=+value;if(link)ps=[]}
  if(id==='lw-type'){type=value;style=0}
  if(id==='lw-link'){link=value;ps=[];style=link&&f.design[link]?5:0;if(link)openLink()}
  if(id==='lw-freight'&&!t.ship){t.freight=value;save()}
  return true
 }
 function tap(p){
  confirm=message=''
  if(tab==='routes'){
   if(ps.length>=14)message='Use at most 14 points.'
   else if(!ps.length||dist(ps.at(-1),p)>=10)ps=[...ps,point(p)]
  }else if(tab!=='harvest'){
   const i=f.works.findIndex(w=>pieces(w).some(a=>!a.bore&&dist(a.m,p)<Math.max(45,a.r)))
   if(i>=0){idx=i;tab='sites'}
  }
 }
 function click(id,p){
  const prior=confirm
  confirm=message=''
  if(['routes','harvest','sites','timber'].includes(id)){chooseTab(id);return}
  if(id.startsWith('person-'))return person(+id.slice(7))
  if(id==='find'){
   const q=findStand(f,p,method)
   if(q)select(q,215)
   else message='No eligible stand yet. Check for fresh windthrow after a winter storm.'
   return
  }
  if(id==='undo'){ps=ps.slice(0,-1);return}
  if(id==='reset'){ps=[];if(link)openLink();return}
  if(id==='focus'){if(draft&&!draft.error)center(draft);else zoom();return}
  if(id==='example'){
   const a=sites[0]
   ps=[{x:a.x-620,z:a.z+255},{x:a.x-340,z:a.z+135},{x:a.x+260,z:a.z+235}]
   center({points:ps,type,style});return
  }
  if(id==='saveRoute'&&link){
   if(ps.length)f.design[link]=ps.map(point)
   save();return returnMap(link,ps.length?5:style)
  }
  if(id.startsWith('site-')){idx=+id.slice(5);center(position());return}
  if(id==='walk'||id==='fly')return visit(workPoint(position()),id==='fly')
  if(id==='buildHere')return build(0,workPoint(position()))
  if(id==='mill'||id==='yard')return build(id==='mill'?5:6)
  if(id==='cancel')return
  let log=''
  if(id==='approve'){
   if(tab==='routes'&&link)return
   if(prior!=='work'){confirm='work';return}
   const q=tab==='harvest'?harvestQuote(f,p,method):route()
   message=startWork(s,q,company)
   if(!message){
    idx=f.works.length-1;tab='sites';center(position())
    log=labelOf(q)+' · Felling started'
   }
  }else if(id==='retire'){
   if(prior!=='retire'){confirm='retire';return}
   message=retireWork(s,position());log='Restoration started'
  }else if(id==='plant'){message=plantBack(s,position());log='Seedlings planted'}
  else if(id==='ship'){message=ship(s);log='Port Ellis shipment dispatched'}
  else if(id==='local'){t.useLocal=!t.useLocal;log='Local board supply updated'}
  if(!message&&log){message=log;staff();record('Longwater · '+log,'project');save()}
 }
 if(link)openLink()
 return {panel,click,tap,change,confirming:()=>!!confirm,preview:()=>tab==='routes'?(draft?.error?{points:link?routePoints({...f,design:{...f.design,[link]:ps}},link,ps.length?5:style):ps,error:true}:draft):tab==='harvest'&&!draft?.error?draft:null}
}
