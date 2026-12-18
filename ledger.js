'use strict'
const barriers=['No barrier','Tool access','Parts unavailable','Cost','Documentation','Professional referral']
const decisions=['Open','Fixed','Referred','Unresolved']
function benchLog(){
  el('caseLedger').innerHTML=`<h2>Supervised assessments</h2>
  <p>Keep a de-identified cost and outcome record. Use private case notes for technical detail. No names or serials.</p>
  <form id="assessment">
    ${pick('kind','Device',devices)}${pick('outcome','Outcome',decisions)}
    ${pick('barrier','Main barrier',barriers)}
    ${field('labour','Labour minutes',30)}
    ${field('parts','Parts AUD')}${field('delivery','Freight AUD')}
    <button>Log assessment</button>
  </form><div id="cases"></div><div class="row"><button id="caseCSV">Download CSV</button><button id="removeCase">Undo last assessment</button></div>`
  function report(){
    const data=pilot.cases
    const sum=i=>data.reduce((s,row)=>s+row[i],0)
    el('cases').innerHTML=gauge(data.length,5,`${data.length} assessed · ${sum(3)} min · ${money(sum(4)+sum(5))} parts and freight`)+
      decisions.map((text,i)=>{
        const n=data.filter(c=>c[1]===i).length
        return `<div class="resultBar"><span>${text}</span><progress value="${n}" max="${data.length||1}"></progress><b>${n}</b></div>`
      }).join('')+data.map(([kind,d,b,min,parts,fee],i)=>`<p>BENCH-${number(i+1)} · ${devices[kind]} · ${decisions[d]} · ${barriers[b]} · ${min} min · ${money(parts+fee)}</p>`).join('')
    el('removeCase').disabled=el('caseCSV').disabled=!data.length
  }
  el('assessment').onsubmit=e=>{
    e.preventDefault()
    pilot.cases.push(['kind','outcome','barrier','labour','parts','delivery'].map(readInt))
    e.target.reset();report();saveLocal()
  }
  el('removeCase').onclick=()=>{pilot.cases.pop();report();saveLocal()}
  el('caseCSV').onclick=()=>{
    const csv=['case_id,category,outcome,repair_barrier,labour_minutes,parts_aud,freight_aud',
      ...pilot.cases.map(([k,d,b,min,parts,fee],i)=>['BENCH-'+number(i+1),devices[k],decisions[d],barriers[b],min,parts,fee].join(','))]
    const link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob([csv.join('\r\n')+'\r\n'],{type:'text/csv'}))
    link.download='bench-assessments.csv'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),1000)
  }
  report()
}

// A local, review-only peer. Do not accept offers as authority to dispatch.
function checkExchange(){
  el('exchangeInput').onchange=async event=>{
    const file=event.target.files[0]
    if(!file)return
    const report=el('peerResult')
    try{
      if(file.size>2000000)throw Error()
      const batch=JSON.parse(await file.text())
      const stamp=Date.parse(batch.issuedAt)
      if(batch.schema!=='repair-exercise/1'||batch.exercise!==true||
        !Number.isFinite(stamp)||stamp>Date.now()+60000||!Number.isFinite(batch.ageHours)||
        batch.ageHours<0||batch.validHours!==24||!Array.isArray(batch.offers)||!Array.isArray(batch.withdrawals))throw Error()
      const old=Date.now()-stamp+batch.ageHours*3600000>=86400000
      const pending=[]
      const seen=new Set()
      const updates=[...batch.withdrawals,...batch.offers]
      for(const row of updates){
        if(typeof row.id!=='string'||!/^([a-f0-9]{16}|demo):RTR-\d{4,8}$/.test(row.id)||seen.has(row.id)||
          !Number.isSafeInteger(row.revision)||row.revision<1)throw Error()
        seen.add(row.id)
      }
      for(const row of batch.offers){
        if(!devices.includes(row.category)||row.status!=='confirm with custodian')throw Error()
      }
      for(const row of batch.withdrawals){
        const previous=pilot.peer.find(r=>r[0]===row.id)
        if(!previous||row.revision>=previous[1]){
          pilot.peer=pilot.peer.filter(r=>r[0]!==row.id)
          pilot.peer.push([row.id,row.revision,true])
        }
      }
      for(const row of batch.offers){
        const prev=pilot.peer.find(r=>r[0]===row.id)
        if(old||(prev&&(prev[1]>row.revision||(prev[1]===row.revision&&prev[2]))))continue
        pending.push(row.id+' · '+row.category)
        pilot.peer=pilot.peer.filter(r=>r[0]!==row.id)
        pilot.peer.push([row.id,row.revision,false])
      }
      saveLocal()
      report.textContent=old?'Expired. No offers accepted.':pending.length?
        'Review with the custodian before use. '+pending.join(' / '):
        'No valid offers. Withheld, superseded and withdrawn items stay unavailable.'
    }catch{report.textContent='Invalid exercise file. Select a workshop exchange JSON under 2 MB.'}
    finally{event.target.value=''}
  }
}
