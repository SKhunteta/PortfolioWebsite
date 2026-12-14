// Alderton Sound field stations. The different island floras in Carstensen,
// Armstrong & O'Clair (pp. 96, 112–113) suggested the paired plots at Cedar
// Walk. The experiment's growth periods and locations are fictional.
import {season} from './seasons.js'
import {tideOffset} from './tides.js'
import {ports} from './passage.js'
import {footprint,overlap} from './plots.js'
import {corridors} from './streetGrid.js'
import {plant,size} from './nursery.js'

const {PI,sin,cos,abs,hypot,min,max,floor}=Math
const plots={
 0:{x:-69.25,z:-21,view:[-64.87,-21,-PI/2,-.53],name:'Life on the seawall',kind:'animal',
  hint:'Look over the rail for ochre stars among the blue mussels. Try low tide.'},
 2:{x:36,z:-62,view:[36,-58,0,-.3],name:'The drowned furrow',kind:'insect',
  hint:'Between the berry rows, a field drain has become a little pond. Dragonflies patrol it on summer afternoons.'},
 3:{x:44.4,z:-7,view:[44.4,-4.2,0,-.36],name:'The orchard verge',kind:'insect',
  hint:'Watch the bumblebees from spring to late summer. Plant salmonberry, fireweed or lupine and watch them visit healthy flowers across town.'},
 4:{x:27,z:-125,view:[30,-122,-PI/4,-.28],name:'Lupines on the moraine',kind:'plant',
  hint:'In summer a drift of blue marks the old gravel ridge. Look uphill for the bare stones left by the glacier.'},
 5:{x:-77,z:-51,view:[-70.85,-51,-PI/2,-.13],name:'The sedge islands',kind:'bird',
  hint:'Scan the salt marsh in April, May, August and September for shorebirds turning together.'},
 6:{x:-55,z:-51.4,view:[-55,-45.6,0,-.61],name:'The floating forest',kind:'water',
  hint:'Look down from Lantern Walk. The little bulbs that hold the kelp up travel with every tide.'},
 7:{x:120,z:-108.6,view:[120,-104.8,0,-.24],name:'The missing willow',kind:'animal',
  hint:'Few predators reach this island. Watch black-tailed deer browse the low shoots beside Cedar Walk. Crouch to compare both plots.'}
}

