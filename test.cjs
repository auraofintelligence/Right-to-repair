// Use Node with playwright installed and a Chromium browser.
const {chromium} = require('playwright')
const {pathToFileURL} = require('node:url')
const fs = require('node:fs')
const assert = require('node:assert/strict')

async function test() {
  const url=process.argv[2] || pathToFileURL(process.cwd()+'/index.html').href
  const browser=await chromium.launch(process.platform==='win32'?{channel:'msedge'}:{})
  try {
    for (const width of [1366,390,320]){
      const p=await browser.newPage({viewport:{width,height:850}})
      const errors=[]
      p.on('pageerror',e=>errors.push(e.message))
      p.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())})
      p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
      await p.goto(url)
      const shot = async name=>{
        if(process.env.CHECK_DIR) await p.screenshot({path:process.env.CHECK_DIR+'/rtr-'+name+width+'.png'})
      }
      await shot('home')
      assert.deepEqual(errors,[])
      assert.equal(await p.locator('section').count(),14)
      for (let i=0;i<14;i++){
        await p.waitForFunction(i=>document.querySelector('#menu').selectedIndex===i,i)
        const id=await p.locator('section:visible').getAttribute('id')
        assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width,id)
        if(id==='plans'){
          await p.click('#b')
          await p.locator('#plan').evaluate(im=>im.decode())
          assert.equal(await p.getAttribute('#data','href'),'B.json')
          await shot('plan')
          await p.click('#a')
          await p.locator('#plan').evaluate(im=>im.decode())
        }
        await p.click('#next')
      }
      await p.click('#prev')
      await p.waitForSelector('#about:visible')
      async function go(id) {
        await p.selectOption('#menu',id)
        await p.waitForSelector('#'+id+':visible')
      }
      await go('cost')
      assert.match(await p.innerText('#total'),/1,000 left/)
      await p.fill('#budget input:last-of-type >> nth=4','3500')
      assert.match(await p.innerText('#total'),/2,500 shortfall/)
      await p.click('#budget button')
      await p.waitForFunction(()=>document.querySelector('#total').textContent.includes('1,000 left'))
      await p.selectOption('#size',{index:0})
      assert.match(await p.innerText('#estimate'),/5,260/)
      await go('tools')
      await p.selectOption('#stage','1')
      await p.fill('#items input >> nth=0','3')
      assert.match(await p.innerText('#summary'),/2,100/)
      await p.selectOption('#stage','5')
      assert.equal(await p.locator('#items input').count(),26)
      assert.match(await p.innerText('#summary'),/22,590/)
      const download = async selector=>{
        const wait=p.waitForEvent('download')
        await p.click(selector)
        return fs.readFileSync(await (await wait).path(),'utf8')
      }
      assert.equal(JSON.parse(await download('#export')).totals.buy,22590)
      await go('cost')
      assert.match(await p.innerText('#estimate'),/5,380/)
      await go('world')
      assert.equal(await p.locator('.queensland a[href^="https://www.slq.qld.gov.au/"]').count(),2)
      assert.equal(await p.locator('.queensland a[href^="https://tafeqld.edu.au/"]').count(),2)
      await p.click('.shed-example summary')
      assert.ok(await p.locator('.shed-example a[href*="ybb.com.au"]').isVisible())
      assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
      await p.locator('.queensland').scrollIntoViewIfNeeded()
      await shot('queensland')
      await p.click('.lab-example a[href="#plans/bench"]')
      await p.waitForSelector('#plan3d[data-layout]')
      assert.match(await p.innerText('#identify'),/Test bench/)
      await go('training')
      assert.equal(await p.locator('#modules details').count(),25)
      await p.selectOption('#track','4')
      assert.equal(await p.locator('#modules details').count(),4)
      await go('library')
      for(let i=0;i<6;i++){
        await p.click('#tabs a >> nth='+i)
        await p.waitForSelector('article >> nth='+i,{state:'visible'})
        if(i===0){
          await p.fill('#notes','test')
          assert.equal(await download('#save'),'EL-001\ntest')
        }
        if(i===3){
          await p.fill('#wh','400')
          await p.fill('#watts','50')
          assert.match(await p.innerText('#hours'),/8.00/)
        }
      }
      assert.equal(await p.locator('a[href^="https"]:not([target="_blank"])').count(),0)
      assert.deepEqual(errors,[])
      console.log(width,'passed')
      await p.close()
    }
  } finally { await browser.close() }
}
test().catch(e=>{console.error(e);process.exitCode=1})
