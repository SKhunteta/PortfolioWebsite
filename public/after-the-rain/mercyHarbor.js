import {restaurant} from './restaurants.js'
// Mercy Harbor • a working port on a very short shelf of level ground.
const {sin,cos,PI}=Math
const white=0xfff5de,metal=0x344754,ochre=0xd39254,green=0x235452,red=0x963a32,cedar=0xa26943,light=0xffcd78
const sides=[-1,1]

// Local +z is the entrance. Leave the nave and central aisle open from the street.
function sanctuary(a,site,i){
 const {box,quad,tri,flat,sign,wood,snow}=a
 const major=site.major,stone=site.name==='St. Agnes Catholic Church',w=major?6:4.4,d=major?7:5
 const stop=localBlock(a,site)
 stop(0,-d,w,.11)
 stop(0,-d+1.3,1.29,.43)
 for(const k of sides){
  stop(k*w,0,.11,d)
  stop(k*(w/2+.64),d,w/2-.56,.22)
 }
 const h=major?6.8:4.3,rise=major?4:2.45
 const siding=stone?0x93928d:[white,white,0xe2c282,0xcdd9d6,0xca604d,0x94aaaf][i%6]
 const roof=stone||i%3===2?red:i%3?green:metal
 const cladding=stone?a.concrete:0
 const cross=(x,y,z,s,c)=>{
  box(x,y,z,.15*s,1.86*s,.13*s,c)
  box(x,y+.34*s,z,1.05*s,.15*s,.13*s,c)
 }
 flat(0,.064,0,2*w,2*d,0x99603e,0,wood,4,3)
 flat(0,.071,0,1.52,2*d-.1,stone?red:green)
 box(0,h/2,-d,2*w,h,.22,siding,0,cladding)
 for(const k of sides){
  box(k*(w/2+.64),h/2,d,w-1.28,h,.22,siding,0,cladding)
  box(k*w,h/2,0,.22,h,2*d,siding,0,cladding)
  // Horizontal shiplap joints wrapping both ends of the hall.
  if(!stone)for(let y=.31;y<h;y+=.31){
   a.wall(k*(w/2+.64),y,d+.114,w-1.28,.022,0xaba691)
   quad([k*(w+.114),y,-d],[k*(w+.114),y,d],[k*(w+.114),y+.026,d],[k*(w+.114),y+.026,-d],0xa0977e)
  }
  const narrow=(x,u,v,top)=>{
   const p=(b,y)=>[x+b,y,d+.145]
   quad(p(-u,v),p(u,v),p(u,top),p(-u,top),metal)
   tri(p(-u,top),p(u,top),p(0,top+u),metal)
   for(const j of sides){
    const c=j===1?light:0x85b8ba
    box(x+j*u/2,(top+v)/2,d+.176,u-.07,top-v-.14,.044,c,2)
   }
   box(x,v,d+.21,2*u+.16,.09,.18,white)
   box(x,(top+v)/2,d+.237,2*u,.08,.04,metal)
  }
  narrow(k*(w-.96),.48,.79,2.07)
  if(major){
   narrow(k*2.46,.48,.79,2.07)
   narrow(k*3.66,.71,4,5.91)
  }
  for(const j of sides)box(k*w,h/2,j*d,.32,h,.32,white)
  for(const j of sides)tri([0,h+rise,j*d],[k*w,h,j*d],[0,h,j*d],siding)
  // Overhanging sheet-metal roof with narrow standing seams.
  const slope=(z,b)=>[k*(w+.6)*b,h+rise+.1-(rise+.34)*b,z]
  const e=d+.59
  quad(slope(-e,0),slope(e,0),slope(e,1),slope(-e,1),snow?0xe5edf1:roof)
  for(let z=-e;z<=e;z+=major?.79:1.5){
   const pt=b=>{const q=slope(z,b);q[1]+=.05;return q}
   quad(slope(z,0),pt(0),pt(1),slope(z,1),snow?0xabc0c7:metal)
  }
  box(k*(w+.6),h-.29,0,.18,.24,e*2,white)
  for(let j=-d+2;j<d;j+=2.35){
   // Colored glass in a pointed arch, visible from both sides of the wall.
   for(const face of [-.12,.12]){
    const p=(u,v)=>[k*(w+face),v,j+u],height=h*.67
    for(const pane of sides){
     const u=pane*.59,c=pane>0?0xf7b266:0x68aec0
     quad(p(.03*pane,1.3),p(u,1.3),p(u,height),p(.03*pane,height),c,2)
     tri(p(.03*pane,height),p(u,height),p(.03*pane,height+.69),0xef8566,2)
    }
   }
  }
  // Pew rows with space at the front and back.
  for(let j=-d+4;j<d-1.5;j+=1.45){
   const u=k*w/2
   stop(u,j,(w-1.85)/2,.27)
   box(u,.47,j,w-2.1,.14,.43,cedar)
   box(u,.69,j+.21,w-2.1,.64,.09,cedar)
   for(const b of sides)box(u+b*(w/2-1.01),.36,j,.12,.72,.55,metal)
  }
  box(k*1.28,1.2,d+.16,.16,2.4,.18,green)
 }
 box(0,1.2+h/2,d,2.56,h-2.4,.22,siding,0,cladding)
 box(0,2.46,d+.16,2.72,.17,.18,green)
 sign(0,3.12,d+.14,2*w-1,.87,site.name.toUpperCase(),'#193b40','#fff6d6',true)
 box(0,.62,-d+1.3,2.37,1.12,.78,cedar,0,wood)
 box(0,1.21,-d+1.3,2.58,.07,.86,white)
 cross(0,2.96,-d+.21,1.2,metal)
 if(!major){
  const u=i%2?-1.3:1.3,z=d-1.52
  box(u,h+rise-.6,z,1.43,2.69,1.43,siding)
  box(u,h+rise+.08,z,1.47,.7,1.47,metal)
  box(u,h+rise+.68,z,1.79,.2,1.79,roof)
  for(let j=0;j<4;j++){
   const pt=t=>[u+1.21*cos(t*PI/2+PI/4),h+rise+.77,z+1.21*sin(t*PI/2+PI/4)]
   tri(pt(j),pt(j+1),[u,h+rise+2.52,z],roof)
  }
  cross(u,h+rise+3.06,z,.68,white)
  return
 }
 // Rose window and a tall octagonal copper belfry. Seen bows-on from the ferry.
 const rose=(j,r)=>[r*cos(PI*j/8),6.4+r*sin(PI*j/8),d+.15]
 for(let j=0;j<16;j++){
  tri(rose(j,.34),rose(j+1,.34),rose(0,0),light,1)
  quad(rose(j,.39),rose(j+1,.39),rose(j+.96,1.38),rose(j+.04,1.38),[0xf6a064,0x59a3a9,0x9d6b97,0xf6d285][j%4],2)
  quad(rose(j,1.39),rose(j+1,1.39),rose(j+1,1.49),rose(j,1.49),metal)
 }
 const y=h+rise+3
 const point=(j,r,top)=>[r*cos(j*PI/4),top,d-2+r*sin(j*PI/4)]
 const spire=y+(stone?5:10)
 for(let j=0;j<8;j++){
  const plate=(u,v,r,c)=>quad(point(j,r,u),point(j+1,r,u),point(j+1,r,v),point(j,r,v),c,0,0,1,1,.83+.14*sin(j))
  plate(h+1,y,1.7,siding)
  plate(y-2.38,y-.54,1.72,metal)
  for(let k=0;k<4;k++)plate(y-2.28+.42*k,y-2.14+.42*k,1.85,white)
  plate(y-.21,y+.07,2.05,white)
  tri(point(j,2.06,y),point(j+1,2.06,y),point(0,0,spire),roof,0,0,.86+.14*sin(j))
 }
 cross(0,spire+1.04,d-2,1.42,light)
 if(stone)sign(0,4.15,d+.15,2.71,.66,'A.D.   1 8 9 7','#80312b','#ffe7b6',true)
}

