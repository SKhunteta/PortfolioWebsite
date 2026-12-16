// Node-only scene and simulation fixture. Run each check in its own process.
import {readFile} from 'node:fs/promises'

const assets=new URL('../public/after-the-rain/',import.meta.url)
const read=name=>readFile(new URL(name,assets))

// No canvas output or continuous animation in this test. Allow the one-shot
// loading callbacks to run, and use the game's normal software fallback.
const noop=()=>{}
const pixels=(w,h)=>({data:new Uint8ClampedArray(w*h*4)})
const ctx=new Proxy({
 createImageData:pixels,getImageData:(x,y,w,h)=>pixels(w,h),
 createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop}),
 measureText:()=>({width:40})
},{get:(obj,key)=>obj[key]??noop})
const element=()=>({
 insertAdjacentHTML:noop,setAttribute:noop,append:noop,querySelector:element,dataset:{},querySelectorAll:()=>[element(),element()],
 firstChild:{style:{}},style:{setProperty:noop},classList:{add:noop,remove:noop,toggle:noop,contains:()=>false},
 addEventListener:noop,getContext:type=>type==='2d'?ctx:null
})
export const storage=new Map()
Object.assign(globalThis,{
 window:globalThis,onkeydown:null,onkeyup:null,onblur:null,onresize:null,innerWidth:960,innerHeight:540,devicePixelRatio:1,
 addEventListener:noop,ImageData:class {},
 document:{getElementById:element,createElement:element,querySelector:element,querySelectorAll:()=>[],addEventListener:noop,body:element()},
 localStorage:{
  get length(){return storage.size},key:i=>[...storage.keys()][i],
  getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)
 },
 requestAnimationFrame:fn=>{if(fn.name!=='loop')queueMicrotask(fn)},
 fetch:async name=>new Response(await read(name))
})

// Keep the public game free of test hooks. Resolve relative imports for the
// in-memory module and expose the same functions the player uses.
const source=(await read('game.js')).toString().replaceAll("from './","from '"+assets)
// Legacy fixtures exercise costs, grants and deficits. Start those new
// cities in Economy mode without overriding a choice from saved storage.
// Pass {playerDefaults:true} to test the actual first-run experience.
export function loadGame(api,{playerDefaults=false}={}){
 if(!playerDefaults)api='if(!resumed){setUnlimited(state,false);metrics=survey()}\n'+api
 return import('data:text/javascript;base64,'+Buffer.from(source+'\n'+api+'\n//# sourceURL=game.js').toString('base64'))
}
