// Device preferences stay independent of city saves and practice copies.
// Apply only to camera deltas. Picking, moving lots, drawing and pinch distances
// all depend on the physical pointer coordinates.
const key='atr.cameraDrag'
let reverseX=false,reverseY=false
try{
 const saved=JSON.parse(localStorage.getItem(key))
 reverseX=saved?.x===true
 reverseY=saved?.y===true
}catch{}

export const dragX=dx=>reverseX?-dx:dx
export const dragY=dy=>reverseY?-dy:dy

export function dragOptions(){
 return '<div class="cameraDrag"><small>Camera &amp; map dragging</small>'+
  '<label>Invert horizontal drag<input type="checkbox" id="invertX"'+(reverseX?' checked':'')+'></label>'+
  '<label>Invert vertical drag<input type="checkbox" id="invertY"'+(reverseY?' checked':'')+'></label></div>'
}
export function setDragOption(id,checked){
 if(id==='invertX')reverseX=checked
 else if(id==='invertY')reverseY=checked
 else return
 try{
  localStorage.setItem(key,JSON.stringify({x:reverseX,y:reverseY}))
  return true
 }catch{return false}
}
