import sys; sys.path.insert(0,'.')
from umum import *; import kuntum as K, time
rng=K.rng; LB,TG=.56,.28   # satu kartu = 56 x 28 cm
def simpan(f):             # buat satu bentuk di titik nol lalu simpan sebagai larik
    a,b,c=Kumpul(),Kumpul(),Kumpul(); f(a,b,c); g=lambda k:(np.concatenate(k.P),np.concatenate(k.F),np.concatenate(k.W)) if k.n else None
    return g(a),g(b),g(c)
nol=np.zeros(3); Z=np.array([0,0,1.])
BG=[simpan(lambda a,b,c:K.bunga(a,b,nol,Z,float(np.clip(rng.normal(.9,.13),.4,1)),float(rng.uniform(.0155,.0185)))) for _ in range(26)]
KC=[simpan(lambda a,b,c:K.kuncup(a,b,nol,Z,float(rng.uniform(.009,.013)))) for _ in range(6)]
DN=[simpan(lambda a,b,c:K.daun(c,nol,Z,float(rng.uniform(.018,.036)))) for _ in range(8)]
def tempel(kum,bentuk,pos,arah,skala=1):
    B=basis(arah,rng.normal(size=3))
    for k,b in zip(kum,bentuk):
        if b: k.tambah((b[0]*skala)@B.T+pos,b[1],np.clip(b[2]*rng.uniform(.95,1.03),0,1))
def payung(kum,p,luar,n,pk):
    for _ in range(n):
        d=np.asarray(luar)*.8+rng.normal(size=3)*.66; d[2]-=.22; d/=np.linalg.norm(d); L=rng.uniform(.016,.034); T=[p,p+d*L*.5+np.array([0,0,-.0015]),p+d*L+np.array([0,0,-.006])]
        tabung(kum[1],T,[.0006,.00055,.0007],(.36,.34,.12) if rng.random()<.6 else (.42,.22,.15),4); a=T[2]-T[1]; a=a/np.linalg.norm(a)+rng.normal(size=3)*.3; a/=np.linalg.norm(a)
        if rng.random()<pk: tempel(kum,KC[rng.integers(len(KC))],T[2]+a*.006,a)
        else: tempel(kum,BG[rng.integers(len(BG))],T[2]+a*.0085,a)
def kartu(i):
    for o in list(bpy.data.objects):
        if o.type=='MESH': m=o.data; bpy.data.objects.remove(o); bpy.data.meshes.remove(m)
    kum=[Kumpul(),Kumpul(),Kumpul()]; KK=Kumpul(); lebat=[1,1,1,.9,1.1,.62,.8,1.05][i]; pd=[.10,.05,.16,.10,.03,.5,.35,.08][i]; pk=[.08,.05,.1,.2,.06,.22,.12,.05][i]
    a=np.array([-LB/2+.004,0,rng.uniform(-.02,.03)]); b=np.array([LB/2-.075,rng.uniform(-.03,.03),rng.uniform(-.02,.04)]); U=K.ranting(KK,a,b,.0042,.0013,.02,15); jalur=[(U,1)]
    for k in range(int(rng.integers(5,8))):
        j=int(rng.integers(2,13)); s=1 if k%2 else -1; d=np.array([rng.uniform(.4,.9),rng.uniform(-.7,.7),s*rng.uniform(.5,1)]); d/=np.linalg.norm(d); L=rng.uniform(.05,.115); jalur.append((K.ranting(KK,U[j],U[j]+d*L,.0019,.0009,.03,7),0))
    for T,utama in jalur:
        n=len(T)
        for j in range(1,n):
            if rng.random()>lebat*(.86 if utama else .8): continue
            for _ in range(1+(rng.random()<.62*lebat)): 
                p=T[j-1]+(T[j]-T[j-1])*rng.random(); l=rng.normal(size=3); l[1]=l[1]*.9-.25; l/=np.linalg.norm(l); payung(kum,p,l,int(rng.integers(3,6)),pk)
                if rng.random()<pd:
                    for _ in range(int(rng.integers(1,4))): tempel(kum,DN[rng.integers(len(DN))],p,l+rng.normal(size=3)*.7)
        payung(kum,T[-1],T[-1]-T[-2],5,pk)
    isi=[q for q in kum+[KK] if q.n]; A=np.concatenate([x for q in isi for x in q.P]); sk=min(1,.136/np.abs(A[:,2]).max()); geser=max(0,(A[:,0]*sk).max()-(LB/2-.004)) # semua kuntum harus muat di dalam kartu
    for q in isi: q.P=[np.stack([(x[:,0]+LB/2)*sk*(LB/2-.004+LB/2)/((A[:,0].max()+LB/2)*sk) - LB/2 if geser else (x[:,0]+LB/2)*sk-LB/2, x[:,1]*sk, x[:,2]*sk],1) for x in q.P]
    for q,mt in zip(kum+[KK],M):
        if q.n: q.jadi('x',mt)
def pasang_normal():
    m=bpy.data.materials.new('nrm'); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; n.clear(); g=n.new('ShaderNodeNewGeometry'); o=n.new('ShaderNodeOutputMaterial'); e=n.new('ShaderNodeEmission'); s=n.new('ShaderNodeSeparateXYZ'); c=n.new('ShaderNodeCombineXYZ')
    f=lambda a,b,sg:(l.new(s.outputs[a],b.inputs[0]),setattr(b.inputs[1],'default_value',.5*sg),setattr(b.inputs[2],'default_value',.5))
    l.new(g.outputs['Normal'],s.inputs[0])
    for a,sg,k in (('X',1,0),('Z',1,1),('Y',-1,2)): q=n.new('ShaderNodeMath'); q.operation='MULTIPLY_ADD'; f(a,q,sg); l.new(q.outputs[0],c.inputs[k])
    l.new(c.outputs[0],e.inputs[0]); l.new(e.outputs[0],o.inputs[0]); return m
s=kosong(); w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1)
M=[bahan('kelopak',.42,.5,.2,(1.0,.94,.96)),bahan('tangkai',0,.5,.3),bahan('daun',.35,.35,.4,(1.1,1.1,.6)),bahan('kayu',0,.85,.2)]; NM=pasang_normal(); cam=kamera(LB,(0,-1,0)); vl=bpy.context.view_layer; mulai=int(sys.argv[sys.argv.index('--')+1]); akhir=int(sys.argv[sys.argv.index('--')+2])
s.render.image_settings.color_depth='16'
for i in range(mulai,akhir):
    t=time.time(); K.rng=rng; kartu(i); s.view_settings.view_transform='Standard'; s.cycles.use_denoising=True; vl.material_override=None; foto(s,f'kerja/kartu/w{i}.png',1024,512,48); t1=time.time()
    s.view_settings.view_transform='Raw'; s.cycles.use_denoising=False; vl.material_override=NM; foto(s,f'kerja/kartu/n{i}.png',1024,512,24); print('kartu',i,round(t1-t,1),round(time.time()-t1,1),sum(len(o.data.polygons) for o in bpy.data.objects if o.type=='MESH'))
