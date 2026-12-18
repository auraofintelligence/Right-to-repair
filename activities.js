'use strict'
const pilotKey='minjerribah-repair-pilot-1'
const initialPilot = () => ({
  version:1,issuer:Array.from(crypto.getRandomValues(new Uint8Array(8)),x=>x.toString(16).padStart(2,'0')).join(''),
  cases:[],peer:[],changes:[],quantities:catalogue.equipment.map(e=>e.quantity),
  checks:Array(30).fill(false),packed:[],visits:[],courses:[],passed:[],
  assets:[],jobs:[],review:[0,0,0,0],funding:0,sites:10,unit:25000,overhead:12000,
  sessions:3,slots:4,mins:45,demand:12,weeks:12,capacityWh:800,loadWatts:100,down:6,age:2
})
function validate(data){
  const whole=(n,max=100000000)=>Number.isInteger(n)&&n>=0&&n<=max
  const list=(arr,max)=>Array.isArray(arr)&&arr.every(n=>whole(n,max))
  const {quantities:qs,checks,packed,visits,courses,passed,assets,jobs,review}=data
  if(typeof data.issuer!=='string'||!/^[a-f0-9]{16}$/.test(data.issuer)||
      !Array.isArray(data.cases)||data.cases.some(c=>!list(c,9999)||c.length!==6||c[0]>3||c[1]>3||c[2]>5)||
      !Array.isArray(data.changes)||data.changes.some(c=>!Array.isArray(c)||c.length!==4||
        !whole(c[0])||!whole(c[1],5)||!whole(c[2])||!Number.isSafeInteger(c[3])||!Number.isFinite(new Date(c[3]).getTime()))||
      !Array.isArray(data.peer)||data.peer.some(r=>!Array.isArray(r)||r.length!==3||
        typeof r[0]!=='string'||!/^([a-f0-9]{16}|demo):RTR-\d{4,8}$/.test(r[0])||!Number.isSafeInteger(r[1])||typeof r[2]!=='boolean')||
      data.version!==1 || !list(qs,999) || qs.length!==catalogue.equipment.length ||
      !Array.isArray(checks)||checks.length!==30||checks.some(c=>typeof c!=='boolean')||
      !list(packed,qs.length-1)||!list(courses,24)||courses.length>5||!list(passed,24)||
      !list(review,2)||review.length!==4||
      !Array.isArray(visits)||visits.some(v=>!Array.isArray(v)||v.length!==5||!list(v,9999))||
      !Array.isArray(assets)||assets.some(a=>!Array.isArray(a)||a.length!==6||!list(a,100000000)||a[0]>3||a[1]>2||a[2]>2||a[3]>1)||
      !Array.isArray(jobs)||jobs.some(j=>!Array.isArray(j)||j.length!==4||!list(j,100000)||j[0]>3||j[1]>3||j[2]>3)) throw Error('Invalid pilot')
  const result=initialPilot()
  for(const key of Object.keys(result)){
    if(typeof result[key]==='number'&&!whole(data[key])) throw Error('Invalid setting')
    result[key]=data[key]
  }
  if(!result.sites||result.sites>3000||!result.mins||!result.loadWatts) throw Error('Invalid scenario')
  return result
}
let pilot
try {pilot=validate(JSON.parse(localStorage.getItem(pilotKey)))} catch {pilot=initialPilot()}
function saveLocal(){
  try{
    localStorage.setItem(pilotKey,JSON.stringify(pilot))
    el('storageHint').textContent='Saved on this device'
  }catch{el('storageHint').textContent='Session only · export to keep'}
}
function downloadJSON(file,data){
  const a=document.createElement('a')
  a.download=file+'.json'
  a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),1500)
}
function setupTransfer(){
  el('resetPilot').onclick=()=>{
    if(!confirm('Clear this local pilot, including equipment choices, logs, revision history and checks? Export a backup first if you need it.'))return
    const blank=initialPilot()
    quantities.splice(0,quantities.length,...blank.quantities)
    pilot={...blank,quantities}
    showItems()
    renderStage(stageIndex)
  }
  el('savePilot').onclick=()=>downloadJSON('repair-pilot',pilot)
  el('uploadPilot').onclick=()=>el('pilotFile').click()
  el('pilotFile').onchange=async event=>{
    const file=event.target.files[0]
    if(!file)return
    try{
      if(file.size>2000000)throw Error()
      const next=validate(JSON.parse(await file.text()))
      if(!confirm('Replace this browser’s current pilot with the selected backup?'))return
      quantities.splice(0,quantities.length,...next.quantities)
      pilot={...next,quantities}
      showItems()
      renderStage(stageIndex)
    }catch{el('storageHint').textContent='Could not restore. Choose a valid pilot JSON under 2 MB.'}
    finally{event.target.value=''}
  }
}
function amount(i){
  const extras=[500,0,1500,64000,3000,2000,89000,25000,60000,0]
  if(i===9)return pilot.sites*pilot.unit
  return extras[i]+(i>=1&&i<=5?totals(i).buy-totals(i-1).buy:0)
}
function renderStage(i){
  stageIndex=i
  const s=stages[i]
  Array.from(el('stageNav').children).forEach((a,n)=>a.setAttribute('aria-current',n===i?'step':'false'))
  const note=({bench:'Photo · James Bastow · CC BY-SA 2.0',cafe:'Photo · Ilvy Njiokiktjien · CC BY-SA 3.0',lab:'Photo · Libraries Taskforce · CC BY 2.0'})[s.image]||'Concept illustration'
  el('stageBody').innerHTML=`<div class="chapter">
    <figure><img src="${media(s.image)}" alt="${s.label} · ${note}"><figcaption>${note}</figcaption></figure>
    <div><small>Stage 0${i} &nbsp; / &nbsp; ${s.timing}</small>
      <h1>${s.title}</h1><p>${s.brief}</p><a href="#${s.target}">${s.action} ↗</a></div>
    </div>
    <div class="pilotGrid"><div class="activity" id="activity"></div>
      <aside><div class="costline"><img src="${icons[i]}" alt=""><div><small>Incremental AUD</small><strong id="stageCost">${money(amount(i))}</strong></div></div>
      <p>${s.team}</p>
      <h3>Evidence to collect</h3>${s.checks.map((check,n)=>`<label><input type="checkbox" data-check="${i*3+n}" ${pilot.checks[i*3+n]?'checked':''}>${check}</label>`).join('')}
      <progress id="evidence" max="30"></progress><small id="done"></small></aside>
    </div>
    <div class="bar"><a href="${i?'#expansion/'+(i-1):'#home'}">← ${i?stages[i-1].label:'Home'}</a>
    <a class="cta" href="${i===9?'#participate':'#expansion/'+(i+1)}">${i===9?'Take part':stages[i+1].label} →</a></div>`
  function progress(){
    const done=pilot.checks.filter(Boolean).length
    el('evidence').value=done
    el('done').textContent=done+' / 30 across all stages'
  }
  document.querySelectorAll('[data-check]').forEach(c=>c.onchange=()=>{
    pilot.checks[+c.dataset.check]=c.checked
    progress();saveLocal()
  })
  progress()
  activities[i]()
}
const pick=(id,label,items)=>`<label>${label}<select id="${id}">${items.map((name,i)=>`<option value="${i}">${name}</option>`).join('')}</select></label>`
const field=(id,name,value=0,min=0,max=9999)=>`<label>${name}<input id="${id}" type="number" required min="${min}" max="${max}" value="${value}"></label>`
const action=(name,html)=>el('activity').innerHTML='<h2>'+name+'</h2>'+html
const readInt=id=>+el(id).value
function submit(fn){
  el('activity').querySelector('form').onsubmit=e=>{e.preventDefault();fn();saveLocal()}
}
function calculator(title,labels,draw,after=''){
  action(title,`<div class="inputs">${labels.map(([key,label,min,max])=>field(key,label,pilot[key],min,max)).join('')}</div>
  <div id="readout" aria-live="polite"></div>${after}`)
  const inputs=[...el('activity').querySelectorAll('input[type=number]')]
  function update(){
    if(inputs.some(f=>!f.validity.valid)){
      el('readout').textContent='Enter whole values within the field limits.'
      return
    }
    inputs.forEach(f=>pilot[f.id]=Number(f.value))
    el('stageCost').textContent=money(amount(stageIndex))
    el('readout').innerHTML=draw(pilot)
    saveLocal()
  }
  inputs.forEach(f=>f.oninput=update)
  update()
}
const gauge=(value,max,label)=>`<progress max="${Math.max(1,max)}" value="${Math.min(value,max)}"></progress><p>${label}</p>`

