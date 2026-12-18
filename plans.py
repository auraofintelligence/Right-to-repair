import json
for k in 'AB':
 a=k=='A'
 m=0 if a else 400
 f=400 if a else 0
 w=0 if a else 560
 s=240 if a else 960
 d={'id':'RTR-'+k,'status':'proposed','units':'cm','origin':'top left at glazed end, x right along length, y down across width, z above floor','height':None,'footprint':[1180,622],'transport':[1180,220],'siteTransform':None,'rooms':{},'walls':[],'openings':[],'assets':{},'rect':'x,y,length,width','segments':'x1,y1,x2,y2','source':'https://wanzhistruc.com/product/40ft-expandable-container-house/'}
 out=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="-90 -150 1360 894" font-family="Arial,sans-serif" text-anchor="middle"><rect x="-90" y="-150" width="1360" height="894" fill="#f6f7f3"/>']
 def box(x,y,l,b,c,edge='none',r=0):
  out.append(f'<rect x="{x}" y="{y}" width="{l}" height="{b}" fill="{c}" stroke="{edge}" stroke-width="2" rx="{r}"/>')
 def t(x,y,z,n=23,c='#173047',angle=0):
  out.append(f'<text x="{x}" y="{y}" transform="rotate({angle} {x} {y})" fill="{c}" font-size="{n}" font-weight="bold">{z}</text>')
 def line(x,y,u,v,c='#173047',b=8):
  out.append(f'<path d="M{x} {y}L{u} {v}" stroke="{c}" stroke-width="{b}"/>')
 def wall(x,y,u,v):
  d['walls'].append([x,y,u,v]);line(x,y,u,v)
 def door(x,y,u,v):
  d['openings'].append([x,y,u,v]);line(x,y,u,v,'#018d85',3)
 def room(name,x,y,l,b,c):
  d['rooms'][name]=[x,y,l,b];box(x,y,l,b,c)
 def obj(name,x,y,l,b,c='#fff',r=5):
  d['assets'][name]={'bounds':[x,y,l,b],'status':'proposed','capture':None,'custodian':None,'sharing':'unassigned','service':[]}
  box(x,y,l,b,c,'#355068',r)
 t(590,-94,'A   /   Meetings by the entrance' if a else 'B   /   Open studio by the entrance',39)
 line(0,-36,1180,-36,'#597285',2);box(500,-60,180,45,'#f6f7f3');t(590,-28,'11.80 m',26)
 t(1235,311,'6.22 m',26,angle=90)
 room('common',0,0,800,622,'#d8f2e9')
 room('meeting',m,0,400,290,'#e1def9')
 room('workshop',800,0,380,622,'#ffebc6')
 room('washroom',w,410,240,212,'#d3e9f7')
 room('store',s,410,220,212,'#f8dcd4')
 d['rooms']['common']={'bounds':[0,0,800,622],'subtract':['meeting','washroom']+(['store'] if a else [])}
 if not a:d['rooms']['workshop']={'bounds':[800,0,380,622],'subtract':['store']}
 wall(0,0,1180,0);wall(1180,0,1180,622);wall(1180,622,0,622)
 wall(0,0,0,297);door(0,297,0,403);wall(0,403,0,622)
 for y,u in [(15,276),(424,605)]:line(0,y,0,u,'#41b9d7',5)
 wall(400,0,400,290);wall(m,290,m+250,290);door(m+250,290,m+350,290);wall(m+350,290,m+400,290)
 wall(800,0,800,295);door(800,295,800,405);wall(800,405,800,622)
 for x,l in [(w,240),(s,220)]:
  wall(x,410,x+55,410);door(x+55,410,x+155,410);wall(x+155,410,x+l,410)
  if x and x!=240:wall(x,410,x,622)
  if x+l not in (800,1180):wall(x+l,410,x+l,622)
 obj('video screen',m+10,74,12,125,'#6445ae');obj('camera',m+23,130,10,12)
 obj('conference table',m+110,93,180,85,'#fff',20)
 for i in range(4):obj('seat'+str(i),m+128+i%2*86,48+i//2*136,45,39,'#b7aff2',12)
 t(m+200,144,'Video calls',23);t(m+200,256,'Meeting  •  4 × 2.9 m',22)
 obj('test bench',850,12,280,79,'#fff8ec');t(990,60,'Shared test bench')
 for x in [900,1040]:obj('stool'+str(x),x,104,40,40,'#ffc671',20)
 t(990,196,'Repair workshop',26)
 obj('mobile table',921,240,169,82,'#fff8ec');t(1005,289,'Worktable',22)
 obj('AC workshop',1150,125,22,90,'#67deed');obj('AC common',f+268,9,90,20,'#67deed');obj('AC meeting',m+280,9,90,20,'#67deed')
 obj('basin',w+15,544,70,55,'#fff',13);obj('WC',w+153,536,52,72,'#fff',22);t(w+120,500,'Washroom')
 obj('shelves',s+13,554,194,53,'#f2af95')
 for i in range(1,5):line(s+13+i*39,554,s+13+i*39,607,b=2)
 t(s+110,498,'Secure store')
 obj('folding lunch table',f+100,535,177,70,'#fff');t(f+188,578,'Lunch',23)
 out.append(f'<rect x="{f+47}" y="40" width="300" height="250" fill="none" stroke="#178371" stroke-width="3" stroke-dasharray="9 7" rx="15"/>')
 d['clearXR']=[f+47,40,300,250]
 t(f+197,142,'XR / training',29);t(f+197,185,'3 × 2.5 m clear',22)
 t(96,358,'Entry  →',24);t(540,358,'Shared access',21)
 t(590,680,'Teal openings    /    Cyan air conditioning    /    Glazed front at left',23)
 t(590,719,'RIGHT TO REPAIR    •    73.4 m² gross    •    Concept only',21)
 line(0,690,100,690,b=5);t(50,719,'1 m',19)
 open(k+'.svg','w').write(''.join(out)+'</svg>')
 open(k+'.json','w').write(json.dumps(d,indent=2))