// Both the walking map and the geometry are derived from the same doorways.
// A landing keeps the visitor on the public approach to each doorway.
const west=-PI/2,east=PI/2,north=PI
const sites=[]
function place(kind,name,cx,cz,angle,story,distance=12){
 sites.push({name,kind,cx,cz,angle,story,major:kind==='church'&&distance>12,x:cx+Math.round(sin(angle)*distance),z:cz+Math.round(cos(angle)*distance),yaw:-angle,pitch:kind==='church'?distance>12?.37:.24:.09})
}
place('church','Resurrection Baptist Church',105,0,west,'Fishermen watch for the white steeple over the cut. At Sunday lunch the deacons put all the extra chairs at the children’s table.',16)
place('church','St. Agnes Catholic Church',-40,32,west,'Built in 1897. The bell came north as ballast. In the choir loft its packing slip still marks the hymns for lost crews.',14)
place('church','Net Menders Chapel',-40,-80,west,'The chapel smells of tarred cotton. Two nets hang out back and both belong to the pastor.',14)
place('church','Mercy Lutheran',-18,78,north,'A coffee canister by the door holds grocery money for the winter layoff.')
place('church','Grace Fellowship',18,-78,0,'At Christmas the choir meets the last flight and sings to whoever gets off.')
place('church','New Hope Pentecostal',60,78,north,'In September the youth group fills the church freezer for the elders down on the pier.')
place('church','Harbor Friends Meeting',96,-78,0,'They hold an hour of silence here. At high tide you can hear the unloading bell.')
place('church','Mercy Community Church',96,78,north,'Most of the congregation gets a lift from somebody on the hospital shift.')
place('church','St. Peter Episcopal',60,-42,north,'Brass plaques on the pews bear the names of schooners.')
place('church','Shelter Cove Chapel',60,42,0,'The vestry has a wall of yearbook pictures. A circle marks each graduate who came back.')
place('church','Assembly of the Sound',96,42,0,'On a Sunday the last ones out sweep up the needles from everyone’s boots.')
place('bar','The Bent Nail',-40,-16,west,'Pool on Thursdays. Saturday karaoke starts with the same three deckhands singing the same song in three different keys.',14)
place('bar','Aft Watch',-18,16,east,'A crew can run a tab against its share of the season. The chalkboard used to be full.')
place('bar','The Chum Run',18,-18,0,'The Filipino cannery crew taught the bartender to make calamansi soda. The first batch went in an hour.',12)
place('bar','Low Water',60,18,north,'At the back table the retired captains sort photographs of boats the yard has scrapped.')
place('diner','The Last Supper',-40,16,west,'Open all night. The first shift at the plant eats breakfast beside the last shift at Mercy General.',14)
place('store','Mercy Harbor Trading Company',-40,-32,west,'Groceries, hardware and rain gear. The Wednesday boat brings the milk and half the town comes to unpack it.',14)
place('store','Main Street Foods',18,18,north,'The second grocer in town keeps a photograph of every winning salmon at the till.')
place('hospital','Mercy General',40,-42,north,'The regional hospital keeps two rooms for families waiting on the boat home. The windows look down on the crossing.',12)
place('school','Mercy Harbor School',40,42,0,'The graduating class had thirty-two students. Only eight have addresses in Mercy Harbor this fall.')
place('food','Mercy Fish & Ice',-40,80,west,'Three generations worked this line together. When the second line closed, volunteers took over the empty tables to pack food for Mercy General.',14)
place('fish','Seiners’ Cooperative',-40,-46,west,'Three generations put money into this shed. The youngest is at maritime college in Port Ellis.',14)
place('home','Cedar Steps',128,-60,west,'Most families up here own firearms. In autumn the steps are busy with neighbors carrying parcels of game down to the hospital. From the top you can see the ferry come around the point.',4)

