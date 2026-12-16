import {modulePlots} from './modulePlots.js'
import {layerFrame,pointInLayer} from './layerTransform.js'
import {nameText} from './stationDesign.js'

// Local +Z faces the street, just like an upper layer. No ground field means
// the original full-width shop, complete with its regular interior and staff.
const names=['Plaza','Passage','Shop','Columns','Entry','Garden']
const marks=['·','↕','S','Ⅱ','∩','✳']
const colors=['#43555b','#386e78','#a65837','#716389','#37725b','#5b753a']
const hints=[
 'Open paving. Paint a route through the block or leave a square for gatherings.',
 'A lit, covered path. Join opposite edges to make a shortcut.',
 'Shop bays join side by side. Leave a path in front, toward the street. Tenants come from the building’s business layout.',
 'Add a line of cedar columns with a sheltered walk between them.',
 'An open doorway with warm lights. Paint several along the front for separate entrances.',
 'A raised garden bed. Keep it clear of doorways.'
]
const patterns={
 passage:['221122','221122','221122','221122','001100','504405'],
 arcade:['222222','222222','222222','311113','311113','340043'],
 market:['000000','022022','022022','000000','500005','000000'],
 garden:['331133','350053','100001','100001','350053','341143'],
 plaza:['000000','000000','000000','000000','000000','000000']
}
const titles={passage:'Through passage',arcade:'Shopping arcade',market:'Open market',garden:'Garden court',plaza:'Empty plaza'}
export function groundPreset(id){
 return Object.hasOwn(patterns,id)?Array.from(patterns[id].join(''),Number):undefined
}
export function validGround(g){
 return Array.isArray(g)&&g.length===36&&Array.from(g).every(c=>Number.isInteger(c)&&c>=0&&c<names.length)
}
export function groundArea(p){
 const g=p.plan?.ground
 return g?p.w*p.d*g.filter(c=>c===2).length/36:p.w*p.d
}
export function groundSheltered(p,x,z){
 const g=p.plan?.ground
 if(!g||Math.abs(x)>=p.w/2||Math.abs(z)>=p.d/2)return false
 const code=g[Math.floor((z/p.d+.5)*6)*6+Math.floor((x/p.w+.5)*6)]
 // Open paving and planters can still sit in the rain shadow of an upper floor.
 return (code>=1&&code<=4)||!!p.plan.layers?.some(l=>pointInLayer(l,p,x,z))
}

