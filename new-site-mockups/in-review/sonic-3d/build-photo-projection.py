"""Experimental photo projection, not a scan. The front and profile images are unchanged
Nafnafiki source pixels; the approved rear image is inferred.  Generate a textured GLB
with a new mask hull and keep plausible garment geometry for unobserved areas."""
from pathlib import Path
import struct, json, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from skimage.measure import marching_cubes
here=Path(__file__).parent.resolve()
root=here.parent.parent
src_front=Path(sys.argv[1]) if len(sys.argv)>1 else root/'naf-preview/cutouts/anim-sonic.webp'
src_side=Path(sys.argv[2]) if len(sys.argv)>2 else root/'naf-preview/full-cutouts/source/anim-sonic2.webp'
src_rear=Path(sys.argv[3]) if len(sys.argv)>3 else root/'generated_images/Соник - пробный вид со спины.png'
src_base=Path(sys.argv[4]) if len(sys.argv)>4 else here.parent/'sonic-3d/sonic-concept.glb'
F,S,B=[np.asarray(Image.open(p).convert('RGB')).astype(np.float32) for p in (src_front,src_side,src_rear)]
assert [x.shape for x in (F,S,B)]==[(1400,1050,3),(1305,1088,3),(1448,1086,3)]
def classify(im):
    r,g,b=np.moveaxis(im,-1,0)
    return (b-r>45)&(b-g>34),(r-b>29)&(g-b>8)
def fill(mask):
    n,c=ndi.label(ndi.binary_closing(mask,iterations=3))
    count=np.bincount(n.reshape(-1)); count[0]=0
    return ndi.binary_fill_holes(n==count.argmax())
def make_mask(img,typ):
    blue,tan=classify(img)
    y,x=np.ogrid[:img.shape[0],:img.shape[1]]
    if typ=='f':
        # The dark nose is enclosed by the connected blue/ochre costume.
        mask= (blue|tan|((img.max(-1)<68)&(y>350)&(x>305)&(x<655))) & (y>24)&(y<743)&(x>175)&(x<933)
    elif typ=='s':
        mask=((blue&((y<449)|(x<410)))|(tan&(x<392)&(y<455))|((img.max(-1)<73)&(x>150)&(x<294)&(y>229)&(y<393))) & (y<480)&(x>125)&(x<612)
    else:
        mask=blue&(y<555)&(x>215)&(x<872)
    return fill(mask)
Mf,Ms,Mb=[make_mask(i,k) for i,k in zip((F,S,B),('f','s','b'))]
dF=ndi.distance_transform_edt(~Mf)-ndi.distance_transform_edt(Mf)
dS=ndi.distance_transform_edt(~Ms)-ndi.distance_transform_edt(Ms)
dB=ndi.distance_transform_edt(~Mb)-ndi.distance_transform_edt(Mb)
for n,m in [('front',Mf),('side',Ms),('rear',Mb)]:
    yy,xx=np.where(m);print(n,'hull ROI', (int(xx.min()),int(yy.min()),int(xx.max()),int(yy.max())),len(yy))
def lookup(im,u,v,cval=0):
    return ndi.map_coordinates(im,(v,u),order=1,mode='constant',cval=cval)
def sample(img,u,v):
    return np.stack([lookup(img[:,:,i],u,v) for i in range(3)],axis=-1)
