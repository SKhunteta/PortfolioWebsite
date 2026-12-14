import {models} from './ownership.js'

// Two paint variants per body, with the roof pod and EV strip as separate
// instances. All three meshes use the same ground contact and bumper plane.
const colors=[
 [0xc96a4c,0x739b99],[0xbdc6c3,0x344757],[0x54736a,0xe8dfce],
 [0x8d4136,0x39556d],[0xddd6be,0x246163],[0x282835,0x683643]
]
export function vehicleMeshes({box,pole,end,stampMesh}){
 const cars=[],pods=[],lightsEV=[]
 const finish=()=>end(0,0,0,0,false),dark=0x1b252c,trim=0x8e9da2
 for(const [i,{length,width,height}] of models.entries())for(const paint of colors[i]){
  const depth=length/2,y=height/1.54
  const lights=()=>{
   for(const sign of [-1,1])box(0,.69*y,(depth-.014)*sign,width*.54,.055,.065,0x64f6de,1)
  }
  if(i===3){
   // An open bed, raised tailgate and a separate cab above a ladder frame.
   box(0,.54,0,1.96,.44,5.12,paint)
   box(0,.84,.97,1.94,.46,3.14,paint)
   box(0,1.36,.61,1.88,.72,2.19,0x304555,3)
   box(0,1.78,.61,1.94,.17,2.22,paint)
   box(0,.8,-1.53,1.86,.09,1.76,dark)
   box(0,.95,-2.47,1.94,.44,.16,paint)
   box(0,.67,2.549,1,.5,.1,dark)
   for(const side of [-1,1]){
    for(const z of [-.41,.5,1.6])box(side*.949,1.4,z,.053,.75,.096,paint)
    box(side*.936,.96,-1.52,.13,.42,1.86,paint)
    box(side*.936,1.18,-1.52,.16,.054,1.89,dark)
    box(side*.76,.89,2.555,.36,.16,.06,0xffe5b5,1)
    box(side*.86,.91,-2.57,.16,.32,.06,0xff4733,1)
    box(0,.46,side*2.57,2,.15,.08,trim)
    for(const z of [-1.64,1.64]){
     pole(side*.95,.42,z,.84,.27,0x14181d,0,Math.PI/2)
     pole(side*1.085,.42,z,.47,.036,trim,0,Math.PI/2)
     pole(side*1.105,.42,z,.22,.042,dark,0,Math.PI/2)
    }
   }
  }else{
   stampMesh('wagon',{paint},width/2.14,length/4.52,i===4?1.11:y)
   if(i===4){
    box(0,1.52,-.65,1.88,1.14,3.51,paint)
    box(0,1.64,-2.415,1.65,.56,.045,0x273e46)
    box(0,1.54,-2.445,.048,1.07,.04,paint)
    box(0,2.095,-.65,1.84,.05,3.47,trim)
    for(const side of [-1,1]){
     box(.945*side,1.32,-.64,.035,.10,3.3,0xe0a04f)
     box(.946*side,1.5,.17,.025,.91,.025,trim)
    }
   }
   if(i===2)for(const side of [-1,1]){
    box(side*.67,height,-.45,.07,.09,2.01,dark)
    box(side*.92,.37,0,.11,.11,2.15,trim)
   }
   if(i===5){
    box(0,.49,depth-.02,1.14,.23,.06,trim)
    for(let j=-4;j<=4;j++)box(j*.12,.49,depth+.014,.052,.2,.03,dark)
   }
  }
  cars.push(finish())
  lights()
  lightsEV.push(finish())
  pole(0,height+.05,0,.4,.14,dark)
  pole(0,height+.08,0,.41,.04,0xb7efed,1)
  lights()
  pods.push(finish())
 }
 return {cars,pods,lightsEV}
}
