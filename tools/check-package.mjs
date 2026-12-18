import assert from 'node:assert/strict'
import {readdirSync,readFileSync,statSync} from 'node:fs'
import {join} from 'node:path'
const output='.cloudflare/output/v1/workers/default'
const assets=join(output,'assets')
const files=dir=>readdirSync(dir,{recursive:true}).filter(name=>statSync(join(dir,name)).isFile()).map(name=>name.replaceAll('\\','/'))
const actual=new Set(files(assets))
const expected=files('site-staging')
for(const name of expected){
  assert.ok(actual.delete(name),'Missing '+name)
  assert.ok(readFileSync(join('site-staging',name)).equals(readFileSync(join(assets,name))),'Changed '+name)
}
for(const name of actual){
  assert.match(name,/^assets\/empty-[\w-]+\.js$/)
  assert.equal(readFileSync(join(assets,name),'utf8').trim(),'')
}
const config=JSON.parse(readFileSync(join(output,'worker.config.json')))
assert.equal(config.workersDev,false)
assert.equal(config.env.DB.type,'d1')
assert.equal(config.env.DB.id,process.env.REPAIR_D1_ID)
assert.equal(config.env.ASSETS.type,'assets')
assert.equal(config.assets.htmlHandling,'none')
assert.match(readFileSync(join(assets,'index.html'),'utf8'),/data-service="member"/)
console.log(expected.length,'unchanged workshop files. Private Worker bindings checked.')
