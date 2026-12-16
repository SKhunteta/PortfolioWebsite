// Width is in whole metres. Gaps and offsets can be half metres so a
// building with an odd width can still sit flush against either boundary.
export function sideGaps(p,span){
 const half=(span-p.w)/2,shift=p.sideShift||0
 return [half+shift,half-shift]
}
export function validShift(p,span){
 return p.sideShift===undefined||((p.style<4||p.style===7)&&!p.split&&
  Number.isFinite(p.sideShift)&&Number.isInteger(2*p.sideShift)&&2*Math.abs(p.sideShift)+p.w<=span)
}
export function placeSide(p,span,edge,value,opposite){
 const [left,right]=sideGaps(p,span),minWidth=p.style===7?11:8
 let shift=0
 if(edge==='w'){
  p.w=Math.max(minWidth,Math.min(span,value))
  const room=(span-p.w)/2
  shift=!left&&right?-room:!right&&left?room:Math.max(-room,Math.min(room,p.sideShift||0))
 }else if(edge==='leftGap'||edge==='rightGap'){
  const start=edge==='leftGap',gap=Math.min(span-minWidth,Math.max(0,value))
  // Hold the other wall in place unless the minimum width or a half-step
  // requires it to move too.
  const width=Math.round(span-gap-(opposite??(start?right:left)))
  p.w=Math.min(Math.floor(span-gap),Math.max(minWidth,width))
  shift=(start?1:-1)*(gap-(span-p.w)/2)
 }else if(edge==='alignLeft')shift=(p.w-span)/2
 else if(edge==='alignRight')shift=(span-p.w)/2
 if(shift&&!p.split)p.sideShift=shift
 else delete p.sideShift
}

// The original 18 m centreline and address ID remain the source of both plots.
// Append the second address so saved people, jobs and vehicles keep their indices.
export function validSplits(s,count){
 const rows=s.splits??[]
 if(!Array.isArray(rows)||s.lots.length!==count+rows.length)return false
 const limits=new Map()
 for(const [j,r] of rows.entries()){
  if(!r||!Number.isInteger(r.i)||r.i<0||r.i>=count||limits.has(r.i)||
     !Number.isInteger(r.w)||r.w<8||r.w>10)return false
  limits.set(r.i,r.w)
  limits.set(count+j,18-r.w)
 }
 const fits=(p,i)=>p&&validShift(p,limits.get(i)||18)&&(!limits.has(i)||p.w<=limits.get(i)&&(p.style<4||i>=count&&p.style===6&&!p.newWork))
 return s.lots.every(fits)&&Array.isArray(s.jobs)&&s.jobs.every(j=>j&&fits(j.p,j.i)&&
  (!j.p.split||!limits.has(j.i)&&j.p.style<4&&j.p.w<=10))
}
export function applySplits(s,defaults,coords,names){
 const count=defaults.length
 coords.length=names.length=count
 for(const c of coords){c.z=defaults[c.id][1];delete c.frontage}
 for(const {i,w} of s.splits||[]){
  const c=coords[i],name=names[i]+' · B'
  coords.push({...c,id:coords.length,name,z:c.z+w/2,frontage:18-w})
  names.push(name)
  c.z-=(18-w)/2
  c.frontage=w
 }
}
// Anchor the original left boundary in local frontage coordinates.
export function divideTown(old,p){
 if(!old||p.r!==old.r||p.d!==old.d||!(p.style<4||p.style===7||p.style===8))return
 const w=old.w-p.w
 if(w<7||w>20)return
 const shift=n=>({x:old.x+[1,0,-1,0][old.r]*n,z:old.z+[0,-1,0,1][old.r]*n})
 return {retained:shift(-w/2),side:{...shift(p.w/2),w,d:p.d,r:p.r}}
}

export const edges=['Planted garden','Walking path','Cycle path','Public plaza','Pip charging bench']
export const minimumDepth=[1,1,2,4,4]
export function edgeCost(p){
 return (p.style<4||p.style===8)&&p.edge!=null?Math.ceil(p.w*p.set*[.14,.19,.23,.32,.36][p.edge]):0
}
export function edgeScene(p,front,width,depth,{flat,box,tree,bench,paving}){
 if(!depth||p.edge==null)return
 const z=front+depth/2
 if(p.edge===0){
  for(const side of [-1,1]){
   const x=side*(width/4+.65)
   box(x,.16,z,width/2-1.6,.23,depth*.84,0x526d45)
   if(depth>=2&&!p.cover)tree(x,z,3.5,1,.25)
  }
  return
 }
 const bike=p.edge===2,plaza=p.edge===3
 flat(0,.115,z,width,depth,bike?0x44796f:plaza?0xdabfa0:0xd1d6cd,5,paving,width/3,depth/3)
 if(p.edge===4){
  // Two-level induction shelf on the left. Keep wheels at grade.
  const x=-width*.29
  bench(x,z-.75)
  box(x,.69,z-.84,2.07,.09,.11,0x59ebdb,1)
  box(x,.14,z+.51,1,.044,.95,0x253c46)
  for(const k of [-1,1])box(x+k*.43,.17,z+.51,.045,.02,.78,0x59ebdb,1)
 }
 if(bike)for(let x=1-width/2;x<width/2;x+=2)flat(x,.126,z,.95,.09,0xffefbc)
 if(plaza){
  bench(-width*.29,front+depth-.65)
  for(const side of [-1,1])box(side*(width/2-.55),.3,front+.71,.86,.54,.9,0x668059)
 }
}