export function restore(s){
 const date=s.habitats?.fence
 s.habitats={fence:Number.isSafeInteger(date)&&date>=0&&date<=s.day?date:null}
}
function shoots(s){
 const since=s.habitats?.fence
 if(since==null)return 0
 return s.day-since<90?1:s.day-since<365?2:3
}
// A house or road across a ditch really can erase the habitat in this save.
function paved(s,d){
 if(d!==2&&d!==3)return false
 const {x,z}=plots[d],box=[x,z,1.6,2.2]
 return s.region.plots[d].some(p=>!plant(p)&&overlap(box,footprint(p)))||
  corridors(d,s.region.grid?.[d]).some(b=>overlap(box,b))
}
const foraging=s=>s.minute>=480&&s.minute<1140&&s.weather<3
function stage(s,d){
 const m=season(s).month
 const snow=s.weather===4
 const summer=m>=6&&m<=8
 const insects=foraging(s)
 if(paved(s,d))return 'built'
 switch(d){
  case 0:return tideOffset(s,d)>.19?'flood':'exposed'
  case 2:return summer&&insects?'dragonfly':snow||m===12||m<3?'ice':'pond'
  case 3:return m>=4&&m<=8&&!snow?insects?'bee':'bloom':'seed'
  case 4:return summer&&!snow?'blue':snow||m<=3||m>=11?'snow':'leaf'
  case 5:return [4,5,8,9].includes(m)?'passage':m<4||m>=10?'straw':'marsh'
  case 6:return m>=5&&m<=10?'canopy':'drift'
  case 7:return summer?'upland':'deer'
 }
}
const stories={
 built:'The old survey mark falls inside a new project. I have kept the address in case the ground opens up again.',
 flood:'The water has climbed over the lower ledges. Only the highest mussels still show.',
 exposed:'Purple and orange stars in the gaps between the shells. A steel wall is a rocky shore to a mussel.',
 dragonfly:'The blue patrol doubles back again at the last sedge. Did the dragonflies grow up in this very ditch?',
 ice:'White ice between the rows. There may still be larvae hunting beneath it.',
 pond:'Dark water in the furrow. The beetles and dragonfly larvae have a whole summer lake here, barely wider than my arms.',
 bee:'A yellow back disappears into the flowers and returns dusted with pollen. The orchard depends on visits like this.',
 bloom:'No hum at the flowers just now. Try a brighter afternoon before the last petals drop.',
 seed:'Dry stems between the fruit trees. A place to look for the first bees next spring.',
 blue:'Blue spires on grey gravel. Lupines have partners in their root nodules that help bring nitrogen into this young soil.',
 snow:'A few low leaves among the stones, pressed nearly flat under the snow.',
 leaf:'Little fans of leaves on the gravel. Come back in summer for blue flowers.',
 passage:'At first a few dark marks, then a flash of white as the whole flock wheels over the sedge.',
 straw:'Dry blades still mark the edges of the marsh. How many miles away are the birds that fed here?',
 marsh:'The sedges trace the high ground between the tidal channels.',
 canopy:'The long blades lie in rows like combed hair. A fish could spend its first summer under this floating roof.',
 drift:'A few scattered floats mark the edge of last summer’s kelp bed.',
 deer:'The deer work along the browse line. Nearly every willow tip outside their reach is longer than the ones below.',
 upland:'Fewer animals here in summer. Fresh leaves higher on the mountain draw the deer uphill.'
}
const change=['',' A fence now separates two nearly identical patches.',' New shoots are reaching up inside the wire.',' A willow stands above its neighbours, a full year out of reach.']
export function observations(s,d,pos){
 const p=plots[d]
 if(!p||hypot(pos.x-p.x,pos.z-p.z)>8||pos.y>4)return []
 const k=stage(s,d),n=d===7?shoots(s):0
 return [{x:p.x,z:p.z,id:'habitat-'+d,title:p.name,kind:p.kind,phase:k+n,text:stories[k]+change[n]}]
}
export function panel(s,d,btn){
 const p=plots[d]
 if(!p)return ''
 const link=(key,label)=>btn('nature-habitats-'+key,label,'action')
 const built=paved(s,d)
 let h='<small>Local habitat · '+p.name+'</small><p>'+(built?stories.built:p.hint)+'</p>'
 if(!built)h+=link('visit','Visit '+p.name.toLowerCase())
 if(d===7){
  const n=shoots(s)
  h+='<details><summary>Try a deer fence experiment</summary><p>'+
   (n?'Day '+(s.day-s.habitats.fence+1)+'.'+change[n]:'Fence one square and leave its neighbour open.')+
   ' Compare after 90 days and one year on the city calendar.</p>'+
   (n?'':link('fence','Fence one willow plot · $2k'))+'</details>'
 }
 return h
}
export function action(s,d,key,api){
 const p=plots[d]
 if(!p||paved(s,d))return
 if(key==='visit'){
  api.walkAt(...p.view)
  api.note(p.hint)
 }
 if(key==='fence'&&d===7&&!shoots(s)){
  if(s.cash<2)return api.note('The wire and posts cost $2k.')
  s.cash-=2
  s.habitats={fence:s.day}
  api.note('Wire up at Cedar Walk. Compare the plots today, in 90 days and next year.')
  return true
 }
}

