'use strict'
const stages = catalogue.stages
const photo = {
  cafe:'photos/Repair_Cafe_by_Ilvy_Njiokiktjien.jpg',
  lab:'photos/Fab_Lab_in_Exeter_Library_(19744255694).jpg',
  bench:'photos/Electronics_workbench.jpg',workshop:'workshop.webp'
}
const media = key => photo[key] || 'art/'+key+'@1.webp'
const sprite = name => 'art/'+name+'@1.png'
const external = (href,text) => `<a target="_blank" rel="noopener noreferrer" href="${href}">${text} ↗</a>`
const icons = stages.map(s=>sprite('straddie.'+s.icon))
let currentPlan='A', stageIndex=0

const banners = {
  why:['reuse.material-streams',1], tools:['bench',1], library:['resilience.practice-1536',2],
  training:['culture.cooperative',4], twins:['culture.uses',5], cost:['middle.economics',3],
  participate:['middle.connections',2], about:['network.sources-hero',0]
}

function startStudio(){
  const hint=el('modelHint')
  const initial='Drag to rotate · Select a fitting to measure it'
  const demo=benchView(el('preview3d'),name=>{
    const item=catalogue.layouts[demo.view.layout].assets[name]
    hint.textContent=item?name+' · '+item.bounds[2]+' × '+item.bounds[3]+' cm':initial
  })
  for(const btn of document.querySelectorAll('[data-show]'))btn.onclick=()=>{
    const selected=btn.dataset.show,bench=selected==='bench'
    demo.update({layout:bench?demo.view.layout:selected,focus:bench?'test bench':'',select:'',angle:bench?12:-22,tilt:bench?28:36})
    for(const option of document.querySelectorAll('[data-show]'))option.setAttribute('aria-pressed',option===btn)
    hint.textContent=bench?'Shared diagnostic bench · 280 × 80 cm':initial
  }
  el('enterModel').onclick=()=>{
    choose(demo.view.layout)
    el('enterModel').href=demo.view.focus?'#plans/bench':'#plans/3d'
  }
  for(const [id,[key,i]] of Object.entries(banners)){
    const section=el(id)
    const head=document.createElement('div')
    head.className='banner'
    head.style.backgroundImage='url("'+media(key)+'")'
    head.append(section.querySelector('small'),section.querySelector('h1'))
    if(id!=='about') head.insertAdjacentHTML('beforeend',`<a href="#expansion/${i}">Stage 0${i} · ${stages[i].title} →</a>`)
    section.prepend(head)
  }
  el('trail').innerHTML=stages.map((s,i)=>`<a href="#expansion/${i}"><small>0${i}</small><img data-src="${icons[i]}" alt="">${s.label}</a>`).join('')
  // Keep the high-resolution stage art off the initial request path.
  const showTrail=()=>el('trail').querySelectorAll('img[data-src]').forEach(img=>{
    img.src=img.dataset.src
    delete img.dataset.src
  })
  if('IntersectionObserver' in window){
    const nearby=new IntersectionObserver(entries=>{
      if(entries.some(e=>e.isIntersecting)){showTrail();nearby.disconnect()}
    },{rootMargin:'220px'})
    nearby.observe(el('trail'))
  }else showTrail()
  el('stageNav').innerHTML=stages.map((s,i)=>`<a href="#expansion/${i}" title="${s.title}"><span>0${i}</span> ${s.label}</a>`).join('')
  el('roles').innerHTML=[
    ['trades-repairs','Offer a tool','resources&direction=offer'],
    ['workshop-maker-space','Request equipment','resources&direction=need'],
    ['education-learning','Learn a skill','training'],
    ['community-club','Volunteer','volunteering']
  ].map(([key,label,interest])=>external('https://readysetco-op.com/join.html?interest='+interest+'#interest-title',
    `<img loading="lazy" src="${sprite('map.'+key)}" alt="">${label}`)).join('')
  el('dimension').onclick=()=>{
    const open=el('modelView').hidden
    el('modelView').hidden=!open
    el('dimension').setAttribute('aria-pressed',open)
    el('dimension').textContent=open?'Close 3D':'3D model'
    if(open) drawModel()
  }
  setupTransfer()
}
function studioRoute(key,tab){
  if(key==='workshop') partsDesk(tab)
  if(key==='expansion') renderStage(/^[0-9]$/.test(tab)?Number(tab):0)
  if(key==='island') atlas(/^[0-5]$/.test(tab)?Number(tab):0)
  if(key==='plans' && ['3d','bench'].includes(tab)){
    if(el('modelView').hidden)el('dimension').click()
    document.querySelector(tab==='bench'?'[data-stop="test bench"]':'[data-stop=""]').click()
  }
}

