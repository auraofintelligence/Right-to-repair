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
      const ids=await p.locator('main section').evaluateAll(nodes=>nodes.map(n=>n.id))
      assert.equal(ids.length,15)
      for (const id of ids){
        await go(id)
        assert.equal(await p.locator('section:visible').count(),1)
        assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width,id)
        if(id==='plans'){
          await p.waitForSelector('#plan3d[data-layout]')
          await p.click('#dimension')
          await p.click('#b')
          await p.locator('#plan').evaluate(im=>im.decode())
          assert.equal(await p.getAttribute('#data','href'),'B.json')
          await shot('plan')
          await p.click('#a')
          await p.locator('#plan').evaluate(im=>im.decode())
        }
      }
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
      await p.click('#facility>summary')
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
      await p.click('.lab-example summary')
      await p.click('.lab-example a[href="#plans/bench"]')
      await p.waitForSelector('#plan3d[data-layout]')
      assert.match(await p.innerText('#identify'),/Test bench/)
      await go('training')
      assert.equal(await p.locator('#lessonPicker option').count(),25)
      await shot('training')
      await p.selectOption('#lessonPicker','T18')
      await p.waitForSelector('#modules a[href="#twins"]')
      await p.click('[data-choice="a"]')
      assert.ok(await p.innerText('#answer'))
      await go('twins')
      const metadata={schema:'aura-scan-metadata/2.0',capture_mode:'asset',frame:{units:'m',up_axis:'Z'},
        id:'4c62eb2c-80aa-43f7-9334-60c754fb81e3',scale:{verified:false,max_error_m:.002},
        dimensions:{length_m:.125,width_m:.06,height_m:.024},geometry_files:{lod1_glb:'private.glb'},location:'private'}
      const scan=async obj=>p.setInputFiles('#scanInput',{name:'scan.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(obj))})
      await scan({invalid:true})
      await p.waitForFunction(()=>document.querySelector('#scanStatus').textContent.startsWith('Use an Aura'))
      const sample=await p.evaluate(async()=>Array.from(new Uint8Array(await geometryGLB(referenceBox([125,60,24])).arrayBuffer())))
      await p.setInputFiles('#scanInput',[
        {name:'scan.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(metadata))},
        {name:'part.glb',mimeType:'model/gltf-binary',buffer:Buffer.from(sample)}
      ])
      await p.waitForSelector('#cloud:visible')
      assert.match(await p.innerText('#meshNote'),/height 24.00/)
      await p.waitForFunction(()=>document.querySelector('#scanStatus').textContent.includes('Unverified scale'))
      for(const [i,v] of ['126','60','24'].entries())await p.locator('#dimensions input').nth(i).fill(v)
      await p.fill('#assetCode','TEST-1')
      await p.fill('#wallMeasure','3.2')
      assert.ok(await p.isDisabled('#saveRecord'))
      await p.check('#consent')
      await shot('scan')
      const record=await download('#saveRecord')
      assert.ok(!record.includes('private'))
      assert.deepEqual(JSON.parse(record).measuredMinusScanMM,[1,0,0])
      assert.equal((await download('#referenceFile')).slice(0,4),'glTF')
      await p.click('#useWall')
      await p.waitForSelector('#fabricationView[data-layout]')
      assert.equal(await p.inputValue('#rim'),'3.2')
      await shot('clip')
      assert.match(await download('#coupon'),/8\b/)
      assert.match(await download('#fullPart'),/48\b/)
      await p.selectOption('#partKind','dial')
      await p.waitForTimeout(120)
      await shot('knob')
      assert.ok(await p.locator('#strip').isHidden())
      assert.match(await download('#fullPart'),/vertex 0 0 4/)
      await p.click('#switchView')
      await p.waitForFunction(()=>document.querySelector('#printerFile').hidden===false)
      await p.waitForTimeout(180)
      await shot('printer')
      assert.equal((await download('#printerFile')).slice(0,4),'glTF')
      await p.fill('#rim','0')
      assert.ok(await p.isDisabled('#coupon'))
      await go('expansion')
      await p.selectOption('#stageNav','7')
      await p.waitForSelector('.chapter img[src="kiosk.webp"]')
      await p.locator('.chapter img').evaluate(i=>i.decode())
      await shot('kiosk')
      await go('plans')
      await p.waitForSelector('#plan3d[data-layout]')
      await p.click('#printerMode')
      await p.waitForSelector('#plan3d[data-layout]')
      await p.waitForTimeout(160)
      await shot('table')
      assert.equal(await p.inputValue('#station'),'folding capture table')
      await go('training')
      for(const id of ['T01','T25']){
        await p.selectOption('#lessonPicker',id)
        await p.waitForFunction(id=>document.querySelector('.paper h1').textContent.startsWith(id),id)
        if(width===1366){
          const pdf=await p.pdf({format:'A4',margin:{top:'12mm',bottom:'12mm',left:'12mm',right:'12mm'}})
          assert.equal(pdf.toString('latin1').match(/\/Type \/Page\b/g).length,1)
        }
      }
      await go('library')
      for(let i=0;i<6;i++){
        await p.selectOption('#tabs',{index:i})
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
