// Prices and daily maintenance are in thousands. Both designs use the lot
// footprint. A lift serves underground floors in groups of four bays.
export const garages=[
 {name:'No garage',spaces:0,cost:0,upkeep:0},
 {name:'Surface garage',spaces:4,cost:85,upkeep:1},
 {name:'Underground garage',spaces:8,cost:240,upkeep:2}
]
// Keep stable object identities for retrofit comparisons and legacy 4/8-bay saves.
const options=Array.from({length:25},(_,n)=>n===0?garages[0]:n===4?garages[1]:n===8?garages[2]:{
 name:n<=4?'Surface garage':'Underground garage',spaces:n,cost:n<=4?25+15*n:30*n,upkeep:n*.25
})
export function garage(p){
 if(!(p?.style<4))return options[0]
 return Number.isInteger(p.stalls)&&options[p.stalls]||garages[p.garage===1||p.garage===2?p.garage:0]
}
export function setStalls(p,n){
 delete p.stalls
 delete p.garage
 if(!Number.isInteger(n)||!options[n]||!n)return
 p.garage=n<=4?1:2
 if(n!==4&&n!==8)p.stalls=n
}
export function garageCost(p,old){
 const g=garage(p),prior=garage(old)
 if(g===prior)return 0
 if(!g.spaces)return 15
 return g.name===prior.name?Math.max(0,g.cost-prior.cost)+Math.max(0,prior.spaces-g.spaces)*5:g.cost
}
export function garageOptions(p,id,field){
 const n=garage(p).spaces
 return field('Parking · bays','<input aria-label="Optional parking bays" type="range" id="'+id+'-bays" min="0" max="24" value="'+n+'"><output>'+n+'</output>')+
 '<div id="garageQuote" aria-live="polite"></div>'
}
// Approximate stall footprint or a shared lift shaft. No upper floors
// are taken out of housing stock when the podium is fitted for vehicles.
export function parkingArea(p){
 const n=garage(p).spaces
 return p.style<4?(p.garage===1?n*14:0)+(p.garage===2||p.extraBays?16:0):0
}
export function garageQuote(p,old){
 const g=garage(p),extra=p.extraBays||0,n=g.spaces+extra
 const cost=garageCost(p,old)+30*Math.max(0,extra-(old?.extraBays||0))
 return '<p>'+n+' bays total · '+parkingArea(p)+' m² of ground floor · '+(g.spaces?g.name+' · ':'')+(extra?extra+' required underground bays · ':'')+
 '$'+cost+'k parking works · $'+(250*n).toLocaleString('en-US')+'/day upkeep. Up to four optional bays use the ground floor. Larger garages use a lift.</p>'
}

export function doorSpan(p,width){
 const total=garage(p).spaces+(p.extraBays||0)
 return Math.min(width*.48,p.garage===2||p.extraBays?3.35+Math.min(32,total)*.105:2.4+total*.79)
}
export function garageDoor(p,width,front,{box,sign}){
 const g=garage(p)
 if(!g.spaces&&!p.extraBays)return
 const below=p.garage===2||p.extraBays>0,total=g.spaces+(p.extraBays||0)
 const span=doorSpan(p,width)
 const x=width/2-span/2-.16,z=front+.36
 // Each lift level vents through the service frontage. The shutter and
 // driveway widen with storage, leaving the centre entrance clear.
 box(x,.087,front+1.18,span,.07,2.36,0x828988)
 for(let j=0;j<Math.min(10,Math.ceil(total/4));j++){
  box(x-span*.39+j*span*.084,2.37,z+.21,.14,.28,.08,0x192829)
 }

 const trim=below?0x33536b:0x285f58
 box(x,1.55,z,span,3.1,.25,0x16232a)
 for(let j=0;j<12;j++)box(x,.18+j*.2,z+.155,span-.48,.17,.08,j===8?0x9bbed0:0x49575a)
 for(const k of [-1,1]){
  box(x+k*(span/2-.13),1.36,z+.18,.2,2.68,.18,trim)
  for(let j=0;j<3;j++)box(x+k*(span/2-.13),.29+j*.31,z+.282,.19,.15,.045,0xebba56)
 }
 box(x,2.62,z+.25,span-.3,.05,.11,0xffdf9b,1)
 sign(x,2.91,z+.27,span-.1,.52,'P '+total+(below?' / LIFT':' / GROUND'),below?'#284862':'#20554a')
}