function survey(){
  const questions=['Visitor arrival','Quiet video calls','Preparation space','Access to secure store']
  action('Compare two walkthroughs',`<div class="pairPlans">${['A','B'].map(key=>`<a href="${key}.svg" target="_blank"><img src="${key}.svg" alt="Open plan ${key}"></a>`).join('')}</div>
  <p>Choose the better option for each task after a site walk. An unresolved item counts for neither plan.</p>
  ${questions.map((q,i)=>pick('vote'+i,q,['Unresolved','A · Meeting first','B · Studio first'])).join('')}
  <output id="vote"></output><a href="#plans/3d">Rotate the cutaway →</a>`)
  const tally=()=>el('vote').textContent=['Unresolved','A','B'].map((name,i)=>name+' · '+pilot.review.filter(v=>v===i).length).join('   /   ')
  questions.forEach((q,i)=>{
    const select=el('vote'+i)
    select.value=pilot.review[i]
    select.onchange=()=>{pilot.review[i]=+select.value;saveLocal();tally()}
  })
  tally()
}
function pack(){
  action('Portable inventory',`<p>Check the complete quantity of each line as you pack. A change in quantity reopens the check.</p><div id="packing"></div><output id="packed"></output><div id="caseLedger"></div>`)
  const ids=equipment.map((e,i)=>i).filter(i=>equipment[i].stage===1&&quantities[i])
  el('packing').innerHTML=ids.map(i=>`<label><input type="checkbox" data-pack="${i}" ${pilot.packed.includes(i)?'checked':''}>${quantities[i]} × ${equipment[i].description} · ${money(equipment[i].unitAUD*quantities[i])}</label>`).join('')
  const report=()=>el('packed').textContent=ids.filter(i=>pilot.packed.includes(i)).length+' of '+ids.length+' lines packed · '+money(totals(1).buy)+' before freight'
  document.querySelectorAll('[data-pack]').forEach(c=>c.onchange=()=>{
    const id=Number(c.dataset.pack)
    pilot.packed=pilot.packed.filter(i=>i!==id)
    if(c.checked)pilot.packed.push(id)
    saveLocal();report()
  })
  report()
  benchLog()
}
function events(){
  action('Log an event',`<p>Count devices once. Every outcome includes return to the owner or a recorded hold.</p>
    <form>${['Fixed','Referred','Unresolved','In secure storage','Missing'].map((label,i)=>field('ev'+i,label)).join('')}<button>Record event</button></form>
    <div id="log"></div><button id="undo">Undo last entry</button>`)
  function list(){
    const rows=pilot.visits, sums=Array.from({length:5},(_,i)=>rows.reduce((n,row)=>n+row[i],0))
    const total=sums[0]+sums[1]+sums[2]
    el('log').innerHTML=gauge(total,15,`${rows.length} events · ${total} outcomes · ${sums[3]} held · ${sums[4]} missing at close`)+
      rows.map(([ok,out,open,held,lost],i)=>`<p>Day ${i+1} · ${ok} fixed, ${out} referred, ${open} unresolved. ${held} held, ${lost} missing.</p>`).join('')
    el('undo').disabled=!rows.length
  }
  submit(()=>{
    const row=Array.from({length:5},(_,i)=>readInt('ev'+i))
    if(!row.slice(0,3).some(Boolean)||row[3]+row[4]>row[0]+row[1]+row[2]){
      el('log').prepend('Include at least one outcome. Held and missing must fit the device count. ');return
    }
    pilot.visits.push(row);el('activity').querySelector('form').reset();list()
  })
  el('undo').onclick=()=>{pilot.visits.pop();list();saveLocal()}
  list()
}
function capacity(){
  calculator('Can one bench keep up?',[
    ['sessions','Sessions per week',1,21],['slots','Bench hours per session',1,12],
    ['mins','Minutes per job with reset',5,720],['demand','Requests per week',0,10000],['weeks','Trial weeks',1,52]
  ],p=>{
    const available=Math.floor(p.slots*60/p.mins)*p.sessions
    return gauge(p.demand,available,`${available} supervised slots a week · ${Math.max(0,p.demand-available)*p.weeks} requests beyond capacity over ${p.weeks} weeks`)+
      `<output>${Math.min(available,p.demand)*p.weeks} jobs possible · ${p.slots*p.sessions} bench hours/week</output><p>Two people share one instrument set. Slots are rounded down per session. Check paid coverage for reception and preparation separately.</p>`
  })
}
function teach(){
  action('Plan a five-lesson trial',pick('lesson','Module',courses.map(c=>c.id+' · '+c.title))+
  '<div id="quiz"></div><button id="enrol"></button><div id="sequence"></div>')
  function display(){
    const n=readInt('lesson'),c=courses[n],q=c.questions[0],chosen=pilot.courses.includes(n)
    el('quiz').innerHTML=`<p>${c.objective}. ${c.minutes} minutes.</p><strong>${q.prompt}</strong><div class="row">${q.choices.map(option=>`<button data-answer="${option.id}">${option.text}</button>`).join('')}</div><output id="feedback">${pilot.passed.includes(n)?'Practice question completed.':'Choose an answer to practise.'}</output>`
    document.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>{
      const ok=b.dataset.answer===q.correct_choice_id
      if(ok&&!pilot.passed.includes(n))pilot.passed.push(n)
      el('feedback').textContent=(ok?'Correct. ':'Try again. ')+q.explanation
      saveLocal()
    })
    el('enrol').textContent=chosen?'Remove from trial':'Add to trial'
    el('enrol').disabled=!chosen&&pilot.courses.length>=5
    el('enrol').onclick=()=>{
      pilot.courses=chosen?pilot.courses.filter(i=>i!==n):pilot.courses.concat(n).sort((a,b)=>a-b)
      saveLocal();display()
    }
    const rows=pilot.courses.map(i=>courses[i])
    const pre=new Set()
    function visit(row){for(const id of row.requires)if(!pre.has(id)){pre.add(id);visit(courses.find(c=>c.id===id))}}
    rows.forEach(visit)
    rows.forEach(c=>pre.delete(c.id))
    el('sequence').innerHTML=`<p>${rows.length} / 5 lessons · ${rows.reduce((n,r)=>n+r.minutes,0)} minutes · Prior learning required: ${[...pre].sort().join(', ')||'none'}.</p>`+
      rows.map(c=>`<p><a download href="lessons/${c.id}.json">${c.id} · ${c.title} ↓</a></p>`).join('')
  }
  el('lesson').onchange=display
  display()
}
const orgs=['Club','Local business','Community group']
const devices=['Display','Projector','Laptop','Portable radio']
const statusNames=['Review due','Available','On loan']
const code=i=>'RTR-'+String(i+1).padStart(4,'0')
function inventory(){
  action('Create a local asset',`<p>Use anonymous practice records. New assets start private and need a service check. Clicking a service pass confirms an exercise result only.</p>
    <form>${pick('owner','Custodian',orgs)}${pick('device','Device',devices)}<button>Register item</button></form>
    <div id="assets"></div><a href="#expansion/8">Test a regional exchange →</a>`)
  function show(){
    el('assets').innerHTML=gauge(pilot.assets.length,30,pilot.assets.length+' / 30 assets · '+new Set(pilot.assets.map(a=>a[1])).size+' custodian types')+
      pilot.assets.map(([kind,org,status,allow,version,model],i)=>`<details><summary>${code(i)} · ${devices[kind]} · ${statusNames[status]} · ${allow?'Shareable':'Private'}</summary>
      <p>${orgs[org]} · revision ${version} · model ${model||"not captured"} · ${status===1&&allow?'Eligible for exchange':'Excluded from current exchange'}</p>
      <p>${pilot.changes.filter(c=>c[0]===i).map(([,event,rev,date])=>
        'v'+rev+' · '+new Date(date).toLocaleDateString('en-AU')+' · '+['Review due','Service pass','Loan out','Permit sharing','Withdraw consent','Model revision'][event]).join('<br>')}</p>
      <div class="row"><button data-toggle="${i}">${allow?'Withdraw permission':'Permit exercise sharing'}</button>
      <button data-status="${i}">${['Record service pass','Loan out','Return for review'][status]}</button>
      <button data-model="${i}">Record new model revision</button></div></details>`).join('')
    for(const b of el('assets').querySelectorAll('button')) b.onclick=()=>{
      const i=+(b.dataset.toggle??b.dataset.status??b.dataset.model)
      const a=pilot.assets[i]
      if(b.hasAttribute('data-toggle'))a[3]=1-a[3]
      if(b.hasAttribute('data-status'))a[2]=(a[2]+1)%3
      if(b.hasAttribute("data-model"))a[5]++
      a[4]++
      const event=b.hasAttribute('data-toggle')?(a[3]?3:4):b.hasAttribute('data-model')?5:a[2]
      pilot.changes.push([i,event,a[4],Date.now()])
      saveLocal();show()
      el('assets').querySelectorAll('details')[i].open=true
    }
  }
  submit(()=>{pilot.assets.push([readInt('device'),readInt('owner'),0,0,1,0]);show()})
  show()
}
function referrals(){
  action('Specialist handover',`<p>Follow a practice job from dispatch to signed return. Keep a job open until the receiving person confirms custody.</p>
  <form>${pick('jobKind','Item',devices)}${pick('partner','Specialist',['Display diagnostics','Data recovery','Marine electronics','Parts matching'])}
  ${field('freight','Return transport AUD',60,0,100000)}<button>Start referral</button></form><div id="jobs"></div>`)
  function list(){
    const complete=pilot.jobs.filter(j=>j[2]===3).length
    el('jobs').innerHTML=gauge(complete,10,`${complete} returned · ${pilot.jobs.length-complete} outstanding · ${money(pilot.jobs.reduce((s,j)=>s+j[3],0))} transport`)+
      pilot.jobs.map(([k,d,state,cost],i)=>`<div class="item"><p>R${number(i+1)} · ${devices[k]} · ${el('partner').options[d].text} · ${money(cost)}<br>${['Dispatch requested','With specialist','Return sent','Back with custodian'][state]}</p>
      ${state===3?'✓':`<button data-job="${i}">${['Confirm receipt','Send back','Confirm return'][state]}</button>`}</div>`).join('')
    document.querySelectorAll('[data-job]').forEach(b=>b.onclick=()=>{pilot.jobs[b.dataset.job][2]++;saveLocal();list()})
  }
  submit(()=>{pilot.jobs.push([readInt('jobKind'),readInt('partner'),0,readInt('freight')]);list()})
  list()
}
function drill(){
  calculator('Kiosk continuity test',[
    ['capacityWh','Usable output Wh',0,1000000],['loadWatts','Combined load W',1,100000],
    ['down','Outage hours',1,168],['age','Notice age at start (h)',0,1000]
  ],p=>{
    const runtime=p.capacityWh/p.loadWatts
    return gauge(runtime,p.down,`${runtime.toFixed(1)} h backup for ${p.down} h offline`)+
    `<div class="timebar">${Array.from({length:24},(_,n)=>{
      const time=(n+1)*p.down/24
      return `<i class="${time>runtime?'blackout':time+p.age>6?'stale':'live'}"></i>`
    }).join('')}</div>
    <p>Teal · usable &nbsp; Gold · notice stale &nbsp; Grey · no power</p>
    <output>${Math.max(0,p.down*p.loadWatts-p.capacityWh)} Wh shortfall · ${Math.max(0,Math.min(p.down,runtime,6-p.age)).toFixed(1)} hours with power and current notices.</output>
    <p>The exercise uses a six-hour freshness limit. Replace stale notices with an offline message and verify the source. This is a simulation.</p>`
  },'<button id="snapshot">Simulate a local restore</button><p id="recovered"></p>')
  el('snapshot').onclick=()=>{
    const start=performance.now(),snapshot=JSON.stringify(pilot)
    const copy=validate(JSON.parse(snapshot))
    el('recovered').textContent=`In-memory round trip · ${copy.assets.length} assets, ${copy.jobs.length} referrals. ${JSON.stringify(copy)===snapshot?'Records match.':'Mismatch.'} ${(performance.now()-start).toFixed(1)} ms. Use Export pilot and Restore pilot for a file rehearsal. A site recovery still needs an independent backup test.`
  }
}
function federation(){
  action('Rehearse a three-node exchange',`<p>Use your <a href="#expansion/5">local catalogue</a> or a fictional sample. A published copy is valid for 24 hours in this exercise.</p>
    ${pick('origin','Source',['Example assets','Local catalogue'])}
    ${pick('scenario','Test',['Fresh snapshot','25 hours offline','Competing loan','Consent withdrawn'])}
    <div id="relay"></div><button id="shareFile">Download exercise exchange</button>
    <h3>Review an incoming file</h3><p>Use an exercise export from this or another device. The receiver checks expiry and remembers newer revisions and withdrawals. It cannot authenticate the sender.</p>
    <label>Exchange JSON <input type="file" id="exchangeInput" accept="application/json"></label><output id="peerResult"></output>`)
  const show=()=>{
    const age=readInt('scenario')===1?25:0
    const real=readInt('origin')
    const batch=real?pilot.assets:[[1,0,1,1,4],[0,1,0,1,2],[2,2,1,0,2]]
    const ref=i=>(real?pilot.issuer:'demo')+':'+code(i)
    // Send withdrawals only for previously permitted items. Never identify a private asset.
    const withdrawals=real?batch.flatMap(([, ,status,allow,revision],i)=>
      (status!==1||!allow)&&pilot.changes.some(c=>c[0]===i&&c[1]===3)?[{id:ref(i),revision}]:[]):[]
    const records=batch.flatMap(([k,,status,allowed,revision],i)=>status===1&&allowed?
      [{id:ref(i),category:devices[k],revision,status:'confirm with custodian'}]:[])
    const scenario=readInt('scenario')
    const accepted=scenario?[]:records
    const responses=['Pending custodian confirmation','Reject stale record','Hold both requests for human review','Remove cached copy']
    el('relay').innerHTML=`<div class="exchange">${['Island','Bay','Regional'].map((node,i)=>`<div><img src="${icons[6+i]}" alt=""><strong>${node}</strong><p>${i===0?batch.length+' held':accepted.length+' visible'}</p></div>`).join('')}</div>
    <output>${records.length} eligible · ${batch.length-records.length} excluded at source · ${responses[scenario]}</output>
    <p>${accepted.map(x=>x.id+' · '+x.category).join(' / ')||'No available offers in this view.'}</p>`
    el('shareFile').onclick=()=>downloadJSON('exercise-exchange',{
      schema:'repair-exercise/1',exercise:true,issuedAt:new Date().toISOString(),ageHours:age,validHours:24,decision:responses[scenario],offers:accepted,
      withdrawals:scenario===3?records.map(r=>({id:r.id,revision:r.revision+1})):withdrawals
    })
  }
  checkExchange()
  el('origin').onchange=el('scenario').onchange=show
  show()
}
function scale(){
  calculator('Model a cohort',[
    ['sites','Sites in this cohort',1,3000],['unit','Onboarding per site AUD',0,10000000],
    ['overhead','Annual support per site AUD',0,10000000],['funding','Available first-year AUD',0,100000000]
  ],p=>{
    const total=p.sites*(p.unit+p.overhead)
    return gauge(p.funding,total,`${money(total)} for year one · ${money(p.funding-total)} ${total>p.funding?'gap':'remaining'}`)+
      `<div class="dots">${'<i></i>'.repeat(Math.min(p.sites,100))}</div>
      <p>One dot per site, showing the first ${Math.min(p.sites,100)}. ${Math.ceil(p.sites/10)} groups of up to ten.</p>
      <output>${money(p.sites*p.overhead)} annual support · ${money(p.sites*p.unit)} once</output>
      <p>Excludes premises, equipment and local operations. The $12,000 support rate is a placeholder. Review each cohort before extending beyond it.</p>`
  },'<button id="kit">Download replication brief</button>')
  el('kit').onclick=()=>downloadJSON('community-brief',{
    currency:'AUD',status:'planning',sites:pilot.sites,onboardingPerSite:pilot.unit,annualSupportPerSite:pilot.overhead,
    funding:pilot.funding,training:pilot.courses.map(i=>courses[i].id),kit:equipment.map((e,i)=>({id:e.id,quantity:quantities[i]})),
    gates:stages.map(s=>({stage:s.title,evidence:s.checks})),source:'https://github.com/auraofintelligence/Right-to-repair'
  })
}
const activities=[survey,pack,events,capacity,teach,inventory,referrals,drill,federation,scale]