// Small reusable meshes. A patch shares one mesh across the length of the
// shore. Tiny visitors and the movable kelp canopy use their own transforms.
export function kit({box,tri,quad,ball,end}){
 const m={},finish=()=>end(0,0,0,0,false)
 const tau=PI*2
 function tuft(x,y,z,h,c){
  for(let i=0;i<13;i++){
   const a=i*2.4,u=cos(a),v=sin(a),r=h*(.11+i*.028)
   tri([x-.037*v,y,z+.037*u],[x+.037*v,y,z-.037*u],
    [x+r*u,y+h*(.7+.3*sin(7*i)),z+r*v],c,0,0,.74+.26*abs(u))
  }
 }
 for(const [key,color] of [['sedge',0x82944a],['straw',0xbb8847]]){
  for(let i=0;i<12;i++)tuft(.43*cos(8*i),0,.61*sin(5*i),.48+.27*abs(sin(i)),color)
  m[key]=finish()
 }
 for(const [key,color] of [['lupine',0x8087ff],['pink',0xef84aa],['leaf',0x667c40],['snow',0xe1edf0]]){
  for(let i=0;i<6;i++){
   const x=.36*sin(i*2.4),z=.37*cos(i*2.4),h=.47+.21*cos(i*7)
   tuft(x,0,z,.33,key==='snow'?0xd0dce3:0x50623b)
   if(key==='leaf'||key==='snow')continue
   box(x,h/2,z,.014,h,.014,0x556127)
   for(let j=0;j<9;j++){
    const a=j*2.4,l=.076-.005*j,y=h+j*.023
    tri([x-l,y,z],[x+l,y,z],[x+l*cos(a),y+.079,z+sin(a)*l],color,0,0,.89+.1*cos(a))
    tri([x,y,z-l],[x,y,z+l],[x+l*cos(a),y+.079,z+sin(a)*l],color,0,0,.89+.1*cos(a))
   }
  }
  m[key]=finish()
 }
 for(const [key,color,y] of [['pond',0x36555a,-.065],['ice',0xc1d5dd,-.064],['islet',0x736450,-.17]]){
  const corner=(a,r=1,h=y)=>[r*1.53*cos(a),h,r*2.13*sin(a)]
  for(let i=0;i<14;i++){
   const a=i*tau/14,b=(i+1)*tau/14
   tri([0,y,0],corner(a),corner(b),color)
   if(key==='islet')quad(corner(a),corner(b),corner(b,1.32,-.61),corner(a,1.32,-.61),0x554334)
  }
  m[key]=finish()
 }
 for(let k=0;k<2;k++){
  box(0,0,0,.019,.02,.159,0x3686a9)
  for(let i of [-1,1])for(let j of [-1,1])
   tri([0,0,.03],[i*.12,k*.042,j*.043],[i*.09,k*.036,j*.017+.026],0xcbebf3,9)
  m['fly'+k]=finish()
  ball(0,0,0,.052,.058,.086,0x251e15)
  box(0,.003,.007,.055,.057,.026,0xf5ba26,9)
  for(let i of [-1,1])tri([0,0,0],[i*.051,.018+.034*k,-.056],[i*.063,.021+.036*k,.008],0xf3ebe0,9)
  m['bee'+k]=finish()
  ball(0,0,0,.083,.091,.22,0xe8ddc6)
  for(let i of [-1,1])tri([0,0,-.08],[0,.04,.068],[i*.27,.26*k-.12,-.053],0x69625e)
  tri([0,.015,.16],[.019,.03,.05],[-.018,.03,.05],0x2f2928)
  m['bird'+k]=finish()
 }
 // Bull kelp stipe, float and long, slightly rolled blades.
 ball(0,0,0,.23,.19,.21,0xa88a43)
 for(let j=-3;j<=3;j++){
  const bend=u=>[j*.086*u+.07*sin(4*u),.017+.014*cos(u*6+j),u*.61]
  for(let i=0;i<4;i++){
   const [x,y,z]=bend(i),[u,v,w]=bend(i+1)
   quad([x-.07,y,z],[x+.07,y+.018,z],[u+.05,v+.029,w],[u-.05,v,w],j%2?0x72662b:0x596237)
  }
 }
 m.kelp=finish()
 ball(0,0,0,1.85,.96,2.44,0x53575c)
 for(let i=0;i<54;i++){
  const a=2.4*i,h=.21+.24*abs(sin(i)),r=Math.sqrt(1-(h/.48)**2)
  box(.86*r*cos(a),h,1.16*r*sin(a),.081,.125,.073,i%2?0x202437:0x35384c)
 }
 m.rock=finish()
 for(let j=0;j<2;j++){
  const point=i=>[sin(i*PI/5)*(i%2?.083:.267),0,cos(i*PI/5)*(i%2?.083:.267)]
  for(let i=0;i<10;i++)tri(point(i),point(i+1),[0,.09,0],j?0xc25a98:0xf88532)
  m['star'+j]=finish()
 }
 // White rump patch, dark tail, stocky chest and paired listening ears.
 for(let j=0;j<2;j++){
  const coat=0x936753
  ball(0,.68,0,.39,.52,.99,coat)
  ball(0,.73,-.375,.26,.22,.28,0xf6e4c2)
  box(0,.786,-.47,.065,.19,.087,0x3b291f)
  for(let k of [-1,1])for(let i of [-1,1]){
   box(i*.115,.29,k*.29,.06,.54,.067,0x664537)
   box(i*.115,.051,k*.29,.067,.091,.083,0x312824)
  }
  const y=j?1.03:.335
  ball(0,j?.86:.545,.385,.267,.49,.325,coat)
  ball(0,y,.586,.24,.26,.36,coat)
  ball(0,y-.056,.74,.157,.141,.19,0xb99b79)
  ball(0,y-.052,.832,.087,.082,.059,0x221d1b)
  for(let i of [-1,1]){
   ball(i*.105,y+.032,.643,.041,.049,.043,0x161616)
   ball(i*.097,y+.157,.48,.083,.21,.102,coat,0,-i*.54)
  }
  m['doe'+j]=finish()
 }
 for(const i of [-1,1]){
  for(const j of [-1,1])box(i*.83,.54,j*.83,.041,1.08,.041,0x786044)
  for(const y of [.22,.51,.81,1.07])box(i*.83,y,0,.013,.012,1.67,0x756f5e)
  for(const y of [.22,.51,.81,1.07])box(0,y,i*.83,1.67,.012,.013,0x756f5e)
 }
 m.fence=finish()
 for(let i=0;i<3;i++){
  const h=[.22,.57,1.28][i]
  box(0,h/2,0,.028,h,.028,0x816241)
  for(let j=0;j<12;j++){
   const y=h*(.3+.055*j),u=.34*cos(j*2.4),v=.34*sin(j*2.4)
   tri([0,y,0],[u+.06,y+h*.14,v],[u-.06,y+h*.26,v+.05],0x78844d)
  }
  m['willow'+i]=finish()
 }
 return m
}

