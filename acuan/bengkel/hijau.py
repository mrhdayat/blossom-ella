import sys; sys.path.insert(0,'.')
src=open('./ranting.py').read(); kepala,ekor=src.split('def kartu(i):'); exec(kepala.split('BG=[')[0]); ekor2='def pasang_normal'+ekor.split('def pasang_normal')[1].split('for i in range(mulai')[0]; ekor2=ekor2.replace("; mulai=int(sys.argv[sys.argv.index('--')+1]); akhir=int(sys.argv[sys.argv.index('--')+2])",''); exec(ekor2)
rng=np.random.default_rng(31); nol=np.zeros(3); Z=np.array([0,0,1.])
def helai(L,l,c0,c1,lipat=.35): # satu daun: punya tulang tengah, melengkung, warnanya tidak rata
    nu,nv=5,8; P=[];W=[]; h=rng.random(); c=np.array(c0)*(1-h)+np.array(c1)*h; bk=rng.uniform(.05,.3)
    for j in range(nv):
        v=j/(nv-1); w=l*L*math.sin(math.pi*min(1,v*.93+.05))**.8
        for i in range(nu): u=i/(nu-1)*2-1; P.append((u*w,v*L,-bk*L*v*v+abs(u)*w*lipat)); W.append(c*(1.35 if i==2 else 1-.2*abs(u))*(1-.12*v))
    return np.array(P)[:,[0,2,1]],np.array([t for j in range(nv-1) for i in range(nu-1) for t in ((j*nu+i,j*nu+i+1,j*nu+i+nu+1),(j*nu+i,j*nu+i+nu+1,j*nu+i+nu))]),np.array(W)
def kartu(i):
    for o in list(bpy.data.objects):
        if o.type=='MESH': m=o.data; bpy.data.objects.remove(o); bpy.data.meshes.remove(m)
    KD,KK=Kumpul(),Kumpul(); lebar=i<2; muda=((.022,.050,.014),(.060,.115,.026)) if lebar else ((.040,.075,.018),(.105,.165,.034)); D=[helai(rng.uniform(.040,.062) if lebar else rng.uniform(.015,.026),.21 if lebar else .23,*muda) for _ in range(14)]+[helai(rng.uniform(.035,.05) if lebar else rng.uniform(.014,.02),.2,(.12,.19,.03),(.20,.25,.05)) for _ in range(2 if lebar else 4)]
    U=K.ranting(KK,(-LB/2+.004,0,0),(LB/2-.09,.0,rng.uniform(-.02,.03)),.004,.0014,.02,15); jalur=[U]
    for k in range(15 if lebar else 24):
        j=int(rng.integers(1,14)); s=1 if k%2 else -1; d=np.array([rng.uniform(.5,1.),rng.uniform(-.8,.8),s*rng.uniform(.5,1.1)]); d/=np.linalg.norm(d); jalur.append(K.ranting(KK,U[j],U[j]+d*rng.uniform(.05,.115),.0018,.0009,.03,7))
    for T in jalur:
        L=np.linalg.norm(T[-1]-T[0]); n=int(L/(.0085 if lebar else .0036))
        for q in range(n): t=(q+rng.random())/n*(len(T)-1); j=min(len(T)-2,int(t)); p=T[j]+(T[j+1]-T[j])*(t-j); a=T[j+1]-T[j]; a=a/np.linalg.norm(a)*rng.uniform(.3,1.)+rng.normal(size=3)*.75; B=D[rng.integers(len(D))]; M2=basis(a,rng.normal(size=3)*.5+Z); KD.tambah(B[0]@M2.T*rng.uniform(.8,1.15)+p,B[1],np.clip(B[2]*rng.uniform(.75,1.2),0,1))
    isi=[q for q in (KD,KK) if q.n]; A=np.concatenate([x for q in isi for x in q.P]); sk=min(1,.136/np.abs(A[:,2]).max(),(LB-.008)/(A[:,0].max()+LB/2))
    for q in isi: q.P=[np.stack([(x[:,0]+LB/2)*sk-LB/2,x[:,1]*sk,x[:,2]*sk],1) for x in q.P]
    KD.jadi('d',MD); KK.jadi('k',M[3])
MD=bahan('daun',.28,.28,.55,(1.15,1.2,.5))
for i in range(4):
    K.rng=rng; kartu(i); s.view_settings.view_transform='Standard'; s.cycles.use_denoising=True; vl.material_override=None; foto(s,f'kerja/kartu/hw{i}.png',1024,512,40); s.view_settings.view_transform='Raw'; s.cycles.use_denoising=False; vl.material_override=NM; foto(s,f'kerja/kartu/hn{i}.png',1024,512,16)
exec(open('./gabung.py').read().split("W=np.zeros")[0]); W=np.zeros((1024,2048,4)); N=np.zeros((1024,2048,4)); N[:]=(.5,.5,1,1)
for i in range(4):
    c=baca(D+f'hw{i}.png'); n=baca(D+f'hn{i}.png'); y,x=(i//2)*512,(i%2)*1024; a=c[...,3:4]; W[y:y+512,x:x+1024,:3]=dari(ke(c[...,:3])*a); W[y:y+512,x:x+1024,3:]=a; v=n[...,:3]; v=np.where(v[...,2:3]<.5,1-v,v); N[y:y+512,x:x+1024,:3]=np.where(n[...,3:4]>.5,v,np.array([.5,.5,1.])); print('tutupan',i,(a>.5).mean().round(2))
tulis(D+'hijau_w.png',W); tulis(D+'hijau_n.png',N)
