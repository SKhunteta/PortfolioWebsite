// Original, scalable two-ink illustrations for the regional print collection.
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const ink='#16363d',paper='#ffebbb',rust='#c95137'
const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="${r}"/>`
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const label=(x,y,s,t,c=paper)=>`<text text-anchor="middle" x="${x}" y="${y}" font-size="${s}" fill="${c}" font-weight="bold" font-family="Georgia,serif">${t}</text>`
const path=(d,c)=>`<path d="${d}" fill="${c}"/>`
const svg=(alt,body,view='0 0 480 244')=>`<svg style="stroke:none;height:auto;width:100%" role="img" aria-label="${alt}" viewBox="${view}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`
function lantern(x,y,size,c=paper){
 return `<g transform="translate(${x} ${y}) scale(${size})">`+rect(-2,-51,4,28,ink)+dot(0,-51,6,'#f8b542')+
 dot(0,0,34,ink)+dot(0,0,31,c)+rect(-25,-19,50,38,ink,16)+
 [-1,1].map(k=>dot(k*32,2,7,rust)+rect(k*9-3,-8,6,16,paper,3)).join('')+'</g>'
}
function trees(n,start,y,h,c){
 return repeat(n,i=>{
  const x=start+i*19,H=h*(.65+.4*Math.sin(i*13.2))
  return path(`M${x-24} ${y}l24 -${H} 24 ${H}Z`,c)
 })
}
export function souvenir(item){
 return svg(item.name,rect(0,0,480,244,'#e9ce99')+repeat(16,i=>rect(0,i*17,480,1,'#ddbe8a'))+
  '<ellipse cx="240" cy="205" rx="93" ry="10" fill="#bb9363"/>'+lantern(240,131,2.14,item.color)+
  (item.year===1976?'<circle cx="240" cy="131" r="60" fill="none" stroke="#fee8ba" stroke-width="2" stroke-dasharray="5 5"/>':rect(180,199,120,9,'#915638')))
}
export function print(id,page=0){
 if(id==='box')return svg('Lantern Loops cereal box',rect(0,0,480,244,'#edac38')+
  repeat(65,i=>dot(i*137%480,i*47%244,13,rust)+dot(i*137%480,i*47%244,6,'#edac38'))+
  rect(23,14,434,67,ink,10)+label(240,59,39,'LANTERN LOOPS')+lantern(240,166,1.55)+label(398,223,15,'NET WT 12 OZ',ink))
 if(id==='poster'||id==='inn'){
  const motel=id==='inn'
  return svg(motel?'Motor inn postcard':'Ferry safety poster',rect(0,0,480,244,motel?'#993f2f':'#307776')+
   dot(369,102,55,'#f6b541')+path('M0 164L85 97L143 148L241 115L356 165H480V244H0',ink)+
   rect(302,101,24,71,paper)+rect(298,124,32,17,rust)+rect(294,94,40,8,ink)+
   label(240,37,26,motel?'LITTLE LANTERN MOTOR INN':'LONGWATER MARINE HIGHWAY')+
   lantern(148,127,1.38)+(motel?rect(111,61,74,28,ink,6)+rect(104,84,87,6,'#f6b541')+
    rect(201,135,59,42,'#b37749',5)+rect(216,124,25,11,ink):'')+
   label(240,214,19,motel?'VACANCY   •   ROUTE 1   •   PORT ELLIS':'He’s been guiding us home for generations.'))
 }
 if(id==='visitor')return svg('A three-month register with an antenna in the margin',rect(0,0,480,244,'#ead7ae')+
  repeat(3,i=>label(77,55+i*71,17,['JAN','FEB','MAR'][i],ink)+
   repeat(14,j=>rect(109+j*15,40+i*71,1,32,'#988568')+((j+2*i)%4?path('M'+(111+j*15)+' '+(54+i*71)+'l5 6 6 -14 -6 9Z',ink):'')))+
   '<g fill="none" stroke="#604e3e" stroke-width="3"><circle cx="394" cy="110" r="41"/><path d="M394 70l-4 -28M381 102l1 16M408 101v18M354 105h-12v14h12M435 106h11v13h-11"/></g>')
 if(id==='drawing')return svg('Crayon sketch of a round visitor above a skiff',rect(0,0,480,244,'#ead7ae')+
  repeat(7,i=>rect(0,32*i,480,1,'#c4bbb0'))+
  '<g fill="none" stroke-linejoin="round" stroke-width="5" stroke="#3c665d"><path d="M0 187l96 5 85 -9 97 8 106 -9 100 6M97 142l44 42h96l43 -44 -183 2M174 141l7 -44 17 43M173 117l-31 22m40 -21 40 4M288 62q31 -37 67 -1t-1 64q-30 22 -65 0t-1 -63M319 44l6 -32M309 81v17m24 -15v15"/><circle cx="182" cy="84" r="13"/></g>'+label(411,50,22,'Moon?','#47698b')+path('M370 57l81 -35 -72 37',rust))
 if(id==='book'){
  const n=page
  return svg('The light at the pithead, page '+(n+1),rect(0,0,480,244,'#e5bb84')+dot(335,67,38,paper)+
   trees(29,-15,212,145,'#62857a')+path('M155 220L181 69H293L324 220H306L282 82H194L171 220',ink)+
   rect(171,43,132,36,ink)+label(237,67,20,'No. 2')+
   (n<2?repeat(4,i=>dot(80+i*41,151,10,ink)+rect(68+i*41,161,24,54,ink,6)+dot(81+i*41,142,4,paper)):
    n===2?path('M30 174H266L227 213H64Z',rust)+rect(107,140,82,34,ink):trees(n===3?11:25,0,220,n===3?118:235,'#254849'))+
   rect(0,212,480,32,ink)+lantern(336,167,.68,n===5?'#ffcc58':paper))
 }
 return ''
}
export function christmas(zoom){
 return svg('Broadway at Christmas. The glass behind the tree reflects two points of light.',
  rect(0,0,480,244,'#c4ac86')+rect(0,20,480,187,'#6f5841')+label(240,49,23,'PIKE   •   PHOTOGRAPHIC SUPPLIES','#e2c9a2')+
  repeat(5,i=>rect(13+93*i,64,81,118,'#312e28')+rect(52+93*i,64,3,118,'#917b61')+
   path(`M${15+93*i} 146l78 -56v11l-78 51`,'#494136'))+
  dot(330,112,2,'#ffe5a9')+dot(339,112,2,'#ffe5a9')+
  path('M230 29L160 157H184L139 218H320L275 157H301Z','#303226')+
  repeat(28,i=>dot(230+Math.sin(i*7)*i*2,62+5*i,3,'#e3c998'))+
  repeat(12,i=>{const x=i<6?18+i*29:314+(i-6)*29,y=160+Math.sin(i*3.5)*13
   return rect(x-13,y+12,26,78,i%2?'#423834':'#88715d',8)+dot(x,y,12,'#b18c68')+rect(x-14,y-11,28,6,'#362d24')})+
  repeat(180,i=>dot(i*73%480,i*113%244,.75,'#e4c99a')),zoom?'291 79 89 55':undefined)
}

