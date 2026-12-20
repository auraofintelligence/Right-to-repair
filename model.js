'use strict'
// Centimetre-space orthographic camera. Rasterise on change only, including in
// browsers without GPU access. The depth and picking buffers share each pixel.
function benchView(canvas,identify,scene){
  const ctx=canvas.getContext('2d')
  const view={layout:'A',angle:-22,tilt:36,zoom:1,partitions:true,clear:false,focus:'',select:''}
  let faces,key,idBuffer,frame
  function paint(){
    const plan=catalogue.layouts[view.layout]
    const stamp=[view.layout,view.partitions,view.clear,view.printing].join('/')
    const custom=scene?.()
    if(custom)faces=custom.faces
    else if(stamp!==key){faces=workshopGeometry(plan,view.partitions,view.clear,view.printing);key=stamp}
    if(!canvas.clientWidth||!canvas.clientHeight)return
    const ratio=Math.min(1800/canvas.clientWidth,Math.max(1.5,window.devicePixelRatio))
    const w=canvas.width=Math.round(canvas.clientWidth*ratio),h=canvas.height=Math.round(canvas.clientHeight*ratio)
    const image=ctx.createImageData(w,h),rgba=image.data
    const depth=new Float32Array(w*h).fill(-1e5)
    idBuffer=new Int32Array(w*h).fill(-1)
    const a=view.angle*Math.PI/180,b=view.tilt*Math.PI/180
    const c=Math.cos(a),s=Math.sin(a),t=Math.sin(b),u=Math.cos(b)
    const [W,H]=plan.footprint
    const region=view.focus&&plan.assets[view.focus]?.bounds
    const studio=view.focus==='folding capture table'
    const bench=view.focus==='test bench'
    const [x,y,l,d]=custom?custom.bounds:bench?[820,12,280,132]:region||[0,0,W,H]
    const sx=custom?l:studio?202:bench?305:region?Math.max(360,l+130):W,sy=custom?d:studio?76:bench?150:region?Math.max(260,d+120):H
    const scale=view.zoom*.94*Math.min(w/(sx*Math.abs(c)+sy*Math.abs(s)),h/((sx*Math.abs(s)+sy*Math.abs(c))*t+(custom?custom.height:185)*u))
    const project=([X,Y,Z])=>{
      X-=x+l/2;Y-=y+d/2;Z-=custom?custom.middle:studio?77:region?85:45
      const v=X*s+Y*c
      return [w/2+scale*(X*c-Y*s),h/2+scale*(v*t-Z*u),v*u+Z*t]
    }
    function triangle(A,B,C,i,R,G,L){
      const ax=B[0]-A[0],ay=B[1]-A[1],bx=C[0]-A[0],by=C[1]-A[1],det=ax*by-ay*bx
      if(det<=0)return
      const x0=Math.max(0,Math.ceil(Math.min(A[0],B[0],C[0]))),x1=Math.min(w-1,Math.max(A[0],B[0],C[0]))
      const y0=Math.max(0,Math.ceil(Math.min(A[1],B[1],C[1]))),y1=Math.min(h-1,Math.max(A[1],B[1],C[1]))
      const dz1=B[2]-A[2],dz2=C[2]-A[2]
      for(let row=y0;row<=y1;row++){
        let p=(x0-A[0])*by-(row-A[1])*bx,q=(row-A[1])*ax-(x0-A[0])*ay
        for(let col=x0;col<=x1;col++,p+=by,q-=ay){
          if(p<-.00001||q<-.00001||p+q>det+.00001)continue
          const n=row*w+col,z=A[2]+(p*dz1+q*dz2)/det
          if(z<depth[n]-.0001)continue
          depth[n]=z;idBuffer[n]=i
          rgba[n*4]=R;rgba[n*4+1]=G;rgba[n*4+2]=L;rgba[n*4+3]=255
        }
      }
    }
    faces.forEach(({points,colour,part},i)=>{
      if(studio&&part!==view.focus)return
      if(bench&&part!=='test bench'&&!part.startsWith('stool'))return
      const verts=points.map(project)
      const [A,B,C]=verts
      if((B[0]-A[0])*(C[1]-A[1])<=(B[1]-A[1])*(C[0]-A[0]))return
      const top=points[0][2]===points[2][2]
      const dx=B[0]-A[0],dy=(B[1]-A[1])/t
      const light=top?1.07:.74-.21*dy/(Math.hypot(dx,dy)||1)
      const picked=part&&part===view.select
      const R=(colour>>16)*light+(picked?60:0),G=(colour>>8&255)*light+(picked?26:0),L=(colour&255)*light
      for(let n=2;n<verts.length;n++)triangle(A,verts[n-1],verts[n],i,R,G,L)
    })
    // Small contact shadows from nearby surfaces in front of this pixel.
    const gap=Math.max(2,Math.round(5*scale))
    const offsets=[1,-1,w,-w,gap,-gap,gap*w,-gap*w,-gap*w*3-gap,gap*w*3+gap]
    for(let n=0;n<depth.length;n++){
      if(idBuffer[n]<0)continue
      let shade=1
      for(const offset of offsets){
        const delta=depth[n+offset]-depth[n]
        if(delta>Math.max(3,Math.abs(offset/w)/scale*2)&&delta<150)shade-=.048
      }
      for(let k=n*4;k<n*4+3;k++)rgba[k]*=shade
    }
    ctx.putImageData(image,0,0)
    canvas.dataset.layout=view.layout
  }
  function update(change={}){
    Object.assign(view,change)
    cancelAnimationFrame(frame)
    frame=requestAnimationFrame(paint)
  }
  function rotate(angle){
    update({angle:((angle+540)%360)-180})
    if(canvas.id==='plan3d')el('rotate').value=view.angle
  }
  let drag
  canvas.onpointerdown=e=>{
    drag={x:e.clientX,a:view.angle,moved:false}
    canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointermove=e=>{
    if(!drag)return
    const delta=e.clientX-drag.x
    if(Math.abs(delta)>4)drag.moved=true
    if(drag.moved)rotate(drag.a+delta*.5)
  }
  canvas.onpointercancel=()=>{drag=null}
  canvas.onpointerup=e=>{
    if(drag&&!drag.moved&&idBuffer){
      const rect=canvas.getBoundingClientRect()
      const x=Math.floor((e.clientX-rect.left)*canvas.width/rect.width)
      const y=Math.floor((e.clientY-rect.top)*canvas.height/rect.height)
      const part=faces[idBuffer[y*canvas.width+x]]?.part||''
      update({select:part});identify(part)
    }
    drag=null
  }
  canvas.onkeydown=e=>{
    if(['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();rotate(view.angle+(e.key==='ArrowRight'?10:-10))
    }
  }
  const observer=new ResizeObserver(()=>update())
  observer.observe(canvas)
  update()
  return {update,view}
}

const workStops=[
  ['folding capture table','Scan & print','The studio can host a scanner or a printer demonstration. Confirm load, ventilation and clearances with the host.','print','Make a tray clip'],
  ['intake counter','Intake','Record the fault, the owner’s permission and the spend limit before ordering parts.','library/0','Open case EL-001'],
  ['test bench','Test bench','Compare a known working display and lead. Record the result before deciding what to replace.','workshop','Price the missing parts'],
  ['parts drawers','Parts','Sort tested donor parts by connector and revision. List what you still need from a neighbour.','library/2','Find a spare'],
  ['rework station','Rework','Keep specialist work separate. If equipment or skills are missing, arrange a handover.','expansion/6','Plan a referral'],
  ['video screen','Video link','Show the symptom to a remote repairer with the owner’s permission. Keep personal details out of shot.','training','Choose a lesson'],
  ['locked shelves','Collection','Keep each device with its parts and record the return. A spare display can cover a noticeboard while its screen is away.','expansion/7','Try a backup exercise']
]
let planViewer
function drawModel(){
  if(!planViewer){
    el('modelView').innerHTML=`<div class="turntable"><canvas tabindex="0" id="plan3d" aria-label="Workshop cutaway. Drag or use arrow keys to rotate. Select a fitting for its size."></canvas>
      <label class="station">Inspect <select id="station"><option value="">Whole workshop</option>${workStops.map(([key,name])=>`<option value="${key}">${name}</option>`).join('')}</select></label></div>
      <div class="adjust"><button id="printerMode" aria-pressed="false">Show printer</button><details><summary>View controls</summary><label>Rotate <input type="range" min="-180" max="180" id="rotate" value="-22"></label>
      <label>Tilt <input type="range" min="15" max="85" id="tilt" value="36"></label>
      <label>Zoom <input type="range" min="0.6" max="2.2" step=".05" id="modelZoom" value="1"></label>
      <div class="row"><button id="walls" aria-pressed="true">Partitions</button>
      <button id="clearXR" aria-pressed="false">Clear studio</button>
      </div></details><div class="row"><button id="resetView">Reset view</button><button id="export3d">Download 3D · GLB</button></div></div>
      <div id="identify" aria-live="polite"></div>`
    planViewer=benchView(el('plan3d'),describe)
    el('export3d').onclick=()=>{
      const {partitions,clear,printing}=planViewer.view
      const model=workshopGLB(catalogue.layouts[currentPlan],partitions,clear,printing)
      const link=document.createElement('a')
      link.href=URL.createObjectURL(model);link.download='workshop-'+currentPlan+'.glb'
      link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000)
    }
    for(const [id,key] of [['rotate','angle'],['tilt','tilt'],['modelZoom','zoom']])
      el(id).oninput=e=>planViewer.update({[key]:+e.target.value})
    for(const [id,key] of [['walls','partitions'],['clearXR','clear']])
      el(id).onclick=()=>{
        const enabled=!planViewer.view[key]
        planViewer.update({[key]:enabled})
        el(id).setAttribute('aria-pressed',enabled)
        if(key==='clear'&&enabled){
          planViewer.update({printing:false})
          el('printerMode').textContent='Show printer'
          el('printerMode').setAttribute('aria-pressed',false)
        }
        if(key==='clear'&&enabled&&[planViewer.view.focus,planViewer.view.select].includes('folding capture table')){
          focusStop('')
        }
      }
    el('station').onchange=e=>focusStop(e.target.value)
    el('printerMode').onclick=()=>{
      const printing=!planViewer.view.printing
      planViewer.update({printing,clear:false})
      el('clearXR').setAttribute('aria-pressed','false')
      el('printerMode').textContent=printing?'Show scanner':'Show printer'
      el('printerMode').setAttribute('aria-pressed',printing)
      focusStop('folding capture table')
    }
    el('resetView').onclick=()=>{
      planViewer.update({clear:false,partitions:true,printing:false})
      el('printerMode').textContent='Show printer'
      el('printerMode').setAttribute('aria-pressed',false)
      el('walls').setAttribute('aria-pressed','true');el('clearXR').setAttribute('aria-pressed','false')
      focusStop('')
    }
  }
  function describe(name){
    const asset=catalogue.layouts[currentPlan].assets[name]
    const step=workStops.find(s=>s[0]===name)
    el('identify').innerHTML=asset?
      `<strong>${step?.[1]||name} · ${asset.bounds[2]} × ${asset.bounds[3]} cm</strong> ${step?step[2]+' <a href="#'+step[3]+'">'+step[4]+' ↗</a>':''}`:
      'Drag to rotate. Choose a station to move in or select a fitting to check its footprint. Heights and fittings are illustrative.'
  }
  function focusStop(name){
    if(name==='folding capture table'){
      planViewer.update({clear:false})
      el('clearXR').setAttribute('aria-pressed','false')
    }
    const angle=['locked shelves','rework station'].includes(name)?160:name==='parts drawers'?-55:name==='video screen'?60:name==='test bench'?16:-22
    const tilt=name?30:36
    planViewer.update({focus:name,select:name,angle,tilt,zoom:1})
    el('rotate').value=angle;el('tilt').value=tilt;el('modelZoom').value=1
    el('station').value=name
    describe(name)
  }
  planViewer.update({layout:currentPlan})
  describe(planViewer.view.select)
}
