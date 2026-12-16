import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {blueprints} from '../public/after-the-rain/layerModules.js'
import {drawStarter} from '../public/after-the-rain/starterModels.js'

// The gallery draws on its own canvas. Exercise every image without
// WebGL, a main camera or a live city. Plan geometry must fit each site.
function sample(id,site){
 let pixels
 const ctx={
  createImageData:(w,h)=>({data:new Uint8ClampedArray(4*w*h)}),
  putImageData:image=>{pixels=image.data}
 }
 const canvas={getContext:()=>ctx}
 drawStarter(canvas,id,site)
 const {width:w,height:h}=canvas
 assert.equal(pixels.length,w*h*4)
 let count=0
 for(let i=0;i<w*h;i++){
  if(!pixels[4*i+3])continue
  const x=i%w,y=Math.floor(i/w)
  assert.ok(x>0&&x<w-1&&y>0&&y<h-1,id+' must stay inside the canvas')
  count++
 }
 assert.ok(count>w*h*.035,id+' must be recognizable')
 return createHash('sha256').update(pixels).digest('hex')
}
const plans=Object.keys(blueprints)
const standard=Object.freeze({w:17,d:17}),narrow=Object.freeze({w:8,d:10})
const hashes=new Set()
for(const id of plans){
 const hash=sample(id,standard)
 assert.notEqual(sample(id,narrow),hash,id+' must honor the site dimensions')
 hashes.add(hash)
}
assert.equal(hashes.size,plans.length)
console.log('Starter gallery · distinct models on standard and narrow lots passed')
