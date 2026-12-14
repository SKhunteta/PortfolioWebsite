import assert from 'node:assert/strict'
import {mkdtemp,readFile,writeFile,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {versionGameAssets} from './version-assets.mjs'

const dir=await mkdtemp(join(tmpdir(),'atr-assets-'))
try{
 const html=await readFile(new URL('../public/after-the-rain/index.html',import.meta.url))
 const render=async source=>{
  await writeFile(join(dir,'index.html'),html)
  await writeFile(join(dir,'streetlife.js'),source)
  await versionGameAssets(dir)
  const page=await readFile(join(dir,'index.html'),'utf8')
  assert.match(page,/href="ui\.css\?v=[a-f0-9]+"/)
  const {imports}=JSON.parse(page.match(/<script type="importmap">(.+?)<\/script>/)[1])
  assert.ok(page.includes('src="'+imports['./game.js'].slice(2)+'"'))
  return imports
 }
 await writeFile(join(dir,'game.js'),"import './streetlife.js'")
 await writeFile(join(dir,'ui.css'),'')
 const first=await render('export const walk=1')
 const second=await render('export const walk=2')
 assert.equal(first['./game.js'],second['./game.js'])
 assert.notEqual(first['./streetlife.js'],second['./streetlife.js'])
 console.log('Deployed pages version the entry point, dependencies and stylesheets')
}finally{
 await rm(dir,{recursive:true,force:true})
}
