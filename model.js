// Orthographic cutaway in centimetres. No animation loop or external renderer.
let turn=28,tilt=40,showWalls=true,studioMode=false
function drawModel(){
  const plan=catalogue.layouts[currentPlan]
  el('modelView').innerHTML=`<div class="turntable"></div>
    <div class="row">
      <label>Rotate <input type="range" min="-180" max="180" id="rotate" value="${turn}"></label>
      <label>Tilt <input type="range" min="15" max="85" id="tilt" value="${tilt}"></label>
      <button id="walls" aria-pressed="${showWalls}">Partitions</button>
      <button id="clearXR" aria-pressed="${studioMode}">Clear studio</button>
    </div><p id="identify">Select a fitting to see its footprint. Heights are illustrative. Wall sections are cut low for visibility.</p>`
  const surface=el('modelView').firstChild
  function paint(){
    const a=turn*Math.PI/180, b=tilt*Math.PI/180
    const C=Math.cos(a), S=Math.sin(a)
    const [w,h]=plan.footprint
    const depth=(x,y)=>(x-w/2)*S+(y-h/2)*C
    const p=(x,y,z)=>[(x-w/2)*C-(y-h/2)*S,depth(x,y)*Math.sin(b)-z*Math.cos(b)]
    const base=[],solids=[]
    function block(x,y,z,l,d,height,col,group=base,name=''){
      const corners=[[x,y],[x+l,y],[x+l,y+d],[x,y+d]]
      const flat=v=>corners.map(([u,t])=>p(u,t,v).map(Math.round).join(','))
      const bottom=flat(z),top=flat(z+height)
      const poly=(pts,shade='')=>`<polygon points="${pts.join(' ')}" fill="${col}" stroke="#123141" stroke-width="1"/>`+
        (shade?`<polygon points="${pts.join(' ')}" fill="${shade}"/>`:'')
      const edge=(i,j,shade)=>poly([bottom[i],bottom[j],top[j],top[i]],shade)
      const sides=(C>0?edge(2,3,'#08263550'):edge(0,1,'#08263550'))+
          (S>0?edge(1,2,'#08263588'):edge(3,0,'#08263588'))
      group.push({depth:depth(x+l/2,y+d/2)+(z+height/2)*Math.tan(b),html:`<g ${name?'data-fit="'+name+'"':''}>${sides+poly(top)}</g>`})
    }
    block(0,0,-28,w,h,26,'#72929e')
    const finishes={meeting:'#a4a1ee',studio:'#64d1bc',workshop:'#f5c574',common:'#99e7da',rework:'#fa9079',store:'#e5ac91',kitchen:'#d6df92',washroom:'#8fcedc',preparation:'#f4ddaf'}
    for(const [room,[x,y,l,d]] of Object.entries(plan.rooms)) block(x,y,-2,l,d,2,finishes[room])
    if(showWalls) for(const [x,y,u,v] of plan.walls){
      // Break long walls into segments for depth sorting.
      const len=Math.abs(u-x)+Math.abs(v-y), n=Math.ceil(len/32)
      for(let k=0;k<n;k++){
        block(Math.min(x,u)+(x===u?-3:k*len/n),Math.min(y,v)+(y===v?-3:k*len/n),0,
          x===u?6:len/n,y===v?6:len/n,45,'#e1eced',solids)
      }
    }
    for(const [name,{bounds:[x,y,l,d]}] of Object.entries(plan.assets)){
      if(studioMode&&name==='folding capture table')continue
      const piece=(dx,dy,z,w,h,t,c)=>block(x+dx,y+dy,z,w,h,t,c,solids,name)
      const chair=/seat|stool|chair/.test(name)
      if(chair||/table|bench|counter|rework station/.test(name)){
        const tall=chair?42:78
        for(const i of [4,l-10])for(const j of [4,d-10])piece(i,j,0,6,6,tall,'#3b515e')
        piece(0,0,tall,l,d,7,chair?'#3972ae':'#fff3dc')
        if(name==='test bench'){
          for(const q of [30,160]){
            piece(q,15,86,63,13,42,'#143445')
            piece(q+6,43,86,53,17,3,'#749199')
          }
        }
      } else piece(0,0,0,l,d,/screen|drawers|shelves|extraction/.test(name)?125:68,'#e1eef4')
    }
    const wide=Math.abs(w*C)+Math.abs(h*S)+80
    const high=(Math.abs(w*S)+Math.abs(h*C))*Math.sin(b)+195
    surface.innerHTML=`<svg viewBox="${-wide/2} ${-high/2-53} ${wide} ${high}" aria-label="Rotating cutaway plan ${currentPlan}">${base.concat(solids.sort((a,b)=>a.depth-b.depth)).map(o=>o.html).join('')}</svg>`
  }
  surface.onclick=e=>{
    const name=e.target.closest('[data-fit]')?.dataset.fit
    if(!name)return
    const [x,y,w,h]=plan.assets[name].bounds
    el('identify').textContent=`${name} · ${w} × ${h} cm · origin (${x}, ${y}) cm in plan ${currentPlan}`
  }
  el('rotate').oninput=e=>{turn=+e.target.value;paint()}
  el('tilt').oninput=e=>{tilt=+e.target.value;paint()}
  el('walls').onclick=()=>{showWalls=!showWalls;drawModel()}
  el('clearXR').onclick=()=>{studioMode=!studioMode;drawModel()}
  paint()
}
