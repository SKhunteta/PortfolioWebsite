"""Build with blender -b --python after-the-rain/quay-kit.py"""
from pathlib import Path
import random
root=Path(__file__).resolve().parent
exec((root/'model.py').read_text().split('# Rain-screen bungalow')[0])
rng=random.Random(37)
def pot():
    # Galvanised liner, folded bronze rim and shadow gap above foot.
    form([(0,y,0,r,r) for y,r in [(0,.28),(.07,.28),(.09,.325),(.63,.424),(.65,.416)]],0x674535,16)
    form([(0,y,0,r,r) for y,r in [(.625,.428),(.68,.427),(.68,.389)]],0xc49554,16)
    form([(0,y,0,.391,.391) for y in [.68,.689]],0x241d19,16)
    for i in range(41):
        theta=i*2.399
        x,z=cos(theta),sin(theta)
        span=rng.uniform(.3,.68)
        rise=rng.uniform(.35,.79)*(.94-span*.44)
        drop=rng.uniform(.14,.47)
        col=rng.choice([0x365f42,0x96a44b,0x697b32,0x859142,0x3a683b,0x558348])
        verts=[];faces=[]
        for j in range(5):
            u=j/4
            d=span*(.18+.82*u)
            ht=.68+rise*sin(u*1.94)-drop*(u**3)
            width=(.01+.052*sin(u*pi))
            for side in [-1,1]:
                verts.append([x*d+side*z*width,ht+side*width*.54,z*d-side*x*width])
            if j:
                v=2*j
                faces.append([v-2,v-1,v+1,v])
        mesh(verts,faces,col)
    save('sedge')
def lantern():
    bronze=0x8e694a
    form([(0,y,0,r,r) for y,r in [(-.36,.16),(-.31,.19),(-.28,.14),(.22,.14),(.23,.23),(.27,.23),(.34,.073)]],bronze,12)
    form([(0,y,0,.151,.151) for y in [-.26,.21]],'lamp',12)
    for k in range(6):
        slab(.154*sin(pi*k/3),-.033,.154*cos(pi*k/3),.014,.539,.014,0x322d27)
    save('cage')
pot();lantern()
(root.parent/'public/after-the-rain/quayKit.js').write_text('// Generated in Blender by quay-kit.py\nexport const kit='+json.dumps(out,separators=(',',':'))+'\n')