const locals=[
 ['Dorothy Bell','Choir director','Sets out the music on Saturday before she heads to karaoke.'],
 ['Peter Salcedo','Cannery foreman','Checks the empty hooks on the second coat rack.'],
 ['Arlene Yee','Diner cook','Reserves the end booth for the night nurses.'],
 ['Esther Coyle','Pastor','Delivers hot lunches to the folks above Cedar Steps.'],
 ['Bea Santos','Nurse','Calls the dock office before discharging anyone from the islands.'],
 ['Luke Orr','Pilot','Leaves his boots beside the Trading Company stove.'],
 ['Nina Graves','Seine skipper','Marks the depth of every catch on the wheelhouse door.'],
 ['Benjamin Lee','Net mender','Runs an old spool of twine around his wrist while he talks.'],
 ['Rosie Hall','Bartender','Draws a fresh line under last year’s unpaid tabs.'],
 ['Lyle Mendoza','Fish packer','Has a new duet ready for every Saturday night.'],
 ['Hope Chan','Teacher','Keeps the forwarding addresses of five graduating classes.'],
 ['Nora Castor','Grocer','Saves the first carton of milk for the family upstairs.'],
 ['Ivan Wood','Deckhand','Books his autumn leave around hunting season.'],
 ['Amy Orr','School leaver','Has a one-way ticket to Alderton tucked in her wallet.'],
 ['Mae August','Fish buyer','Writes the daily price on the fogged glass at the co-op.'],
 ['Eli Black','Carpenter','Carries a spare plank to church in case the steps need work.'],
 ['Pat Wu','Ramp worker','Brings the mail down from the morning plane.'],
 ['Ross Fields','Ferry clerk','Looks for his daughter in the crowd at every landing.']
].map(([name,job,habit])=>({name,job,habit}))
const venues=sites.filter(s=>['bar','diner'].includes(s.kind)).map(({cx:x,cz:z,angle,kind,name},i)=>({
 room:{x,z,angle,w:12,d:10,sx:1,sz:1,y:.069},id:i+800,bar:kind==='bar',cafe:false,
 menus:kind==='bar'?[]:[{...restaurant('diner'),name}]
}))
const paths=[
 [122,-60,190,-60],[122,60,190,60],[146,-101,146,101],[177,-101,177,101],
 ...[-54,-6,6,72,84,122].map(x=>[x,-99,x,99]),
 ...[-66,-54,-6,6,54,66].map(z=>[-54,z,Math.abs(z)===6?92:122,z])
]
const rise=x=>Math.min(16,Math.max(x,0))*.45
const ground=x=>rise(x-128)+rise(x-159)
export const mercyHarbor={
 name:'Mercy Harbor',pop:1842,sites,locals,venues,paths,ground,
 description:'Eleven steeples, four bars and a single traffic light. The packing line is down to one shift. Hunting season fills the freezers. Each fall another class leaves for the mainland.'
}

