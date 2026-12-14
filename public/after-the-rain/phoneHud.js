// The game calls update on rendered frames, so paused views never start a
// second timer. A held thumb counts as input even when it is not moving.
export function installPhoneHud(hud,canvas){
 const letter=hud.querySelector('#letter'),tip=hud.querySelector('#tip')
 const held=new Set()
 let last=performance.now(),quiet=false,waking=null,ignoreClick=false
 function wake(){
  last=performance.now()
  if(!quiet)return
  quiet=false
  hud.classList.remove('phoneIdle')
 }
 document.addEventListener('pointerdown',e=>{
  ignoreClick=false
  held.add(e.pointerId)
  if(quiet&&e.target===canvas)waking=e.pointerId
  wake()
 },true)
 // Touch browsers can deliver a compatibility click to a button that
 // reappeared under the finger between pointerdown and pointerup.
 document.addEventListener('click',e=>{
  if(!ignoreClick||!e.detail)return
  ignoreClick=false
  e.preventDefault()
  e.stopImmediatePropagation()
 },true)
 function release(e){
  held.delete(e.pointerId)
  if(e.type==='pointercancel'&&waking===e.pointerId)waking=null
  wake()
 }
 document.addEventListener('pointerup',release,true)
 document.addEventListener('pointercancel',release,true)
 for(const type of ['keydown','pointermove','wheel','focusin'])document.addEventListener(type,wake,true)
 function reset(){held.clear();waking=null;ignoreClick=false;wake()}
 window.addEventListener('blur',reset)
 document.addEventListener('visibilitychange',reset)
 return {
  update(enabled){
   if(!enabled||held.size||!letter.classList.contains('hide')||!tip.hidden)return wake()
   if(quiet||performance.now()-last<4000)return
   if(hud.querySelector(':focus-visible'))return wake()
   quiet=true
   hud.classList.add('phoneIdle')
  },
  // Keep the entire first drag interactive. Only suppress its final tap
  // check, which could otherwise select a building under the hidden menu.
  wakeTap(e){
   if(e.pointerId!==waking)return false
   waking=null
   ignoreClick=true
   return true
  }
 }
}