const stations=[
  ['Mallon Street',153.407815,-27.499095,'workshop-maker-space','Workshop and stores','Could a shared bench test a noticeboard screen before it goes back into service? Compare the two layouts and check the cost of missing parts.','workshop','plans/3d','Compare the fit-out','https://sandwormsystems.xyz/mallon-yard?site=north&view=entry','Mallon yard study'],
  ['Junner Street',153.402147,-27.503026,'ferry-terminal','Ferry information','A failed display needs an authorised swap and a recent offline copy of the timetable. Rehearse the handover and record when the copy expires.','sandworm.ferry-hall','expansion/7','Run the outage drill','https://sandwormsystems.xyz/gumpi-terminal','Gumpi terminal study'],
  ['One Mile',153.403242,-27.493515,'trades-repairs','Parts and freight','Batch parts by revision. Compare another ferry trip with an approved local donor. Confirm the operator and destination before shipping.','reuse.home-reuse-depot','expansion/6','Log a handover','https://auraofintelligence.github.io/straddie-tip-loop-lab/','Tip Loop Lab'],
  ['Amity Point',153.440777,-27.395413,'community-club','Club repair day','A club could host a portable kit and pair a learner with a mentor. Ask about space, access, supervision and insurance before inviting owners.','culture.cooperative','expansion/2','Plan an event','https://readysetco-op.com/events.html','Co-op events'],
  ['Point Lookout',153.54263,-27.434497,'education-learning','Shared projectors','A local group might lend a projector to another venue during a failure. Agree who approves loans and what information can travel.','resilience.network-1536','expansion/5','Register an asset','https://readysetco-op.com/map.html','Community map'],
  ['Main Beach',153.475002,-27.596001,'waste-recycling','Remote equipment','Use a fictional field station to test a recovery route. A remote sensor may need a specialist and a transport plan. The map does not show public access.','sandworm.coastal-station','expansion/8','Check shared offers','https://sandwormsystems.xyz/sensorium','Sandworm sensor studies']
]
function atlas(idx){
  const [place,,,icon,title,copy,pic,target,act,href,link]=stations[idx]
  // WMS north-up satellite extent. Fit the full width and crop only the south.
  const xy=([lon,lat])=>[(lon-153.355)*720/.22,(-27.37-lat)*1436/.39]
  const labels=[[300,452],[117,589],[110,371],[236,54],[596,138],[507,799]]
  el('atlas').innerHTML=`<div class="land">
    <svg viewBox="0 0 720 900" role="group" aria-label="Northern Minjerribah proposal map">
    <image href="minjerribah.webp" width="720" height="1436" preserveAspectRatio="none"/>
    <text x="660" y="60" fill="white" font-size="24">↑ N</text>
    ${stations.map(([name,x,y],i)=>{
      const [px,py]=xy([x,y]), [lx,ly]=labels[i]
      return `<a href="#island/${i}"><path d="M${px},${py} L${lx},${ly}" stroke="white" stroke-width="2"/>
        <circle cx="${px}" cy="${py}" r="8" fill="#ffd258" stroke="#092032" stroke-width="2"/>
        <rect x="${lx-100}" y="${ly-25}" rx="10" width="200" height="50" fill="${idx===i?'#ffd258':'#0a1926'}"/>
        <text x="${lx}" y="${ly+8}" font-weight="bold" fill="${idx===i?'#071828':'white'}" font-size="24" text-anchor="middle">${name}</text></a>`
    }).join('')}</svg></div>
    <div class="place"><img class="wide" src="${media(pic)}" alt="Illustration for ${place} proposal">
    <div><small>Proposed · ${place}</small><img class="pin" src="${sprite('map.'+icon)}" alt=""><h2>${title}</h2>
    <p>${copy}</p><div class="row"><a class="cta" href="#${target}">${act}</a>${external(href,link)}</div></div></div>
    <p class="fine">Northern Minjerribah · Sandworm study points. Satellite composite © Geoscience Australia, 2024. ${external('https://doi.org/10.26186/150381','DEA Tidal Composites · CC BY 4.0')}</p>`
  const connections=[
    ['ferry-terminal','Sandworm','Compare landing options and follow the yard proposal.','https://sandwormsystems.xyz/island-tour#ferry'],
    ['project-roundtable','Ready SET Co-op','Coordinate roles, volunteer hours and work records.','https://readysetco-op.com/work-records.html'],
    ['ai-workshop-desk','Cultural Intelligence Node','Agree local authority over scans and training material.','https://auraofintelligence.github.io/ready-set-co-op-cultural-intelligence-node/'],
    ['coastal-field-station','Living Twin','Compare the map with an island systems simulation.','https://auraofintelligence.github.io/minjerribah-living-twin/'],
    ['lighthouse-and-ferry','Missing Middle','Explore finance for community computing and ownership.','https://missing-middle-financing.auraofintelligence.workers.dev/']
  ]
  el('connections').innerHTML=connections.map(([art,name,why,url])=>`<div><img loading="lazy" src="${sprite('straddie.'+art)}" alt=""><div>${external(url,name)}<p>${why}</p></div></div>`).join('')
}
