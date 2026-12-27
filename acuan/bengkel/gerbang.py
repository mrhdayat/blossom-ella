# gerbang kayu beratap papan, satu ruas pagar, dan lima batu taman. Serat kayu mengikuti panjang tiap balok, teduhnya dihitung per titik
import sys; sys.path.insert(0,'.')
from umum import *; import bmesh; from mathutils import noise,Matrix,Euler; from mathutils.bvhtree import BVHTree
kosong(); rng=np.random.default_rng(21); keluar={}
def balok(p,uk,rot=(0,0,0),bev=.006): # titik, arah, segi, dan letak di gambar papan: u sepanjang serat, v selebar satu papan
    bpy.ops.mesh.primitive_cube_add(size=1); o=bpy.context.object; o.scale=uk; bpy.ops.object.transform_apply(scale=True); m=o.modifiers.new('b','BEVEL'); m.width=bev; m.segments=2; bpy.ops.object.modifier_apply(modifier='b')
    pj=int(np.argmax(uk)); n=max(1,int(uk[pj]/.16)); bm=bmesh.new(); bm.from_mesh(o.data); a=Vector([0,0,0]); a[pj]=1
    for k in range(1,n): bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=a*(k/n-.5)*uk[pj],plane_no=a)
    bmesh.ops.triangulate(bm,faces=bm.faces); bm.normal_update(); M=Matrix.Translation(p)@Euler(rot).to_matrix().to_4x4(); R=M.to_3x3(); lain=[i for i in range(3) if i!=pj]; papan=int(rng.integers(13)); geser=rng.random()*3; P=[];N=[];U=[]
    lengkung=rng.normal(0,.004)
    for f in bm.faces:
        c=min(lain,key=lambda i:abs(f.normal[i])) # sisi lebarnya: sumbu yang tegak lurus dengan arah muka
        for v in f.verts:
            q=v.co.copy(); s=q[pj]/uk[pj]; q[lain[0]]+=lengkung*(1-4*s*s); P.append(M@q); N.append((R@(v.normal*.35+f.normal*.65)).normalized()); U.append((v.co[pj]/1.5+geser,(papan+.10+.80*(v.co[c]/uk[c]+.5))/13))
    bm.free(); bpy.data.objects.remove(o); return P,N,U
arah=[]; n=64
for i in range(n): z=1-2*(i+.5)/n; r=math.sqrt(1-z*z); a=i*2.399963; arah.append(Vector((r*math.cos(a),r*math.sin(a),z)))
def teduh(P,N,F,jauh=1.2):
    tr=BVHTree.FromPolygons(P,F); A=[]
    for p,h in zip(P,N):
        s=t=0.
        for d in arah:
            c=d.dot(h)
            if c<=.05: continue
            t+=c; k=tr.ray_cast(p+h*.006,d,jauh); s+=c*(0 if k[0] is not None else (1 if d.z>0 else .35*min(1,max(p.z,0)/.6+.15)))
        A.append(s/max(t,1e-6))
    return A
def simpan_kayu(nama,B):
    P=[Vector(p) for b in B for p in b[0]]; N=[n for b in B for n in b[1]]; U=[u for b in B for u in b[2]]; F=[(i,i+1,i+2) for i in range(0,len(P),3)]
    P=[p+n*noise.noise(p*14)*.0016 for p,n in zip(P,N)]; keluar[nama]=(np.array([tuple(p) for p in P]),np.array([tuple(q) for q in N]),np.array(teduh(P,N,F)),np.array(U)); print(nama,'segi',len(F))
j=lambda s=.004: rng.normal(0,s)
# gerbang: dua tiang, dua balok lintang, atap pelana dari papan
G=[balok((x,0,1.12),(.155,.155,2.5),(j(),j(),0),.010) for x in (-1.3,1.3)]+[balok((0,0,2.10),(3.16,.135,.185),(0,j(),0),.010),balok((0,0,1.74),(2.75,.048,.105),(0,0,0),.006),balok((0,0,2.56),(3.42,.075,.085),(0,0,0),.008)]
for x in (-.9,0,.9): G.append(balok((x,0,2.34),(.085,.085,.34),(0,0,0),.006))
for s in (-1,1):
    for x in np.linspace(-1.55,1.55,8): G.append(balok((x,s*.285,2.455),(.042,.66,.046),(-s*.40,0,0),.004))
    for k in range(4): G.append(balok((j(.012),s*(.085+k*.150),2.560-k*.063+(.004 if k%2 else 0)),(3.36+j(.014),.172,.022),(-s*.40+j(.012),j(.003),j(.003)),.004))
G.append(balok((0,0,2.625),(3.46,.20,.030),(0,0,0),.006)); simpan_kayu('gerbang',G)
# satu ruas pagar, 1,8 m
H=[balok((x,0,.42),(.082,.082,1.06),(j(.012),j(.012),0),.008) for x in (-.9,.9)]+[balok((0,.0,z),(1.84,.030,.058),(0,j(.006),0),.005) for z in (.26,.70)]
for x in np.linspace(-.74,.74,9): H.append(balok((x+j(.008),.026,.445+j(.012)),(.052,.017,.80+j(.02)),(0,j(.012),0),.004))
simpan_kayu('pagar',H)
# batu: bola yang dipotong bidang-bidang acak lalu dikikis derau, bawahnya datar
for b in range(5):
    r=np.random.default_rng(40+b); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=5,radius=1); o=bpy.context.object; bid=[(Vector(r.normal(size=3)).normalized(),.62+.30*r.random()) for _ in range(11)]; sk=Vector((1,.68+.28*r.random(),.50+.28*r.random())); g=Vector(r.random(3)*50)
    for v in o.data.vertices:
        d=v.co.normalized(); R=1.
        for n0,h in bid:
            c=d.dot(n0)
            if c>.02: R=min(R,h/c)
        R=R*.86+.14*min(1,R*1.1); R+=.085*noise.noise(d*1.9+g)+.040*noise.noise(d*4.7+g)+.016*noise.noise(d*12+g)+.007*noise.noise(d*31+g); q=d*R*.5; v.co=Vector((q.x*sk.x,q.y*sk.y,q.z*sk.z))
    m=o.modifiers.new('s','SMOOTH'); m.iterations=1; m=o.modifiers.new('d','DECIMATE'); m.ratio=.16
    for q in ('s','d'): bpy.ops.object.modifier_apply(modifier=q)
    me=o.data; me.calc_loop_triangles(); P=[v.co.copy() for v in me.vertices]; N=[Vector(v.vector) for v in me.vertex_normals]; F=[tuple(t.vertices) for t in me.loop_triangles]; naik=.20*sk.z; A=[a*min(1,.45+max(0,p.z+naik)*2.6) for a,p in zip(teduh(P,N,F,.6),P)]
    f=np.array(F).ravel(); keluar['batu%d'%b]=(np.array([tuple(p) for p in P])[f],np.array([tuple(q) for q in N])[f],np.array(A)[f],np.zeros((len(f),2))); print('batu',b,'segi',len(F))
np.savez('kerja/gerbang.npz',**{f'{k}_{i}':a for k,v in keluar.items() for i,a in zip('PNAU',v)})
