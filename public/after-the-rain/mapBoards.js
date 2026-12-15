// Divide the two prints into the same 512 × 64 strips as storefront lettering.
// Slots are allocated once, outside the eviction pool. The large originals
// download only on approaching a display case.
export function mapBoards(tex,refresh){
 const maps=['sound','longwater'].map(name=>{
  const ids=Array.from({length:4},(_,k)=>tex(512,64,c=>{
   c.fillStyle='#143637';c.fillRect(0,0,512,64)
   if(k===2){
    c.textAlign='center';c.font='32px Georgia';c.fillStyle='#ffe3b2'
    c.fillText(name==='sound'?'Alderton Sound':'Longwater',256,32)
   }
  }))
  return {name,ids}
 })
 function load(m){
  if(m.started||typeof Image==='undefined')return
  m.started=true
  const photo=new Image()
  photo.onload=()=>{
   m.ids.forEach((id,i)=>tex(512,64,(c,w,h)=>c.drawImage(photo,0,-i*h,w,h*4),5,id))
   refresh()
  }
  photo.onerror=()=>{m.started=false}
  photo.src='map-'+m.name+'.png'
 }
 // Positions are in the same frame as the deck, terminal or pier.
 function listings(n){
  if(n.trip)return [[-4,7.89,Math.PI,0],[4,7.89,Math.PI,1]]
  if(n.at===5)return [[49.8,-154,-Math.PI/2,1],[49.8,-158,-Math.PI/2,0]]
  return [[-79,-4.68,0,1],[[0,18,28,6.5][n.at-7]-.19,-130,-Math.PI/2,0]]
 }
 function display(cases,{wall,box,facade,end,block}){
  for(const [x,z,a,i] of cases){
   const m=maps[i]
   facade(x,z,a,()=>{
    if(x===-79){
     for(const k of [-1,1])box(k*1.25,.62,0,.079,1.24,.079,0x1b3134)
     block(x,z,1.64,.08)
    }
    box(0,1.72,0,3.13,2.13,.076,0xa97847)
    box(0,1.72,.045,3.054,2.054,.018,0xffd581)
    m.ids.forEach((id,j)=>wall(0,2.47-j*.5,.062,3,.501,0xffffff,9,id))
   })
   end()
  }
 }
 function intersect(cases,{origin:p,direction:d}){
  for(const [x,z,a,i] of cases){
   const c=Math.cos(a),s=Math.sin(a),dot=s*d.x+c*d.z
   if(dot>=-.05)continue
   const t=((x-p.x)*s+(z-p.z)*c+.062)/dot
   if(t>0&&t<9&&Math.abs(p.y+t*d.y-1.72)<1.08&&
    Math.abs((p.x-x+d.x*t)*c-(p.z-z+d.z*t)*s)<1.58)return maps[i].name
  }
 }
 // The west bay stays clear of the optional coffee counter for all hall sizes.
 const hall=(port,bays)=>[[port.hall-(bays-1)*1.68,port.berth[1]-3.08,0,port.name==='Port Ellis'?1:0]]
 function approach(i){load(maps[i])}
 return {
  draw:(n,api)=>display(listings(n),api),
  drawHall:(p,bays,api)=>display(hall(p,bays),api),
  hit:(n,ray)=>intersect(listings(n),ray),
  hitHall:(p,bays,ray)=>intersect(hall(p,bays),ray),
  approach
 }
}
