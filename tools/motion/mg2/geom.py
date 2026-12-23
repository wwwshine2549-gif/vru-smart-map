import sys,re,json,math
sys.path.insert(0,'mg/pylib')
from lxml import etree
from svgelements import Path, Matrix
from shapely.geometry import Polygon, LineString, Point, MultiPolygon
from shapely.ops import unary_union
root=etree.fromstring(open('mg2/map_home.svg').read().encode())
def mix(c,p,w=(255,255,255)):
    c=c.lstrip('#'); r=[int(c[i:i+2],16) for i in (0,2,4)]
    return '#%02x%02x%02x'%tuple(round(a*p+b*(1-p)) for a,b in zip(r,w))
# class -> (fill, fillOpacity, stroke, strokeWidth, strokeOpacity)
S={'m-out':('#dfe9da',1),'m-campus':('#f0f5ea',1),'m-hwy':('#a3aaa8',1),'m-field':('#d5e4bd',1),'m-garden':('#c5dcaa',1),'m-forest':('#b3cf9f',1),'m-park':('#d8dadb',1),
'm-water':('#a3cfe4',1,'#86b9d2',1),'m-court':('#5fa48a',1,'#ffffff',.8),'m-fount':('#ffffff',.55),'m-shed':('#cfcdc4',1,'#ffffff',.6),'m-pav':('#c98a78',1,'#ffffff',.8),'m-tower':('#5f78c9',1,'#ffffff',1),
'm-tree':('#86bd7a',.7,'#6da563',.6,.45),'m-deck':('#ffffff',1,'#b9c4bd',.6),'m-shade':('#101a24',.1),'m-ridge':(None,0,'#ffffff',.7,.6),'m-poolw':('#3fc0e6',1,'#ffffff',1.2),'m-track':('#c9694f',1),
'm-lane':(None,0,'#ffffff',.6,.45),'m-pitch':('#86b862',1),'m-mark':(None,0,'#ffffff',.9,.8)}
out=[]; blds={}
def tf(el):
    t=el.get('transform'); return Matrix(t) if t else Matrix()
def num(e,k,d=0): 
    v=e.get(k); return float(v) if v not in (None,'') else d
def rings(el):
    """คืน (list ของเส้นจุด, closed)"""
    n=etree.QName(el).localname
    if n=='rect':
        x,y,w,h=(num(el,k) for k in('x','y','width','height')); 
        if w<=0 or h<=0: return []
        r=min(num(el,'rx'),w/2,h/2)
        if r>=3: return [(list(Polygon([(x+r,y+r),(x+w-r,y+r),(x+w-r,y+h-r),(x+r,y+h-r)]).buffer(r,quad_segs=5).exterior.coords) if w>2*r and h>2*r else list(LineString([(x+r,y+r),(x+w-r,y+h-r)]).buffer(r,quad_segs=5).exterior.coords),True)]
        return [([(x,y),(x+w,y),(x+w,y+h),(x,y+h)],True)]
    if n=='circle':
        c,d,r=num(el,'cx'),num(el,'cy'),num(el,'r'); 
        if r<=0: return []
        k=12 if r<8 else 28
        return [([(c+r*math.cos(a*2*math.pi/k),d+r*math.sin(a*2*math.pi/k)) for a in range(k)],True)]
    if n=='ellipse':
        c,d,rx,ry=num(el,'cx'),num(el,'cy'),num(el,'rx'),num(el,'ry'); k=32
        return [([(c+rx*math.cos(a*2*math.pi/k),d+ry*math.sin(a*2*math.pi/k)) for a in range(k)],True)]
    if n in('polygon','polyline'):
        v=[float(x) for x in re.findall(r'-?[\d.]+(?:e-?\d+)?',el.get('points'))]; return [(list(zip(v[::2],v[1::2])),n=='polygon')]
    if n=='line': return [([(num(el,'x1'),num(el,'y1')),(num(el,'x2'),num(el,'y2'))],False)]
    if n=='path':
        res=[]; cur=[]; closed=False
        for sg in Path(el.get('d')):
            nm=type(sg).__name__
            if nm=='Move':
                if len(cur)>1: res.append((cur,closed))
                cur=[(sg.end.x,sg.end.y)]; closed=False
            elif nm=='Line': cur.append((sg.end.x,sg.end.y))
            elif nm=='Close':
                closed=True
            else:
                for i in range(1,11): q=sg.point(i/10); cur.append((q.x,q.y))
        if len(cur)>1: res.append((cur,closed))
        return res
    return []
