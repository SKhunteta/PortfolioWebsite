// The surveyor's notebook. Only completed work, actual arrivals and meetings
// in the street leave a mark. Browsing a saved city never advances its history.
import {dayLabel,placeName} from './people.js'
import {nameHTML,nameText} from './stationDesign.js'
import {townStats} from './plots.js'

const limit=32
const number=n=>Number.isSafeInteger(n)&&n>=0
const town=d=>number(d)&&d<8&&d!==1
const title=d=>d?placeName(d):'Alderton'
const trim=(v,n=84)=>typeof v==='string'?v.replace(/[<>]/g,'').trim().slice(0,n):''
// City names already contain entities. Keep them encoded in saves and
// normalize once at the HTML text boundary, including imported notes.
const html=v=>nameHTML(nameText(v))
function snapshot(s,d){
 const rail=s.region.rail
 return {day:s.day,rail:!!rail[d],lines:rail.slice(2,6).filter(Boolean).length,
  homes:d?townStats(s.region.plots[d]).homes:0}
}
export function restore(s){
 const old=s.pipMemory
 const book=s.pipMemory={notes:[],visits:{}}
 const past=day=>number(day)&&day<=s.day
 function read(n){
  if(!town(n?.d)||!past(n.day))return
  const text=trim(n.text,380)
  if(!text)return
  const line={day:n.day,d:n.d,text}
  if(number(n.site)&&n.site<s.lots.length)line.site=n.site
  else if(number(n.person))line.person=n.person
  return line
 }
 if(Array.isArray(old?.notes))book.notes=old.notes.slice(0,limit).map(read).filter(Boolean)
 const first=read(old?.first)
 if(first?.site!==undefined)book.first=first
 for(let d=0;d<8;d++){
  const v=old?.visits?.[d]
  if(town(d)&&past(v?.day)&&number(v.homes)&&number(v.lines)&&v.lines<=4)
   book.visits[d]={day:v.day,rail:v.rail===true,homes:v.homes,lines:v.lines}
 }
 const here=town(s.location)?s.location:0
 book.visits[here]??=snapshot(s,here)
}
function write(s,d,text,fields){
 const notes=s.pipMemory.notes
 const n={day:s.day,d,text:trim(text,380),...fields}
 notes.unshift(n)
 if(notes.length>limit)notes.pop()
 return n
}
function change(old,next){
 if(next.fountain&&!old.fountain)return 'I’ll listen for the fountain on our way back.'
 if(!old.cover&&next.cover)return 'We can wait out the rain under the new roof.'
 if(old.trees>0&&!next.trees)return 'I still have the trees on my old plan.'
 if(next.trees>old.trees)return 'I left room in the margin to mark how tall the trees get.'
 if(old.style<4&&next.style<4&&next.h!==old.h)return 'I counted '+old.h+' floors on my last survey. This time I counted '+next.h+'.'
 return 'I kept both drawings.'
}
export function project(s,i,old,next,address,before,after){
 const from=trim(old.customName||address),to=trim(next.customName||address)
 const subject=from===to?to:to+' used to be '+from
 const line=before===after?subject+'. '+change(old,next):
  subject+'. My old plan says “'+before+'”. Today I wrote “'+after+'”.'
 const first=next.original==='Pip'&&!s.pipMemory.first
 const note=write(s,0,(first?'Our first shared drawing in this book. ':'')+line,{site:i})
 if(first)s.pipMemory.first=note
}
export function local(s,d,old,next,before,label){
 const from=trim(old?.customName||before),to=trim(label)
 const text=!next?'I pencilled a little cross where '+from+' used to be in '+title(d)+'.':
  !old?'I added “'+to+'” to my map of '+title(d)+'.':
  (from===to?to:to+' used to be '+from)+'. '+change(old,next)
 return write(s,d,text)
}
// Regional edits can be reversed after intervening encounters.
export function undo(s,note){
 const notes=s.pipMemory.notes,i=notes.indexOf(note)
 if(i>=0)notes.splice(i,1)
}
export function arrive(s,d){
 if(!town(d))return
 const visits=s.pipMemory.visits,prev=visits[d],now=snapshot(s,d)
 visits[d]=now
 const place=title(d)
 if(!prev)return write(s,d,'I started a page for '+place+'. '+(d>=6?'I drew the ferry landing first.':now.rail?'I marked the station first.':'I traced the road in.'))
 const days=s.day-prev.day,diff=now.homes-prev.homes
 let text
 if(!prev.rail&&now.rail)text='Last time we came to '+place+', the train didn’t reach this far.'
 else if(!d&&now.lines>prev.lines)text=prev.lines?'I’ve had to add another stop to my valley map.':'When I last drew this line, it ended at North Basin.'
 else if(diff)text='On our last visit to '+place+' I counted '+prev.homes+' homes on the lots we can shape. Today I counted '+now.homes+'.'
 else if(days>0)text='Back in '+place+'. The last date I put on this page was '+dayLabel(prev.day)+'.'
 if(text)write(s,d,text)
}
export function meet(s,p,d){
 if(!town(d)||p.status==='remembered')return
 const prev=s.pipMemory.notes.find(n=>n.person===p.id)
 if(prev?.day===s.day&&prev.d===d)return
 const name=trim(p.name)
 const text=prev?'There’s '+name+' again. We saw each other in '+title(prev.d)+' on '+dayLabel(prev.day)+'.':
  'I put '+name+' on my page for '+title(d)+'.'+(p.habit?' My note reads “'+trim(p.habit,152)+'”':'')
 write(s,d,text,{person:p.id})
}
const quote=n=>n?'<p class="quote">“'+html(n.text)+'”</p>':''
export const site=(s,i)=>quote(s.pipMemory.notes.find(n=>n.site===i)??(s.pipMemory.first?.site===i?s.pipMemory.first:null))
export const person=(s,id)=>quote(s.pipMemory.notes.find(n=>n.person===id))
const entry=n=>'<small>'+dayLabel(n.day)+' · '+title(n.d)+'</small><p>'+html(n.text)+'</p>'
// Opens the existing memories disclosure. The caller appends city statistics
// and the preview of the most recent former design, then closes the disclosure.
export function panel(s,d){
 const {notes,first}=s.pipMemory
 const here=notes.find(n=>n.d===d)??notes[0]
 let out=quote(here)+'<details><summary>Memories & photographs</summary>'
 if(!notes.length)out+='<p>Meet someone on a walk, finish a design or take a trip. I’ll keep a dated note here.</p>'
 if(first&&!notes.some(n=>n.site===first.site&&n.day===first.day&&n.text===first.text))out+=entry(first)
 for(const g of s.gifts.slice(0,4)){
  if(typeof g?.img!=='string'||!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(g.img))continue
  out+='<hr><small>'+html(trim(g.site))+' · '+html(trim(g.date))+'</small><img loading="lazy" alt="A photograph from Pip" src="'+g.img+'">'
 }
 out+=notes.slice(0,3).map(entry).join('')
 if(notes.length>3)out+='<details><summary>Earlier notes · '+(notes.length-3)+'</summary>'+notes.slice(3).map(entry).join('')+'</details>'
 return out
}
