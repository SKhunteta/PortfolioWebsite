// Storm history lives with rainLife so forecasts, clock changes and seasonal
// previews never manufacture work orders. Elapsed time is in simulation seconds.
export const duration=30
export const interval=40
export function jobs(d,width){
 const island=d>=6
 const x=island?-39:d?6.32:width+1.14,y=island?.018:d?.055:.033
 return [
  {x,y,z:island?15:19,kind:'crack',label:'Seal a cracked sidewalk'},
  {x:island?-37.6:d?-5.81:-width-.73,y,z:island?-18:-35,kind:'drain',label:'Clear a storm drain'},
  d===4?{x:40.5,y:.067,z:12,kind:'board',label:'Replace a plank on Red Bridge'}:
  island?{x:21,y:.049,z:0,kind:'board',label:'Replace a boardwalk plank'}:
  {x:-x,y,z:33,kind:'slab',label:'Reset a paving slab'}
 ]
}
export function age(s){
 const start=s.rainLife?.repairAt
 return s.sound?.view||s.weather===3||start==null?Infinity:s.seconds-start
}
export function schedule(s,town,width,now,preview){
 const elapsed=age(s)
 const demo=preview?.town===town&&preview.state===s&&now-preview.at<duration
 if(!demo&&elapsed>=interval*2+duration)return []
 return jobs(town,width).flatMap((job,i)=>{
  const time=demo&&preview.index===i?now-preview.at:elapsed-interval*i
  return time>=duration?[]:[{...job,time}]
 })
}
export function repairPanel(s,town,width,btn){
 const elapsed=age(s)
 const status=s.sound?.view?'Season preview · Storm response is on hold.':
  s.weather===3?'Heavy rain · Crews will emerge when the storm passes.':
  elapsed<interval*2+duration?'Repairs underway · Machines are working through the route.':'All hatches closed · Waiting for the next storm.'
 return '<small>Public works</small><h2>Storm repairs</h2><p>'+status+'</p>'+
  '<p>After a downpour, small machines emerge from service hatches. Watch for amber lights at the curb. Repairs are automatic and free.</p>'+
  jobs(town,width).map((j,i)=>btn('repair-'+i,j.label,'action')).join('')+
  '<p>Each visit shows a 30-second demonstration on this street. Your weather and clock settings stay the same.</p>'
}
export function repairKit({box,end}){
 const steel=0x29363a,iron=0x56696d,amber=0xffb742
 const finish=()=>end(0,0,0,0,false)
 const kit={}
 box(0,.007,0,.82,.014,.9,steel)
 for(const k of [-1,1])box(k*.427,.013,0,.048,.026,.98,iron)
 kit.well=finish()
 box(0,.023,0,.806,.024,.9,iron)
 for(let i=-3;i<=3;i++)box(0,.039,i*.11,.67,.009,.035,steel)
 for(const k of [-1,1])box(k*.37,.04,0,.035,.012,.8,amber)
 kit.cover=finish()
 // Split the vehicle from its lamp and moving tool. No new meshes per frame.
 box(0,.165,0,.48,.22,.55,0xbe672d)
 box(0,.29,-.06,.44,.12,.36,0xe8b355)
 box(0,.35,-.06,.27,.045,.27,iron)
 for(const k of [-1,1]){
  box(k*.254,.106,0,.105,.19,.53,steel)
  for(let i=-2;i<=2;i++)box(k*.254,.109,i*.105,.118,.211,.032,iron)
  box(k*.137,.23,.283,.084,.054,.025,0xfbf5c4,1)
  box(k*.152,.17,.34,.044,.057,.21,iron)
 }
 box(0,.17,.43,.7,.053,.053,steel)
 box(0,.41,-.09,.042,.13,.042,steel)
 kit.body=finish()
 box(0,.501,-.09,.087,.095,.087,amber,1)
 kit.lamp=finish()
 box(0,.106,0,.06,.144,.06,0xdec79a)
 box(0,.041,0,.11,.053,.11,iron)
 kit.tool=finish()
 box(0,.018,0,.08,.02,.08,0x79eef1,1)
 kit.arc=finish()
 box(0,.008,0,.42,.016,.42,steel)
 for(let i=-2;i<=2;i++)box(i*.08,.024,0,.042,.025,.4,iron)
 kit.grate=finish()
 for(let i=0;i<3;i++)box((i-1)*.042,.047+i*.012,(i%2-.5)*.127,.08,.028,.12,i?0xad6f33:0x968138)
 kit.leaves=finish()
 for(const fixed of [false,true]){
  box(0,.009,0,.092,.018,.041,fixed?0x828786:0x262625)
  kit[fixed?'seal':'fracture']=finish()
  for(const board of [false,true]){
   const w=board?1.15:.57,d=board?.24:.58
   box(0,.014,0,w,.028,d,fixed?board?0xc69a69:0xb2aca0:0x625854)
   for(const k of [-1,1])box(k*(w/2-.08),.032,0,.035,.009,.035,iron)
   kit[(fixed?'new':'old')+(board?'board':'slab')]=finish()
  }
 }
 return kit
}
const unit=x=>Math.max(0,Math.min(1,x))
export function drawRepairs(list,pos,m,push){
 for(const {x,y,z,kind,time:a} of list){
  if(Math.hypot(x-pos.x,z-pos.z)>42)continue
  // Each crew slides its hatch back, rises, rolls to the job and returns.
  const open=unit(Math.min(a,30-a)/1.4),lift=unit((Math.min(a,30-a)-1.4)/2)
  const roll=unit((Math.min(a,30-a)-3.4)/3.6)
  const pass=unit((a-7)/15)
  // Wooden crossings run east-west. Keep the hatch and its sliding cover
  // along the deck, clear of the railings on both sides.
  const put=kind==='board'?
   (o,dx,dy,dz,angle=0)=>push(o,x+dz,y+dy,z-dx,angle+Math.PI/2):
   (o,dx,dy,dz,angle=0)=>push(o,x+dx,y+dy,z+dz,angle)
  put(m.well,0,0,-1.52)
  put(m.cover,0,0,-1.52-open*.94)
  if(kind==='crack'){
   for(let i=0;i<9;i++)put(i<pass*9?m.seal:m.fracture,(i-4)*.073,0,i%2*.037,i%2?.48:-.48)
  }else if(kind==='drain'){
   put(m.grate,0,0,0)
   for(let i=0;i<5;i++)if(pass<(i+1)/5)put(m.leaves,(i-2)*.074,0,.04*Math.sin(i),i)
  }else{
   const h=Math.max(0,1-Math.abs(pass-.5)*6)*.12
   put(m[(pass<.5?'old':'new')+kind],0,h,0,pass<.5?.12:0)
  }
  if(!lift)continue
  const dz=-1.52+roll*1.09,dy=(lift-1)*.54+.038*(1-roll)
  put(m.body,0,dy,dz)
  if(a%1.2<.78)put(m.lamp,0,dy,dz)
  const tool=pass>0&&pass<1
  const offset=tool?(kind==='crack'?.33:kind==='drain'?.2:.12)*(2*pass-1):0
  put(m.tool,offset,dy+(tool?.008*Math.sin(a*7):.06),dz+.43)
  if(tool&&a%.73<.47)put(m.arc,offset,.025,0)
 }
}