def ap(m,pts): 
    o=[]
    for x,y in pts: q=m.point_in_matrix_space((x,y)); o.append((q.x,q.y))
    return o
def emit(layer,color,a,geom,b=None):
    if geom.is_empty: return
    gs=geom.geoms if hasattr(geom,'geoms') else [geom]
    for g in gs:
        if g.geom_type!='Polygon' or g.area<.02: continue
        rs=[[round(v,2) for p in r.coords[:-1] for v in p] for r in [g.exterior,*g.interiors]]
        out.append([layer,color,a,rs]+([b] if b else []))
def walk(el,m,ctx):
    n=etree.QName(el).localname if isinstance(el.tag,str) else ''
    if n in('title','text',''): return
    i=el.get('id') or ''; cl=(el.get('class') or '').split()
    if i in('m-route','m-glow','m-text'): return
    c=dict(ctx)
    if i: c['layer']=i
    m2=tf(el)*m
    st=el.get('style') or ''
    mm=re.search(r'--c:\s*(#\w+)',st)
    if mm: c['c']=mm.group(1)
    if el.get('data-n'): c['b']=el.get('data-n'); t=el.find('{*}title'); blds[c['b']]={'t':t.text if t is not None else '','c':c.get('c'),'p':[]}
    if n=='g':
        c['cls']=c.get('cls',[])+cl
        for k in el: walk(k,m2,c)
        return
    if n=='svg':
        for k in el: walk(k,m2,c)
        return
    cls=cl or []; key=next((k for k in cls if k in S),None); L=c.get('layer')
    par=c.get('cls',[])
    for pts,closed in rings(el):
        pts=ap(m2,pts)
        poly=Polygon(pts).buffer(0) if len(pts)>2 else None
        if L=='m-shadow':
            if poly: emit('shadow','#2b3a33',.2,poly)
            continue
        if L=='m-zones':
            continue
        if 'm-rcase' in par or 'm-roads' in par or 'm-rline' in par:
            w=el.get('stroke-width') or (re.search(r'stroke-width:\s*([\d.]+)',st) or [0,None])[1]
            if 'm-rline' in par:
                ls=LineString(pts); d=0; segs=[]
                while d<ls.length: 
                    from shapely.ops import substring
                    segs.append(substring(ls,d,min(d+6,ls.length)).buffer(.5,cap_style=2)); d+=12
                for s in segs: emit('rline','#c9c5b5',1,s)
            else:
                col='#c3c5c1' if 'm-rcase' in par else ('#fbf3e2' if 'path' in cl else '#ffffff')
                if 'gs' in cl: col='#d98a4a'
                emit('rcase' if 'm-rcase' in par else 'road',col,1,LineString(pts).buffer(float(w or 4)/2,quad_segs=5))
            continue
        if key=='m-roof' or 'm-roof' in cls:
            if poly:
                col=mix(c['c'],.72); emit('bld',col,1,poly,c.get('b')); emit('bld','#ffffff',1,poly.exterior.buffer(.5,join_style=2)); blds[c['b']]['p'].append([round(v,1) for p in poly.exterior.coords[:-1] for v in p])
            continue
        if not key: 
            continue
        s=S[key]
        if s[0] and poly: 
            col='#e6cf9c' if 'sand' in cls else s[0]
            emit(L if L!='m-blds' else 'bld',col,s[1],poly)
        if len(s)>2:
            ls=LineString(pts+[pts[0]] if closed else pts)
            emit(L if L!='m-blds' else 'bld',s[2],s[4] if len(s)>4 else 1,ls.buffer(s[3]/2,cap_style=2,join_style=2))
walk(root,Matrix(),{})
for k,b in blds.items():
    u=unary_union([Polygon(list(zip(p[::2],p[1::2]))) for p in b['p']]); b['cx'],b['cy']=[round(v,1) for v in (u.centroid.x,u.centroid.y)]; b['bb']=[round(v,1) for v in u.bounds]
json.dump({'polys':out,'blds':blds},open('mg2/geom.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(out),len(blds)); 
for k in ['1','2','10','11','12','13','14','15','101','102','113','112']: print(k,blds.get(k,{}).get('t'),blds.get(k,{}).get('cx'),blds.get(k,{}).get('cy'),blds.get(k,{}).get('bb'))
from collections import Counter; print(Counter(o[0] for o in out))