// All public rooms use the same metres for render, pedestrian collision and visitors.
function localBlock({block},{cx,cz,angle}){
 const c=Math.round(cos(angle)),s=Math.round(sin(angle))
 return (x,z,w,d)=>block(cx+c*x+s*z,cz+c*z-s*x,Math.abs(c*w+s*d),Math.abs(c*d+s*w))
}
function room(a,site,i){
 const {box,sign,flat,pole,wall,table,wood}=a
 const {kind,name}=site,bar=kind==='bar',diner=kind==='diner',eat=bar||diner,store=kind==='store'
 const clinic=kind==='hospital',school=kind==='school',fish=kind==='fish'||kind==='food'
 const stop=localBlock(a,site)
 const paint=clinic?white:school?ochre:diner?0x568c90:fish?0xa8b6b9:[red,0x365972,green,0x985132][i%4]
 const width=clinic||school?8.8:6
 if(eat||store){
  // Open doorway and divided glass, tight against the timber awning.
  flat(0,.065,0,12,10,0xb87649,9,wood,4,4)
  box(0,1.9,-5,12,3.8,.16,paint,0,wood)
  stop(0,-5,6,.08)
  for(const s of sides){
   box(s*6,1.9,0,.15,3.8,10,paint,0,wood)
   box(s*3.54,.33,5,4.9,.66,.14,metal)
   wall(s*3.54,1.71,5,4.94,2.1,0x8babbb,4)
   for(let j=0;j<5;j++)box(s*(1.1+j*1.21),1.7,5,.086,3.4,.15,white)
   box(s*3.54,2.53,5,4.93,.073,.17,white)
   stop(s*6,0,.08,5)
   stop(s*3.54,5,2.45,.08)
   if(eat){
    table(s*3.3,2.6,1,true)
    stop(s*3.3,2.6,1.08,.51)
    box(s*3.3,3.27,2.6,.041,.84,.041,metal)
    pole(s*3.3,2.84,2.6,.69,.12,light,1)
   }else{
    for(const u of [2.15,4.76]){
     box(u*s,.93,0,.86,1.82,6.4,metal)
     stop(u*s,0,.43,3.2)
     for(const y of [.5,1.06,1.61])for(let j=0;j<7;j++)
      box(u*s,y,.89*(j-3),.95,.45,.81,[white,ochre,red,green][(j+Math.floor(y*3))%4])
    }
   }
  }
  if(eat){
   box(0,.6,-1.62,6.9,1.14,.83,metal)
   box(0,1.19,-1.62,7.1,.09,.88,cedar,0,wood)
   stop(0,-1.62,3.55,.44)
   for(const h of [1.25,1.95]){
    box(0,h,-4.71,7,.08,.5,white)
    for(let j=-10;j<=10;j++)box(.32*j,h+.23,-4.59,.17,.39,.17,j%3?green:ochre)
   }
   sign(0,2.92,-4.88,7,.67,diner?'HOT  COFFEE   •   ALL  NIGHT':name==='The Bent Nail'?'KARAOKE   /   SAT  8 PM':'TODAY’S   CATCH','#502526','#ffe4bc')
   if(bar){
    // Felt, rail, pockets and the first break.
    box(-4.57,.46,-2.3,1.46,.91,2.63,cedar,0,wood)
    flat(-4.57,.93,-2.3,1.32,2.47,0x1b7757)
    stop(-4.57,-2.3,.73,1.32)
    for(const k of sides)for(const j of [-1,0,1])pole(-4.57+k*.61,.939,-2.3+j*1.2,.118,.024,metal)
    for(let j=0;j<9;j++)a.ball(-4.56+.4*sin(17*j),.975,-2.25+cos(j*3),.086,.086,.086,[white,red,ochre][j%3])
    pole(4.65,.78,-2.28,.04,1.56,metal)
    pole(4.65,1.57,-2.28,.104,.26,metal,0,.88)
    box(4.65,.4,-3.8,.78,.8,.57,metal)
   }else{
    for(let j=-3;j<=3;j++)for(let k=-1;k<=1;k++)flat(j*.66,.073,k*.66,.66,.66,(j+k)%2?metal:white)
   }
  }
 }else{
  const h=clinic?10.1:school?6.94:5.45
  box(0,(h+3.4)/2,0,width*2,h-3.4,10,paint,0,fish?wood:a.concrete)
  box(0,1.71,-5,2*width,3.42,.19,paint)
  flat(0,.06,0,2*width,10,clinic?0xcddbd1:cedar,0,fish?a.concrete:wood,5,4)
  stop(0,-5,width,.1)
  for(const k of sides){
   const u=(width+1.05)*.5
   box(k*width,1.71,0,.18,3.42,10,paint)
   box(k*u,1.71,5,width-1.05,3.42,.16,paint)
   stop(k*width,0,.09,5)
   stop(k*u,5,u-1.05,.11)
   box(2.5*k,3.26,0,2.07,.07,.28,light,1)
  }
  box(0,3.07,5,2.2,.73,.16,paint)
  for(let u=2;u<width;u+=2)for(const s of sides){
   for(let y=1.61;y<h;y+=3.4){
    box(u*s,y,5.05,1.76,1.81,.15,metal)
    box(u*s,y,5.16,1.54,1.59,.05,light,2)
    box(u*s,y,5.21,.075,1.62,.06,white)
   }
  }
  if(clinic){
   sign(0,2.19,-4.87,5.8,.77,'EMERGENCY   /   ADMISSIONS','#25404e','#fff4d9')
   box(0,.6,-2.96,6.13,1.14,.82,green)
   box(0,1.19,-2.96,6.27,.13,.95,white)
   stop(0,-2.96,3.14,.48)
   for(const k of sides){
    box(2*k,1.59,-2.96,.86,.55,.1,metal)
    box(2*k,1.36,-2.96,.078,.25,.08,metal)
    for(let j=-2;j<3;j+=2){
     a.bench(k*5.34,j)
     stop(k*5.34,j+.2,1.1,.34)
    }
   }
   box(0,8.4,5.13,.68,2.59,.21,red)
   box(0,8.4,5.13,2.59,.68,.21,red)
  }
  if(school){
   sign(0,1.94,-4.87,8.2,1.2,'WELCOME  HOME   •   CLASS  OF  2042','#22594a','#ffecc3')
   for(const k of sides)for(const x of [2.6,5.8])for(const z of [-2,0,2]){
    box(k*x,.76,z,1.46,.12,.79,cedar)
    box(k*x,.86,z,.45,.08,.37,white)
    box(k*x,.42,z,.19,.84,.43,metal)
    box(k*x,.29,z+.66,.59,.48,.5,green)
    stop(k*x,z+.22,.73,.7)
   }
  }
  if(fish){
   sign(0,2.28,-4.89,5.2,.77,name==='Mercy Fish & Ice'?'LINE  2   /   CLOSED':'MEMBERS   •   1934','#274051','#ffeccc')
   for(const k of sides){
    box(k*3,.55,0,1.66,.98,6.5,metal)
    box(k*3,1.07,0,1.8,.12,6.5,0xdedbcf)
    for(let j=-3;j<4;j++){
     box(k*3,1.19,j*.91,1.45,.18,.79,0x82979e)
     if(k<0)a.ball(k*3,1.32,j*.91,1.14,.19,.26,0xf2a183)
    }
    stop(k*3,0,.9,3.25)
   }
   for(const k of sides)for(let j=0;j<3;j++){
    box(k*3,.38+.74*j,5.87,2.13,.7,1.17,0x738f9c)
    box(k*3,.67+.74*j,5.87,2.2,.08,1.25,white)
   }
   for(const k of sides)stop(k*3,5.87,1.1,.62)
  }
 }
 // Upstairs rooms above the older fronts, with whale-oil blue sash frames.
 if(store||eat){
  const upstairs=bar||store
  for(const side of sides){
   stop(side*5.79,6.76,.085,.085)
   for(let j=-3;j<=3;j+=3){
    const x=side*6.11
    box(x,1.66,j,.11,1.94,1.64,white)
    box(x+side*.09,1.66,j,.11,1.79,1.49,light,2)
    box(x+side*.16,1.95,j,.08,.07,1.58,metal)
   }
   box(side*5.79,1.56,6.76,.15,3.12,.15,metal)
  }
  if(upstairs){
   box(0,5.63,0,11.99,3.52,10,paint)
   for(let j=-2;j<=2;j++){
    const x=j*2.28
    box(x,5.62,5.05,1.49,1.97,.12,white)
    box(x,5.62,5.15,1.35,1.79,.1,j%2?light:metal,j%2?2:0)
    box(x,5.9,5.21,1.43,.07,.07,white)
   }
   box(0,7.38,0,12.53,.26,10.59,metal)
   box(2,7.95,-3.1,1.3,.99,1.5,0x8a999a)
   for(let j=0;j<5;j++)box(2,7.63+j*.143,-2.31,1.13,.05,.1,metal)
  }
  if(diner){
   box(0,4.16,0,12.64,.19,10.61,red)
   sign(0,4.86,5.05,4.2,1.26,'OPEN   24 HRS','#c93126','#fff5bd')
   for(const k of sides)box(k*1.98,4.86,4.95,.1,1.48,.16,metal)
  }
 }
 const top=clinic?10.1:school?6.94:fish?5.45:3.87
 box(0,top,0,width*2+.55,.22,10.6,metal)
 box(0,3.09,5.77,width*2+.44,.14,2.27,metal)
 box(0,2.98,6.32,10,.044,.061,light,1)
 box(0,3.78,5.23,width*2,.98,.28,paint)
 sign(0,3.78,5.39,2*width-.42,.92,name.toUpperCase(),diner?'#832b25':'#19373e','#ffddb0',bar)
}

