// Match the words players use, as well as the labels in the current game.
const toolIcons={passage:'boat',ride:'rail',airport:'plane',housing:'home',economy:'treasury',population:'people',commerce:'shop',
 journal:'book',mail:'mail',books:'book',buses:'bus',newBuilding:'building',grid:'street',nursery:'park','green-4':'park',
 parking:'street',walkPace:'pace',crouch:'low',camera:'camera',plan:'orbit',forestRangers:'park',hydro:'building'}
const aliases={
 economy:'money budget cash income revenue taxes bonds finance earnings pay debt profit',
 commerce:'shops invite stores retail leases business',population:'demographics census migration',
 newBuilding:'build buildings apartments offices architecture construction new building',grid:'roads paths sidewalks intersections pedestrian blocks',
 'green-4':'park playground green space',nursery:'plant trees landscaping',buses:'bus buses stops lines transit',
 'community-0':'school education childcare', 'community-1':'accessible ramps wheelchair',
 fuel:'gas charging chargers electric vehicle EV', parking:'garages parking lots',
 cars:'car registration ownership', transport:'traffic driving policy hearings transit',
 ride:'autonomous taxi driverless rides train trains rail transit',passage:'boat ferry ships sail inside passage',
 'north-board':'longwater marine highway travel flight plane ferry kittiwake',
 coast:'drive walking road trip highway',railProjects:'station train tracks rail',
 fisheries:'fish fishing boats seafood',hydro:'power electricity energy dam hydroelectric hydropower',
 plan:'aerial overhead birds eye zoom pan', camera:'photo photograph screenshot',film:'cinematic video',
 walkLoops:'automatic walk roam autopilot',screensaver:'automatic camera tour',
 nature:'animals wildlife birds raccoons dogs natural history',humpbacks:'whale whales humpback',
 orca:'orcas killer whale',foodGuide:'restaurants coffee drink eat local food',
 airport:'plane flight fly aviation port ellis',books:'library reading bookstore',
 journal:'newspaper news', longwater:'wilderness forest rainforest kayak hiking trails',
 office:'settings help controls save load export import sound audio mute tutorial',
 pip:'robot companion tips hints help suggestions',weather:'weather time clock seasons rain snow festival northern lights aurora',
 'ps-all':'people directory residents follow neighbors',walkPace:'walking speed faster running',
 'walk-stacks':'library books reading', 'walk-chair':'bookstore books', 'walk-light':'lighthouse',
 'walk-green':'cafe coffee', 'walk-wings':'floatplane seaplane',station:'train rail transit platform'
}

const suggestions=new Set(['worldMap','economy','walk-stacks','weather','ps-all','north-board','north-guide','north-life','north-people'])
const clean=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/['’]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim()

export function indexEntry(name,detail,symbol,run,id='',extra=''){
 const label=clean(name),keywords=clean((aliases[id]||'')+' '+extra)
 return {name,detail,symbol,run,label,keywords,suggest:suggestions.has(id),text:' '+label+' '+keywords+' '+clean(detail)}
}

export function matches(entries,value){
 const q=clean(value)
 if(!q)return []
 const words=q.split(' ').map(w=>w.length>3&&w.endsWith('s')?w.slice(0,-1):w),hits=[]
 for(const item of entries){
  if(!words.every(w=>item.text.includes(' '+w)))continue
  const rank=item.label===q?0:item.keywords.split(' ').includes(q)?1:
   item.label.startsWith(q)?2:item.label.includes(' '+q)?3:(' '+item.keywords).includes(' '+q)?4:5
  hits.push({item,rank})
 }
 // For short complete words, suppress longer unrelated prefixes such as bus/business.
 let result=hits
 if(q.length===3){
  const whole=hits.filter(({item})=>item.text.split(' ').some(word=>word===q||word===q+'s'))
  if(whole.length)result=whole
 }
 return result.sort((a,b)=>a.rank-b.rank).map(h=>h.item)
}

// Read only actionable labels from the same menus the player can open.
// Skip category scroll links and destinations supplied by the world index.
export function menuEntries(html,group,symbol,run,seen){
 const template=document.createElement('template')
 template.innerHTML=html
 const entries=[]
 for(const button of template.content.querySelectorAll('button[data-act]')){
  const id=button.dataset.act
  if(button.disabled||button.hidden||/^(category-|jump-)/.test(id)||seen.has(id))continue
  seen.add(id)
  const name=button.textContent.trim(),heading=button.closest('section')?.querySelector('h3')?.textContent||''
  const detail=id.startsWith('property-')?'Edit property':group
  entries.push(indexEntry(name,detail,toolIcons[id]||symbol,()=>run(id),id,(button.dataset.search||'')+' '+heading))
 }
 return entries
}

export function showFinder(dialog,entries,icon,initial,choose){
 const input=dialog.querySelector('input'),results=dialog.querySelector('.findList'),status=dialog.querySelector('[role=status]')
 let limit=12
 function render(){
  const query=input.value.trim()
  const rows=query?matches(entries,query):entries.filter(item=>item.suggest).slice(0,5)
  status.textContent=query?rows.length?rows.length+(rows.length===1?' result':' results'):'No matches. Try a shorter name or a different word.':'Suggestions'
  results.replaceChildren()
  for(const item of rows.slice(0,limit)){
   const button=document.createElement('button')
   button.innerHTML=icon(item.symbol)+'<span><b></b><small></small></span>'
   button.querySelector('b').textContent=item.name
   button.querySelector('small').textContent=item.detail
   button.onclick=()=>{dialog.close();choose(item)}
   results.append(button)
  }
  if(rows.length>limit){
   const more=document.createElement('button')
   more.textContent='More results'
   more.onclick=()=>{
    const first=limit
    limit+=20;render()
    results.children[first].focus()
   }
   results.append(more)
  }
 }
 input.value=initial
 input.oninput=()=>{limit=12;render();results.scrollTop=0}
 dialog.querySelector('.findClose').onclick=()=>dialog.close()
 dialog.onkeydown=e=>{
  e.stopPropagation()
  if(e.isComposing)return
  if(e.key==='Escape'){
   e.preventDefault()
   if(!input.value)return dialog.close()
   input.value='';input.oninput();input.focus()
  }
  if(e.key==='Enter'&&e.target===input){
   e.preventDefault()
   if(input.value.trim())results.firstElementChild?.click()
  }
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
   e.preventDefault()
   const next=e.target===input?results.firstElementChild:e.key==='ArrowDown'?e.target.nextElementSibling:e.target.previousElementSibling||input
   next?.focus()
  }
 }
 dialog.onclose=()=>{
  if(dialog.open)return
  input.value='';input.oninput=dialog.onkeydown=dialog.onclose=null
  results.replaceChildren()
 }
 render()
 dialog.showModal()
 results.scrollTop=0
 input.focus()
}
