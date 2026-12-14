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

export function groundTree(style,j,frontage,height,type,{tree,tri,snow}){
 const parking=style===6
 const u=parking?center(order[j]):(j%2?1:-1)*(7.18-Math.floor(j/2)*2.68)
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