// The two flights rise 7.2 m each. The adjoining slopes are passable too.
function terraces(a){
 const {box,quad,tri,flat,end,tree,wood,snow,concrete,rand,facade,block}=a
 const moss=snow?0xdfebf1:0x61765c
 for(const x of [128,159]){
  const y=ground(x)
  quad([x,y-.055,-108],[x+16,y+7.145,-108],[x+16,y+7.145,148],[x,y-.055,148],moss,0,concrete,4,42)
  const width=x===128?15:25
  flat(x+16+width/2,y+7.145,20,width,256,moss,0,concrete,4,42)
  for(const z of [-60,0,60]){
   for(let n=0;n<40;n++){
    const u=x+n*.4+.2,h=y+.18*(n+1)
    box(u,h-.09,z,.401,.18,3.2,cedar,0,wood)
    if(n%5===0)for(const k of sides)box(u,h+.48,z+k*1.5,.11,1.04,.11,metal)
   }
   for(const k of sides){
    const p=(u,h)=>[x+u,ground(x+u)+h,z+k*1.5]
    quad(p(0,1.04),p(16,1.04),p(16,1.16),p(0,1.16),metal)
    block(x+8,z+k*1.5,8,.05)
   }
   flat(x+16+width/2,y+7.21,z,width,3.2,cedar,0,wood,width*.5,2)
   end()
  }
  flat(x+18,y+7.212,0,2.6,203,0xc99562,0,wood,2,56)
  // Cabins above the sea, on exposed piers with broad tin roofs.
  for(let n=-5;n<=5;n++){
   if(n%3===0)continue
   const u=x+25,v=n*19+rand()*2
   const tint=[red,ochre,green,0x789bae,white][Math.abs(n*7+x)%5]
   facade(u,v,west,()=>{
    const b=y+7.2
    for(const k of sides)for(const j of sides)box(k*3.3,b+.41,j*3,.23,.91,.23,metal)
    box(0,b+2.61,0,7.8,3.68,7.23,tint,0,wood)
    box(0,b+.81,4.07,8,.24,1.33,cedar)
    for(let j=0;j<5;j++)box(0,b+.081+j*.17,6.52-.4*j,1.56,.17,.41,cedar)
    box(0,b+1.95,3.66,1.23,2.12,.12,metal)
    for(const k of sides){
     box(2.25*k,b+2.38,3.67,1.94,1.64,.14,white)
     box(2.25*k,b+2.38,3.79,1.73,1.41,.07,light,2)
     box(2.25*k,b+2.38,3.86,.06,1.45,.09,white)
     tri([-3.9,b+4.45,k*3.6],[3.9,b+4.45,k*3.6],[0,b+6.71,k*3.6],tint)
     quad([0,b+6.78,-4],[0,b+6.78,4.37],[4.5*k,b+4.27,4.37],[4.5*k,b+4.27,-4],snow?white:metal)
    }
    box(2,b+5.61,-1.4,.53,2.9,.59,red)
   })
   block(u-.5,v,4.23,4)
   end()
  }
  for(let j=-106;j<108;j+=4.7){
   if(Math.abs(j%60)<5||Math.abs(j%60)>55)continue
   const u=x+2+rand()*12
   tree(u,j,6+rand()*10,0,ground(u)-.3)
  }
  end()
 }
 // Snow fields above the shelf; the sawtooth crest can be seen from the pier.
 let last
 for(let j=-31;j<=31;j++){
  const z=j*12,top=127+38*sin(j*.37)+14*sin(j*.91)+rand()*9
  const ridge=[[196,12,z],[218,31+rand()*7,z],[248,56+rand()*18,z],[293,top-17,z],[310,top,z],[344,0,z]]
  if(last)for(let k=1;k<ridge.length;k++){
   const tint=k>=4||snow&&k>=3?0xdbe5ee:k===1?0x2f4e47:0x617480
   tri(last[k-1],last[k],ridge[k-1],tint,0,0,.79+rand()*.13)
   tri(ridge[k-1],ridge[k],last[k],tint,0,0,.87+rand()*.12)
  }
  tree(197,z,25+rand()*14,0,10)
  last=ridge
 }
 end()
}

