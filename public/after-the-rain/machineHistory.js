// These are the 1901 journal's physical record keys. A player who has
// already walked the valley can examine the same finds from home.
import {byId} from './chanceArchive.js'
import {plate} from './chancePlates.js'

const sheets=[
 ['survey','1898','Harrow House','Edith’s cross section',
  'Six hundred feet down, the men put a candle through the break. The far wall was already lit. I paid out all the cord on my reel. The weight is still swinging free. — E. Harrow',
  'The little square in the margin marks the headframe of Shaft No. 2. The empty space beneath it runs off the edge of the sheet.'],
 ['press','1899','Gazette','A lamp comes up alone',
  'Last Chance Gazette · Printer’s proof. The little ball brought up from No. 2 opened two amber eyes at breakfast. It followed the west shift across the yard, keeping level with the shortest man’s pocket. The men have taken to calling it Pip, after the noise it makes.',
  'A pencilled instruction to the compositor reads “Hold for the Sunday sheet.” No copy of that Sunday’s paper survives.'],
 ['school','1900','Schoolhouse','June Bell’s drawing',
  '“I made a bed for Pip in the chalk box. In the morning it was still over the box. It had not put its weight on the chalk.”',
  'June drew three of them. Miss Vale wrote “Three friends?” in the margin. June left the question blank.'],
 ['plates','1901','Glass • Plates','The ninth face',
  'Ruth Pike wrote eight names on the paper sleeve. There are eight lamps on the miners’ hats. Look between the two men in the middle.',
  'Pip studies the glass. “My model entered production in 2028.” The mark on the headframe matches Edith’s numbering.'],
 ['mill','1907','Stamp mill','A letter inside a time card',
  'Ada dear, the gentlemen who came to measure the hill in ’04 have put a lock across the lower landing. They asked me to leave the little lamp down there. I held out an empty hand and it came straight into the cage. — Tom',
  'The lower landing is crossed out on the company plan. The lift still stops there on Edith’s drawing.'],
 ['plaque3','1974','Saint Agnes Hill','The year the town emptied',
  'LONGWATER HISTORICAL SOCIETY  •  III. The last commercial sailing took the families south in 1912. The plaque calls the valley deserted.',
  'Ada Bell’s grave and the diary in her cottage put her here in 1938. Who kept bringing fresh oil to the winch after the last sailing?']
]
export const ids=sheets.map(([id])=>id)
const has=(list,id)=>Array.isArray(list)&&list.includes(id)
export const count=m=>ids.filter(id=>has(m.history,id)).length
const recovered=(s,id)=>has(s.longwater?.chance?.found,id)

export function sync(s,m){
 const history=ids.filter(id=>has(m.history,id)||recovered(s,id))
 if(Array.isArray(m.history)&&history.length===m.history.length&&history.every((id,i)=>id===m.history[i]))return false
 m.history=history
 return true
}

export function act({m,s,place},id){
 if(id==='index'){
  if(!m.historyPage)return false
  delete m.historyPage
  return true
 }
 if(!ids.includes(id)||!(id===place||has(m.history,id)||recovered(s,id)))return false
 sync(s,m)
 if(!m.history.includes(id))m.history.push(id)
 m.historyPage=id
 return true
}

const sketch=(label,art)=>`<svg role="img" aria-label="${label}" viewBox="0 0 320 116" style="display:block;width:100%;height:auto;background:#eddfbf;color:#543623;stroke:currentColor;stroke-width:2;fill:none">${art}</svg>`
const shaft=sketch('Shaft No. 2. Take the freight road north from the gate to the hoist, 400 metres away.',
 '<path d="M12 84H310M30 84L51 22H94L116 84M44 37L110 80M98 37L36 80M23 18H120M49 43H96M70 43V108M78 43V108"/><path stroke="#975436" stroke-dasharray="4 3" d="M78 108H285"/><g fill="#543623" stroke="none" font-family="Georgia"><text x="73" y="37" text-anchor="middle" font-size="16">No. 2</text><text x="136" y="41" font-size="18">Freight road ↑</text><text x="136" y="66" font-size="15">400 m from gate</text></g>')
const slate=sketch('June’s drawing of three round machines hovering above a chalk box.',
 '<path stroke="#a25730" d="M8 96L302 91L306 108L11 111ZM12 20L30 8L43 28M277 12L295 23L310 15"/>'+
 [54,159,260].map((x,i)=>`<g transform="translate(${x} ${[56,48,58][i]}) rotate(${[9,-6,-10][i]})" stroke="#225570" stroke-width="3"><path d="M-26 0Q-24-27 1-23Q29-23 27 2Q23 27 0 26Q-28 23-26 0ZM-17-6L17-8L18 9L-17 10ZM-7-2V5M6-2V4M2-23L-2-34M-8-35H4M-29-3L-40 7M28-3L37-11"/></g>`).join(''))

function leaf([id,date,site,title,body,note],btn){
 const image=id==='plates'?plate(0).replace('<svg ','<svg style="width:100%;height:auto;stroke:none" ').replace('<figure ','<figure style="margin:0 0 .8em" '):id==='school'?slate:id==='survey'?shaft:''
 return btn('index','← Evidence index')+'<small>'+site+' · '+date+'</small><h3>'+title+'</h3>'+
  '<div style="padding:12px;border:4px double #92714c;background:#eddfbf;color:#33271d;font:16px/1.45 Georgia,serif">'+image+body+'</div>'+
  '<p>'+note+'</p>'+btn('index','Back to the evidence')
}

export function render({s,m,btn,place}){
 const selected=sheets.find(([id])=>id===m.historyPage&&has(m.history,id))
 if(selected)return leaf(selected,btn)
 const n=count(m)
 let html='<h3>Last Chance · '+n+' of '+ids.length+' finds</h3>'
 if(n<ids.length)html+='<p>Visit Last Chance in Longwater. Open the 1901 journal → Objects, choose a stop, then enter and open the drawer or read the marker. You can return to these pages anywhere.</p>'
 for(const [id,year,site,title] of sheets){
  const known=has(m.history,id)||recovered(s,id)
  html+=known||place===id?btn(id,(known?'✓ ':'Examine · ')+year+' · '+title,known?'action':'primary'):
   '<p><b>'+site+'</b> · '+byId[id].m+' m north<br>'+byId[id].name+'</p>'
 }
 if(n)html+='<hr>'+shaft+'<p>Past the stamp mill, look for the No. 2 hoist. The old freight car still has its brass tag.</p>'
 return html
}
