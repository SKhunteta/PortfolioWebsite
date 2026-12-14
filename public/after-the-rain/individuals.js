// Residents without addresses. A territory can outlast its occupant. Identity,
// markings and brood are functions of *civic* time, even in a season preview.
// Field Book photographs keep the old id after a succession at the same site.
import {dateOf} from './calendar.js'
import {season} from './seasons.js'

const {sin,cos,PI,hypot,abs,atan2,floor,max,min}=Math
const animals={
 crow:['Arthur’s crow','Quay crow','white wing feather',3,14],
 dipper:['Red Bridge dipper','Millrace dipper','silver cheek',1,7],
 toad:['Old Button','Barn toad','triangle of ochre bumps',5,13],
 otter:['Net Loft otter','Pier otter','cream whisker patch',3,12],
 bear:['Marmalade','Berry field bear','honey-coloured ear',6,25]
}
function resident(key,year){
 const [first,later,mark,start,span]=animals[key]
 const years=year-2042+start,index=floor(years/span),age=years%span
 const side=index%2?-1:1
 return {key,age,index,side,id:'wild-'+key+'-'+index,
  name:index?later+' · '+(year-age):first,mark:mark[0].toUpperCase()+mark.slice(1)+' on the '+(side===1?'right':'left')}
}
const local=[['crow'],[],['bear','toad'],[],['dipper','bear'],[],['otter'],[]]
function sites(s,d,t,neighbors){
 const list=local[d]
 if(!list?.length)return []
 const out=[],year=dateOf(s.day).getUTCFullYear(),{month}=season(s)
 for(const key of list){
  const a=resident(key,year)
  // Adults arriving from outside the Sound replace the previous occupant
  // only after an empty season. Never quietly rename last year's animal.
  if(a.index&&!a.age)continue
  function site(x,y,z,yaw,radius,place,story,view,phase='home'){
   out.push({...a,x,y,z,yaw,radius,place,story,view,phase})
  }
  if(key==='crow'){
   // West Promenade to the clock. The bird trails Arthur along the sea
   // rail, with a short flutter between posts when he changes direction.
   const arthur=neighbors?.find(n=>n.id===s.people?.cast?.[5]&&abs(n.x+59)<4&&n.z>=-7&&n.z<=13)
   const atClock=s.minute>=1020||s.minute<560
   const goal=arthur?arthur.z:atClock?-6:12
   const z=min(11.76,goal-.62)+.38*sin(t*.94),lift=max(0,cos(t*.94))**6
   const x=-65.35
   site(x,1.09+.28*lift,z,PI*.5+.44*sin(t*2),8,'Promenade rail',
    arthur?'Arthur pauses to count. The white feather follows him from post to post.':'One wing catches the light even in a downpour.',
    [-64.46,min(11.76,goal-.62)+1.9,-.44,-.23],arthur?'company':'rail')
  }else if(key==='dipper'){
   // A wet stone at the west end of the downstream face of Red Bridge.
   const dive=max(0,sin(.55*t))**3
   a.dive=dive
   site(34.1,-.045-.59*dive,8.45-.43*dive,1.12+.73*sin(2*t),6,'Red Bridge',
    month===12||month<=2?'A clear song over the millrace in winter. The singer walks into the water.':'A bow on the rock. Then a walk along the bed of the millrace.',
    [34.1,10.69,0,-.64],month===12||month<=2?'song':'rock')
  }else if(key==='toad'){
   if(month<4||month>10)continue
   const hop=max(0,sin(1.65*t))**8
   site(28.6,.035+hop*.075,-1.75+.22*sin(t*.83),-.95+.67*cos(t*.83),3,'Barn No. 4',
    'Three little points on the back. Compare their spacing with the earliest photograph.',
    [28.6,.12,0,-.7])
  }else if(key==='otter'){
   const turn=sin(t*.38)
   site(-66+1.7*turn,.056,47.35,PI*.5+PI*(1-Math.tanh(5*cos(t*.38)))/2,8,'Fishing pier',
    'A slick track along the planks, a pause to sniff the piling and the same route back.',
    [-66,44.4,PI,-.45])
  }else{
   if(month<4||month>10)continue
   const fishing=month===7||month===8
   if(d!==(fishing?4:2))continue
   a.cubs=a.age>=7&&(a.age-7)%4===0
   const story=a.cubs?'Two cubs stay close to her shoulder. ':a.age<5?'Still growing. ':''
   if(fishing)site(-129.8,-1.765,44,-1.25+.22*sin(.74*t),19,'West Fork',
    story+'Watching for silver in the shallows.',[-126.8,43.9,-PI/2,-.72],'river')
   else site(75,-.03,-32.7,1.2+.7*sin(.41*t),21,'East Field',
    story+(month>=9?'Blue pulp on her muzzle. She takes the same row every autumn.':'Her nose turns the wet sod back like a page.'),
    [75,-20,0,-.08],month>=9?'fruit':'spring')
  }
 }
 return out
}