def f_uv(X,Y,Z):return 515+X*824,738-(Y-1.465)*830
def b_uv(X,Y,Z):return 548-X*753,548-(Y-1.465)*617
def s_uv(X,Y,Z):return 363-Z*690,467-(Y-1.465)*613
def hull():
    step=.0102
    low=np.array([-.455,1.435,-.410],dtype=np.float32)
    xx=np.arange(low[0],.485,step,dtype=np.float32)
    yy=np.arange(low[1],2.359,step,dtype=np.float32)
    zz=np.arange(low[2],.389,step,dtype=np.float32)
    X,Y,Z=np.meshgrid(xx,yy,zz,indexing='ij')
    u,v=f_uv(X,Y,Z); fd=lookup(dF,u,v,cval=45)/824
    # The source profile is cropped at the top. Clamp only its top edge; the
    # complete front silhouette sets the tip. Rear photo supplies colour.
    u,v=s_uv(X,Y,Z)
    curve=(.165*(np.abs(X)/.36)**2)*np.exp(-((Y-1.69)/.233)**4)
    profileU=u-690*curve*np.clip((Z+.035)/.2,0,1)
    sv=np.maximum(v,10)
    sd=lookup(dS,profileU,sv,cval=45)/690
    # As photographed, the taller spines are curved padded fabric. A soft
    # intersection avoids extruding an exact rectangular cross-section.
    k=.055
    h=np.maximum(k-np.abs(fd-sd),0)/k
    d=np.maximum(fd,sd)+.25*k*h*h
    d=np.maximum(d,(np.abs(Z)-.37))
    d=ndi.gaussian_filter(d,sigma=(1.03,1.0,1.28))
    d[[0,-1],:,:]=.12;d[:,[0,-1],:]=.12;d[:,:,[0,-1]]=.12
    labels,n=ndi.label(d<0)
    if n>1:
        counts=np.bincount(labels.reshape(-1));counts[0]=0
        stray=(labels>0)&(labels!=counts.argmax())
        d[stray]=np.maximum(.002,-d[stray])
    verts,faces,_,_=marching_cubes(d,0,spacing=(step,)*3,allow_degenerate=False,gradient_direction='ascent')
    # Smooth coherent gradients and preserve the three upper crest lobes.
    normals=np.stack([ndi.map_coordinates(g,(verts/step).T,order=1) for g in np.gradient(d)],-1)
    normals/=np.maximum(np.linalg.norm(normals,axis=1,keepdims=True),1e-8)
    d0=np.cross(verts[faces[:,1]]-verts[faces[:,0]],verts[faces[:,2]]-verts[faces[:,0]])
    if np.sum((d0*normals[faces[:,0]]).sum(-1))<0: faces=faces[:,[0,2,1]]
    return (verts+low).astype(np.float32),normals.astype(np.float32),faces.astype(np.uint32)
def vertex_color_head(P,N):
    X,Y,Z=P.T
    fu,fv=f_uv(X,Y,Z); su,sv=s_uv(X,Y,Z); bu,bv=b_uv(X,Y,Z)
    sideY=np.maximum(sv,14)
    fr=sample(F,fu,fv);si=sample(S,su,sideY);ba=sample(B,bu,bv)
    valF=np.clip((-lookup(dF,fu,fv,cval=40)-1)/12,0,1)
    valS=np.clip((-lookup(dS,su,sideY,cval=40)-2)/12,0,1)
    valB=np.clip((-lookup(dB,bu,bv,cval=40)-1)/11,0,1)
    # A thin band from the profile's uncovered human face is not costume;
    # only accepted silhouette pixels contribute to the head projection.
    valS*=np.where((su>284)&(su<428)&(sv>390)&(si[:,0]>si[:,2]+15),.12,1)
    wf=np.maximum(N[:,2],0)**2.8 * valF * 1.15
    ws=(np.abs(N[:,0])**2.25)*valS*.90
    wb=np.maximum(-N[:,2],0)**2.5 * valB*1.10
    # Crisp facial details on the mask come from the original front picture,
    # even where the viewing normal is rotated around the cheek.
    face_band=(fv>412)&(fv<746)&(np.abs(fu-505)<242)&(Z>.07)
    wf=np.where(face_band,np.maximum(wf,valF*.69),wf)
    # Seamless fallback where none of the input cameras could see the surface.
    key=.78+.22*np.clip(N[:,1]+.3,0,1)
    cobalt=np.array([44,68,176],dtype=np.float32)*key[:,None]
    base=np.maximum(.015,.095-np.maximum(np.maximum(wf,ws),wb)*.28)
    colors=(fr*wf[:,None]+si*ws[:,None]+ba*wb[:,None]+cobalt*base[:,None])/(wf+ws+wb+base)[:,None]
    # The exact front photo is kept as an optional per-pixel layer in the web viewer.
    return colors
