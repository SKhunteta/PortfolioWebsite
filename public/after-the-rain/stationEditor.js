import {feedbackButton} from './feedback.js'
import {ink,nameHTML,nameText,options,presets,signTitle,stationDesign} from './stationDesign.js'

const labels={entry:'Entrance',roof:'Roof profile',span:'Canopy length',frame:'Frame',deck:'Platform surface',type:'Lettering',light:'Lighting',
 art:'Mural',seat:'Seating',garden:'Planters',screen:'Windbreak'}
const paints={paint:'Roof & lift',trim:'Accent',board:'Signs'}
const views=['Overview','Platform','Street','Roof']
const choices=items=>items.map((text,i)=>'<option value="'+i+'">'+text+'</option>').join('')
const field=k=>'<label>'+labels[k]+'<select name="'+k+'">'+choices(options[k])+'</select></label>'
const swatch=k=>'<label>'+paints[k]+'<input type="color" name="'+k+'"></label>'

// Keep edits local until Apply. Selecting a style or copying a station
// deliberately preserves this town's name and subtitle.
export function editStation(towns,i,stations,preview,apply){
 const town=towns[i][0],dialog=document.createElement('dialog')
 const styles=Object.entries(presets)
 stations.forEach((design,j)=>{
  if(design&&i!==j)styles.push(['Copy '+towns[j][0],design])
 })
 let draft=stationDesign(stations[i]),view=0,night=false,frame=0
 dialog.id='stationStudio'
 dialog.setAttribute('aria-labelledby','studioTitle')
 dialog.innerHTML=`<div class="studioTitle"><div><small>Sound Line / ${town}</small><h2 id="studioTitle">Station designer</h2></div>
 ${feedbackButton}<button aria-label="Close without applying" data-cancel>×</button></div>
 <div class="stationPreview">
  <canvas width="960" height="540" aria-label="Station preview"></canvas>
  <div class="stationViews">${views.map((name,n)=>'<button data-view="'+n+'">'+name+'</button>').join('')}<button data-night>Night</button></div>
  <div class="sampleBoard"><b></b><span></span></div>
 </div>
 <form class="stationFields">
  <small>01 &nbsp; Identity</small>
  <label>Station name<input name="name" maxlength="24" placeholder="${town}" autocomplete="off"></label>
  <label>Second line<input name="sub" maxlength="24" placeholder="Sound Line" autocomplete="off"></label>
  ${field('type')}
  <hr><small>02 &nbsp; Architecture</small>
  <label>Start from<select name="preset"><option value="">Custom</option>${choices(styles.map(([title])=>title))}</select></label>
  ${['entry','roof','span','frame','deck'].map(field).join('')}
  <div class="stationPaint">${Object.keys(paints).map(swatch).join('')}</div>
  <hr><small>03 &nbsp; On the platform</small>
  ${['light','screen','seat','garden','art'].map(field).join('')}
  <p>These choices are included in the rail budget. You can return here to edit the station at any time.</p>
 </form>
 <div class="studioActions"><button data-reset>Reset</button><button data-cancel>Cancel</button><button class="primary" data-apply>Apply design</button></div>`
 document.body.append(dialog)
 const q=s=>dialog.querySelector(s),fields=q('form').elements
 function refresh(){
  const board=q('.sampleBoard'),canvas=q('canvas')
  board.style.background=draft.board
  board.style.color=ink(draft.board)
  board.style.borderColor=draft.trim
  board.querySelector('b').textContent=signTitle(draft,town)
  board.querySelector('b').style.fontFamily=draft.type===1?'Georgia':'Arial'
  board.querySelector('span').textContent=nameText(draft.sub)||'Sound Line'
  board.querySelector('span').style.background=draft.paint
  board.querySelector('span').style.color=ink(draft.paint)
  dialog.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.view===view))
  q('[data-night]').setAttribute('aria-pressed',night)
  canvas.setAttribute('aria-label',views[view]+' · '+signTitle(draft,town)+(night?' at night':' by day'))
  if(!frame)frame=requestAnimationFrame(()=>{
   frame=0
   if(dialog.open)preview(canvas,town,draft,view,night)
  })
 }
 function populate(){
  for(const [key,value] of Object.entries(draft))fields.namedItem(key).value=typeof value==='string'?nameText(value):value
  const match=styles.findIndex(([,s])=>Object.keys(draft).every(k=>k==='name'||k==='sub'||draft[k]===s[k]))
  fields.preset.value=match<0?'':match
  refresh()
 }
 dialog.oninput=e=>{
  const {name,value}=e.target
  if(name==='preset'){
   if(value!==''){
    draft={...styles[+value][1],name:draft.name,sub:draft.sub}
    populate()
   }
   return
  }
  if(name==='name'||name==='sub')draft[name]=nameHTML(value)
  else{
   draft[name]=name in paints?value:+value
   fields.preset.value=''
  }
  refresh()
 }
 q('form').onsubmit=e=>e.preventDefault()
 dialog.onclick=e=>{
  const b=e.target.closest('button')
  if(!b)return
  if(b.hasAttribute('data-cancel'))return dialog.close()
  if(b.hasAttribute('data-apply')){
   dialog.close()
   apply(stationDesign(draft))
   return
  }
  if(b.hasAttribute('data-reset')){draft=stationDesign();populate();return}
  if(b.hasAttribute('data-night'))night=!night
  if(b.hasAttribute('data-view'))view=+b.dataset.view
  refresh()
 }
 dialog.onclose=()=>{cancelAnimationFrame(frame);dialog.remove()}
 dialog.showModal()
 populate()
}
