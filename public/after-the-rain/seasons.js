import {dateOf} from './calendar.js'
// The date of the civic ledger never jumps when looking in on another season.
// Index zero follows the calendar. The other entries are repeatable festival days.
export const seasons=['Follow calendar','Spring · First Dry Day','Summer · Choir Festival','Late summer · Berry harvest','Autumn · Last Ship Day','Late autumn · Empty berths','Winter · Winter Lights']
export const events=['','First Dry Day','Choir Festival','Berry harvest','Last Ship Day','November market','Winter Lights']
const dates=[[0,0],[4,1],[7,12],[8,16],[9,30],[11,13],[12,12]]
export function restoreSeason(s){
 const old=s.sound
 s.sound={view:Number.isInteger(old?.view)&&seasons[old.view]?old.view:0}
 if(Number.isSafeInteger(old?.dry)&&old.dry>=0&&old.dry<=s.day)s.sound.dry=old.dry
}
export function firstDry(s){
 if(s.sound.view||!season(s).springWeekend)return
 const date=dateOf(s.day)
 if(s.weather!==2||date.getUTCDay()%6||date.getUTCMonth()<2||date.getUTCMonth()>4)return
 if(s.sound.dry===undefined||dateOf(s.sound.dry).getUTCFullYear()!==date.getUTCFullYear())s.sound.dry=s.day
}
const cache=new WeakMap()
export function season(s){
 const day=s.day||0,view=s.sound?.view||0,dry=s.sound?.dry
 const last=cache.get(s)
 if(last&&last.day===day&&last.view===view&&last.dry===dry)return last
 const date=dateOf(day)
 const [month,n]=view?dates[view]:[date.getUTCMonth()+1,date.getUTCDate()]
 const festival=view||(dry===day?1:month===7&&n===12?2:month===8&&n>=12&&n<=22?3:month===9&&n===30?4:month===11?5:month===12?6:0)
 const ships=month>=5&&month<=9
 const call=ships&&(festival===4||n%4===0)
 const name=events[festival]||(call?'A ship’s morning':ships?'Ship season':month<3?'Winter reading':month<6?'Spring rains':'Market under cover')
 const springWeekend=month>=3&&month<=5&&date.getUTCDay()%6===0
 const value={springWeekend,day,view,dry,month,n,festival,ships,call,name,harvest:festival===3||month===9,lights:month===12}
 cache.set(s,value)
 return value
}
// A representative itinerary. Inland parties divide the same passengers.
// Dollar estimates are visitor spending, never added to the city treasury.
export const calls=[
 [0,360,720,2400,6,'Cruise Pier'],[5,720,990,2400,9,'Flightseeing'],
 [2,780,960,180,5,'U-pick'],[3,780,960,320,6,'Cider press'],
 [4,780,990,1500,7,'Glacier lodge'],[6,990,1110,850,8,'Cannery tour'],
 [7,1110,1170,0,0,'Dusk passage']
]
// Daily accounts include all scheduled visits, even when settled at midnight.
// Street scenes and the live power monitor still follow the ship by the hour.
export function dailyCall(s,d){
 const slot=calls.find(row=>row[0]===d)
 if(!slot||!season(s).call)return null
 const [,start,end,visitors,share,label]=slot
 const retained=visitors*share
 return {start,visitors,retained,outside:visitors*40-retained,label,end,shore:(d===0||d===5)&&s.region.industry.plant?3:0}
}
export function callAt(s,d,minute=s.minute){
 const call=dailyCall(s,d)
 return call&&minute>=call.start&&minute<call.end?call:null
}
export function shoreLoad(s,daily=false){
 const visit=daily?dailyCall:callAt
 return visit(s,0)?.shore||visit(s,5)?.shore||0
}