function streets(a){
 const {flat,box,pole,end,wood,asphalt,paving,lamp,facade,sign,bench}=a
 flat(-54,.017,0,11.7,214,0xad815e,0,wood,4,63)
 for(const x of [0,78]){
  flat(x,.012,0,8.2,216,white,6,asphalt,2,40)
  for(let z=-105;z<108;z+=6)if(Math.abs(z%60)>6&&Math.abs(z%60)<54)
   flat(x,.028,z,.14,3,0xffc661)
 }
 for(const x of [-6,6,72,84,122])flat(x,.021,0,2.96,211,white,5,paving,1,66)
 for(const z of [-60,0,60]){
  const far=z?128:94
  flat((far-48)/2,.033,z,far+48,8,white,6,asphalt,38,2)
  for(let x=-45;x<far;x+=6)if(Math.abs(x)>6&&Math.abs(x-78)>6)flat(x,.041,z,3,.12,0xffca61)
  for(const k of sides){
   flat((far-48)/2,.044,z+k*6,far+48,2.91,white,5,paving,45,1)
   for(let x=-38;x<=far;x+=22)if(Math.abs(x)>8&&Math.abs(x-78)>8)lamp(x,z+k*7.1,3.8)
  }
 }
 // One suspended signal over the crossing.
 for(const k of sides){
  box(k*4.7,3.31,4.7*k,.16,6.62,.16,metal)
  for(let j=-3;j<=3;j++){
   flat(k*5,.056,j,.63,.49,white)
   flat(j,.056,k*5,.49,.63,white)
  }
 }
 facade(0,0,PI/4,()=>box(0,6.53,0,13.4,.06,.06,metal))
 box(0,5.66,0,.71,1.87,.71,metal)
 for(let k=0;k<4;k++)facade(0,0,k*PI/2,()=>{
  for(const j of [-1,0,1])box(0,5.66+.53*j,.38,.38,.38,.08,j===(k%2?1:-1)?j===1?0xff3933:0x5be68f:0x273436,j===(k%2?1:-1)?1:0)
 })
 // Pilings and a steel rail interrupted where the ferry ramp meets shore.
 for(const k of sides){
  for(let h of [.53,.96])box(-59.58,h,k*56.5,.09,.073,100,metal)
  for(let i=7;i<107;i+=5){
   pole(-59.58,-.28,k*i,.21,2.7,metal)
   box(-59.58,1.1,k*i,.29,.13,.29,ochre)
  }
 }
 for(const z of [-86,-63,-38,-19,19,38,63,86]){
  lamp(-58,z,4)
  facade(-57,z,east,()=>bench(0,0))
 }
 facade(-48,-7.5,west,()=>{
  for(const s of sides)pole(2.91*s,1.9,0,.18,3.8,cedar)
  box(0,2.75,0,6.7,1.73,.23,green)
  sign(0,3,.13,6.46,.93,'F R O N T    S T R E E T','#153e38','#fff4cd',true)
  sign(0,2.24,.13,6.46,.48,'AIRPORT   ←      •      COLD  STORAGE   →','#153e38','#efca8e')
 })
 end()
}

