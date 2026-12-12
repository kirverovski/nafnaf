"""Reconstructed costume concept, modeled from the visible Nafnafiki front/side photographs.
Unseen garment seams, rear quills, and covered shoes are a design inference, not a scan.
"""
import bpy, math, sys
from pathlib import Path
from mathutils import Vector
from mathutils.kdtree import KDTree
from math import sin, cos, pi, sqrt
OUT=Path(sys.argv[sys.argv.index('--')+1]).resolve()
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
def color(h):
    s=[int(h[i:i+2],16)/255 for i in [0,2,4]]
    return tuple(c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4 for c in s)
def material(name,hex,roughness=.86,metallic=0):
    m=bpy.data.materials.new(name); rgb=color(hex); m.diffuse_color=(*rgb,1)
    m.use_nodes=True; p=m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value=(*rgb,1);p.inputs['Roughness'].default_value=roughness
    p.inputs['Metallic'].default_value=metallic
    return m
blue=material('Royal blue · plush costume','2B54D2')
blue_hi=material('Cobalt · shaped head and quills','2B52D1')
blue_dark=material('Indigo · piping and zipper seams','162F87')
blue_seam=material('Royal blue · fabric stitching','2B4AB3')
tan=material('Golden beige · chest and sleeves','C39B55')
muzzle=material('Warm beige · foam muzzle','E6BD76',.8)
thread=material('Gold-brown · stitched perimeter','9C753F')
mouth=material('Smile seam','866031')
ivory=material('Ivory · padded gloves','F8F3DE')
white=material('Eye enamel','FFFCE8',.52)
cuff=material('Folded white cuff','E9E6D8')
iris=material('Forest green · iris','1B7643',.31)
pupil=material('Pupil and nose','121C2D',.38)
sole=material('Navy · guessed fabric footwear','112E79',.75)
zipmat=material('Muted pull tab','5878B8',.51,.12)
def objmesh(name,verts,faces,m,smooth=True):
    me=bpy.data.meshes.new(name); me.from_pydata(verts,[],faces); me.update()
    o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);o.data.materials.append(m)
    for poly in me.polygons:poly.use_smooth=smooth
    return o
def ell(name,pos,size,m,num=24,rings=14,rotation=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=num,ring_count=rings,location=pos)
    o=bpy.context.object;o.name=name;o.scale=size
    if rotation:o.rotation_euler=rotation
    o.data.materials.append(m)
    for p in o.data.polygons:p.use_smooth=True
    return o
def mix(p0,p1,p2,p3,t):
    return .5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t*t+(-p0+3*p1-3*p2+p3)*t*t*t)
def interpolate(table,steps):
    data=[Vector(x) for x in table]
    return [mix(data[max(i-1,0)],data[i],data[i+1],data[min(i+2,len(data)-1)],j/steps) for i in range(len(data)-1) for j in range(steps)]+data[-1:]
def loft(name,control,material,seg=24,steps=4,waves=0,mode='general',guide=None):
    samples=interpolate(control,steps)
    centers=[Vector(q[:3]) for q in samples]
    vs=[]; fs=[]
    for i,c in enumerate(centers):
        t=(centers[min(i+1,len(centers)-1)]-centers[max(0,i-1)]).normalized()
        axis=Vector(guide or (1,0,0))
        if abs(axis.dot(t))>.96:axis=Vector((0,1,0))
        u=(axis-t*axis.dot(t)).normalized();v=t.cross(u).normalized()
        q=samples[i]
        for j in range(seg):
            a=2*pi*j/seg
            k=1+waves*(.64*sin(5*a+11*i/max(len(centers)-1,1))+.36*sin(8*a-16*i/max(len(centers)-1,1)))
            x=max(.001,q[3])*cos(a)*k;y=max(.001,q[4])*sin(a)*k
            vs.append(tuple(c+u*x+v*y))
        if i:
            for j in range(seg):
                k=i*seg;j2=(j+1)%seg
                fs.append((k-seg+j,k-seg+j2,k+j2,k+j))
    fs.insert(0,tuple(reversed(range(seg))));fs.append(tuple(range(len(vs)-seg,len(vs))))
    return objmesh(name,vs,fs,material)
def tubing(name,pts,r,m,seg=8,steps=3):
    return loft(name,[(*xyz,r,r) for xyz in pts],m,seg,steps)
