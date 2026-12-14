// A sibling keeps the handle reachable when the panel scrolls, and preserves
// the game's :empty checks and scroll position when show() replaces its HTML.
export function installSheets({panel,current,close,editing}){
 const hud=panel.parentElement
 const grip=document.createElement('button')
 grip.id='sheetGrip'
 grip.type='button'
 grip.setAttribute('aria-controls',panel.id)
 panel.before(grip)
 const portrait=matchMedia('(max-width:680px) and (orientation:portrait)')
 const stops=[25,50,90]
 let active='',level=1,drag=null,moved=false

 function snap(index){
  level=Math.max(0,Math.min(2,index))
  hud.dataset.sheet=stops[level]
  grip.textContent=['Half','Expand','Compact'][level]
  grip.setAttribute('aria-label',`Panel height ${stops[level]}%. Tap for ${stops[(level+1)%3]}% or drag to resize.`)
 }
 function release(){
  drag=null
  hud.style.removeProperty('--sheet-drag')
 }
 function sync(){
  // Hearings have mandatory actions. Practice reserves room for Pip's guide.
  const next=portrait.matches&&panel.querySelector(':scope > .dismiss[data-act="close"]')&&
   !hud.querySelector('#guide:not([hidden])')?current():''
  if(active===next)return
  active=next
  release()
  if(active)snap(1)
  else delete hud.dataset.sheet
 }
 const observer=new MutationObserver(sync)
 observer.observe(panel,{childList:true})
 const guide=hud.querySelector('#guide')
 if(guide)observer.observe(guide,{attributes:true,attributeFilter:['hidden']})
 portrait.addEventListener('change',sync)
 sync()

 grip.onkeydown=e=>{
  if(!['ArrowUp','ArrowDown','Home','End'].includes(e.key))return
  e.preventDefault()
  e.stopPropagation()
  snap({ArrowUp:level+1,ArrowDown:level-1,Home:0,End:2}[e.key])
 }
 grip.onclick=e=>{
  // The browser can still dispatch a click after pointerup on a captured drag.
  if(active&&(!moved||!e.detail))snap((level+1)%3)
 }
 grip.onpointerdown=e=>{
  if(drag||e.button!==0)return
  moved=false
  drag={id:e.pointerId,y:e.clientY}
  grip.setPointerCapture(e.pointerId)
 }
 grip.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return
  const dy=e.clientY-drag.y
  if(Math.abs(dy)<7&&!moved)return
  moved=true
  hud.style.setProperty('--sheet-drag',dy+'px')
 }
 grip.onpointercancel=grip.onlostpointercapture=e=>{
  if(drag?.id===e.pointerId)release()
 }
 grip.onpointerup=e=>{
  if(drag?.id!==e.pointerId)return
  const distance=drag.y-e.clientY
  release()
  if(Math.abs(distance)<24)return
  moved=true
  const height=stops[level]+100*distance/innerHeight
  const note=panel.querySelector('#residentNote')
  if(height<14&&!editing()&&(!note||note.value===note.defaultValue))return close()
  // A short swipe moves one stop. A longer drag can jump straight across.
  snap(distance>0?(height>70?2:level+1):(height<37.5?0:level-1))
 }
}