export function drawMercy(a){
 terraces(a)
 streets(a)
 homes(a)
 fishingFleet(a)
 // Close the south approach with a spruce-covered rocky point.
 for(let j=0;j<4;j++){
  for(let x=-58;x<196;x+=5){
   const z=114+7*j+3*a.rand()
   a.tree(x+a.rand()*4,z,9+18*a.rand(),0,ground(x))
  }
  a.end()
 }
 for(const [i,s] of sites.entries()){
  a.landmark(s.name,s.x,s.z)
  if(s.kind==='home')continue
  a.facade(s.cx,s.cz,s.angle,()=>{
   a.flat(0,.051,8.15,2.68,7.45,0xbd9672,0,a.wood,2,4)
   if(s.kind==='church'){
    const w=s.major?6.4:5.3
    for(const k of sides){
     a.tree(k*w,8.66,4.5+2*a.rand(),0)
     a.box(k*3.67,.24,8.51,3.25,.42,.84,cedar,0,a.wood)
     localBlock(a,s)(k*3.67,8.51,1.63,.43)
     for(let j=-4;j<=4;j++){
      const x=k*3.67+.33*j
      a.box(x,.54,8.51,.34,.19,.71,green)
      a.box(x,.66,8.51,.17,.1,.17,a.snow?white:j%3?ochre:red)
     }
    }
   }
   if(s.kind==='church')sanctuary(a,s,i)
   else room(a,s,i)
  })
  a.end()
 }
}

