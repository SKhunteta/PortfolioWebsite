import {feedbackButton} from './feedback.js'
import {titles,shelves,reading,parseBook,byResident,favorite} from './editions.js'
import {roster} from './people.js'
import {civicDate} from './calendar.js'
import {retreat} from './glacierLife.js'
import {cover,illustration} from './bookArt.js'

const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const button=(key,label,cls='',extra='')=>'<button type="button" data-read="'+key+'" class="'+cls+'" '+extra+'>'+label+'</button>'
const number=n=>String(n).padStart(2,'0')
const cache=new Map()
async function manuscript(id){
  if(cache.has(id))return cache.get(id)
  const response=await fetch(new URL('./books/'+number(id)+'.md',import.meta.url))
  if(!response.ok)throw Error('Missing edition')
  const sections=parseBook(await response.text())
  cache.set(id,sections)
  return sections
}

// Per-device library card. No save migration, no new city lock or treasury spend.
const storageKey='atr.reader.1'
function card(){
  const data={copies:{},size:1,night:false}
  try{
    const old=JSON.parse(localStorage.getItem(storageKey))
    if(old){
      if([0,1,2,3].includes(old.size))data.size=old.size
      data.night=!!old.night
      for(const {id} of titles){
        const mark=old.copies?.[id]
        if(!mark)continue
        const nat=x=>Number.isSafeInteger(x)&&x>=0?x:0
        data.copies[id]={section:nat(mark.section),fraction:Math.min(1,Number(mark.fraction)||0),
          kept:!!mark.kept,finished:!!mark.finished,used:!!mark.used,signed:!!mark.signed,opened:nat(mark.opened)}
      }
    }
  }catch{}
  return data
}

