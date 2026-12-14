// Prices and daily maintenance are in thousands. Both designs use the lot
// footprint. A vehicle lift reaches the two underground parking decks.
export const garages=[
 {name:'No garage',spaces:0,cost:0,upkeep:0},
 {name:'Surface garage',spaces:4,cost:85,upkeep:1},
 {name:'Underground garage',spaces:8,cost:240,upkeep:2}
]
export const garage=p=>garages[p?.style<4&&(p.garage===1||p.garage===2)?p.garage:0]
export function garageOptions(p,id,field,choose){
 const g=garage(p)
 return field('Apartment parking',choose(id,garages.map(v=>v.cost?v.name.split(' ')[0]+' · $'+v.cost+'k':v.name),garages.indexOf(g)))+
 '<p>'+(g.spaces?g.spaces+' reserved bays · $'+g.cost+'k to install · $'+g.upkeep+'k/day upkeep. Residents get first choice.':'No optional garage. Residents need a public space unless the project supplies required parking.')+'</p>'
}

export function garageDoor(p,width,front,{box,sign}){
 const g=garage(p)
 if(!g.spaces&&!p.extraBays)return
 const below=g===garages[2]||p.extraBays>0,x=width/2-2.06,z=front+.36
 const trim=below?0x33536b:0x285f58
 box(x,1.55,z,3.87,3.1,.25,0x16232a)
 for(let j=0;j<12;j++)box(x,.18+j*.2,z+.155,3.36,.17,.08,j===8?0x9bbed0:0x49575a)
 for(const k of [-1,1]){
  box(x+k*1.78,1.36,z+.18,.2,2.68,.18,trim)
  for(let j=0;j<3;j++)box(x+k*1.78,.29+j*.31,z+.282,.19,.15,.045,0xebba56)
 }
 box(x,2.62,z+.25,3.5,.05,.11,0xffdf9b,1)
 sign(x,2.91,z+.27,3.71,.52,below?'P   /   BELOW':'P   /   GROUND',below?'#284862':'#20554a')
}
