"""Generate the indexed mesh kit used by both renderers. Run in Blender 4.3."""
import bpy, math, json, os
from math import sin,cos,pi
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
out={}
meshes=[]
def mesh(points,faces,pigment,smooth=False):
    m=bpy.data.meshes.new(str(pigment))
    m.from_pydata([(x,-z,y) for x,y,z in points],[],faces)
    m.update()
    o=bpy.data.objects.new(str(pigment),m)
    bpy.context.collection.objects.link(o)
    meshes.append((o,pigment,smooth))
def slab(x,y,z,w,h,d,c,slope=0):
    mesh([(x+a*w/2,y+b*h/2+a*w/2*slope,z+k*d/2) for k in [-1,1] for b in [-1,1] for a in [-1,1]],[(0,2,3,1),(4,5,7,6),(2,6,7,3),(0,1,5,4),(0,4,6,2),(1,3,7,5)],c)
def form(rings,c,n=12,start=0,axis=False):
    verts=[]
    for x,y,z,w,d in rings:
        for j in range(n):
            a=j*2*pi/n+start
            verts.append((x+cos(a)*w,y,z+sin(a)*d) if not axis else (x,y+cos(a)*w,z+sin(a)*d))
    faces=[]
    for i in range(len(rings)-1):
        for j in range(n):
            p=i*n+j;q=i*n+(j+1)%n
            faces.append((p,p+n,q+n,q))
    faces.extend([tuple(range(n)),tuple(range(len(verts)-1,len(verts)-n-1,-1))])
    mesh(verts,faces,c,True)
def save(id):
    verts=[];faces=[]
    for obj,c,smooth in meshes:
        g=obj.data;g.calc_loop_triangles()
        b=len(verts)
        for v in g.vertices:
            x,z,y=v.co
            verts.append([round(x,4),round(y,4),round(-z,4)])
        for tri in g.loop_triangles:
            n=tri.normal
            if smooth:n=sum((g.vertices[i].normal for i in tri.vertices),Vector())/3
            f=min(1,.79+.17*n.z+.075*n.x-.055*n.y)
            faces.append([*[b+i for i in tri.vertices],c,round(f,2)])
        obj.hide_render=True
    out[id]=[verts,faces]
    print(id,len(verts),len(faces))
    meshes.clear()

# Rain-screen bungalow, 9.2 m by 8.4 m, porch facing positive Z.
graphite=0x263338;flash=0x687376;fir=0xb57543;trim=0xd3c8ae
slab(0,.31,0,9.32,.47,8.49,0x847f78)
slab(0,2.09,0,9.2,3.14,8.4,'siding')
for k in [-1,1]:
    mesh([(-4.6,3.62,4.2*k),(4.6,3.62,4.2*k),(0,6.38,4.2*k)],[(0,1,2)],'siding')
    for j in range(17):
        x=j*.265+.1;h=2.65-.59*x
        if h>.01:slab(k*x,3.63+h/2,4.226,.04,h,.055,fir)
    for j in range(12):
        slab(k*2.58,4.934,-4.64+j*.85,5.2,.05,.048,0x414d52,-k*.59)
    slab(k*2.58,4.81,0,5.2,.2,9.5,graphite,-k*.59)
    slab(k*2.58,4.76,4.76,5.21,.24,.09,fir,-k*.59)
    slab(k*5.08,3.27,0,.15,.16,9.58,flash)
    for side in [-1,1]:
        slab(4.64*k,1.96,side*4,.09,3.35,.11,graphite)
    for z in [-2.65,0,2.65]:
        slab(k*4.61,2.15,z,.06,1.71,1.63,graphite)
        slab(k*4.65,2.15,z,.05,1.52,1.43,'glass')
        slab(k*4.69,2.15,z,.04,1.52,.08,flash)
    for z in [-4.25,4.25]:
        x=k*2.73
        slab(x,1.99,z,2.72,2.42,.16,graphite)
        for j in [-1,0,1]:
            slab(x+j*.87,2,z*1.021,.79,2.22,.04,'lit' if k==1 or j==0 else 'glass')
            slab(x+j*.87,2.54,z*1.03,.81,.068,.05,graphite)
        slab(x,.77,z,2.87,.1,.44,trim)
    slab(k*1.25,1.77,5.39,.145,2.58,.145,fir)
    slab(k*.99,2.29,4.36,.12,.36,.1,'lamp')
