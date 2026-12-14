// Keep the shutter, guides and feedback outside both rendering canvases.
export function openPhoneCamera({capture,close}){
 const camera=document.createElement('section')
 camera.id='phoneCamera'
 camera.setAttribute('aria-label','Photo mode')
 camera.innerHTML=`
 <div class="thirds" aria-hidden="true" hidden></div>
 <button type="button" class="done">Done</button>
 <button type="button" class="hideTools" aria-label="Hide controls, tap scene to restore">Hide controls</button>
 <div class="shutterBar">
  <button type="button" class="gridToggle" aria-pressed="false">Grid</button>
  <button type="button" class="shutter" aria-label="Take photograph"></button>
  <button type="button" class="sharePhoto">Share</button>
 </div>
 <span role="status"></span>`
 document.body.append(camera)
 const find=selector=>camera.querySelector(selector)
 const grid=find('.thirds'),toggle=find('.gridToggle'),share=find('.sharePhoto'),status=find('[role=status]')
 let timer
 function announce(message){
  status.textContent=message
  clearTimeout(timer)
  timer=setTimeout(()=>{status.textContent=''},2200)
 }
 find('.done').onclick=close
 find('.hideTools').onclick=()=>{
  camera.classList.add('cleanView')
  announce('Tap to show controls')
 }
 toggle.onclick=()=>{
  grid.hidden=!grid.hidden
  toggle.setAttribute('aria-pressed',String(!grid.hidden))
 }
 find('.shutter').onclick=()=>capture()
 share.onclick=()=>capture(true)
 return {
  reveal(){
   if(!camera.classList.contains('cleanView'))return false
   camera.classList.remove('cleanView')
   status.textContent=''
   return true
  },
  remove(){clearTimeout(timer);camera.remove()},
  async save(jpeg,name,download,sharing){
   if(sharing&&typeof navigator.share==='function'&&typeof navigator.canShare==='function'){
    // Call share in the gesture itself. Async canvas encoding can lose user activation.
    try{
     const bytes=Uint8Array.from(atob(jpeg.split(',')[1]),c=>c.charCodeAt(0))
     const files=[new File([bytes],name,{type:'image/jpeg'})]
     if(navigator.canShare({files})){
      share.disabled=true
      await navigator.share({files})
      return
     }
    }catch(error){
     if(error.name==='AbortError')return
    }finally{share.disabled=false}
   }
   download(jpeg,name)
   announce(sharing?'Sharing unavailable · Downloading photo':'Downloading photo')
  }
 }
}
