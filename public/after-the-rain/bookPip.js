// Kit's twelve spreads. Reuse the same character silhouettes at different scales.
const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('')
const group=(x,y,k,body)=>'<g transform="translate('+x+' '+y+') scale('+k+')">'+body+'</g>'
const path=(d,fill,stroke='none',width=2)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'"/>'
const disk=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
const rect=(x,y,w,h,c,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" rx="'+r+'"/>'
const black='#17202c',gold='#f4bf54',cream='#fff1cd',sea='#41768a',rose='#e87e81'
const cloth=path('M-60 6Q-60-13-39-8Q-10-22 16-7Q46-20 62 0L52 33Q39 25 27 34T2 31L-18 2Z','#4d90bd')+path('M28 2L21 20M44 4L42 15','none','#86bcda',3)
const tail=path('M-18 0Q-63 6-57-37Q-53-57-42-43Q-54-11-18-12Z',black)
const ear=path('M26 0L41-29L48 4Z',black)+path('M33-5L40-20L42-5Z',rose)
const basket=path('M-62 0L-50 59H50L62 0Z','#ac683d')+repeat(5,i=>rect(-54+i,5+i*11,108-2*i,5,'#dda05a',2))+path('M-46 0Q0-90 46 0','none','#bd8248',8)
const pip=(x,y,k,sleep=false)=>group(x,y,k,
 disk(0,0,45,cream)+rect(-53,-9,106,19,'#ce7243',9)+rect(-6,-65,4,26,cream)+disk(-4,-63,6,gold)+
 rect(-40,-31,80,62,cream,30)+rect(-35,-25,70,50,'#193041',24)+
 (sleep?path('M-21 2q8 8 15 0M7 2q7 8 15 0','none','#96efe6',3):rect(-17,-9,7,18,'#96efe6',3)+rect(10,-9,7,18,'#96efe6',3))+
 rect(-15,40,30,8,'#80dcdc',3))
function cat(x,y,k,kali=true,sleep=false,flip=false){
 const eyes=sleep?path('M-23-8Q-15-1-8-8M8-8Q16-1 23-8','none',cream,2):
  [-15,15].map(x=>disk(x,-10,7,kali?'#bfce70':gold)+disk(x+2,-10,4,black)+disk(x,-12,1.5,cream)).join('')
 return group(x,y,k,'<g transform="scale('+(flip?-1:1)+' 1)">'+group(-20,59,1,tail)+
  path('M-25 9Q-65 80-14 70H30Q40 54 21 7Z',black)+rect(-24,15,49,9,kali?'#f486a5':'#bd88ee',4)+
  (kali?path('M0 31Q-17 16 0 21Q17 16 0 31','#f15b68')+path('M-5 18L0 23L6 18','#95ab68'):'')+
  path('M-35-10L-32-50L-12-32H11L33-51L35-8Q34 17 0 17Q-35 17-35-10',black)+
  path('M-28-41L-18-31L-28-27ZM28-41L18-31L28-27Z','#ad6e79')+eyes+
  path('M-5-1H5L0 4Z',rose)+path('M-21 1L-46-2M-21 5L-43 10M21 1L46-2M21 5L43 10','none','#aeb5bb',1.5)+'</g>')
}
function trees(n){
 return repeat(n,i=>group(i*600/n,130,.45+.4*Math.sin(i*27)**2,path('M-51 0L-23-44H-38L-12-80H-24L0-131L22-80H12L36-44H22L51 0Z',i%2?'#204b50':'#2b5e5a')))
}
const cranes=repeat(3,i=>group(55+195*i,145,.83,path('M0 0L30-122L52 0M-37-83H132L32-122L-37-83M109-87V-40','none','#d27139',6)+rect(84,-42,50,18,'#b25133')))
const rail=rect(0,144,600,8,cream)+repeat(5,i=>rect(36+i*128,149,6,80,cream))
const water=rect(0,125,600,150,sea)+repeat(30,i=>rect((i*47)%601,129+i*13%70,29+i*17%35,3,'#89bdc2',1))
const deck=rect(0,210,600,90,'#b27a4f')+repeat(5,i=>rect(0,218+i*19,600,2,'#7e5035'))
const window=rect(0,0,600,16,'#83543a')+rect(291,0,14,210,'#83543a')+
 repeat(38,i=>group(i*59%600,16+i*67%181,1,path('M0 0l-5 13','none','#bcdfe4',2)))
const room=rect(0,0,600,300,'#dfbb84')+repeat(3,j=>group(0,77*j+32,1,repeat(24,i=>rect(26*i,0,20,58,[sea,'#b85641',cream,'#69806f',gold][(i+j)%5],2))+rect(0,55,600,8,'#663c2d')))+deck+rect(348,38,165,197,'#964548',30)+rect(325,167,210,60,'#ba6056',20)
const captions=[
 'Rain over North Basin. Kali guards a cushion with a tail sticking out.',
 'A basket of books and a blue cloth roll aboard the train.',
 'A black tail rides away in the window.',
 'Kali and Pip pass the orange cranes on their train.',
 'A blue thread curls past the fish counter.',
 'Something dark sticks out of a basket on the gangway.',
 'Black shapes break the water off the ferry.',
 'A glimpse of purple on the bookshop steps.',
 'A blue cloth moves on the reading chair.',
 'Two black noses meet.',
 'One basket holds two cats on the homeward sailing.',
 'Back in the window, three friends sleep through the rain.'
]
export function picture(i){
 const base=rect(0,0,600,300,i===10?'#f7a077':'#8ac1c9')+disk(455,76,49,i===10?gold:'#fee5b7')+
  path('M0 105L100 34L150 84L257 11L344 90L431 48L600 119V210H0Z','#527989')+water+deck
 const train=rect(0,27,600,174,'#bd5838')+repeat(4,k=>rect(160*k-32,44,137,94,'#224857',14))+rect(0,157,600,20,cream)
 const couch=rect(99,188,357,82,gold,41)
 const spreads=[
  cranes+window+couch+group(162,241,1,tail)+disk(144,213,25,gold)+rect(127,213,35,8,'#ac66db',3)+cat(275,157,1.25)+pip(464,125,1.09),
  train+rect(122,246,343,16,'#c4372d')+disk(183,268,16,black)+disk(398,268,16,black)+group(210,172,1.25,basket)+group(375,172,1.25,basket+ear+cloth),
  train+group(337,129,.92,tail)+pip(113,131,1)+cat(205,198,.99),
  cranes+rect(0,167,600,133,'#9f4d35')+rect(0,0,600,22,'#9f4d35')+rect(320,0,15,190,cream)+pip(449,108,1.04)+cat(254,153,1.35),
  rect(0,0,600,37,'#c85839')+repeat(6,i=>rect(i*102,0,48,37,cream))+rect(316,140,284,102,'#ab6942')+repeat(3,i=>group(365+86*i,118,1,path('M-36 0Q-6-30 18-7L35-15V16L18 6Q-6 28-36 0','#d4dfd5')+disk(-21,-2,3,black)))+disk(526,68,21,black)+path('M510 68L464 74L518 80M515 76L566 111L534 61',black)+pip(106,128,1)+cat(206,174,1.06)+path('M213 252Q366 220 432 260T608 244','none','#90cced',5),
  path('M60 301L550 70H600V115L221 300Z','#dfb87f')+group(442,80,.94,basket+ear+cloth)+group(269,161,1,basket)+pip(71,118,.88)+cat(124,218,.9),
  trees(16)+path('M289 159Q314 141 325 104Q347 122 344 159M373 180Q391 168 404 145L408 180',black)+rail+pip(78,112,.84)+cat(175,175,1)+group(487,201,1.04,basket+ear+cloth),
  trees(22)+deck+rect(291,0,309,207,'#a6543e')+rect(430,37,123,159,cream)+rect(251,194,349,32,'#684531')+rect(205,226,395,28,'#ce9365')+group(378,134,1,basket+disk(-22,-6,22,black)+rect(-45,-21,44,11,'#c784fd',5)+cloth)+pip(85,124,.93)+cat(172,189,.9),
  room+group(418,151,1.23,tail+cloth)+group(113,272,1,'<g transform="rotate(180)">'+basket+'</g>')+pip(186,89,.9)+cat(268,185,.88),
  room+disk(122,125,73,'#ffe593')+pip(122,125,1)+cat(337,174,1.21)+cat(405,176,1,false,false,true)+path('M407 241l2 4','none','#fff',2),
  trees(18)+rail+group(320,171,1.65,basket)+cat(264,147,1)+cat(354,149,.93,false,false,true)+group(320,183,1.68,cloth)+path('M244 225Q221 187 221 127Q197 147 204 212ZM386 219Q415 194 417 166Q432 182 413 217Z',black)+pip(125,105,.91),
  cranes+window+couch+cat(301,148,1.16,true,true)+cat(216,173,.84,false,true,true)+group(263,183,.83,tail)+pip(454,194,.86,true)
 ]
 return '<figure><svg viewBox="0 0 600 300" role="img" aria-label="'+captions[i]+'">'+base+spreads[i]+'</svg></figure>'
}
