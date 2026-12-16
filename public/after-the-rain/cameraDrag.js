// Device preferences stay independent of city saves and practice copies.
// Apply only to camera deltas. Picking, moving lots, drawing and pinch distances
// all depend on the physical pointer coordinates.
const key='atr.cameraDrag'
let reverseX=false,reverseY=false,mouseY=false
try{
 const saved=JSON.parse(localStorage.getItem(key))
 reverseX=saved?.x===true
 reverseY=saved?.y===true
 // Existing players used vertical drag for both looking and panning.
 mouseY=typeof saved?.mouseY==='boolean'?saved.mouseY:reverseY
}catch{}

export const dragX=dx=>reverseX?-dx:dx
export const dragY=dy=>reverseY?-dy:dy

export const lookY=(dy,type)=>type==='mouse'?(mouseY?-dy:dy):dragY(dy)
export function mouseOption(){
 return '<div class="cameraDrag"><label>Invert mouse look (Y-axis)<input type="checkbox" id="invertMouseY"'+(mouseY?' checked':'')+'></label></div>'
}

export function dragOptions(){
 return '<div class="cameraDrag"><small>Camera &amp; map dragging</small>'+
  '<label>Invert horizontal drag<input type="checkbox" id="invertX"'+(reverseX?' checked':'')+'></label>'+
  '<label>Invert vertical drag (map, orbit &amp; touch)<input type="checkbox" id="invertY"'+(reverseY?' checked':'')+'></label></div>'
}
export function setDragOption(id,checked){
 if(id==='invertX')reverseX=checked
 else if(id==='invertY')reverseY=checked
 else if(id==='invertMouseY')mouseY=checked
 else return
 try{
  localStorage.setItem(key,JSON.stringify({x:reverseX,y:reverseY,mouseY}))
  return true
 }catch{return false}
}
