# menyatukan batang, dahan besar, dan akar jadi satu permukaan tanpa sambungan
import sys; sys.path.insert(0,'.')
from umum import *; from pohon import Pohon, satuan
from mathutils import noise
kosong(); hasil={}
def tutup(T,r,benjol,akar,rng,sisi=22):
    n=len(T); g=np.gradient(T,axis=0); x=satuan(np.cross(satuan(g[0]),(.02,1,.03))); L=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(T,axis=0),axis=1))]); a=np.linspace(0,2*math.pi,sisi,endpoint=False); f=rng.uniform(0,6.28,8); P=[T[0]-satuan(g[0])*r[0]*.3]
    for i in range(n):
        d=satuan(g[i]); x=satuan(x-d*(x@d)); y=np.cross(d,x); q=np.ones(sisi)*r[i]; q*=1+benjol*(np.sin(a*2+f[0]+L[i]*1.6)*.6+np.sin(a*3+f[1]-L[i]*2.6)*.5+np.sin(a*5+f[2]+L[i]*3.)*.35+np.sin(L[i]*7+f[3])*.3+np.sin(L[i]*13+f[4]+a)*.2)
        if akar: h=max(0,1-L[i]/akar[0]); q*=1+akar[1]*h**2.4*(.45+.85*np.maximum(0,np.sin(a*akar[2]+f[4]))**1.4)
        P.extend(T[i]+q[:,None]*(np.cos(a)[:,None]*x+np.sin(a)[:,None]*y))
    P.append(T[-1]+satuan(g[-1])*r[-1]*.5); F=[(0,1+(j+1)%sisi,1+j) for j in range(sisi)]; m=len(P)-1; b=1+(n-1)*sisi; F+=[(m,b+j,b+(j+1)%sisi) for j in range(sisi)]
    for i in range(n-1):
        for j in range(sisi): p=1+i*sisi+j; q=1+i*sisi+(j+1)%sisi; F+=[(p,q,q+sisi),(p,q+sisi,p+sisi)]
    return np.array(P),np.array(F)
for m,b in enumerate((3,11,24,8)):
    s=Pohon(b); rng=np.random.default_rng(b+100); K=Kumpul()
    for T,r,bj,ak in s.tebal: P,F=tutup(np.asarray(T),np.asarray(r),bj,ak,rng); K.tambah(P,F,(1,1,1))
    o=K.jadi('b',None); bpy.context.view_layer.objects.active=o; o.select_set(True); q=o.modifiers.new('r','REMESH'); q.mode='VOXEL'; q.voxel_size=.024; h=o.modifiers.new('h','SMOOTH'); h.factor=.5; h.iterations=9; e=o.modifiers.new('e','DECIMATE'); e.ratio=.34
    bpy.ops.object.modifier_apply(modifier='r'); bpy.ops.object.modifier_apply(modifier='h'); bpy.ops.object.modifier_apply(modifier='e'); me=o.data; n=len(me.vertices); P=np.empty(n*3,np.float32); me.vertices.foreach_get('co',P); P=P.reshape(-1,3); N=np.empty(n*3,np.float32); me.vertex_normals.foreach_get('vector',N); N=N.reshape(-1,3)
    d=np.array([noise.noise(Vector((p[0]*9,p[1]*9,p[2]*3.2)))*.011+noise.noise(Vector((p[0]*24,p[1]*24,p[2]*10)))*.005+noise.noise(Vector((p[0]*3.4,p[1]*3.4,p[2]*2.6+7)))*.017 for p in P],np.float32); P=P+N*d[:,None]; me.vertices.foreach_set('co',P.ravel()); me.update(); me.vertex_normals.foreach_get('vector',N.ravel()) if False else None
    N2=np.empty(n*3,np.float32); me.vertex_normals.foreach_get('vector',N2); me.calc_loop_triangles(); F=np.empty(len(me.loop_triangles)*3,np.int32); me.loop_triangles.foreach_get('vertices',F); hasil[f'P{m}']=P; hasil[f'N{m}']=N2.reshape(-1,3); hasil[f'F{m}']=F; hasil[f'd{m}']=d; print('model',m,'titik',n,'segi',len(F)//3); bpy.data.objects.remove(o)
np.savez('kerja/batang.npz',**hasil)