function homes(a){
 const {box,flat,facade,pole,stampMesh,block,tree,wood,concrete,end,rand}=a
 const paints=[0xa04f42,0x366865,0xd2b069,0x7994a6,0xdfddd0]
 const addresses=[]
 for(const k of sides){
  for(const x of [-40,-18,18,40,60,96,112])addresses.push([x,96*k])
  for(const x of [40,112])addresses.push([x,78*k],[x,18*k])
  for(const x of [-18,18,112])addresses.push([x,42*k])
 }
 addresses.push([-18,-18],[-18,-78],[60,-18],[18,78],[96,-42],[96,18],[96,-18])
 for(const [i,[x,z]] of addresses.entries()){
  const k=Math.sign(z),color=paints[i%paints.length]
  a.holidayLights?.push([x+1.46,z-k*5.73,k<0?0:PI])
  facade(x,z,k<0?0:PI,()=>{
   stampMesh('house',{siding:color,mat:1},1.18,1,1)
   flat(0,.043,6.1,3.12,4.38,cedar,0,wood)
   // Wrapped porch posts and an old chest freezer.
   for(const j of sides)box(1.46*j,.74,5.73,.14,1.46,.14,white)
   box(-3.21,.52,5.17,1.56,1,.81,0xc6d2c2)
   box(-3.21,1,5.17,1.61,.11,.86,white)
   box(-3.21,.9,5.62,.39,.08,.09,metal)
   for(const j of sides)box(.85+.22*j,.23,5.79,.25,.39,.38,metal)
  })
  block(x,z,5.24,4.52)
  block(x+k*3.21,z-k*5.17,.81,.43)
  if(i%3===1&&x!==112){
   const u=x+7
   flat(u,.032,z,3.46,9,0xa39a85,0,concrete,1,3)
   // A pickup parked clear of the walk with two ice boxes in its bed.
   facade(u,z,k<0?0:PI,()=>{
    box(0,.56,0,1.94,.54,5.14,color)
    box(0,.99,1.09,1.92,.36,2.95,color)
    box(0,1.44,.76,1.84,.72,2.13,0x374751,3)
    box(0,1.83,.76,1.97,.15,2.21,color)
    box(0,.97,-2.5,1.94,.39,.12,color)
    box(0,.51,2.57,1.98,.16,.18,metal)
    for(const s of sides){
     box(.91*s,1,-1.38,.13,.41,2.21,color)
     box(.41*s,1.06,-1.29,.7,.57,1.07,white)
     box(.73*s,.83,2.58,.39,.22,.13,light)
     for(const j of sides)pole(.96*s,.43,j*1.66,.86,.25,metal,0,PI/2)
    }
   })
   block(u,z,1.1,2.62)
  }else tree(x+6.25,z,7+rand()*6,i%6===0?2:0)
  end()
 }
 for(let i=-8;i<=8;i++){
  if(i===0||Math.abs(i)===5)continue
  for(let j=0;j<4;j++){
   const z=12*i+rand()*3,x=125+rand()*3
   tree(x,z,9+rand()*12,0)
  }
 }
 end()
}

// Small trollers lie alongside the eastern face of the breakwater. The outer
// route stays open to the passenger ship and the harbor approach stays clear.
function fishingFleet(a){
 const {box,quad,tri,pole,wood,end,sign}=a
 box(-60.63,-.19,65,2,.44,48,cedar,0,wood)
 for(let z=42;z<=88;z+=3.5){
  pole(-61.24,-.56,z,.32,3.1,metal)
  pole(-61.24,1,z,.37,.12,white)
 }
 end()
 for(const [i,name] of ['MARTHA','LAST LIGHT','RUTH  B'].entries()){
  const z=49+i*16,paint=[red,green,0x305b83][i]
  a.facade(-64,z,0,()=>{
   box(0,-.27,0,3.59,1.97,10,paint)
   box(0,.74,0,3.69,.15,10.1,white)
   for(const k of sides){
    quad([1.79*k,.77,5],[0,1.09,7],[0,-1.43,6],[1.79*k,-1.43,5],paint)
    tri([1.79*k,.77,5],[0,1.09,7],[0,.77,5],white)
    pole(k*1.36,3.54,-3,.125,5.51,metal,0,k*.08)
    for(let j=0;j<5;j++)pole(k*1.83,.15,j-3,.34,.89,ochre)
   }
   box(0,5.89,-3,2.41,.12,.12,metal)
   box(0,1.93,2,2.86,2.35,3.5,white)
   box(0,2.38,2,2.91,.78,3.54,metal)
   box(0,3.11,2,3.21,.23,3.89,paint)
   pole(0,5.27,1.91,.09,4.23,metal)
   box(0,6.53,1.91,1.8,.11,.11,white)
   pole(0,7.42,1.91,.21,.24,light,1)
   sign(0,1.46,3.78,2.35,.51,name,'#15352c','#ffeedb')
   for(let j=0;j<4;j++)box(0,1.01+.33*j,-1.44,2.08,.28,1.56,j%2?ochre:green)
  })
  end()
 }
}