def vertex_color_body(P,N,kind,old_base):
    X,Y,Z=P.T
    base=(np.maximum(old_base,.0)*0+np.array({'blue':[45,65,161],'blue_seam':[37,54,132],'dark':[26,42,100],'tan':[174,137,77],'thread':[128,99,53],'ivory':[222,221,214],'cuff':[208,207,200],'sole':[27,42,86],'zip':[79,90,138]}.get(kind,[55,78,166]))).astype(np.float32)
    lift=(.88+.12*np.clip(N[:,1]+.25,.0,1.0))[:,None]
    base=base[None,:]*lift
    if kind not in ('blue','tan','ivory','cuff'):return base
    wu=548-X*760;wv=553+(1.457-Y)*827
    fU=506+X*854; fV=746+(1.468-Y)*975
    sU=447+(1.46-Y)*124-Z*740;sV=464+(1.45-Y)*844
    Bc=sample(B,wu,wv);Fc=sample(F,fU,fV);Sc=sample(S,sU,sV)
    def weight(colors):
        bl,t=classify(colors)
        if kind=='blue':return bl.astype(float)
        if kind=='tan':return t.astype(float)
        return ((colors.mean(-1)>166)&((colors.max(-1)-colors.min(-1))<27)).astype(float)
    collar=np.clip((1.496-Y)*75,0,1)
    wb=np.maximum(-N[:,2],0)**2.3*weight(Bc)*collar
    wf=np.maximum(N[:,2],0)**2.45*weight(Fc)*collar
    ws=np.abs(N[:,0])**2.4*weight(Sc)*collar*.75
    if kind=='tan':
        # Relaxed arm geometry doesn't match the source folded elbows. Use real
        # cloth swatches where neither projection aligns, without copying a hand.
        U=np.where(X>0,730,282)+np.sin((Y-1.2)*24)*12+Z*75
        V=849+np.clip((1.365-Y)*540,0,230)
        C=sample(F,U,V);good=weight(C)[:,None]
        base=base*(1-.59*good)+C*.59*good
    elif kind in ('ivory','cuff'):
        U=369+np.sin((X+Z)*90)*15;V=914+np.cos(Y*112)*20
        C=sample(F,U,V);good=weight(C)[:,None]
        base=base*(1-.51*good)+C*.51*good
    if kind=='blue' and P[:,1].min()<.3:
        # The camera didn't capture the shoes, and no new accessory is shown.
        wb*=np.clip((Y-.38)/.24,0,1);ws*=np.clip((Y-.18)/.26,0,1)
    sw=wb+wf+ws
    fallback=np.maximum(.085,.20-sw*.165)
    return (Bc*wb[:,None]+Fc*wf[:,None]+Sc*ws[:,None]+base*fallback[:,None])/(sw+fallback)[:,None]
def read_glb(path):
    b=path.read_bytes();l,=struct.unpack_from('<I',b,12)
    return json.loads(b[20:20+l]),b[28+l:]
g,source=read_glb(src_base)
dtypes={5121:'u1',5123:'<u2',5125:'<u4',5126:'<f4'}
nT={'VEC3':3,'VEC4':4,'SCALAR':1}
def rd(g,b,i):
    a=g['accessors'][i];v=g['bufferViews'][a['bufferView']]
    return np.frombuffer(b,dtype=dtypes[a['componentType']],count=a['count']*nT[a['type']],offset=a.get('byteOffset',0)+v.get('byteOffset',0)).reshape(-1,nT[a['type']])