export function libraryReader(dialog){
  const data=card(),copies=data.copies
  const q=s=>dialog.querySelector(s)
  let context,shelf,source,book,sections,index=0,request=0,temporary=false,listTop=0,writeTimer
  function save(){
    clearTimeout(writeTimer)
    try{localStorage.setItem(storageKey,JSON.stringify(data))}
    catch{
      temporary=true
      const warning=q('.readingWarning')
      if(warning)warning.hidden=false
    }
  }
  function frame(top,content,foot=''){
    dialog.classList.toggle('night',data.night)
    dialog.style.setProperty('--type',[16,19,22,26][data.size]+'px')
    dialog.innerHTML='<div class="readingBar">'+top+feedbackButton+button('night',data.night?'Paper':'Night')+
      button('close','×','shut','aria-label="Close books"')+'</div>'+
      '<div class="readingWarning" role="status" '+(temporary?'':'hidden')+'>Storage unavailable. This reading session stays in this tab.</div>'+
      '<div tabindex="0" class="readingScroll">'+content+'</div>'+foot
    q('.readingScroll').focus({preventScroll:true})
  }
  const names=id=>context.writers.filter(p=>byResident(p)===id)
  function listing(){
    request++
    book=null
    const {state}=context,event=reading(state.day),b=titles[event.id-1]
    const mine=shelf==='mine',all=shelf==='library'
    const ids=mine?titles.filter(b=>copies[b.id]?.kept||copies[b.id]?.opened).map(b=>b.id)
      .sort((a,b)=>(copies[b].opened||0)-(copies[a].opened||0)):shelves[shelf].slice(1)
    const recent=titles.filter(b=>copies[b.id]?.opened&&!copies[b.id].finished)
      .sort((a,b)=>copies[b.id].opened-copies[a.id].opened)[0]
    const series=event.day===state.day,here=source===event.venue
    const lead=(series?'Today':civicDate(event.day))+' · '+shelves[event.venue][0]
    const available=names(b.id).some(p=>p.status==='housed')
    const eventHTML='<div class="readingEvent"><div><small>'+lead+'</small><b>'+b.title+'</b> · '+
      (available?'Reading & signing':'Archive reading')+'</div>'+
      (series?button('event',here?'Join reading':'Tune in'):'')+'</div>'
    const best=context.best
    const options=Object.entries(shelves).map(([key,[name]])=>'<option value="'+key+'" '+(shelf===key?'selected':'')+'>'+name+'</option>').join('')
    const decks=ids.map(id=>{
      const b=titles[id-1],c=copies[id],flag=c?.signed?'Signed':c?.finished?'Finished':c?.opened?'Resume · '+(c.section+1):best===id?'Bestseller':id===9?'Rediscovered':c?.kept?'On my shelf':''
      return button('book-'+id,cover(b)+'<span class="shelfMeta"><strong>'+b.title+'</strong><span>'+b.author+'</span><span>'+b.genre+'</span>'+(flag?'<em>'+flag+'</em>':'')+'</span>','bookTile')
    }).join('')
    const title=mine?'My shelf':shelf===source&&context.name?context.name:shelves[shelf][0]
    frame('<strong>Books of the Sound</strong>',
      '<div class="readingList"><small>'+esc(context.place)+' · Clock paused</small><h2>'+esc(title)+'</h2>'+
      '<div class="shelfTools"><select aria-label="Browse shelves" id="shelves">'+(mine?'<option value="mine">My shelf</option>':'')+options+'</select>'+
      button('all','All 20',all?'chosen':'')+button('mine','My shelf',mine?'chosen':'')+'</div>'+
      (recent?button('book-'+recent.id,'Continue reading · '+recent.title,'resumeReading'):'')+
      (mine?'<p>Books you keep and books you’ve opened, saved on this device.</p>':eventHTML)+
      '<div class="bookGrid">'+decks+'</div>'+
      (!ids.length?'<p>Choose All 20 to find your first book. Every title is free to read.</p>':'')+
      '<p class="readingFine">Every book is free to borrow. Your place is saved on this device. Try The Rain Check for secondhand copies. Press R to read and use ← → to change chapters.</p></div>')
    q('.readingScroll').scrollTop=listTop
  }
  function remember(){
    if(!book||!sections||!dialog.open)return
    const pane=q('.readingScroll'),max=pane.scrollHeight-pane.clientHeight
    const mark=copies[book.id]
    mark.section=index
    mark.fraction=max>0?Math.max(0,Math.min(1,pane.scrollTop/max)):0
    clearTimeout(writeTimer)
    writeTimer=setTimeout(save,250)
  }
  // A closed native dialog has zero layout height. Capture scroll before closing.
  function close(){
    remember()
    dialog.close()
  }
  dialog.oncancel=remember
  window.addEventListener('pagehide',()=>{if(dialog.open){remember();save()}})
  function leave(){
    remember()
    save()
    request++
    book=null
    sections=null
  }
  function back(){
    const prev=book?.id
    leave()
    listing()
    if(prev)q('[data-read="book-'+prev+'"]')?.focus({preventScroll:true})
  }
  function appendix(){
    const {state:s,metrics}=context
    const date=civicDate(s.day)
    if(book.id===12){
      const p=s.lots[2],yard=s.jobs.some(j=>j.i===2)?'a construction site':p.style===4?'a park':p.style===5?'a public plaza':p.style===6?'a car park':'a building'
      return '<aside class="cityEdition"><small>Local supplement · '+date+'</small>Terminal Yard is now '+yard+'. The city counts '+metrics.homes.toLocaleString('en-US')+' homes. '+(s.region.rail[4]?'The line reaches Stillwater. How many people can still afford to live at either end?':'Stillwater is still waiting for a train. Who gets home late tonight?')+'</aside>'
    }
    if(book.id===16)return '<aside class="cityEdition"><small>Latest survey · '+date+'</small>'+illustration(16,-1,retreat(s.day))+'The November marks put the ice front '+retreat(s.day)+' m behind its 2042 position. The brass nail is still at the lodge.</aside>'
    if(book.id===15)return '<aside class="cityEdition"><small>In your field notebook · '+date+'</small>You’ve found '+s.longwater.seen.length+' Longwater landmarks. Look for the nurse log in Cathedral Groves.</aside>'
    return ''
  }
  function chapter(n,fraction=0){
    index=Math.min(sections.length-1,Math.max(0,n))
    const c=sections[index],copy=copies[book.id],last=index===sections.length-1
    const choices=sections.map((s,i)=>'<option value="'+i+'" '+(i===index?'selected':'')+'>'+(i+1)+' · '+esc(s.name)+'</option>').join('')
    const authors=context.meet?names(book.id).filter(p=>p.status==='housed').map(p=>button('meet-'+p.id,'Meet '+esc(p.name))).join(''):''
    const inscription=(copy.used?'<blockquote>'+book.inscription+'</blockquote>':'')+
      (copy.signed?'<blockquote>For a reader of the Sound — '+book.author+'</blockquote>':'')
    const title='<small>'+book.genre+' · Nº '+number(book.id)+'</small><h2>'+book.title+'</h2><div class="byline">'+book.author+'</div>'+
      '<p class="blurb">'+book.blurb+'</p><div class="bookActions">'+button('keep',copy.kept?'On my shelf ✓':'Keep a copy')+authors+'</div>'+inscription
    const body=c.paragraphs.map(p=>'<p>'+esc(p)+'</p>').join('')
    frame(button('back','‹ Shelf')+'<strong>'+book.title+'</strong>'+button('smaller','A−','','aria-label="Smaller type"')+button('larger','A+','','aria-label="Larger type"'),
      '<article class="bookPage book'+book.id+'">'+(!index?title:'')+
      '<small>'+number(index+1)+' / '+number(sections.length)+'</small><h3>'+esc(c.name)+'</h3>'+
      illustration(book.id,index,c.name)+body+(last?appendix()+'<div class="colophon">◆ &nbsp; End &nbsp; ◆</div>':'')+'</article>',
      '<div class="readingBar lower">'+button('prev','‹ Prev','',index===0?'disabled':'')+
      '<select aria-label="Contents" id="contents">'+choices+'</select>'+button(last?'finish':'next',last?'Finish ✓':'Next ›','chosen')+'</div>')
    const pane=q('.readingScroll')
    pane.scrollTop=fraction*(pane.scrollHeight-pane.clientHeight)
    pane.onscroll=remember
    remember()
    save()
  }
  async function open(id){
    if(!book)listTop=q('.readingScroll')?.scrollTop||0
    const serial=++request
    book=titles[id-1]
    sections=null
    frame(button('back','‹ Shelf')+'<strong>'+book.title+'</strong>','<p class="readingList" role="status">Opening the book…</p>')
    try{
      const result=await manuscript(id)
      if(serial!==request||!dialog.open)return
      sections=result
    }catch{
      if(serial===request&&dialog.open)frame(button('back','‹ Shelf')+'<strong>'+book.title+'</strong>','<div class="readingList">Couldn’t load this book. Check your connection. '+button('book-'+id,'Retry')+'</div>')
      return
    }
    const copy=copies[id]??={}
    if(copy.finished)copy.finished=false
    copy.opened=Date.now()
    if(['used','box'].includes(shelf)&&shelves[shelf].includes(id))copy.used=true
    chapter(copy.section||0,copy.fraction||0)
  }
  function attend(){
    listTop=q('.readingScroll').scrollTop
    const e=reading(context.state.day),b=titles[e.id-1]
    const live=names(e.id).some(p=>p.status==='housed')
    const sign=live&&source===e.venue&&!copies[e.id]?.signed
    const serial=++request
    frame(button('back','‹ Shelf')+'<strong>Reading room</strong>',
      '<div class="bookPage"><small>'+shelves[e.venue][0]+' · '+(live?'Today':'Archive')+'</small><h2>'+b.title+'</h2>'+
      '<div class="byline">'+b.author+'</div>'+cover(b)+'<p>'+e.scene+'</p><blockquote id="readAloud" hidden></blockquote>'+
      '<div class="bookActions">'+button('book-'+e.id,'Read along')+
      (sign?button('sign','Get a signed copy'):copies[e.id]?.signed?'Signed copy on your shelf':live?'Visit the venue today for a signed copy.':'')+'</div></div>')
    manuscript(e.id).then(parts=>{
      if(serial!==request||!dialog.open)return
      const excerpt=q('#readAloud')
      excerpt.textContent=parts[0].paragraphs.slice(0,3).join('\n\n')
      excerpt.hidden=false
    }).catch(()=>{}) // Read along still offers a retry if offline.
  }
  dialog.onchange=e=>{
    e.stopPropagation()
    if(e.target.id==='contents')chapter(+e.target.value)
    if(e.target.id==='shelves'){shelf=e.target.value;listTop=0;listing()}
  }
  dialog.oninput=e=>e.stopPropagation()
  dialog.onclick=e=>{
    const b=e.target.closest('[data-read]')
    if(!b)return
    const [key,value]=b.dataset.read.split('-')
    if(key==='close')return close()
    if(key==='back')return back()
    if(key==='all'||key==='mine'){shelf=key==='all'?'library':'mine';listTop=0;return listing()}
    if(key==='book')return open(+value)
    if(key==='event')return attend()
    if(key==='sign'){
      const {id,day,venue}=reading(context.state.day)
      if(venue!==source||day!==context.state.day||!names(id).some(p=>p.status==='housed'))return
      Object.assign(copies[id]??={},{signed:true,kept:true})
      save()
      return attend()
    }
    if(key==='night'){
      data.night=!data.night
      dialog.classList.toggle('night',data.night)
      b.textContent=data.night?'Paper':'Night'
      return save()
    }
    if(!sections)return
    if(key==='meet'){close();return context.meet(+value)}
    if(key==='keep'){
      copies[book.id].kept=!copies[book.id].kept
      b.textContent=copies[book.id].kept?'On my shelf ✓':'Keep a copy'
      return save()
    }
    if(key==='smaller'||key==='larger'){
      remember()
      data.size=Math.min(3,Math.max(0,data.size+(key==='larger'?1:-1)))
      return chapter(index,copies[book.id].fraction)
    }
    if(key==='next'||key==='prev')chapter(index+(key==='next'?1:-1))
    if(key==='finish'){
      Object.assign(copies[book.id],{finished:true,section:0,fraction:0})
      sections=null
      back()
    }
  }
  dialog.onkeydown=e=>{
    e.stopPropagation()
    if(e.target.matches('select')||!sections||e.altKey||e.metaKey||e.ctrlKey)return
    if(e.key==='ArrowRight'&&index<sections.length-1)chapter(index+1)
    if(e.key==='ArrowLeft'&&index>0)chapter(index-1)
  }
  dialog.onclose=()=>{if(!dialog.open){leave();dialog.replaceChildren()}}
  return ({state,metrics,place,name,venue,initial,id,meet})=>{
    const people=[...roster(state).values()]
    const sales=new Uint32Array(titles.length+1)
    for(const p of people)if(p.status==='housed')sales[favorite(p).id]++
    const best=sales.indexOf(Math.max(...sales))
    context={state,metrics,place,name,meet,best,writers:people.filter(byResident)}
    source=venue
    shelf=initial||source||'library'
    listTop=0
    dialog.showModal()
    if(id)open(id)
    else listing()
  }
}
