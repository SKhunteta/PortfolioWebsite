// Rate a whole night by the day it started, including the hours after midnight.
// Weather is shared with gardens, journeys and budgets. Clear skies are still
// weather 2, so the lights never have to become a new kind of precipitation.
export function auroraStrength(day,minute,weather,month){
 if(weather!==2)return 0
 const hour=minute/60
 const dark=Math.min(1,Math.max(5.5-hour,hour-20.5)/1.5)
 if(dark<=0)return 0
 const night=day-(hour<6?1:0)
 const activity=.72+.28*Math.cos(night*2.41)
 const season=month>=5&&month<=8?.7:1
 return activity*season*dark*dark*(3-2*dark)
}

// View directions are in world space. The same arc continues through a turn,
// into the water reflection and across Longwater's independent Three.js sky.
export const auroraGLSL=`
uniform vec2 polarSky; // intensity, elapsed seconds
float skyHash(vec2 p){
 vec3 v=fract(p.xyx*vec3(.1031,.1030,.0973));
 v+=dot(v,v.yzx+33.33);
 return fract((v.x+v.y)*v.z);
}
vec3 curtain(float a,float h,float t,float base,float offset){
 // Periodic harmonics keep the folds joined at the azimuth seam.
 float x=a+offset+.065*h;
 float u=x+.055*sin(8.*x+.31*t)+.025*sin(13.*x-.21*t);
 float edge=base+.084*sin(3.*u+.14*t)+.038*sin(7.*u-.19*t)
                 +.013*sin(19.*u+.24*t)+.005*sin(37.*u-.34*t);
 float d=h-edge;
 float fold=.54+.24*sin(5.*u-.23*t)+.15*sin(12.*u+.31*t)+.07*sin(27.*u-.36*t);
 float ray=.78+.12*sin(109.*u-.4*t)+.065*sin(231.*u+.57*t)+.035*sin(481.*u+.74*t);
 float height=.13+.21*fold;
 float body=smoothstep(-.032,.018,d)*exp2(-max(0.,d)*2.3/height);
 float veil=exp2(-abs(d)*13.);
 vec3 green=mix(vec3(.10,.93,.55),vec3(.07,.69,.83),.5+.5*sin(4.*u+.22*t));
 vec3 light=mix(green,vec3(.62,.24,.94),smoothstep(.025,height*.82,d));
 return fold*(light*body*ray+green*.21*veil+vec3(.35,.09,.38)*smoothstep(.04,.18,d)*exp2(-abs(d-.22)*9.));
}
vec3 northernLights(vec3 sky,vec3 direction){
 if(polarSky.x<=0.||direction.y<=0.)return sky;
 vec3 dir=normalize(direction);
 float h=dir.y;
 float fade=polarSky.x*smoothstep(.19,.34,h);
 if(fade<=0.)return sky;
 float a=atan(dir.x,-dir.z);
 float t=polarSky.y;
 float north=.64+.36*cos(a+1.05);
 vec3 ribbons=curtain(a,h,t,.315,0.)+.66*curtain(a,h,t*.74,.493,2.7);
 // Stereographic star field, fixed in the sky even as the curtains drift.
 vec2 p=dir.xz/(1.+h)*146.;
 float seed=skyHash(floor(p));
 float star=smoothstep(.963,1.,seed)*(1.-smoothstep(.0,.17,length(fract(p)-.5)));
 vec3 night=mix(sky,vec3(.024,.049,.134),smoothstep(.16,.66,h));
 return mix(sky,night+vec3(.72,.84,1.)*star+north*ribbons*(1.-smoothstep(.75,.99,h)),fade);
}
`

// The software rasterizer samples the top of its 2048×512 mountain panorama.
// Keep below the ridge untouched and let its ordinary depth and mirror passes
// handle occlusion. Longwater's 2D fallback uses the same strip.
export function paintAurora(pixels,strength,time){
 if(!strength)return
 const {sin,cos,PI,min,max}=Math
 for(let x=0;x<2048;x++){
  const a=x*2*PI/2048,u=a+.06*sin(8*a+.31*time)
  const edge=173-48*sin(3*u+.14*time)-24*sin(7*u-.19*time)-9*sin(19*u+.24*time)
  const glow=strength*(.64+.36*cos(a+1.05))*(.68+.24*sin(5*u-.23*time)+.08*sin(109*u-.4*time))
  for(let y=2;y<min(edge+30,270);y++){
   const d=edge-y,k=4*(x+y*2048)
   const v=glow*min(1,y/45,(270-y)/35,max(0,1+d/30),max(0,1-d/175))
   const violet=min(1,max(0,d/100))
   pixels[k]+=v*(24+114*violet)
   pixels[k+1]+=v*(235-204*violet)
   pixels[k+2]+=v*(115+103*violet)
  }
 }
}