model={'asset':{'version':'2.0','generator':'Nafnafiki · photo projection study'},'scene':0,'scenes':[{'nodes':[]}],'nodes':[],'meshes':[],'materials':[],'accessors':[],'bufferViews':[]}
buf=bytearray()
def add(data,typ,element,target,normalized=False):
    a=np.ascontiguousarray(data,dtype=dtypes[typ]);count=a.shape[0]
    while len(buf)%4:buf.append(0)
    view=len(model['bufferViews'])
    model['bufferViews'].append({'buffer':0,'byteOffset':len(buf),'byteLength':a.nbytes,'target':target})
    buf.extend(a.tobytes()); obj={'bufferView':view,'componentType':typ,'count':count,'type':element}
    if normalized:obj['normalized']=True
    if target==34962 and element=='VEC3' and typ==5126:
        obj['min']=a.min(0).tolist();obj['max']=a.max(0).tolist()
    model['accessors'].append(obj)
    return len(model['accessors'])-1
def add_mesh(name,P,N,I,C,kind):
    colors=np.empty((len(C),4),dtype=np.uint8)
    cc=np.clip(C/255,0,1); colors[:,:3]=np.rint(np.where(cc<=.04045,cc/12.92,((cc+.055)/1.055)**2.4)*255).astype(np.uint8);colors[:,3]=255
    assert np.isfinite(P).all() and len(C)==len(P)
    typ=5123 if I.max()<65536 else 5125
    attr={'POSITION':add(P,5126,'VEC3',34962),'NORMAL':add(N,5126,'VEC3',34962),'COLOR_0':add(colors,5121,'VEC4',34962,True)}
    ii=add(I.reshape(-1),typ,'SCALAR',34963)
    mi=len(model['materials']);model['materials'].append({'name':name,'doubleSided':True,'pbrMetallicRoughness':{'baseColorFactor':[1,1,1,1],'roughnessFactor':.91,'metallicFactor':0}})
    mesh=len(model['meshes']);model['meshes'].append({'name':name,'primitives':[{'attributes':attr,'indices':ii,'mode':4,'material':mi,'extras':{'projection':kind}}]})
    node=len(model['nodes']);model['nodes'].append({'mesh':mesh,'name':name});model['scenes'][0]['nodes'].append(node)
    print(name,len(P),len(I)//3 if I.ndim==1 else len(I))
headP,headN,headI=hull()
add_mesh('Head mask · projected from both source photographs',headP,headN,headI,vertex_color_head(headP,headN),'head')
known={'Royal blue':'blue','Indigo':'dark','Golden beige':'tan','Gold-brown':'thread','Ivory':'ivory','Folded white':'cuff','Navy':'sole','Muted pull':'zip'}
for m in g['meshes']:
    for p in m['primitives']:
        material=g['materials'][p['material']]
        name=material['name']
        kind=next((v for k,v in known.items() if name.startswith(k)),None)
        if name.startswith('Royal blue · fabric'):kind='blue_seam'
        if kind is None:continue
        P=rd(g,source,p['attributes']['POSITION']);N=rd(g,source,p['attributes']['NORMAL']);I=rd(g,source,p['indices']).reshape(-1)
        C=vertex_color_body(P,N,kind,np.array(material['pbrMetallicRoughness']['baseColorFactor'][:3]))
        add_mesh(name,P,N,I,C,kind if kind in ('blue','tan','ivory','cuff') else 'cloth')
while len(buf)%4:buf.append(0)
model['buffers']=[{'byteLength':len(buf)}]
js=json.dumps(model,separators=(',',':'),ensure_ascii=False).encode()
js+=b' '*((-len(js))%4)
out=struct.pack('<III',0x46546c67,2,28+len(js)+len(buf))+struct.pack('<II',len(js),0x4e4f534a)+js+struct.pack('<II',len(buf),0x004e4942)+buf
(here/'sonic-photo.glb').write_bytes(out)
print('OUTPUT:', len(out),'bytes')