export function draw({s,d,pos,t,models:m,push}){
 const p=plots[d]
 if(!p)return
 const {x,z}=p,near=hypot(x-pos.x,z-pos.z)
 if(d!==3&&near>85)return
 const k=stage(s,d),flap=floor(t*17)%2
 if(d===3){
  // A nectar garden away from the orchard can still support visitors.
  if(k==='bee'||(k==='built'&&season(s).month>=4&&season(s).month<=8&&foraging(s))){
   let left=8
   for(const q of s.region.plots[d]){
    if(!plant(q)||q.health<45||q.growth<45||![3,5,6].includes(q.species)||hypot(pos.x-q.x,pos.z-q.z)>10)continue
    push(m['bee'+flap],q.x+.28*cos(t),size(q)*.84+.15*sin(2*t),q.z+.28*sin(t),-t)
    if(!--left)break
   }
  }
  if(near>85)return
 }
 if(k==='built')return
 if(d===0){
  for(let i=-4;i<=4;i++){
   const a=x-.7*abs(sin(i*2)),b=z+i*1.61,y=i===-2?-1.33:-1.67-.23*abs(sin(i))
   push(m.rock,a,y,b,i)
   if(k==='exposed'&&y+.52>=ports[0].water+tideOffset(s,d))push(m['star'+abs(i%2)],a+.15,y+.52,b,i*.73)
  }
 }else if(d===2){
  push(m[k==='ice'?'ice':'pond'],x,0,z,0)
  for(let i=0;i<10;i++)push(m[k==='ice'?'straw':'sedge'],x+1.24*cos(i*.63),-.077,z+1.91*sin(i*.63),i)
  if(k==='dragonfly'&&near<20)for(let i=0;i<3;i++){
   const a=t*.87+i*2.1
   push(m['fly'+flap],x+.89*sin(a),.64+.16*sin(a*3),z+.57*cos(a*2),a)
  }
 }else if(d===3||d===4){
  const key=d===3?(k==='seed'?'straw':'pink'):k==='blue'?'lupine':k
  for(let i=0;i<10;i++){
   const a=x+sin(i*2)*.81,b=z+1.5*cos(i*3.7)
   push(m[key],a,d===3?-.066:.055,b,i)
   if(i%2===0&&k==='bee'&&near<14){
    push(m['bee'+flap],a+.24*sin(t+i),.72+.13*cos(t*2+i),b+.21*cos(t+i),i-t)
   }
  }
 }else if(d===5){
  for(let i=-3;i<=3;i++){
   const a=x+1.98*sin(i*9),b=z+i*2.8
   push(m.islet,a,0,b,i)
   for(let j=0;j<4;j++)push(m[k==='straw'?'straw':'sedge'],a+cos(i+j),-.18,b+sin(i+j),i+j+.12*sin(t*2+j))
  }
  if(k==='passage')for(let i=0;i<19;i++){
   const a=t*.47+.086*i
   push(m['bird'+floor(t*10+i*.3)%2],x-3+2*sin(a),1.96+sin(a*2)+.5*sin(i*5),z+6*cos(a)+.78*sin(i),PI/2+a)
  }
 }else if(d===6){
  const y=ports[d].water+tideOffset(s,d)
  for(let i=-8;i<=8;i++){
   if(k==='drift'&&i%3)continue
   push(m.kelp,x+.83*i,y+.034+.019*sin(i+t*2),z-1.35*sin(i*2),.84+.25*sin(t*.7+i*.4))
  }
 }else if(d===7){
  const n=shoots(s)
  if(n)push(m.fence,x,-.034,z)
  for(let i=-11;i<=8;i++)for(const j of [-1,1]){
   const tall=i===0&&n>1?n-1:0
   push(m['willow'+tall],x+i*1.38,-.034,z+j*.29+.08*cos(i),i)
  }
  const count=k==='deer'?4:1
  for(let i=0;i<count;i++){
   const a=x+[2,-2.1,-5,8][i],b=z+.68*sin(i*7)
   const ears=hypot(pos.x-a,pos.z-b)<3||cos(t*.81+2*i)>.54
   push(m[ears?'doe1':'doe0'],a,-.034,b,(i%2?-1:1)*1.41+.14*sin(t*.7+i))
  }
 }
}
