const test=require('node:test')
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const {createServer}=require('node:http')
const {readFile}=require('node:fs/promises')
const {extname}=require('node:path')

test('public site saves, reopens offline and removes its copy without contacting the register',async t=>{
  let root=process.argv[2]
  if(!root){
    const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg'}
    const server=createServer(async(req,res)=>{
      const path=new URL(req.url,'http://localhost').pathname
      const file=path.slice('/Right-to-repair/'.length)||'index.html'
      if(path.startsWith('/Right-to-repair/') && /^(?:(?:art|photos|lessons)\/)?[a-zA-Z0-9_@().-]+\.(?:html|js|css|json|svg|png|webp|jpg|csv)$/.test(file)){
        try{
          const bytes=await readFile(file)
          res.setHeader('Content-Type',types[extname(file)]||'text/csv')
          return res.end(bytes)
        }catch{}
      }
      res.writeHead(404).end()
    })
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
    t.after(()=>server.close())
    root='http://127.0.0.1:'+server.address().port+'/Right-to-repair/'
  }
  const browser=await chromium.launch(process.platform==='win32'?{channel:'msedge'}:{})
  t.after(()=>browser.close())
  const page=await browser.newPage({viewport:{width:390,height:844}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.context().on('request',r=>{if(r.url().includes('/api/'))errors.push(r.url())})
  page.context().on('response',r=>{if(r.status()>=400 && r.url().includes('edition='))console.log(r.status(),r.url())})
  await page.goto(root+'#twins')
  assert.equal(await page.locator('#desk').isVisible(),false)
  await page.click('#cacheNow')
  await page.waitForFunction(()=>!document.querySelector('#cacheNow').disabled,null,{timeout:180000})
  const status=await page.innerText('#offlineStatus')
  if(!status.includes('saved')){
    console.log('Saved files',await page.evaluate(async()=>Promise.all((await caches.keys()).map(async k=>(await (await caches.open(k)).keys()).length))))
  }
  assert.match(status,/saved/)
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller)
  await page.context().setOffline(true)
  await page.reload()
  assert.ok(await page.locator('#twins').isVisible())
  assert.ok(await page.evaluate(async()=> (await fetch('lessons/T25.json')).ok && (await fetch('workshop.webp')).ok))
  await page.selectOption('#menu','print')
  await page.waitForSelector('#fabricationView[data-layout]')
  await page.selectOption('#partKind','dial')
  const event=page.waitForEvent('download')
  await page.click('#coupon')
  assert.match((await event).suggestedFilename(),/dial-.*sample.stl/)
  await page.selectOption('#menu','training')
  await page.waitForSelector('#lessonPicker')
  assert.equal(await page.locator('#lessonPicker option').count(),25)
  await page.selectOption('#menu','home')
  await page.locator('.welcome-photo img').evaluate(i=>i.decode())
  assert.equal(await page.locator('#home canvas, #home button').count(),0)
  await page.click('.welcome .visit')
  await page.waitForSelector('#plan3d[data-layout=A]')
  await page.click('#b')
  await page.waitForSelector('#plan3d[data-layout=B]')
  await page.selectOption('#menu','home')
  await page.click('#explore')
  await page.fill('#partBudget','123')
  await page.reload()
  assert.equal(await page.inputValue('#partBudget'),'123')
  await page.click('#clearCache')
  await page.waitForFunction(()=>document.querySelector('#offlineStatus').innerText.includes('removed'))
  assert.equal(await page.evaluate(async()=> (await caches.keys()).length),0)
  assert.deepEqual(errors,[])
})