def tor(name,center,R,minor,m,ellipse=(1,1),seg=36,tube=10):
    v=[];f=[];cx,cy,cz=center
    for i in range(seg):
        a=2*pi*i/seg
        for j in range(tube):
            b=2*pi*j/tube;q=R+minor*cos(b)
            v.append((cx+q*cos(a)*ellipse[0],cy+q*sin(a)*ellipse[1],cz+minor*sin(b)))
    for i in range(seg):
        for j in range(tube):
            f.append((i*tube+j,((i+1)%seg)*tube+j,((i+1)%seg)*tube+(j+1)%tube,i*tube+(j+1)%tube))
    return objmesh(name,v,f,m)

# Main jumpsuit: torso shaped at the waist, then tapered into neck.
body=[
 (0,.025,.805,.025,.042),(0,.028,.843,.167,.089),
 (0,.027,.91,.229,.127),(0,.027,1.025,.209,.132),
 (0,.023,1.16,.204,.135),(0,.020,1.297,.254,.149),
 (0,.026,1.388,.263,.139),(0,.02,1.439,.194,.118),
 (0,.015,1.477,.098,.081),(0,.017,1.486,.033,.031)]
loft('Jumpsuit · fitted royal blue torso',body,blue,48,4,.008)
for s in [-1,1]:
    def x(a):return s*a
    leg=[(x(.146),.016,.098,.073,.080),(x(.148),.024,.141,.082,.084),
      (x(.153),.033,.246,.086,.092),(x(.145),.023,.375,.104,.099),
      (x(.122),.029,.469,.112,.104),(x(.112),.047,.595,.115,.111),
      (x(.107),.041,.714,.116,.116),(x(.106),.025,.826,.111,.113),
      (x(.105),.024,.906,.079,.094),(x(.096),.018,.94,.010,.030)]
    loft(f'Jumpsuit · leg {s}',leg,blue,28,4,.027)
    tubing(f'Trouser outside seam {s}',[(x(.212),.017,.17),(x(.239),.027,.325),(x(.235),.037,.47),(x(.229),.052,.63),(x(.219),.041,.783),(x(.208),.045,.873)],.0024,blue_seam)
    for i,(zz,rr) in enumerate([(0.157,.080),(.177,.083)]):
        pts=[(x(.148)+rr*cos(k*pi/8),.025+rr*.98*sin(k*pi/8),zz+.005*cos(k*pi/8+s)) for k in range(10,26)]
        tubing(f'Ankle fold {s} {i}',pts,.0024,blue_seam,7,2)
    ell(f'Bootcover · shape inferred {s}',(x(.154),-.047,.089),(.087,.156,.086),blue_dark,24,16,(0,0,x(.13)))
    ell(f'Flat padded sole {s}',(x(.154),-.062,.031),(.093,.165,.029),sole,28,12,(0,0,x(.13)))
    tubing(f'Boot border {s}',[(x(.154)+.088*cos(k*pi/12),-.059+.151*sin(k*pi/12),.048+.009*cos(k*pi/12)**2) for k in range(25)],.0035,blue_seam,7,2)
tor('Neck ring · blue knit',(0,.015,1.454),.097,.018,blue_dark,(1,.9))
ell('Dark inner lining beneath mascot head',(0,.013,1.489),(.107,.098,.082),blue_dark)
# Chest appliqué lies flush against the fleece and follows its curvature.
upper=[(.895,.012),(.923,.238),(.964,.422),(1.04,.591),(1.165,.777),(1.288,.88),(1.365,.877),(1.405,.737),(1.429,.46),(1.44,.015)]
xs=interpolate(upper,3); rings=interpolate(body,6)
def garment(z):
    for a,b in zip(rings,rings[1:]):
        if a[2]<=z<=b[2]:
            t=(z-a[2])/max(.0001,b[2]-a[2]);return a.lerp(b,t)
    return min(rings,key=lambda a:abs(a[2]-z))
def bib_point(z,t,offset):
    b=garment(z)
    return ((b[3]+offset)*sin(t),b[1]-(b[4]+offset)*cos(t),z)
