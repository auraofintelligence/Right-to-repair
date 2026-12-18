'use strict'
// This list is separate from workshop capital costs and the shared register.
const buildTemplates={
  noticeboard:['Noticeboard display','Start with a working display. Match its inputs and resolution to a spare computer. Verify that a saved notice opens after a restart without internet.',
    ['Tested screen with stand','Reused mini PC or media player','Matching video lead or adaptor','Compatible power supplies','Storage for local notices']],
  backup:['Spare display kit','Record the host screen’s connectors and power requirements. Test the complete spare offline and label the kit before offering it to the group.',
    ['Known working spare screen','Matching power supply','Video lead for the host','Tested playback device','Transport case and labels']],
  custom:['My own build','List each part or tool. Split a part into two rows if you have some and need to buy the rest.',[]]
}
function partsDesk(project){
  const desk=el('partsDesk')
  const templates=Object.keys(buildTemplates)
  const sources=['Still needed','Have and tested','Donor to test','Reused and tested','Borrow arranged','Buy']
  const storage='rtr-parts-v1'
  const fmt=n=>(n/100).toLocaleString('en-AU',{style:'currency',currency:'AUD'})
  const cents=s=>Math.round(Number(s)*100)
  let saved={},persistent=true
  try{saved=JSON.parse(localStorage.getItem(storage)||'{}')||{}}catch{persistent=false}
  if(typeof saved!=='object'||Array.isArray(saved))saved={}
  let key=templates.includes(project)?project:templates.includes(saved.last)?saved.last:'noticeboard'
  const fresh=k=>({budget:'',extras:'0',rows:buildTemplates[k][2].map(name=>({name,qty:'1',source:0,price:''}))})
  const validMoney=v=>typeof v==='string'&&/^\d{1,7}(\.\d{1,2})?$/.test(v)
  function validRow(r){return r&&typeof r.name==='string'&&r.name.length<=90&&Number.isInteger(r.source)&&sources[r.source]&&typeof r.qty==='string'&&typeof r.price==='string'}
  function store(){
    saved.last=key
    try{localStorage.setItem(storage,JSON.stringify(saved));persistent=true}catch{persistent=false}
    el('partsSave').textContent=persistent?'Saved in this browser only, separately from the pilot. Keep personal details out of parts lists.':'Browser storage unavailable. Download before leaving.'
  }
  function render(){
    const [title,brief]=buildTemplates[key]
    const data=saved[key]
    if(!Array.isArray(data?.rows)||!data.rows.every(validRow))saved[key]=fresh(key)
    const build=saved[key]
    desk.innerHTML=`<div class="row buildTabs">${templates.map(k=>`<button data-project="${k}" aria-pressed="${key===k}">${buildTemplates[k][0]}</button>`).join('')}</div>
      <p>${brief}</p><div class="buildMoney"><label>Budget in AUD<input id="partBudget" placeholder="Your limit" type="number" min="0" step=".01"></label>
      <label>Freight and extras<input id="partExtra" type="number" min="0" step=".01"></label>
      <output id="buildTotal" aria-live="polite"></output></div>
      <div id="partLines"></div><div class="row"><button id="partAdd">+ Add item</button><button id="buildExport">Download list</button><a href="#plans/bench">Visit the 3D bench ↗</a></div>
      <p id="partReview"></p><p class="fine" id="partsSave"></p>`
    function total(){
      let cost=validMoney(build.extras)?cents(build.extras):0
      const needed=[],testing=[],buy=[]
      let uncertain=!validMoney(build.extras)
      for(const r of build.rows){
        const qty=Number(r.qty)
        if(!r.name.trim()||!Number.isInteger(qty)||qty<1||qty>999){uncertain=true;continue}
        if(r.source===5){
          if(validMoney(r.price)){cost+=qty*cents(r.price);buy.push(r.name)}
          else uncertain=true
        }
        if(!r.source)needed.push(r.name)
        if(r.source===2)testing.push(r.name)
      }
      const diff=cents(build.budget)-cost
      const result=!build.rows.length?'Add your first part':uncertain?'Check missing names, quantities or prices':
        !validMoney(build.budget)?'Enter a budget':diff<0?fmt(-diff)+' over budget':fmt(diff)+' left after priced items'
      el('buildTotal').textContent=fmt(cost)+' priced · '+result
      el('partReview').textContent=[
        needed.length?'Still needed · '+needed.join(', '):'',
        testing.length?'Test before counting on · '+testing.join(', '):'',
        buy.length?'Buying · '+buy.join(', '):'',
        build.rows.length&&!needed.length&&!testing.length&&!uncertain&&!buy.length?'Parts accounted for. Check compatibility and test the assembled kit.':''
      ].filter(Boolean).join('  /  ')
      store()
      return {pricedAUD:cost/100,summary:result,needed,testing}
    }
    for(const [id,prop] of [['partBudget','budget'],['partExtra','extras']]){
      el(id).value=build[prop]
      el(id).oninput=e=>{build[prop]=e.target.value;total()}
    }
    for(const b of desk.querySelectorAll('[data-project]'))b.onclick=()=>{key=b.dataset.project;history.replaceState(null,'','#workshop/'+key);render()}
    function rows(){
      el('partLines').replaceChildren()
      build.rows.forEach((r,i)=>{
        const row=document.createElement('div')
        row.className='partRow'
        row.innerHTML=`<label>Part or tool<input maxlength="90" placeholder="Part, model or connector"></label>
          <label>Qty<input type="number" min="1" max="999"></label>
          <label>Source<select>${sources.map(s=>'<option>'+s+'</option>').join('')}</select></label>
          <label>Each · AUD<input type="number" min="0" step=".01" placeholder="Price"></label><button aria-label="Remove item ${i+1}">×</button>`
        const [name,qty,price]=row.querySelectorAll('input'),source=row.querySelector('select')
        source.selectedIndex=r.source;price.disabled=r.source!==5
        source.onchange=()=>{r.source=source.selectedIndex;price.disabled=r.source!==5;price.value=price.disabled?'':r.price;total()}
        for(const [field,prop] of [[name,'name'],[qty,'qty'],[price,'price']]){
          field.value=field.disabled?'':r[prop]
          field.oninput=()=>{r[prop]=field.value;total()}
        }
        row.querySelector('button').onclick=()=>{build.rows.splice(i,1);rows()}
        el('partLines').append(row)
      })
      total()
    }
    el('partAdd').onclick=()=>{
      build.rows.push({name:'',qty:'1',source:0,price:''});rows()
      el('partLines').lastChild.querySelector('input').focus()
    }
    el('buildExport').onclick=()=>{
      const report={title,currency:'AUD',budget:build.budget,extras:build.extras,...total(),
        parts:build.rows.map(r=>({...r,source:sources[r.source],price:r.source===5?r.price:null}))}
      const link=document.createElement('a')
      link.href=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}))
      link.download=key+'-parts.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000)
    }
    rows()
  }
  render()
}
