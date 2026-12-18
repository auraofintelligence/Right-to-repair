'use strict'
const el = id => document.getElementById(id)
const pages = [...document.querySelectorAll('main section')]
const menu = el('menu')
const number = n => String(n).padStart(2, '0')
pages.forEach((page,i) => menu.add(new Option(number(i+1)+'   '+page.dataset.title,page.id)))
menu.onchange = () => location.hash = menu.value


function route() {
  const [key,tab] = location.hash.slice(1).split('/')
  const page = pages.find(p => p.id === key) || pages[0]
  pages.forEach(p => p.hidden = p !== page)
  const i = pages.indexOf(page)
  menu.value = page.id
  document.title = page.dataset.title + ' | Right to Repair · Minjerribah'
  el('progress').textContent = number(i+1)+' / '+pages.length
  el('line').style.width = (i+1)/pages.length*100+'%'
  const prev = pages[(i+pages.length-1)%pages.length]
  const next = pages[(i+1)%pages.length]
  el('prev').href = '#'+prev.id
  el('prev').textContent = '← '+prev.dataset.title
  el('next').href = '#'+next.id
  el('next').textContent = next.dataset.title+' →'
  const chosen = /^[0-5]$/.test(tab) ? Number(tab) : 0
  document.querySelectorAll('article').forEach((article,j) => {
    article.hidden = j !== chosen
    el('tabs').children[j].setAttribute('aria-current', j === chosen)
  })
  studioRoute(page.id,tab)
  document.querySelector('main').focus({preventScroll:true})
  if(key==='island' && tab && matchMedia('(max-width:760px)').matches) document.querySelector('.place').scrollIntoView()
  else scrollTo(0,0)
}
window.addEventListener('hashchange',route)
window.addEventListener('scroll',()=>el('top').hidden = scrollY < 350)
el('top').onclick = () => {scrollTo(0,0); menu.focus({preventScroll:true})}
document.querySelectorAll('form').forEach(form=>form.onsubmit = event=>event.preventDefault())

function choose(k){
 const first=k==='A'
 currentPlan=k
 if(!el('modelView').hidden) drawModel()
 el('a').setAttribute('aria-pressed',first);el('b').setAttribute('aria-pressed',!first)
 el('plan').src=el('zoom').href=el('full').href=k+'.svg';el('data').href=k+'.json'
 el('choice').textContent=first?'Visitors can join a four-seat video meeting by the front door. The secure store is easy to reach for collections, leaving a full prep bench at the rear.':'The front opens onto the training and lunch space. The meeting room sits closer to workshop noise. Keeping parts inside the workshop protects access but leaves a smaller prep station.'
 el('plan').alt='Plan '+k+'. '+el('choice').textContent
}
el('a').onclick=()=>choose('A');el('b').onclick=()=>choose('B');choose('A')
function tally(){
 const [target,...costs]=Array.from(document.querySelectorAll('#budget input'),n=>n.value===''?null:+n.value)
 const sum=costs.reduce((a,b)=>a+b,0),money=n=>'$'+Math.abs(n).toLocaleString('en-AU')
 el('total').textContent=target===null||Math.min(target,...costs)<0?'Enter a budget and non-negative estimates.':money(sum)+' priced · '+money(target-sum)+(sum>target?' shortfall':' left')+' · '+costs.filter(n=>n===null).length+' unpriced'
}
el('budget').oninput=tally;el('budget').onreset=()=>setTimeout(tally);tally()
el('wh').oninput=el('watts').oninput=()=>el('hours').textContent=el('wh').value>0&&el('watts').value>0?(el('wh').value/el('watts').value).toFixed(2)+' hours estimated':'Enter both positive values.'
el('save').onclick=()=>{const link=document.createElement('a');link.href=URL.createObjectURL(new Blob(['EL-001\n'+el('notes').value],{type:'text/plain'}));link.download='EL-001.txt';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000)}


const {courses,equipment} = catalogue
const money = n => '$'+Math.abs(n).toLocaleString('en-AU',{maximumFractionDigits:2})
const quantities = pilot.quantities
const count = el('stage')
const fields = Array.from(el('model').querySelectorAll('input'))
const size = el('size')
const presets = [
  [0,1500,6000,8,50,15000],
  [29000,35000,18000,38,55,80000],
  [58000,95000,48000,95,60,180000]
]

function totals(stage) {
  const sum = {buy:0,run:0,reserve:0,units:0}
  equipment.forEach((e,i)=>{
    if(e.stage>stage) return
    const q = quantities[i]
    sum.units += q
    sum.buy += q*e.unitAUD
    sum.run += q*e.annualAUD
    sum.reserve += q*e.replacementAUD/e.lifeYears
  })
  return sum
}