slab(0,1.71,4.26,1.6,2.39,.22,graphite)
slab(0,1.69,4.39,1.36,2.25,.056,fir)
slab(-.38,1.82,4.44,.36,1.89,.04,'lit')
slab(.52,1.65,4.46,.05,.44,.075,graphite)
slab(0,3.03,4.98,3.18,.17,1.97,graphite)
for j in range(3):slab(0,.16+.16*j,5.31-j*.27,3.1-.2*j,.16,2.33,0x898178)
slab(-3.04,4.14,-1,.76,2.79,.93,0x936148)
slab(-3.04,5.58,-1,.87,.11,1.07,graphite)
slab(0,6.39,0,.2,.117,9.53,flash)
save('house')
# Contoured electric wagon. Body stamped around sections along wheelbase.
def shell(sections,pigment):
    pts=[];fs=[]
    for z,w,y0,y1 in sections:
        for s,q in [(-.91,0),(-1,.23),(-1,.68),(-.92,.91),(-.73,.99),(0,1),(.73,.99),(.92,.91),(1,.68),(1,.23),(.91,0)]:
            pts.append((s*w,y0+(y1-y0)*q,z))
    for i in range(len(sections)-1):
        for j in range(11):
            a=i*11+j;b=i*11+(j+1)%11
            fs.append((a,a+11,b+11,b))
    fs.extend([tuple(range(11)),tuple(range(len(pts)-1,len(pts)-12,-1))])
    mesh(pts,fs,pigment)
shell([(-2.24,.78,.28,.92),(-2.11,.93,.24,1.01),(-1.52,.96,.235,1.02),(.86,.935,.24,.98),(1.51,.95,.25,.93),(2.12,.87,.27,.77),(2.22,.75,.33,.7)],'paint')
shell([(-2.07,.82,.92,1),(-1.66,.84,.97,1.41),(-1.35,.83,.97,1.51),(-.51,.83,.96,1.54),(.32,.81,.955,1.47),(1.15,.846,.86,.96)],'glass')
slab(0,1.499,-.55,1.32,.066,1.69,'paint')
slab(0,.474,2.222,1.28,.2,.02,graphite)
for k in [-1,1]:
    slab(.827*k,1.21,-.27,.059,.51,.092,graphite)
    slab(k*.97,1.05,.66,.218,.136,.215,'paint')
    slab(k*.935,.334,0,.045,.082,2.2,graphite)
    for j in [-1,1]:
        slab(k*.942,.802,j*.56-.54,.045,.034,.225,flash)
        slab(k*.588,.792-.164*j,j*2.192,.474,.088,.109,'lamp' if j==1 else 'tail')
        slab(0,.496,j*2.25,.43,.13,.02,trim)
        form([(k*x,.364,j*1.41,r,r) for x,r in [(.73,.317),(.77,.354),(.965,.354),(.999,.309)]],0x141718,16,axis=True)
        form([(k*x,.364,j*1.41,.233,.233) for x in [.99,1.008]],flash,14,axis=True)
        for a in range(6):
            slab(k*1.012,.364+.129*cos(a*pi/3),j*1.41+.129*sin(a*pi/3),.012,.115,.09,graphite)
save('wagon')
# Coats, collars, heads, and the bent arm that carries the umbrella.
form([(0,y,z,w,d) for y,z,w,d in [(.68,-.038,.224,.167),(.72,-.035,.235,.17),(.96,0,.186,.147),(1.1,0,.167,.124),(1.27,.012,.206,.146),(1.355,0,.224,.115),(1.4,0,.128,.094)]],'coat',16)
form([(0,y,0,w,w) for y,w in [(1.34,.118),(1.387,.147),(1.459,.112)]],0x493d38)
form([(0,y,z,w,d) for y,z,w,d in [(1.414,.018,.059,.063),(1.45,.05,.076,.084),(1.505,.035,.094,.108),(1.57,.017,.091,.112),(1.635,0,.076,.078)]],'skin',16)
form([(0,y,z,w,d) for y,z,w,d in [(1.45,-.069,.068,.051),(1.529,-.036,.106,.104),(1.588,0,.109,.136),(1.64,0,.095,.111),(1.687,-.014,.047,.052)]],0x302520,16)
mesh([(-.02,1.506,.137),(.02,1.506,.137),(0,1.514,.16),(0,1.55,.133)],[(0,2,3),(2,1,3)],'skin')
for k in [-1,1]:
    slab(k*.043,1.543,.136,.025,.009,.009,graphite)
    form([(x*k,y,z,w,w) for x,y,z,w in [(.248,1.028 if k==1 else .78,.025,.057),(.258,1.074,-.02,.078),(.213,1.31,.004,.084),(.183,1.369,.002,.044)]],'coat',10)
form([(.23,1.03,.02,.078,.065),(.213,1.114,.153,.066,.112),(.193,1.155,.174,.044,.082)],'coat',10)
for x,y,z in [(.186,1.153,.19),(-.24,.765,.04)]:
    form([(x,y+v,z,r,r) for v,r in [(-.085,.026),(-.025,.051),(.04,.043)]],'skin',9)
save('walker')
with open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','public','after-the-rain','kit.json'),'w') as f:json.dump(out,f,separators=(',',':'))
