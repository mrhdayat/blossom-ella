# lentera batu yukimi dan bangku kayu tua: bentuk dibuat di sini, teduhnya dihitung per titik
import sys; sys.path.insert(0,'.')
from umum import *; import json; from mathutils import noise; from mathutils.bvhtree import BVHTree
kosong(); rng=np.random.default_rng(9); keluar={}
def gabung(objs):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active=objs[0]; bpy.ops.object.join(); return objs[0]
def kotak(p,uk,rot=(0,0,0),bev=.006,seg=2):
    bpy.ops.mesh.primitive_cube_add(size=1,location=p,rotation=rot); o=bpy.context.object; o.scale=uk; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); m=o.modifiers.new('b','BEVEL'); m.width=bev; m.segments=seg; bpy.ops.object.modifier_apply(modifier='b'); return o
def putar(prof,sisi=6,seg=1,puntir=0): # badan bersisi banyak dari garis tepi (jari-jari, tinggi)
    P=[];n=sisi*seg
    for r,z in prof:
        for k in range(n):
            a=2*math.pi*k/n+puntir; s=math.pi/sisi; q=(a-puntir)%(2*s)-s; R=r*math.cos(s)/math.cos(q) if sisi<12 else r; P.append((math.cos(a)*R,math.sin(a)*R,z))
    F=[(i*n+k,i*n+(k+1)%n,(i+1)*n+(k+1)%n,(i+1)*n+k) for i in range(len(prof)-1) for k in range(n)]+[tuple(range(n))[::-1],tuple((len(prof)-1)*n+k for k in range(n))]
    m=bpy.data.meshes.new('p'); m.from_pydata(P,[],F); m.update(); o=bpy.data.objects.new('p',m); bpy.context.scene.collection.objects.link(o); return o
# lentera: alas, tiang, piring, ruang api berjendela, atap melengkung, pucuk
b=[putar([(.26,-.12),(.27,.05),(.24,.085),(.17,.12),(.13,.135)],6,4),putar([(.105,.13),(.10,.16),(.092,.30),(.094,.46),(.104,.60),(.112,.62)],20),putar([(.11,.60),(.17,.635),(.225,.67),(.235,.70),(.20,.715)],6,4)]
api=putar([(.155,.71),(.155,.93)],6,4)
for k in range(3): a=k*math.pi/3+math.pi/6; c=kotak((0,0,.82),(.5,.115,.125),(0,0,a),.001,1); m=api.modifiers.new('x','BOOLEAN'); m.operation='DIFFERENCE'; m.object=c; bpy.context.view_layer.objects.active=api; bpy.ops.object.modifier_apply(modifier='x'); bpy.data.objects.remove(c)
dalam=putar([(.115,.735),(.115,.90)],6,2); m=api.modifiers.new('x','BOOLEAN'); m.operation='DIFFERENCE'; m.object=dalam; bpy.context.view_layer.objects.active=api; bpy.ops.object.modifier_apply(modifier='x'); bpy.data.objects.remove(dalam)
prof=[(.10,.925),(.20,.925),(.305,.918),(.325,.930),(.318,.952),(.25,.985),(.17,1.035),(.10,1.095),(.062,1.12)]; atap=putar(prof,6,6)
for v in atap.data.vertices: # ujung atap terangkat
    r=math.hypot(v.co.x,v.co.y); a=math.atan2(v.co.y,v.co.x); s=abs(((a+math.pi/6)%(math.pi/3))-math.pi/6)/(math.pi/6); v.co.z+=.050*max(0,(r-.17)/.155)**2*s**3 if r>.17 else 0
pucuk=putar([(.055,1.11),(.078,1.135),(.083,1.165),(.060,1.205),(.022,1.238),(.004,1.25)],20); L=gabung(b+[api,atap,pucuk]); q=L.modifiers.new('r','REMESH'); q.mode='VOXEL'; q.voxel_size=.0125; q=L.modifiers.new('s','SMOOTH'); q.iterations=2; bpy.context.view_layer.objects.active=L
for n in ('r','s'): bpy.ops.object.modifier_apply(modifier=n)
# bangku: papan tua, kaki kayu tebal, sandaran
K=[]
for i in range(4): K.append(kotak((rng.normal(0,.004),-.165+i*.112,.43+rng.normal(0,.0025)),(1.42+rng.normal(0,.012),.104,.036),(rng.normal(0,.008),rng.normal(0,.004),rng.normal(0,.004)),.007,3))
for i in range(2): K.append(kotak((0,.262+i*.026,.62+i*.155),(1.42+rng.normal(0,.012),.030,.112),(-.17+rng.normal(0,.01),0,rng.normal(0,.003)),.007,3))
for x in (-.56,.56): K+=[kotak((x,-.13,.205),(.075,.075,.42),(0,0,0),.008,3),kotak((x,.245,.40),(.070,.055,.86),(-.13,0,0),.008,3),kotak((x,.03,.385),(.062,.46,.062),(0,0,0),.008,3),kotak((x,.05,.14),(.045,.36,.045),(0,0,0),.006,2)]
B=gabung(K); q=B.modifiers.new('d','SUBSURF'); q.subdivision_type='SIMPLE'; q.levels=1; bpy.context.view_layer.objects.active=B; bpy.ops.object.modifier_apply(modifier='d')
arah=[]; n=96
for i in range(n): z=1-2*(i+.5)/n; r=math.sqrt(1-z*z); a=i*2.399963; arah.append(Vector((r*math.cos(a),r*math.sin(a),z)))
for nama,o,am in (('lentera',L,.0022),('bangku',B,.0012)):
    me=o.data; o.matrix_world.identity() if nama=='lentera' else None; bpy.context.view_layer.update(); W=o.matrix_world; N0=[Vector(v.vector) for v in me.vertex_normals]
    P=[W@v.co for v in me.vertices]; P=[p+N0[i]*(noise.noise(p*46)*am+noise.noise(p*13)*am*1.6+(min(0,noise.noise(p*90))*am*1.1)) for i,p in enumerate(P)]; me.calc_loop_triangles(); F=[tuple(t.vertices) for t in me.loop_triangles]; tr=BVHTree.FromPolygons(P,F); AO=[]
    for i,p in enumerate(P): # teduh: berapa bagian langit yang terlihat dari titik itu, tanah ikut menutupi
        h=N0[i]; s=t=0.
        for d in arah:
            c=d.dot(h)
            if c<=.05: continue
            t+=c; k=tr.ray_cast(p+h*.004,d,1.2); s+=c*(0 if k[0] is not None else (1 if d.z>0 else .35*min(1,p.z/.6+.15)))
        AO.append(s/max(t,1e-6))
    m2=bpy.data.meshes.new('x'); m2.from_pydata(P,[],F); m2.update(); N=np.array([tuple(v.vector) for v in m2.vertex_normals]); P=np.array([tuple(p) for p in P])
    if nama=='bangku': # tepi papan tetap tajam: titik dipecah per segi
        F2=np.array(F).ravel(); fn=np.repeat(np.array([tuple(x.normal) for x in m2.polygons]),3,0); hal=np.where((np.sum(fn*N[F2],1)>.8)[:,None],N[F2],fn); P,N,AO,F=P[F2],hal,np.array(AO)[F2],np.arange(len(F2)).reshape(-1,3)
    keluar[nama]=(P,N,np.array(AO),np.array(F)); print(nama,'titik',len(P),'segi',len(F),'tinggi',P[:,2].max().round(2),'teduh rata',np.mean(AO).round(2))
np.savez('kerja/benda.npz',**{f'{k}_{i}':a for k,v in keluar.items() for i,a in zip('PNAF',v)})
