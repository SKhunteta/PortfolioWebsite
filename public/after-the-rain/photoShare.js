import {feedbackButton} from './feedback.js'

const destinations={
 Threads:'https://www.threads.com/intent/post',
 Bluesky:'https://bsky.app/intent/compose',
 X:'https://x.com/intent/tweet'
}
let latest,notice,timeout,activeDialog
export const hasPhoto=()=>!!latest
export const sharingPhoto=()=>!!activeDialog?.open

// Keep one frozen frame in memory. The landscape and camera can move before
// the player taps the thumbnail. Never put full-size images in the city save.
export function offerPhoto(shot,root=document.body){
 latest=shot
 notice?.remove()
 clearTimeout(timeout)
 notice=document.createElement('button')
 notice.id='photoNotice'
 notice.className='glass'
 notice.innerHTML='<img alt="">Share photo <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 15V3m-5 5 5-5 5 5M5 12v8h14v-8"/></svg>'
 notice.querySelector('img').src=shot.img
 notice.onclick=()=>sharePhoto(shot)
 root.append(notice)
 const button=notice
 timeout=setTimeout(()=>{
  if(button.matches(':focus-visible'))button.onblur=()=>button.remove()
  else button.remove()
 },9000)
}

function jpegFile({img,name}){
 const bytes=atob(img.split(',')[1])
 const data=new Uint8Array(bytes.length)
 for(let i=0;i<data.length;i++)data[i]=bytes.charCodeAt(i)
 return new File([data],name,{type:'image/jpeg'})
}

// Browsers reliably accept PNG for image clipboard writes. Pass the promise
// immediately so the write starts within the click's user activation.
async function png(image){
 await image.decode()
 const canvas=document.createElement('canvas')
 canvas.width=image.naturalWidth
 canvas.height=image.naturalHeight
 canvas.getContext('2d').drawImage(image,0,0)
 return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(),'image/png'))
}

export function sharePhoto(shot=latest){
 if(!shot||sharingPhoto())return
 clearTimeout(timeout)
 notice?.remove()
 const dialog=document.createElement('dialog')
 dialog.id='photoShare'
 dialog.className='glass'
 dialog.setAttribute('aria-labelledby','photoTitle')
 dialog.innerHTML=`
  <div class="photoHeading">${feedbackButton}<h2 id="photoTitle">Share photo</h2>
   <button aria-label="Close" autofocus>×</button></div>
  <img alt="Preview of your photograph from After the Rain">
  <div class="photoCaption"></div>
  <button class="primary" hidden>Share photo via apps…</button>
  <p role="status"></p>
  <div class="photoTargets"></div>
  <div class="photoTools"><button>Copy photo</button><a>Save JPEG</a></div>`
 const find=selector=>dialog.querySelector(selector)
 const preview=find('img'),status=find('[role=status]'),native=find('.primary'),copy=find('.photoTools button'),save=find('.photoTools a')
 const caption=shot.place+' · After the Rain'
 preview.src=shot.img
 find('.photoCaption').textContent=caption
 save.href=shot.img
 save.download=shot.name
 find('.photoHeading button').onclick=()=>dialog.close()
 dialog.onclose=()=>{
  if(activeDialog===dialog)activeDialog=null
  dialog.remove()
 }
 dialog.onkeydown=e=>e.stopPropagation()
 document.body.append(dialog)
 dialog.showModal()
 activeDialog=dialog

 const canCopy=!!(navigator.clipboard?.write&&window.ClipboardItem)
 copy.hidden=!canCopy
 let files
 try{
  if(navigator.share&&navigator.canShare){
   files=[jpegFile(shot)]
   native.hidden=!navigator.canShare({files})
  }
 }catch{native.hidden=true}
 const help=canCopy?'Choose a site below, then paste the copied photo into your post.':'Save the JPEG, then attach it to your draft.'
 status.textContent=native.hidden?help:'Pick an app in the share sheet. '+(canCopy?'For web, choose a site below and paste the photo.':help)
 native.onclick=async()=>{
  try{await navigator.share({files})}
  catch(error){
   if(error.name!=='AbortError')status.textContent='App sharing is unavailable. '+help
  }
 }
 async function copyImage(){
  await navigator.clipboard.write([new ClipboardItem({'image/png':png(preview)})])
 }
 copy.onclick=async()=>{
  try{await copyImage();status.textContent='Photo copied. Paste it into your post.'}
  catch{status.textContent='Couldn’t copy. Save the JPEG and attach it to your post.'}
 }
 const targets=find('.photoTargets')
 for(const [site,endpoint] of Object.entries(destinations)){
  const button=document.createElement('button')
  button.textContent=site
  targets.append(button)
  const url=new URL(endpoint)
  url.searchParams.set('text',caption)
  button.onclick=async()=>{
   let copied=false
   if(canCopy){
    try{await copyImage();copied=true}catch{}
    if(!dialog.open)return
   }
   const hint=copied?'Photo copied. Paste it into your post.':'Save the JPEG and attach it to your post.'
   status.textContent=hint
   // Some browsers consume the gesture while copying. Keep an ordinary
   // link available if a new tab was blocked or clipboard access failed.
   if(copied||!canCopy){
    const tab=window.open('about:blank','_blank')
    if(tab){
     tab.opener=null
     tab.location.replace(url.href)
     return
    }
   }
   const link=document.createElement('a')
   link.href=url.href
   link.target='_blank'
   link.rel='noopener noreferrer'
   link.textContent='Open '+site
   status.append(' ',link)
  }
 }
}
