"""Regenerate the two concept drawings and matching centimetre models."""
import json
from pathlib import Path
from html import escape


def draw(key):
    front = key == 'A'
    meet, studio, wc, lunch, store = (0,400,0,460,240) if front else (400,0,560,0,800)
    paper, ink = '#faf9f1', '#18343e'
    plan = dict(id='RTR-'+key, status='proposed', units='cm', height=None, siteTransform=None,
                origin='top left at glazed end, x right along length, y down across width, z above floor',
                footprint=[1180,622], transport=[1180,220], rect='x,y,length,width',
                segments='x1,y1,x2,y2', rooms={}, walls=[], openings=[], assets={},
                clearXR=[studio+90,10,300,250], circulation=[0,270,1180,140],
                staffing={'repairer':1,'learner':1,'host':1},
                source='https://wanzhistruc.com/product/40ft-expandable-container-house/')
    out = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="-40 -85 1300 795" font-family="Arial,sans-serif" text-anchor="middle">',
           f'<rect x="-40" y="-85" width="1300" height="795" fill="{paper}"/>']

    def box(rect, fill, stroke='none', extra=''):
        x,y,w,h = rect
        out.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{fill}" stroke="{stroke}" stroke-width="2" {extra}/>')

    def label(x,y,text,size=20,angle=0):
        out.append(f'<text x="{x}" y="{y}" transform="rotate({angle} {x} {y})" fill="{ink}" font-size="{size}" font-weight="bold">{escape(text)}</text>')

    def segment(coords,colour=ink,width=7):
        x,y,u,v = coords
        out.append(f'<path d="M{x} {y}L{u} {v}" stroke="{colour}" stroke-width="{width}"/>')

    def partition(x,y,u,v):
        plan['walls'].append([x,y,u,v])
        segment([x,y,u,v])

    def opening(x,y,u,v):
        plan['openings'].append([x,y,u,v])
        segment([x,y,u,v],'#009084',4)

    def room(name,x,y,w,h,fill):
        plan['rooms'][name] = [x,y,w,h]
        box([x,y,w,h],fill)

    def asset(name,x,y,w,h,fill='white',mode='fixed'):
        plan['assets'][name] = dict(bounds=[x,y,w,h],status='proposed',capture=None,
                                    custodian=None,sharing='unassigned',service=[],mode=mode)
        box([x,y,w,h],fill,ink,'rx="5"')

    label(240,-32, 'A   /   Meeting first' if front else 'B   /   Studio first',32)
    label(950,-32,'11.80 m   ×   6.22 m',27)
    room('common',0,270,800,140,'#d9f4ed')
    room('workshop',800,0,380,410,'#ffedce')
    room('meeting',meet,0,400,270,'#e7def8')
    room('studio',studio,0,400,270,'#d9f4ed')
    room('washroom',wc,410,240,212,'#cfebfa')
    room('store',store,410,220 if front else 160,212,'#f9d9c8')
    room('kitchen',lunch,410,340 if front else 560,212,'#eef1cf')
    room('rework',960,410,220,212,'#ffd4bd')
    if front:
        room('preparation',800,410,160,212,'#ffedce')
    partition(0,0,1180,0)
    partition(1180,0,1180,622)
    partition(1180,622,0,622)
    partition(0,0,0,280)
    opening(0,280,0,400)
    partition(0,400,0,622)
    for y,u in [(10,260),(420,610)]:
        segment([0,y,0,u],'#3bb4df',5)
    partition(400,0,400,270)
    partition(meet,270,meet+250,270)
    opening(meet+250,270,meet+360,270)
    partition(meet+360,270,meet+400,270)
    partition(800,0,800,280)
    opening(800,280,800,400)
    partition(800,400,800,622)
    for x in ([240,460,960] if front else [560,960]):
        partition(x,410,x,622)
    for x,w in [(wc,240),(store,220 if front else 160),(960,220)]:
        partition(x,410,x+25,410)
        opening(x+25,410,x+135,410)
        partition(x+135,410,x+w,410)

    plan['services'] = {'general ventilation':'engineer supply and return for occupied rooms',
                        'cooling':['studio','meeting','workshop'],
                        'rework':'dedicated source extraction to exterior, verify make-up air'}
    asset('video screen',meet+10,65,12,125,'#9677df')
    asset('camera',meet+23,120,10,12)
    asset('conference table',meet+100,85,180,80)
    for i in range(4):
        asset('seat'+str(i),meet+120+i%2*85,38+i//2*135,43,38,'#c4aaf6')
    label(meet+190,132,'Video calls')
    label(meet+188,248,'Meeting   /   4 seats')
    asset('intake counter',studio+8,92,68,160)
    label(studio+49,172,'Intake',21,-90)
    box(plan['clearXR'],'none','#168874','stroke-dasharray="9 6"')
    label(studio+240,93,'Teaching & capture',24)
    label(studio+240,142,'AR / VR',25)
    label(studio+240,182,'3 × 2.5 m clear')
    asset('folding capture table',studio+145,198,180,50,'#a7e5d8','parked upright during XR')
    label(studio+235,230,'Fold away',18)
    asset('test bench',820,12,280,80)
    label(960,60,'Shared diagnostics',23)
    for x in [860,1000]:
        asset('stool'+str(x),x,102,42,42,'#ffc774')
    asset('parts drawers',1120,10,48,124)
    label(1150,75,'Parts',17,-90)
    asset('cleaning bench',810 if front else 1100,540 if front else 151,140 if front else 68,68 if front else 110)
    if front:
        label(880,575,'Clean / prep',18)
    else:
        label(1140,205,'Prep',19,-90)
    label(951,222,'Repair bench',23)
    asset('rework station',971,534,143,75)
    asset('local extraction',1122,526,46,83,'#f99c70')
    label(1043,578,'Rework')
    label(1152,568,'LEV',17,-90)
    label(1070,490,'Extracted bay')
    asset('basin',wc+12,550,70,55)
    asset('WC',wc+156,530,55,75)
    label(wc+120,500,'Washroom')
    width = 220 if front else 160
    asset('locked shelves',store+10,551,width-20,56,'#efa583')
    label(store+width/2,497,'Secure store',19)
    asset('kitchenette',lunch+10,550,150,60)
    label(lunch+85,587,'Kitchenette',19)
    asset('folding lunch table',lunch+182,515,144,73)
    label(lunch+254,559,'Lunch')
    for i in range(2):
        asset('lunch chair '+str(i),lunch+193+72*i,463,43,43,'#d2d990')
    label(112,349,'Entry  →',25)
    label(500,349,'1.4 m circulation spine',22)
    label(978,349,'Staff access',20)
    segment([0,661,100,661],width=5)
    label(50,691,'1 m',18)
    label(670,674,'Teal openings    /    Blue glazing    /    LEV = local exhaust ventilation    /    Concept only',21)
    Path(key+'.svg').write_text('\n'.join(out+['</svg>'])+'\n',encoding='utf8')
    Path(key+'.json').write_text(json.dumps(plan,indent=2)+'\n',encoding='utf8')


if __name__ == '__main__':
    for key in 'AB':
        draw(key)