// Build solid footprints and meshes together. Each shop shares a continuous
// customer aisle with its neighbours. Its counter sits against the back wall.
// Wall half extents are local. The caller applies the same lot transform as
// the facade, including setbacks and side shifts.
function ground(p,k,block){
 const g=p.plan?.ground
 if(!g)return
 const w=p.w/6,d=p.d/6,ink=0x1b343a,cedar=0xad633b,brass=0xe8b467
 const custom=nameText(p.customName)
 const paint=[0x2a605c,0xae4a32,0x376285,0x735277]
 const signs=['#164844','#903823','#244c6e','#573b5b']
 const labels=k?.labels||[]
 // The commercial layout and the number of physical fronts can differ.
 // Share fascia space so every available lease remains clickable.
 const frontAt=i=>g[i]===2&&g[i+6]!==2
 const runAt=i=>frontAt(i)&&(i%6===0||!frontAt(i-1))
 const runs=g.reduce((n,_,i)=>n+Number(runAt(i)),0)
 let bay=0
 const solid=(x,z,W,D)=>block?.([x,z,W/2,D/2])
 const column=(x,z)=>{
  solid(x,z,.26,.26)
  if(!k)return
  k.box(x,2.05,z,.23,4.02,.23,cedar,0,k.wood)
  k.box(x,.24,z,.28,.4,.28,ink)
  k.box(x,3.58,z,.31,.11,.31,brass)
 }
 // The upper floor kit stops exactly at y=4.2. Continue a wave roof’s
 // posts to the ground in that same (possibly rotated) frame. For a
 // free-standing slab above an open plaza, use setback corner piers.
 const first=p.plan.layers?.[0],wave=first?.kind==='canopy'
 if(first&&(wave||g.every(code=>code===0||code===5))){
  const f=layerFrame(p,first)
  for(const {u,v,nx,nz} of modulePlots(first)){
   for(const sx of [-1,1])for(const sz of [-1,1]){
    const [x,z]=f.point((u+nx/2-3+sx*.42*nx)*f.w/6,(v+nz/2-3+sz*.39*nz)*f.d/6)
    if(k)k.box(x,2.1,z,.15,4.2,.15,cedar,0,k.wood)
    solid(x,z,.15,.15)
   }
  }
 }
 k?.flat(0,.071,0,p.w,p.d,0xd5d2bd,5,k.paving,p.w/3,p.d/3)
 for(let i=0;i<36;i++){
  const code=g[i],col=i%6,row=Math.floor(i/6)
  const x=w*(col-2.5),z=d*(row-2.5),front=z+d/2,back=z-d/2
  if(code===0)continue
  if(code===5){
   const a=Math.min(w-.3,1.6),b=Math.min(d-.3,1.34)
   solid(x,z,a,b)
   if(k){
    k.box(x,.36,z,a,.57,b,cedar,0,k.wood)
    k.box(x,.66,z,a-.12,.14,b-.12,0x465e40)
    k.tree(x,z,2.6+i%4*.16,i%3,.74)
   }
   continue
  }
  if(k){
   k.box(x,4.03,z,w,.28,d,code===2?ink:cedar,0,k.wood)
   k.box(x,3.875,z,w*.42,.05,.19,k.warm,1)
  }
  if(code===2){
   const start=col===0||g[i-1]!==2,end=col===5||g[i+1]!==2
   if(row===0||g[i-6]!==2){
    solid(x,back+.09,w,.18)
    solid(x,back+.48,w-.17,.65)
    if(k){
     k.box(x,2,back+.09,w,4,.18,ink)
     k.box(x,.59,back+.47,w-.17,1,.6,cedar,0,k.wood)
     k.box(x,1.13,back+.47,w-.16,.1,.63,0xefd9ad)
     for(let n=0;n<3;n++){
      const y=1.54+n*.53
      k.box(x,y,back+.33,w-.21,.075,.29,cedar)
      for(let j=-2;j<=2;j++)k.box(x+j*(w-.24)/5,y+.19,back+.34,(w-.24)*.14,.29,.2,
       [0xe89c54,0xb74a37,0xffdea4,0x6a9971,0x8bb6bf][(j+2+n+i)%5],9)
     }
     k.box(x,3.12,back+.4,w-.24,.06,.16,k.warm,1)
    }
   }
   for(const side of [-1,1]){
    if(side<0?!start:!end)continue
    const X=x+side*(w/2-.067)
    solid(X,z,.135,d)
    if(k)k.box(X,2,z,.135,4,d,cedar,0,k.wood)
   }
   // Split a run where the adjacent bay has another shop in front.
   if(runAt(i)){
    let span=1
    while(col+span<6&&frontAt(i+span))span++
    const W=w*span,X=x+(span-1)*w/2
    const paintId=(col+row+bay)%4
    if(k){
     k.box(X,3.48,front-.18,W,.72,.35,paint[paintId])
     const count=Math.max(1,Math.ceil((labels.length-bay)/runs)),width=W/count
     for(let n=0;n<count;n++){
      const j=(bay+n*runs)%Math.max(1,labels.length)
      const tenant=p.tenants?.[j],text=labels[j]||tenant?.name||custom||k.shopName||'MARKET'
      const draw=labels[j]&&!tenant&&k.signLease?k.signLease.bind(k,j):k.sign
      draw(X+width*(n+.5-count/2),3.49,front+.004,Math.min(8,width*.93),Math.min(.62,width*.19),text.toUpperCase(),signs[paintId],'#fff3ce',true)
     }
     bay++
     for(let l=0;l<span*4;l++)k.box(X+((l+.5)/(span*4)-.5)*W,3.06,front-.23,W/(span*4),.14,.56,l%2?0xffecc5:paint[paintId])
     k.box(X,2.95,front-.29,W*.86,.045,.09,k.warm,1)
    }
   }
   continue
  }
  if(code===1){
   if(k)for(const s of [-1,1])k.flat(x+s*w*.4,.078,z,.058,d,brass,1)
   continue
  }
  if(code===3){
   column(x-w/2+.16,z)
   if(k)k.box(x,3.77,z,w,.28,.43,ink)
   continue
  }
  // Door posts are at the sides. Even an 8 m-wide infill lot admits
  // the walking capsule through the middle of an individual gateway.
  if(col===0||g[i-1]!==4)column(x-w/2+.15,front-.18)
  if(col===5||g[i+1]!==4)column(x+w/2-.15,front-.18)
  if(k){
   k.box(x,3.49,front-.18,w,.64,.35,ink)
   k.box(x,3.14,front-.18,w,.055,.36,k.warm,1)
   k.flat(x,.084,front-.19,w-.5,.24,brass,1)
   if(col===0||g[i-1]!==4){
    let n=1
    while(col+n<6&&g[i+n]===4)n++
    k.sign(x+(n-1)*w/2,3.48,front+.006,Math.min(8,n*w-.24),Math.min(.52,n*w*.2),custom||'ENTRY','#193c3c','#ffde9f',true)
   }
  }
 }
}
export function drawGround(p,kit){ground(p,kit)}
export function groundWalls(p){
 const walls=[]
 ground(p,null,b=>walls.push(b))
 return walls
}

