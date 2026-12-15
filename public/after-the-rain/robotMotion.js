// One short lift, a smaller one, then a long rest. Use the same suspension
// timing at every scale. Rigid feet, wheels and charging pads stay planted.
function pulse(age,duration){
 return age>0&&age<duration?Math.sin(Math.PI*age/duration)**2:0
}
export function correction(t,phase=0){
 const u=(t+phase)%6
 return .047*pulse(u,.29)+.027*pulse(u-.36,.24)
}
export const replyDelay=.22
export const antennaTilt=age=>pulse(age,.46)