export function observations(s,d,pos,t,neighbors){
 const seen=[]
 for(const a of sites(s,d,t,neighbors)){
  if(hypot(a.x-pos.x,a.z-pos.z)>a.radius||abs((pos.y??1.67)-a.y)>4||a.dive>.53)continue
  seen.push({id:a.id,kind:['dipper','crow'].includes(a.key)?'bird':'animal',
   title:a.name,text:a.mark+'. '+a.story+' Estimated age '+a.age+'.',
   x:a.x,z:a.z,phase:a.phase+'-'+a.age})
 }
 return seen
}
export function panel(s,d,btn,pos,t){
 const rows=sites(s,d,t).map(a=>btn('nature-individuals-'+a.key,a.place+' · '+a.name+(a.cubs?' with cubs':''),'action'))
 if(d===2&&!rows.length&&![7,8].includes(season(s).month))rows.push('<p>The field is quiet. Look beside the barn in spring and check the berries in September.</p>')
 return rows.length?'<small>Faces Pip remembers</small>'+rows.join(''):''
}
export function action(s,d,key,api){
 const a=sites(s,d,api.t).find(a=>a.key===key)
 if(!a)return
 api.walkAt(...a.view)
 api.note(a.name+' · '+a.mark+'. '+a.story)
}

// Low-poly ovoids built once for both renderers. Each specimen faces +Z.
// The identifying detail is a separate mesh placed on the correct side.
export function kit({tri,end}){
 const models={},finish=()=>end(0,0,0,0,false)
 const dark=0x191c25,ivory=0xffedbb
 function egg(x,y,z,w,h,l,col){
  const ring=(r,i)=>[x+w*sin(r)*sin(i),y+h*cos(r),z+l*sin(r)*cos(i)]
  for(let j=0;j<4;j++)for(let i=0;i<7;i++){
   const a=i*2*PI/7,b=(i+1)*2*PI/7,u=j*PI/4,v=(j+1)*PI/4
   const p=ring(u,a),q=ring(v,a),r=ring(v,b),e=ring(u,b)
   const k=.83+.2*cos((u+v)*.5)+.065*sin(a)
   if(j!==3)tri(p,q,r,col,0,0,k)
   if(j)tri(p,r,e,col,0,0,k)
  }
 }
 for(const crow of [true,false]){
  const c=crow?0x282835:0x65717b,n=crow?1:.63
  const part=(x,y,z,w,h,l,color)=>egg(x*n,y*n,z*n,w*n,h*n,l*n,color)
  part(0,.173,0,.092,.103,.171,c)
  part(0,.274,.103,.084,.083,.09,c)
  part(0,.265,.215,.029,.027,.082,dark)
  part(0,.17,-.159,.063,.032,crow?.16:.081,dark)
  for(const k of [-1,1]){
   part(.065*k,.288,.147,.015,.014,.015,dark)
   part(.073*k,.294,.15,.006,.006,.006,ivory)
   part(.04*k,.064,0,.012,.069,.012,dark)
   part(.04*k,.012,.026,.018,.011,.059,dark)
   part(.067*k,.184,-.048,.045,.068,.14,crow?0x343b4b:0x535e67)
  }
  const body=finish()
  if(crow)part(0,.176,-.075,.017,.023,.079,ivory)
  else part(0,.259,.124,.013,.018,.022,0xcfd5ca)
  models[crow?'crow':'dipper']={body,mark:finish(),offset:(crow?.105:.076)*n}
 }
 egg(0,.04,0,.067,.048,.082,0x797344)
 egg(0,.054,.063,.063,.038,.048,0x8a8046)
 egg(0,.085,0,.004,.006,.064,ivory)
 for(const k of [-1,1]){
  egg(.052*k,.028,-.02,.032,.029,.05,0x656039)
  egg(.045*k,.019,.044,.017,.019,.044,0x918152)
  egg(.034*k,.083,.074,.017,.015,.015,0xc7a948)
  egg(.034*k,.085,.084,.012,.006,.008,dark)
 }
 const toad=finish()
 for(const [y,z] of [[.082,-.023],[.082,.021],[.086,0]])egg(z===0?0:.013,y,z,.009,.008,.008,0xf5c46c)
 models.toad={body:toad,mark:finish(),offset:.026}
 egg(0,.162,0,.133,.137,.359,0x664940)
 egg(0,.224,.255,.119,.147,.171,0x775444)
 egg(0,.32,.373,.121,.104,.126,0x68473a)
 egg(0,.31,.456,.098,.057,.075,0xb29572)
 egg(0,.335,.519,.036,.022,.02,dark)
 for(const k of [-1,1]){
  egg(.103*k,.368,.317,.028,.036,.026,0x553c32)
  egg(.076*k,.365,.455,.013,.016,.015,dark)
 }
 const otter=finish()
 egg(0,.317,.47,.025,.042,.052,ivory)
 const whiskers=finish()
 egg(0,.097,-.17,.071,.062,.225,0x4f3932)
 egg(0,.084,-.363,.044,.044,.135,0x4f3932)
 models.otter={body:otter,mark:whiskers,offset:.086,tail:finish()}
 egg(0,.071,0,.04,.075,.068,0x382e27)
 models.otter.paw=finish()
 for(const scale of [1,.48]){
  const part=(x,y,z,w,h,l,color)=>egg(x*scale,y*scale,z*scale,w*scale,h*scale,l*scale,color)
  part(0,.745,0,.412,.46,.769,0x815339)
  part(0,.925,.409,.368,.418,.432,0x93603a)
  for(const k of [-1,1])for(const j of [-1,1]){
   part(k*.223,.436,j*.451,.151,.436,.184,0x70492e)
   part(k*.223,.082,j*.451+.065,.14,.084,.215,0x54362b)
  }
  const body=finish()
  part(0,.88,.155,.298,.306,.367,0x805032)
  part(0,.792,.45,.189,.137,.204,0xc29864)
  part(0,.805,.619,.104,.073,.054,dark)
  for(const k of [-1,1]){
   part(.194*k,1.134,.142,.076,.105,.084,0x633b29)
   part(.167*k,.938,.421,.03,.027,.025,dark)
  }
  const head=finish()
  part(0,1.158,.157,.08,.092,.086,0xe2a455)
  models[scale===1?'bear':'cub']={body,head,mark:finish(),offset:.194*scale}
 }
 egg(0,-.37,0,.32,.343,.38,0x59655c)
 models.stone=finish()
 return models
}
export function draw({s,d,t,pos,models,push,neighbors}){
 for(const a of sites(s,d,t,neighbors)){
  const {x,y,z,yaw,key,side}=a
  const distance=hypot(pos.x-x,pos.z-z,pos.y-y)
  if(distance>a.radius*4)continue
  const m=models[key],dx=sin(yaw),dz=cos(yaw)
  if(key==='bear'){
   function bear(b,X,Z,n,i){
    push(b.body,X,y,Z,yaw)
    const turn=yaw+.26*sin(1.34*t+i),dip=n*(.17*cos(t*1.1+i)-.095)
    const u=X+.56*n*dx,v=Z+.56*n*dz
    push(b.head,u,y+dip,v,turn)
    if(!i)push(b.mark,u+b.offset*side*cos(turn),y+dip,v-b.offset*side*sin(turn),turn)
   }
   bear(m,x,z,1,0)
   if(a.cubs){
    bear(models.cub,x-.29,z-.72,.48,1)
    bear(models.cub,x-.29,z+.72,.48,2)
   }
   continue
  }
  let lift=0
  if(key==='dipper'){
   push(models.stone,34.1,0,8.45,0)
   lift=.028*(1+sin(t*7))*max(0,1-distance/7)
  }
  if(key==='otter'){
   push(m.tail,x-.256*dx,y,z-.256*dz,yaw+.36*sin(t*3))
   for(const k of [-1,1])for(const j of [-1,1]){
    const stride=sin(t*9)*k*j,along=j*.196+.059*stride
    push(m.paw,x+along*dx+.078*k*dz,y+.035*max(0,k*j*cos(9*t)),z+along*dz-.078*k*dx,yaw)
   }
  }
  push(m.body,x,y+lift,z,yaw)
  push(m.mark,x+m.offset*side*dz,y+lift,z-m.offset*side*dx,yaw)
 }
}