vs=[];fr=[]
for i,(z,w) in enumerate(xs):
    for k in range(27):
        t=w*(2*k/26-1);vs.append(bib_point(z,t,.006+ .002*cos(t*4)**2))
    if i:
        for j in range(26):
            a=(i-1)*27+j;fr.append((a,a+1,a+28,a+27))
objmesh('Golden chest panel · shaped fleece applique',vs,fr,tan)
for s in [-1,1]:
    tubing('Bib perimeter stitch '+str(s),[bib_point(z,w*s,.009) for z,w in xs],.0024,thread,7,2)
# Stitched rear closure. The photos don't show the back: this closure is inferred.
def backpt(z,offset=0):
    q=garment(z);return (offset,q[1]+q[4]+.0035,z)
tubing('Inferred rear closure · blue zipper edge',[backpt(z) for z in [1.01,1.104,1.2,1.30,1.397,1.448]],.004,blue_dark)
ell('Inferred rear zipper pull',backpt(1.403,.005),(.008,.010,.018),zipmat,14,9)
for s in [-1,1]:
    # Arms taper from plush rounded shoulders to cuffs, gently bent outwards.
    a=1 if s==1 else 0
    arm=[(s*.203,.013,1.358,.028,.026),(s*.245,.002,1.339,.069,.069),
      (s*.290,-.007,1.285,.076,.067),(s*.335,-.009,1.185,.069,.062),
      (s*.356,-.026,1.108,.066,.059),(s*.351,-.070,1.035,.069,.055),
      (s*.344,-.113,1.004,.056,.046),(s*.337,-.148,.974,.044,.042)]
    loft(f'Golden folded sleeve {s}',arm,tan,28,4,.032)
    tubing(f'Sleeve stitch {s}',[(s*.284,.029,1.304),(s*.347,.044,1.224),(s*.382,.027,1.146),(s*.388,-.008,1.078),(s*.375,-.074,1.018)],.0021,thread)
    ell(f'Rolled white wrist cuff {s}',(s*.341,-.149,.979),(.059,.053,.041),cuff,24,12,(.63,0,s*.14))
    ell(f'Glove palm {s}',(s*.34,-.181,.937),(.058,.041,.067),ivory,24,14,(.36,0,-s*.10))
    for j in range(4):
        xx=s*(.306+j*.020)
        pts=[(xx,-.185,.920,.0165,.0175),(xx+s*.003,-.210,.902-.005*(j==2),.016,.017),(xx+s*.002,-.225,.888+.006*abs(j-1),.012,.013),(xx,-.229,.881+.006*abs(j-1),.003,.003)]
        loft(f'Padded glove finger {s} {j}',pts,ivory,14,3)
    loft(f'Glove thumb {s}',[(s*.302,-.166,.956,.023,.023),(s*.287,-.193,.937,.021,.022),(s*.293,-.218,.916,.015,.017),(s*.303,-.226,.908,.003,.003)],ivory,16,3)
    for j in range(3):
        xx=s*(.329+j*.014)
        tubing(f'Glove top crease {s} {j}',[(xx,-.218,.945),(xx-s*.002,-.221,.934),(xx+s*.002,-.222,.926)],.002,cuff,7,3)
