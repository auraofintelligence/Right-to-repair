'use strict'
// The same lesson IDs drive the staff drafts, rehearsal and learner worksheet.
const benchTasks = [
  ['Tag an empty monitor case at intake. Take it to the test bench, then return it to the collection point. Ask your partner to spot a blocked exit.', 'plans/3d','Walk the workshop'],
  ['Sort three requests with a mentor. A visitor wants to describe a fault, a learner wants to inspect a mock board and an owner needs a mains repair. Who takes each request?', 'expansion/6','Practise a referral'],
  ['Use a dummy board. Ask a partner to pause you at each step of the host’s static-control checklist and explain what the step protects.'],
  ['In a simulator, put 1 kΩ across 5 V. Predict the current at 2 kΩ and 500 Ω, then compare your predictions with the simulation.'],
  ['On a training board photograph, circle five components. Mark polarity where relevant. Write down what you would need to confirm one uncertain part.'],
  ['Take a simulated signal from its input to its output. Colour the connected nets and ask a partner to find the same path from your drawing.'],
  ['Read a reference waveform and a second simulated trace. Compare the time and voltage scales before you call a difference a fault.', 'plans/bench','Inspect the bench'],
  ['Compare two sample joints against a trainer’s photographs. Ask the trainer to point out the extraction controls and describe when work must stop.'],
  ['The monitor stays pink with the video cable removed. List two explanations and one observation that would rule each out.', 'library/0','Open the monitor case notes'],
  ['Review a mock owner consent form. Compare two supplied memory-test reports and decide if an upgrade meets the owner’s request.'],
  ['Price a matching donor part, a professional repair and a replacement screen. Include freight and decide what would count as a successful repair.', 'workshop/custom','Price the options'],
  ['A visitor reports a swollen battery. Role-play declining intake and referring the owner under the host’s incident procedure. Use a written scenario only.'],
  ['Make a fictional repair card. Remove identifying details, then practise responding if the owner withdraws permission to share a photo.'],
  ['Write the symptom, test conditions, result and unknowns for EL-001. Give the note to someone else and ask what they would check next.', 'library/0','Write bench notes'],
  ['Compare two donor labels against the requested board revision. Record who authorised reuse and why you rejected the other board.', 'library/2','Get the parts register'],
  ['Label three practice items. Lend one and take a different one back. Ask a partner to reconcile the shelf with the log.', 'expansion/5','Open the practice register'],
  ['Start with 10 kg of donations. Record 6 kg reused and 3 kg sent to a processor. Flag the missing mass and any unknown recovery yield.'],
  ['Measure a sample tray on two axes. Compare your readings with its scan and decide whether to capture it again.', 'twins','Check scan dimensions'],
  ['Photograph an approved empty tray from overlapping angles. Lay the photos side by side. Mark any hidden surfaces and plan a second pass.', 'twins','Prepare a scan record'],
  ['Give the tray an inventory code. Check the source model, units and permission. Save a revision and ask a peer to match it to the physical tray.', 'twins','Create the record'],
  ['Align a paper overlay with two corners of a dummy case. Shift it slightly. Ask your partner to call a stop as soon as either mark drifts.'],
  ['Compare three instrument records. Check dates, certificates and allowed uses. Flag any tool whose calibration status you cannot establish.', 'tools','Review instruments'],
  ['Teach someone to measure a tray rim for a replacement clip. Give them five minutes to explain it back, then revise one confusing instruction.', 'print','Try a clip'],
  ['Run a mock vote on buying a shared printer. Declare any supplier interest, record the decision and name who will maintain it.', 'tools/4','Review the printer budget'],
  ['Rehearse a ferry kiosk outage on a dry training unit. Exclude water-damaged equipment. Record the last trusted update and time the recovery.', 'expansion/7','Run the kiosk drill']
]
function setupLessons(){
  let group
  const headings={0:'Foundations',6:'Repair',11:'Stewardship',17:'Spatial capture',21:'Community practice'}
  courses.forEach((c,i)=>{
    if(headings[i]){
      group=document.createElement('optgroup')
      group.label=headings[i]
      el('lessonPicker').append(group)
    }
    group.append(new Option(c.id+' · '+c.title,c.id))
  })
  el('lessonPicker').onchange=e=>location.hash='training/'+e.target.value
}
function showLesson(code){
  const i=Math.max(0,courses.findIndex(c=>c.id===code))
  const c=courses[i],q=c.questions[0],[task,target,action]=benchTasks[i]
  el('lessonPicker').value=c.id
  const prereqs=c.requires.map(id=>courses.find(item=>item.id===id))
  el('modules').innerHTML=`<div class="lessonGrid"><div>
    <small>${c.minutes} min · Mentor practice</small><h2>${c.objective}</h2>
    <p>${task}</p>
    ${target?'<a href="#'+target+'">'+action+' →</a>':''}
    <h3>Show your mentor</h3><p>${c.assessment}.</p>
    <button id="worksheet">Print worksheet</button>
    </div><div class="check"><small>Quick check</small><h3>${q.prompt}</h3>
    ${q.choices.map(a=>'<button data-choice="'+a.id+'">'+a.text+'</button>').join('')}
    <p role="status" id="answer">${pilot.passed.includes(i)?'Practised on this device.':''}</p>
    <p><b>Bring</b> · ${c.equipment}</p>
    <p><b>Start with</b> · ${prereqs.map(p=>'<a href="#training/'+p.id+'">'+p.title+'</a>').join(', ')||'No prior lessons needed'}</p>
    </div></div>
    <details><summary>Trainer resources and lesson drafts</summary>
    <p>These are practice materials. A quiz answer records practice only. A trainer must assess the task separately.</p>
    <div class="row"><a href="#expansion/4">Plan a five-lesson trial</a>
    <a href="lessons/${c.id}.json" download>Download ${c.id} draft (JSON)</a>
    <a href="courses.json" download>All lesson outlines (JSON)</a></div></details>
    <div class="paper"><h1>${c.id} · ${c.title}</h1><p>${c.minutes} min · ${c.equipment}</p>
    <p>Prerequisites · ${prereqs.map(p=>p.title).join(', ')||'None'}</p><h2>${c.objective}</h2>
    <p>${task}</p><h3>${q.prompt}</h3><p>${q.choices.map(a=>'□ '+a.text).join('　')}</p>
    <h3>Show your mentor</h3><p>${c.assessment}.</p><h3>Evidence and feedback</h3>
    <div class="lines"></div><p>Right to Repair · Practice only · Date ____________________</p></div>`
  el('worksheet').onclick=()=>window.print()
  for(const button of el('modules').querySelectorAll('[data-choice]'))button.onclick=()=>{
    const ok=button.dataset.choice===q.correct_choice_id
    el('answer').textContent=(ok?'Correct. ':'Try again. ')+q.explanation
    if(ok&&!pilot.passed.includes(i)){pilot.passed.push(i);saveLocal()}
  }
}