function estimate() {
  if(fields.some(f=>!f.value || !f.validity.valid)){
    el('estimate').textContent = 'Enter all assumptions as non-negative numbers.'
    return
  }
  const [shell,site,overhead,hours,rate,income] = fields.map(f=>+f.value)
  const tools = totals([2,3,5][size.selectedIndex])
  const annual = hours*rate*52 + overhead + tools.run
  el('estimate').textContent = `Set-up ${money(shell+site+tools.buy)} including ${money(tools.buy)} tools · Annual costs ${money(annual)} including ${money(tools.run)} tool upkeep · ${money(income-annual)} ${income<annual?'gap':'surplus'} before replacement reserve of ${money(tools.reserve)}/year`
}

size.onchange = () => {
  fields.forEach((field,i)=>field.value=presets[size.selectedIndex][i])
  estimate()
  saveLocal()
}
el('model').oninput = estimate
size.onchange()

function update() {
  const sum = totals(+count.value)
  el('summary').textContent = `${sum.units} units · ${money(sum.buy)} to buy · ${money(sum.run)}/year upkeep · ${money(sum.reserve)}/year replacement reserve`
  estimate()
  saveLocal()
}

function showItems() {
  const list = el('items')
  list.replaceChildren()
  for(let stage=1; stage<=+count.value; stage++){
    const heading = document.createElement('h2')
    heading.textContent = count.options[stage-1].text
    list.append(heading)
    equipment.forEach((item,i)=>{
      if(item.stage!==stage) return
      const row = document.createElement('div')
      row.className = 'item'
      const supplier = item.sourceURL ? `<a href="${item.sourceURL}" target="_blank" rel="noopener noreferrer">${item.supplier}</a>` : 'Supplier pending'
      row.innerHTML = `<details><summary>${item.category} <span>${money(item.unitAUD)} each · ${item.priceBasis}</span></summary>
        <p>${item.id} · ${item.description}. ${item.purpose}.</p>
        <p>Requires ${item.training} · ${item.dependencies}. ${item.availability}. Store in ${item.storage.toLowerCase()}.</p>
        <p>Review every ${item.maintenanceMonths} month(s) · ${money(item.annualAUD)}/year upkeep · ${item.lifeYears} years of service · ${money(item.replacementAUD)} to replace.</p>
        <p>${supplier} · ${item.twinRef}</p></details>
        <label>Qty<input aria-label="${item.category} quantity ${item.id}" type="number" min="0" max="999" required value="${quantities[i]}"></label>`
      const field = row.querySelector('input')
      field.oninput = () => {
        if(!field.validity.valid) {
          el('summary').textContent = 'Use whole quantities from 0 to 999. Invalid entries retain the last valid value.'
          return
        }
        pilot.packed=pilot.packed.filter(id=>id!==i)
        quantities[i] = +field.value
        update()
      }
      field.onchange = () => {field.value = quantities[i]; update()}
      list.append(row)
    })
  }
  update()
}
count.onchange = showItems
el('restore').onclick = () => {
  pilot.packed=[]
  equipment.forEach((item,i)=>quantities[i]=item.quantity)
  showItems()
}
el('export').onclick = () => {
  const rows = equipment.map((item,i)=>({...item,quantity:quantities[i]})).filter(item=>item.stage<=+count.value)
  const link = document.createElement('a')
  link.download = 'procurement.json'
  link.href = URL.createObjectURL(new Blob([JSON.stringify({throughStage:+count.value,totals:totals(+count.value),rows},null,2)],{type:'application/json'}))
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}
showItems()

const tracks = [6,11,17,21,25]
const track = el('track')
track.onchange = () => {
  const modules = el('modules')
  modules.replaceChildren()
  courses.forEach((course,i)=>{
    const group = tracks.findIndex(limit=>i<limit)+1
    if(+track.value && group!==+track.value) return
    if(!i || tracks.includes(i)){
      const title = document.createElement('h2')
      title.textContent = track.options[group].text
      modules.append(title)
    }
    const row = document.createElement('details')
    row.innerHTML = `<summary>${course.id} · ${course.title} <span>${course.minutes} min</span></summary>
      <p>${course.objective}.</p><p>Prerequisites: ${course.requires.join(', ') || 'None'}. Bring ${course.equipment}.</p>
      <p>Assessment: ${course.assessment}. Progress to ${course.next.join(', ') || 'mentor review'}.</p>
      <a href="lessons/${course.id}.json" download>Download draft lesson · JSON</a>`
    modules.append(row)
  })
}
track.onchange()
startStudio()
route()
