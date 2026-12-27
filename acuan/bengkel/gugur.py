import sys; sys.path.insert(0,'.')
from umum import *; import kuntum as K, time
rng=K.rng; S=1.5; bentuk=[]
for _ in range(60):
    P,F,W=K.kelopak(.9,.0145,0); J=[0,3,7,11,13,15]; I=[0,3,6,9,12]; P=P.reshape(16,13,3)[J][:,I].reshape(-1,3); W=W.reshape(16,13,3)[J][:,I].reshape(-1,3); P[:,1]-=.007; P[:,2]*=rng.uniform(.5,2.2); P[:,2]-=P[:,2].min(); bentuk.append((P,W))
F0=np.array([t for j in range(5) for i in range(4) for t in ((j*5+i,j*5+i+1,j*5+i+6),(j*5+i,j*5+i+6,j*5+i+5))]); A,Bk=Kumpul(),Kumpul(); n=11500; pusat=rng.random((46,2))*S
for q in range(n):
    P,W=bentuk[rng.integers(60)]; E=Matrix.Rotation(rng.uniform(0,6.28),3,'Z')@Matrix.Rotation(rng.normal(0,.28),3,'X')@Matrix.Rotation(rng.normal(0,.28)+(math.pi if rng.random()<.4 else 0),3,'Y'); P=P@np.array(E).T*rng.uniform(.78,1.12); P[:,2]+=-P[:,2].min()+rng.random()*.004
    p=pusat[rng.integers(46)]+rng.normal(size=2)*.11 if rng.random()<.35 else rng.random(2)*S; p=p%S; tua=rng.random(); w=np.array([1,1,1.]) if tua<.72 else np.array([.93,.80,.70]) if tua<.93 else np.array([.62,.43,.29]); id=rng.random()
    for dx in (-S,0,S):
        for dy in (-S,0,S):
            c=p+(dx,dy)
            if -.02<c[0]<S+.02 and -.02<c[1]<S+.02: A.tambah(P+np.array([c[0],c[1],0]),F0,W*w); Bk.tambah(P+np.array([c[0],c[1],0]),F0,np.array([id,id,id]))
s=kosong(); w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1)
def emisi(nama,f): 
    m=bpy.data.materials.new(nama); m.use_nodes=True; nd=m.node_tree.nodes; l=m.node_tree.links; nd.clear(); o=nd.new('ShaderNodeOutputMaterial'); e=nd.new('ShaderNodeEmission'); f(nd,l,e); l.new(e.outputs[0],o.inputs[0]); return m
def fn(nd,l,e): g=nd.new('ShaderNodeNewGeometry'); v=nd.new('ShaderNodeVectorMath'); v.operation='MULTIPLY_ADD'; v.inputs[1].default_value=(.5,.5,.5); v.inputs[2].default_value=(.5,.5,.5); l.new(g.outputs['Normal'],v.inputs[0]); l.new(v.outputs[0],e.inputs[0])
def fi(nd,l,e): a=nd.new('ShaderNodeAttribute'); a.attribute_name='w'; l.new(a.outputs['Color'],e.inputs[0])
print('mulai render',A.n,flush=True); a=A.jadi('a',bahan('kelopak',.3,.5,.25,(1,.94,.96))); b=Bk.jadi('b',emisi('id',fi)); kamera(S,(S/2,S/2,1),(S/2,S/2,0)); s.render.image_settings.color_depth='16'; t=time.time()
# lantai tanah gelap agar celah di bawah kelopak ikut teduh, tapi tidak ikut tergambar
b.hide_render=True; foto(s,'kerja/kartu/gw.png',2048,2048,20); s.view_settings.view_transform='Raw'; s.cycles.use_denoising=False; a.data.materials[0]=emisi('n',fn); foto(s,'kerja/kartu/gn.png',2048,2048,8); b.hide_render=False; a.hide_render=True; foto(s,'kerja/kartu/gi.png',2048,2048,8); print('detik',time.time()-t)
sys.argv=['x']
exec(open('./gabung.py').read().split("W=np.zeros")[0]); w=baca(D+'gw.png'); nn=baca(D+'gn.png'); q=baca(D+'gi.png'); al=w[...,3:4]; O=np.concatenate([dari(ke(w[...,:3])*al),al],-1); tulis(D+'gugur_w.png',O); v=nn[...,:3]; v=np.where(v[...,2:3]<.5,1-v,v); m=nn[...,3:4]>.5; N=np.where(m,v,np.array([.5,.5,1.])); N=np.concatenate([N[...,:2],np.where(m,q[...,:1],1.),np.ones_like(al)],-1); tulis(D+'gugur_n.png',N); print('tutupan',(al>.5).mean())
