// Keep physical key positions stable across Shift/Caps Lock, but show the
// character the player actually pressed, including on non-QWERTY keyboards.
const storageKey='atr.walkKeys'
const directions=['Forward','Left','Back','Right']
const defaults=['KeyW','KeyA','KeyS','KeyD']
const supported=/^(Key[A-Z]|Digit[0-9]|Numpad([0-9]|Add|Subtract|Multiply|Divide|Decimal)|Comma|Period|Slash|Semicolon|Quote|Backquote|Minus|Equal|BracketLeft|BracketRight|Backslash|IntlBackslash|IntlRo|IntlYen|Home|End|PageUp|PageDown|Insert)$/
const character=k=>typeof k==='string'&&/^[^\s<>&"'\p{C}]$/u.test(k)
const initial=()=>defaults.map(code=>({code,label:code.slice(-1)}))
let bindings=initial()
try{
 const saved=JSON.parse(localStorage.getItem(storageKey))
 if(Array.isArray(saved)&&saved.length===4&&new Set(saved.map(b=>b.code)).size===4&&
    saved.every(b=>typeof b.code==='string'&&supported.test(b.code)&&(character(b.label)||b.label===b.code)))bindings=saved
}catch{}

// Movement takes precedence over shortcuts while walking. Retire displaced
// WASD keys and leave the arrow keys available as a second set of controls.
export function walkCode(code){
 const index=bindings.findIndex(b=>b.code===code)
 return index>=0?defaults[index]:defaults.includes(code)?'':code
}
export function walkHint(){
 return bindings.map(b=>b.label).join(bindings.every(b=>b.label.length===1)?'':' / ')
}

export function walkOptions(){
 return '<section class="walkKeys"><div class="row"><small>Walking keys</small><button type="button" data-reset-walk>Reset to WASD</button></div>'+
  '<div class="directions">'+bindings.map((b,i)=>'<button type="button" data-walk-key="'+i+'">'+directions[i]+' <kbd>'+b.label+'</kbd></button>').join('')+'</div>'+
  '<div role="status">Select a direction, then press a key.</div></section>'
}

export function editWalkKey(button,changed){
 const section=button.closest('.walkKeys'),status=section.querySelector('[role=status]')
 const index=Number(button.dataset.walkKey)
 function refresh(){
  section.querySelectorAll('kbd').forEach((el,i)=>el.textContent=bindings[i].label)
  try{
   localStorage.setItem(storageKey,JSON.stringify(bindings))
   status.textContent=button.hasAttribute('data-reset-walk')?'WASD restored.':'Saved on this device. Walking keys override shortcuts.'
  }catch{status.textContent='Storage unavailable. Changes last until reload.'}
  changed()
 }
 if(button.hasAttribute('data-reset-walk')){
  bindings=initial()
  return refresh()
 }
 button.focus()
 button.setAttribute('aria-pressed','true')
 status.textContent='Press a key for '+directions[index]+'. Esc cancels.'
 function cancel(){
  button.onblur=button.onkeydown=null
  button.removeAttribute('aria-pressed')
  status.textContent='Select a direction, then press a key.'
 }
 button.onblur=cancel
 button.onkeydown=e=>{
  e.stopPropagation()
  if(e.code==='Tab')return cancel()
  e.preventDefault()
  if(e.code==='Escape')return cancel()
  if(e.repeat)return
  if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing||!supported.test(e.code)){
   status.textContent='Try a letter, number or punctuation key. Esc cancels.'
   return
  }
  cancel()
  const other=bindings.findIndex(b=>b.code===e.code)
  if(other>=0)bindings[other]=bindings[index]
  const label=e.key?.toUpperCase()
  bindings[index]={code:e.code,label:character(label)?label:e.code}
  refresh()
 }
}
