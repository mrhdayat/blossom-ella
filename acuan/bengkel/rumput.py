import sys; sys.path.insert(0,'.')
src=open('./ranting.py').read(); kepala,ekor=src.split('def kartu(i):'); exec(kepala.split('BG=[')[0]); ekor2='def pasang_normal'+ekor.split('def pasang_normal')[1].split('for i in range(mulai')[0]; ekor2=ekor2.replace("; mulai=int(sys.argv[sys.argv.index('--')+1]); akhir=int(sys.argv[sys.argv.index('--')+2])",'').replace('cam=kamera(LB,(0,-1,0))','cam=kamera(.5,(0,-1,.125+.13),(0,0,.125))'); exec(ekor2)
rng=np.random.default_rng(44); LX=.5
def bilah(KD,p,t,l,c,rebah,arah): # satu helai rumput
    n=7; d=np.array([math.cos(arah),math.sin(arah),0]); s=np.array([-d[1],d[0],0]); P=[];W=[]; pt=rng.uniform(-.5,.5)
    for j in range(n):
        v=j/(n-1); q=p+d*rebah*t*v**1.9+np.array([0,0,1])*t*(v-.34*rebah*v**2.4); w=l*(1-v**2.6)*(.75+.25*min(1,v*5)); a=s*math.cos(pt*v)+d*math.sin(pt*v); k=c*(.55+.55*v) if v<.85 else c*np.array([1.25,1.05,.8]); P+=[q-a*w,q+np.array([0,0,-w*.35])+d*w*.2,q+a*w]; W+=[k,k*1.18,k]
    F=[t for j in range(n-1) for i in (0,1) for t in ((j*3+i,j*3+i+1,j*3+i+4),(j*3+i,j*3+i+4,j*3+i+3))]; KD.tambah(P,np.array(F),np.array(W))
def warna():
    r=rng.random(); a=np.array([.060,.125,.022]); b=np.array([.120,.185,.034]); k=np.array([.30,.24,.11]); return (a+(b-a)*rng.random() if r<.88 else k*rng.uniform(.6,1.1))*rng.uniform(.75,1.2)
def daunbulat(KD,p,r,c):
    n=8; a=np.linspace(0,2*math.pi,n,endpoint=False); t=rng.normal(size=3)*.35+np.array([0,-.35,1]); B=basis(t); P=[p]+[p+B@np.array([math.cos(x)*r*(1-.18*(math.cos(x)>.9)),math.sin(x)*r,.12*r]) for x in a]; KD.tambah(P,np.array([(0,1+i,1+(i+1)%n) for i in range(n)]),np.array([c*.75]+[c]*n))
def kartu(i):
    for o in list(bpy.data.objects):
        if o.type=='MESH': m=o.data; bpy.data.objects.remove(o); bpy.data.meshes.remove(m)
    KD,KT=Kumpul(),Kumpul(); n=[620,560,430,380][i]; t0,t1=[(.045,.105),(.06,.15),(.04,.10),(.08,.21)][i]; pusat=[(rng.uniform(-.2,.2),rng.uniform(-.08,.08)) for _ in range(9)]
    for _ in range(n):
        g=pusat[rng.integers(9)]; x=g[0]+rng.normal(0,.030); y=g[1]+rng.normal(0,.026); x=float(np.clip(x,-.235,.235)); tepi=max(.35,1-(abs(x)/.25)**3*.6); t=rng.uniform(t0,t1)*tepi; ar=math.atan2(y-g[1],x-g[0])+rng.normal(0,.9); bilah(KD,np.array([x,y,0]),t,rng.uniform(.0011,.0024),warna(),float(np.clip(rng.normal(.45,.28),.05,1.05)),ar)
    if i in (1,2):
        for _ in range(60 if i==1 else 190): # daun semanggi dan gulma rendah
            p=np.array([rng.uniform(-.22,.22),rng.uniform(-.1,.02),rng.uniform(.015,.062)]); tabung(KT,[p*np.array([1,1,0])+np.array([rng.normal(0,.01),0,0]),p],[.0006,.0005],(.10,.16,.04),3); c=np.array([.075,.155,.035])*rng.uniform(.7,1.35); r=rng.uniform(.005,.009)
            for k in range(3): a=k*2.094+rng.random(); daunbulat(KD,p+np.array([math.cos(a)*r*.95,math.sin(a)*r*.95,0]),r,c)
    if i==2:
        for _ in range(15): # bunga veronika biru kecil, umum di rumput taman Jepang saat musim semi
            p=np.array([rng.uniform(-.2,.2),rng.uniform(-.1,-.02),rng.uniform(.045,.095)]); tabung(KT,[p*np.array([1,1,0]),p],[.0005,.0004],(.11,.17,.05),3)
            for k in range(4): a=k*1.571+.4; daunbulat(KD,p+np.array([math.cos(a)*.0026,-.0015,math.sin(a)*.0026]),.0027,np.array([.30,.42,.86]) if k else np.array([.52,.62,.92]))
    if i==3:
        for _ in range(16): # bulir
            x=rng.uniform(-.19,.19); t=rng.uniform(.13,.225); a=rng.normal(0,.12); T=[np.array([x+a*t*v*v,0,t*v]) for v in np.linspace(0,1,8)]; tabung(KT,T,np.linspace(.0008,.0004,8),(.20,.22,.09),4)
            for q in range(26): v=1-.38*q/26; p=np.array([x+a*t*v*v,0,t*v]); d=np.array([rng.normal(0,.7),rng.normal(0,.7),1.]); bilah(KD,p,.010,.0009,np.array([.34,.30,.16])*rng.uniform(.7,1.2),.2,rng.uniform(0,6.28))
    KD.jadi('d',MD); (KT.jadi('k',M[1]) if KT.n else 0)
MD=bahan('rumput',.38,.38,.4,(1.15,1.2,.55)); tn=bahan('tanah',0,.9,.1); 
for i in range(4):
    K.rng=rng; kartu(i); s.view_settings.view_transform='Standard'; s.cycles.use_denoising=True; vl.material_override=None; foto(s,f'kerja/kartu/rw{i}.png',1024,512,48); s.view_settings.view_transform='Raw'; s.cycles.use_denoising=False; vl.material_override=NM; foto(s,f'kerja/kartu/rn{i}.png',1024,512,16)
exec(open('./gabung.py').read().split("W=np.zeros")[0]); W=np.zeros((1024,2048,4)); N=np.zeros((1024,2048,4)); N[:]=(.5,.5,1,1)
for i in range(4):
    c=baca(D+f'rw{i}.png'); n=baca(D+f'rn{i}.png'); y,x=(i//2)*512,(i%2)*1024; a=c[...,3:4]; W[y:y+512,x:x+1024,:3]=dari(ke(c[...,:3])*a); W[y:y+512,x:x+1024,3:]=a; v=n[...,:3]; v=np.where(v[...,2:3]<.5,1-v,v); N[y:y+512,x:x+1024,:3]=np.where(n[...,3:4]>.5,v,np.array([.5,.5,1.])); print('tutupan',i,(a>.5).mean().round(2),'bawah',np.argmax((a[::-1,:,0]>.5).any(1)))
tulis(D+'rumput_w.png',W); tulis(D+'rumput_n.png',N)