// One frame per twelfth of a second. Scrubbing never depends on playback speed.
export function frame(id,f){
 const lake=id==='lake'||id==='survey',u=f/144
 const sky=id==='storm'?'#84929b':lake?'#c7d1b2':'#94c9c0'
 let h=rect(0,0,480,244,sky)+dot(350,55,30,'#ffe7a0')+
  path('M0 113L70 30L139 94L202 50L269 97L347 39L480 121V177H0','#628584')+
  trees(28,-12,145,75,'#325854')+rect(0,145,480,99,'#387d85')+
  repeat(25,i=>rect((i*97+u*29)%480-12,149+i*37%91,31,2,'#92b7a7'))
 if(lake){
  h+=trees(7,-20,185,198,'#233f39')+trees(8,357,191,187,'#233f39')+
   path('M0 180Q181 155 315 201L480 173V244H0','#93885a')
  if(id==='survey'||f>=86&&f<=92)h+=lantern(392+(f-89)*2,120,.26)
  h+=rect(363,0,17,180,'#493f33')+rect(405,0,20,192,'#493f33')
  if(id==='lake'){
   h+=path('M31 204L119 96L186 204Z','#dc914d')+path('M83 204L119 117L143 204Z',ink)
   for(let i=0;i<3;i++){
    const x=204+i*59+9*Math.sin(u*7+i),y=157+i%2*18
    h+=dot(x,y,10,'#be895e')+rect(x-12,y+9,24,35,[rust,ink,paper][i],6)+rect(x-9,y+43,6,17,ink)+rect(x+3,y+43,6,17,ink)
   }
  }
  h+=repeat(18,i=>dot((i*73+f*47)%480,(i*31+f*13)%244,1,'#f9eac7'))
 }else{
  const a=Math.min(1,Math.max(0,(u-.22)*1.68)),x=62+a*297,y=132+6*Math.sin(u*26)
  h+=rect(403,66,32,104,paper)+rect(403,95,32,25,rust)+rect(396,64,46,10,ink)+dot(419,55,9,'#ffd360')
  h+=lantern(x,y-39,.67)
  if(id==='seal')h+=dot(x-41,y+42,16,ink)+dot(x-36,y+38,3,paper)+rect(x-99,y+48,66,20,ink,10)
  else if(id==='bird')h+=`<path d="M${x-64} ${y}q14 ${22*Math.sin(u*70)} 25 0q14 ${22*Math.sin(u*70)} 25 0" stroke="white" stroke-width="5" fill="none"/>`
  else h+=path(`M${x-95} ${y+18}h95l-16 23h-65Z`,rust)+rect(x-68,y,33,24,paper)+repeat(14,i=>rect((i*93+u*220)%590-110,i*37%220,113,9,'#ffffff50',5))
  h+=rect(0,209,480,35,ink)+label(240,233,17,[
   {bird:'A gull had lost the wind.',seal:'The tide went out without the pup.',storm:'The fog swallowed the mail boat.'}[id],
   'Two whistles. A pause. Two more.',
   {bird:'At the light, a nest on the sill.',seal:'Two whiskered noses met at the rocks.',storm:'Eleven letters made it home.'}[id]
  ][u<.3?0:u<.72?1:2])
 }
 return svg(lake?'North fork and the eastern tree line':'Lantern leads the way to the light',h)
}
