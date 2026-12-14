// One device preference across the streets, interiors, Mill River and Longwater.
const paces=[1,2,4],key='atr.walkPace'
let pace=1
try{
 const saved=Number(localStorage.getItem(key))
 if(paces.includes(saved))pace=saved
}catch{}

export function walkPace(){return 'Pace '+pace+'×'}
export function cycleWalkPace(){
 pace=paces[(paces.indexOf(pace)+1)%paces.length]
 try{localStorage.setItem(key,String(pace))}catch{}
}
export function walkSpeed(keys,base=1.84){
 return base*(keys.ShiftLeft||keys.ShiftRight?4:pace)
}
