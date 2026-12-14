// Names in city files are HTML-encoded once. Decode only at plain-text sinks.
export const nameHTML=value=>value.trim().replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
export const nameText=value=>(value||'').replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&')
export const options={
 roof:['Flat','Gable','Butterfly','Barrel vault','Single slope'],
 span:['18 m','26 m','34 m'],
 frame:['Red cedar','Pale oak','Iron','Weathered copper','White steel'],
 deck:['Concrete','Sandstone','Slate','Terracotta','Blue tile'],
 entry:['Signposts','Lit marquee','Timber gateway','Art Deco'],
 type:['Bold','Book serif','Capitals'],
 light:['Warm strips','Paper lanterns','Ice blue','Amber pendants'],
 art:['None','Glacier peaks','Sunset','Evergreen','Tidewater'],
 seat:['None','Timber slats','Painted seats','Individual seats'],
 garden:['None','Ferns','Fireweed','Golden poppies'],
 screen:['Open railing','Glass panels','Wooden slats']
}
export const frames=[0xb57847,0xe3bc8c,0x39424a,0x538777,0xe1e4da]
export const decks=[0xa09c93,0xd6b790,0x626779,0xc27558,0x5599a7]
export const standard={name:'',sub:'',entry:0,roof:0,span:1,frame:0,deck:0,type:2,light:0,art:0,seat:0,garden:0,screen:0,
 paint:'#264e48',trim:'#ffce80',board:'#193b37'}
export const presets={
 'Sound Line':standard,
 'Cedar grove':{...standard,entry:2,roof:1,span:2,art:3,light:1,type:1,seat:1,garden:1,screen:2,deck:1,paint:'#25564d',trim:'#f1ba68'},
 'Glacier hall':{...standard,entry:1,roof:3,span:2,frame:4,art:1,light:2,type:0,seat:3,garden:2,screen:1,deck:4,paint:'#457f9a',trim:'#acede6',board:'#163451'},
 'Cannery red':{...standard,entry:3,roof:1,frame:2,art:4,seat:2,screen:1,deck:2,paint:'#aa4033',trim:'#ffd6a4',board:'#8e322d'},
 'Orchard stop':{...standard,entry:2,roof:4,span:0,frame:1,art:2,light:3,type:1,seat:1,garden:3,deck:3,paint:'#f2af56',trim:'#894531',board:'#fff1ce'},
 'Midnight ferry':{...standard,entry:3,roof:2,span:2,frame:3,art:4,light:1,type:0,seat:3,screen:1,garden:2,deck:2,paint:'#30334e',trim:'#ef93a0',board:'#412d52'}
}
export const halfSpan=d=>[9,13,17][d.span]
export const signTitle=(d,town)=>d.type===2?nameText(d.name||town).toUpperCase():nameText(d.name||town)
export const color=hex=>parseInt(hex.slice(1),16)
export function ink(hex){
 const rgb=color(hex)
 return (rgb>>16)*.299+((rgb>>8)&255)*.587+(rgb&255)*.114>148?'#111f27':'#fff5dd'
}
export function stationDesign(raw){
 const d={...standard}
 if(!raw||typeof raw!=='object')return d
 for(const [k,list] of Object.entries(options)){
  if(Number.isInteger(raw[k])&&raw[k]>=0&&raw[k]<list.length)d[k]=raw[k]
 }
 for(const k of ['paint','trim','board'])if(typeof raw[k]==='string'&&/^#[a-f\d]{6}$/i.test(raw[k]))d[k]=raw[k]
 for(const k of ['name','sub'])if(typeof raw[k]==='string'){
  const text=nameText(raw[k]).replace(/[\u0000-\u001f\u007f]/g,' ').trim()
  d[k]=nameHTML(Array.from(text).slice(0,24).join(''))
 }
 return d
}