export function mountGround(root,get,edit){
 root.innerHTML=`
 <label>Street plan<select data-groundpreset aria-label="Street plan">
  <option value="">Original storefront</option>
  ${Object.entries(titles).map(([id,title])=>'<option value="'+id+'">'+title+'</option>').join('')}
  <option value="custom" disabled>Custom layout</option>
 </select></label>
 <div class="groundTools">
  ${[0,3].map(n=>'<div class="tools">'+names.slice(n,n+3).map((t,i)=>'<button type="button" data-groundbrush="'+(i+n)+'">'+t+'</button>').join('')+'</div>').join('')}
  <div class="paper"><div class="drawingGrid">
   ${Array.from({length:36},(_,i)=>'<button type="button" data-groundcell="'+i+'"></button>').join('')}
  </div><small>Street · Front</small></div>
 </div>
 <p class="floorInfo" data-groundhint></p>`
 const selector=root.querySelector('[data-groundpreset]')
 const tools=root.querySelector('.groundTools')
 const hint=root.querySelector('[data-groundhint]')
 const brushes=[...root.querySelectorAll('[data-groundbrush]')]
 const tiles=[...root.querySelectorAll('[data-groundcell]')]
 const grid=root.querySelector('.drawingGrid')
 let brush=1
 function refresh(){
  const g=get().ground
  selector.value=g?Object.keys(patterns).find(id=>patterns[id].join('')===g.join(''))||'custom':''
  tools.hidden=!g
  hint.textContent=g?hints[brush]:'Choose a street plan to lay out paths and shops. Original storefront restores the standard interior.'
  if(!g)return
  brushes.forEach((b,n)=>b.setAttribute('aria-pressed',brush===n))
  tiles.forEach((b,i)=>{
   b.textContent=marks[g[i]]
   b.style.background=colors[g[i]]
   b.title=names[g[i]]
   b.setAttribute('aria-label','Street row '+(1+Math.floor(i/6))+', column '+(1+i%6)+', '+b.title)
  })
 }
 selector.onchange=()=>{
  const id=selector.value
  edit(()=>{if(id)get().ground=groundPreset(id);else delete get().ground})
 }
 brushes.forEach((b,n)=>b.onclick=()=>{brush=n;refresh()})
 // Queue one stroke so a drag is one undo step, even on touch.
 let stroke=null
 function paint(i){
  // A fast swipe can skip several bays between pointer events.
  const from=stroke.last??i,x=from%6,y=Math.floor(from/6)
  const dx=i%6-x,dy=Math.floor(i/6)-y,n=Math.max(1,Math.abs(dx),Math.abs(dy))
  stroke.last=i
  for(let j=1;j<=n;j++){
   const cell=Math.round(x+dx*j/n)+6*Math.round(y+dy*j/n)
   if(stroke.cells.has(cell))continue
   stroke.cells.add(cell)
   tiles[cell].textContent=marks[stroke.brush]
   tiles[cell].style.background=colors[stroke.brush]
  }
 }
 grid.onpointerdown=e=>{
  const b=e.target.closest('[data-groundcell]')
  if(e.button!==0||stroke||!b)return
  grid.setPointerCapture(e.pointerId)
  stroke={id:e.pointerId,cells:new Set(),brush}
  paint(+b.dataset.groundcell)
 }
 grid.onpointermove=e=>{
  if(e.pointerId!==stroke?.id)return
  const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-groundcell]')
  if(b&&grid.contains(b))paint(+b.dataset.groundcell)
 }
 grid.onpointerup=grid.onlostpointercapture=e=>{
  if(e.pointerId!==stroke?.id)return
  const {cells,brush}=stroke
  stroke=null
  if(get().ground)edit(()=>cells.forEach(i=>get().ground[i]=brush))
 }
 grid.onpointercancel=e=>{
  if(e.pointerId===stroke?.id){stroke=null;refresh()}
 }
 tiles.forEach((b,i)=>b.onclick=e=>{if(e.detail===0)edit(()=>get().ground[i]=brush)})
 return refresh
}