# Soft oversized mascot head. Quills are built as complete tapered volumes.
ell('Mascot head · cobalt fleece shell',(0,-.005,1.733),(.284,.225,.245),blue_hi,40,26)
ell('Head opening and jaw guard',(0,.014,1.526),(.182,.128,.081),blue_hi)
loft('Tall center crown quill',[(0,.033,1.858,.123,.119),(.004,.070,1.989,.115,.107),(-.003,.139,2.104,.094,.074),(-.018,.215,2.205,.052,.044),(-.038,.288,2.291,.007,.008),(-.041,.297,2.302,.001,.001)],blue_hi,30,6)
for s in [-1,1]:
    loft(f'Upper swept quill {s}',[(s*.104,.027,1.847,.112,.11),(s*.203,.083,1.955,.100,.102),(s*.275,.161,2.040,.082,.079),(s*.350,.256,2.093,.040,.045),(s*.391,.345,2.115,.005,.006),(s*.396,.354,2.115,.001,.001)],blue_hi,28,5)
    loft(f'Middle swept quill {s}',[(s*.176,.046,1.738,.127,.123),(s*.261,.112,1.765,.107,.099),(s*.339,.217,1.782,.075,.069),(s*.393,.326,1.772,.038,.037),(s*.423,.418,1.734,.003,.004)],blue_hi,28,5)
    loft(f'Lower tapered quill {s}',[(s*.152,.058,1.615,.096,.092),(s*.211,.129,1.6,.087,.080),(s*.254,.223,1.578,.063,.053),(s*.28,.319,1.545,.025,.024),(s*.288,.374,1.519,.002,.003)],blue_hi,26,5)
    loft(f'Ear · blue fabric shell {s}',[(s*.143,-.094,1.829,.089,.059),(s*.178,-.103,1.886,.086,.053),(s*.194,-.103,1.944,.059,.044),(s*.215,-.089,1.984,.019,.018),(s*.219,-.087,1.990,.002,.003)],blue_hi,24,4)
    loft(f'Ear · gold insert {s}',[(s*.151,-.147,1.850,.065,.016),(s*.178,-.151,1.895,.057,.024),(s*.198,-.149,1.944,.035,.017),(s*.213,-.113,1.973,.006,.003)],muzzle,22,4)
    tubing(f'Ear stitch {s}',[(s*.104,-.158,1.867),(s*.141,-.169,1.935),(s*.205,-.132,1.964),(s*.22,-.167,1.91),(s*.192,-.175,1.862)],.003,thread)
    ell(f'Eye insert {s}',(s*.109,-.191,1.733),(.097,.058,.111),white,32,20,(0,s*.14,-s*.17))
    ell(f'Green iris {s}',(s*.113,-.248,1.734),(.034,.018,.076),iris,24,16,(0,s*.13,-s*.15))
    ell(f'Dark pupil {s}',(s*.113,-.263,1.736),(.022,.009,.058),pupil,22,14,(0,s*.13,-s*.15))
    ell(f'Eye glint {s}',(s*.116,-.270,1.690),(.010,.004,.013),white,16,11)
    # Molded upper eyebrow follows the near-center sloping eye edge.
    loft(f'Cobalt brow {s}',[(s*.019,-.216,1.706,.014,.025),(s*.048,-.225,1.755,.024,.027),(s*.085,-.232,1.808,.037,.036),(s*.142,-.204,1.848,.04,.038),(s*.198,-.164,1.833,.029,.03),(s*.214,-.145,1.797,.016,.018)],blue_hi,24,4)
# Continuous muzzle with padded cheek lobes and stitched smile matching front shot.
ell('Soft muzzle shell',(0,-.198,1.623),(.222,.105,.093),muzzle,44,28)
ell('Black plush nose',(0,-.300,1.711),(.049,.046,.054),pupil,30,18,(.12,0,0))
def muzzle_front(x,z,offset=.003):
    inside=1-(x/.222)**2-((z-1.623)/.093)**2
    return (x,-.198-.105*sqrt(max(.025,inside))-offset,z)
tubing('Curved smile seam',[muzzle_front(x,z) for x,z in [(-.154,1.604),(-.127,1.597),(-.090,1.598),(-.062,1.611),(-.042,1.629)]],.0042,mouth,10,5)
tubing('Bottom muzzle saddle stitch',[muzzle_front(x,z,.0015) for x,z in [(-.148,1.569),(-.109,1.548),(-.058,1.538),(0,1.534),(.064,1.539),(.112,1.549),(.15,1.569)]],.0018,thread,7,4)
def pack_materials():
    # Merge per material, reducing browser draw calls while retaining mesh normals.
    groups={}
    for o in list(bpy.context.scene.objects):
        if o.type=='MESH':groups.setdefault(o.data.materials[0].name,[]).append(o)
    for name,objs in groups.items():
        bpy.ops.object.select_all(action='DESELECT')
        for o in objs:o.select_set(True)
        bpy.context.view_layer.objects.active=objs[0]
        if len(objs)>1:bpy.ops.object.join()
        active=bpy.context.view_layer.objects.active;active.name=name
        bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
pack_materials()
if '--blend' in sys.argv:bpy.ops.wm.save_as_mainfile(filepath=str(OUT.with_suffix('.blend')))
bpy.ops.export_scene.gltf(filepath=str(OUT),export_format='GLB',export_normals=True,export_yup=True,export_materials='EXPORT',export_animations=False,export_texcoords=False)
