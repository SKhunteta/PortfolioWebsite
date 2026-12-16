// Work in the facade's local coordinates. Both the city and the town editor
// rotate and scale the entire lot, including the trees, in one transform.
const rear=-8,stallBack=-6,stallFront=0,bays=6,pitch=16/bays
const center=i=>(i-(bays-1)/2)*pitch
const verge=(rear+stallBack)/2
// Fill from both ends so raising the tree count never moves existing trees.
const order=[0,5,2,3,1,4]

export function parkingRow(count,{flat,box,snow}){
 const depth=stallFront-stallBack
 for(let i=0;i<=bays;i++){
  flat(center(i)-pitch/2,.063,stallBack+depth/2,.09,depth,0xdfd9c9)
  if(i<bays)box(center(i),.14,stallBack+.46,1.5,.23,.22,0xb3afa6)
 }
 if(!count)return
 flat(0,.066,verge,17.8,stallBack-rear,snow?0xe3ebef:0x69834c)
 // Low edging along the asphalt, with a narrow darker band on the soil side.
 flat(0,.073,stallBack-.16,17.8,.16,snow?0xd2dee4:0x49673b)
 box(0,.09,stallBack-.065,17.8,.093,.13,0xada998)
}

export function groundTree(style,j,frontage,height,type,{tree,tri,snow,width=18}){
 const parking=style===6
 const u=parking?center(order[j]):(j%2?1:-1)*(7.18-Math.floor(j/2)*2.68)*Math.min(1,width/17)
 const v=parking?verge:style<4?frontage:style===7?(j%2?-6.15:6.63):(j%2?4:-4)
 // A flush mulch ring keeps the trunk rooted in the ground. No additional
 // random draws here, so the appearance of the rest of a saved site is stable.
 const y=parking?.083:.072
 const edge=k=>{
  const a=k*Math.PI/6,r=.65+.035*Math.sin(5*a+j)
  return [u+r*Math.cos(a),y,v+r*Math.sin(a)]
 }
 for(let k=0;k<12;k++)
  tri([u,y,v],edge(k),edge(k+1),snow?0xd7e1e8:0x613f2c,0,0,.93+.06*Math.cos(3*k+j))
 tree(u,v,height,type,y)
}

// Six mechanical platforms sit within the striped bays, clear of the tree strip.
export function parkingLifts({box,sign}){
 const steel=0x384854
 for(let i=0;i<=bays;i++){
  const x=center(i)-pitch/2
  for(const z of [-5.3,-.65]){
   box(x,1.29,z,.14,2.48,.18,steel)
   box(x,.56,z,.16,.35,.2,0xffbf53)
  }
  if(i===bays)continue
  const u=center(i)
  box(u,2.16,-3,2.53,.14,5.14,steel)
  box(u,2.22,-.42,2.53,.1,.06,0xe7b764)
 }
 sign(0,2.14,-.32,3.4,.43,'P   /   12 SPACES','#23505d')
}

// Three reserved floors and a public roof deck. The columns share the
// original six-stall pitch. Rear trees stay outside the slab edge.
export function deckScene({box,flat,sign}){
 const trim=0x3a5455,stone=0xb6b6ae,amber=0xf5ce77
 for(let j=0;j<=6;j++){
  const x=center(j)-pitch/2
  for(const z of [-5.72,.16])box(x,4.65,z,.2,9.22,.22,trim)
 }
 for(let i=1;i<=3;i++){
  const y=3.05*i
  box(0,y-.06,-2.83,16.44,.24,6.32,stone)
  box(0,y-.08,.37,16.56,.34,.18,trim)
  box(0,y+.36,-5.92,16.46,.7,.16,stone)
  for(const k of [-1,1])box(k*8.13,y+.36,-2.85,.16,.7,6.23,stone)
  for(let j=0;j<=6;j++){
   const x=center(j)-pitch/2
   flat(x,y+.066,-3,.072,5.84,0xe7dec6)
   if(j<6)box(center(j),y-.21,-2.92,1.6,.048,.16,0xffe2a6,1)
  }
  box(0,y+.83,.24,16.48,.072,.094,trim)
  box(0,y+.41,.24,16.48,.073,.09,amber)
  sign(0,y-.08,.49,4.28,.48,i===3?'04   /   VISITOR':'0'+(i+1)+'   /   PERMIT','#224d49')
 }
 // Vehicle elevator and entry beacon beside the apron.
 box(6.52,4.99,2.36,3.38,9.86,4.02,trim)
 box(6.52,1.42,4.41,2.99,2.65,.11,0x192326)
 for(let j=0;j<5;j++)box(6.52,.4+j*.49,4.49,2.89,.45,.09,0x717978)
 sign(6.52,3.28,4.47,3.14,.63,'CAR LIFT','#25434a')
 sign(6.52,7.97,4.47,2.48,2.58,'P','#236074')
 box(6.52,2.83,4.54,3.09,.103,.14,amber,1)
}

// An odd number of spans keeps the middle doorway clear. Share the column
// locations with walking collision, including on scaled and rotated town lots.
export function arcadePosts(width){
 const spans=width>=16?5:3
 return Array.from({length:spans+1},(_,j)=>(width-.6)*(j/spans-.5))
}
export function arcade(width,front,trim,{box,quad}){
 const posts=arcadePosts(width),z=front+3.38,stone=0xedd6ae,base=0x584e44
 box(0,3.2,front+1.82,width+.44,.22,3.66,trim)
 box(0,3.34,z,width+.52,.09,.59,stone)
 for(const x of posts){
  box(x,.21,z,.59,.36,.55,base)
  box(x,.44,z,.5,.12,.5,stone)
  box(x,1.32,z,.36,1.7,.4,stone)
  box(x,2.11,z,.46,.1,.46,trim)
  box(x,2.21,z,.56,.14,.54,stone)
 }
 for(let i=1;i<posts.length;i++){
  const mid=(posts[i]+posts[i-1])/2,r=(posts[i]-posts[i-1])/2
  box(mid,3.04,front+1.62,.78,.09,.36,0xffdc98,1)
  // Elliptical arches with a recessed soffit and a contrasting stone rim.
  const point=(j,depth,outer=false)=>{
   const t=Math.PI*j/12
   return [mid-(r-(outer?0:.18))*Math.cos(t),2.26+(outer?.81:.65)*Math.sin(t),z+depth]
  }
  for(let j=0;j<12;j++){
   const a=point(j,.2),b=point(j+1,.2)
   quad([...a],[...b],point(j+1,-.2),point(j,-.2),base)
   for(const depth of [-.2,.2]){
    const l=point(j,depth,true),u=point(j+1,depth,true)
    quad([l[0],3.1,l[2]],[u[0],3.1,u[2]],[...u],[...l],trim)
    quad(l,u,point(j+1,depth),point(j,depth),j%2?stone:0xe4c79c)
   }
  }
 }
}
