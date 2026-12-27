# bunga di tepi jalan: tulip, lavender, bunga liar, mawar, paku-pakuan. Empat baris, masing-masing 2,0 x 0,5 m
import sys; sys.path.insert(0,'.')
exec(open('./rumput.py').read().split("MD=bahan('rumput'")[0]); rng=np.random.default_rng(21); K.rng=rng
MD=bahan('daun',.30,.36,.45,(1.15,1.2,.55)); MB=bahan('bunga',.42,.45,.25,(1.05,.97,.97)); MT=bahan('tangkai',.0,.45,.35); bpy.data.objects.remove(cam); cam=kamera(2.0,(0,-3,.25),(0,0,.25)); A=lambda *a:np.array(a,float)
def kisi(KL,P,W): nv,nu=P.shape[:2]; j,i=np.meshgrid(np.arange(nv-1),np.arange(nu-1),indexing='ij'); k=(j*nu+i).ravel(); KL.tambah(P.reshape(-1,3),np.concatenate([np.stack([k,k+1,k+nu+1],1),np.stack([k,k+nu+1,k+nu],1)]),np.clip(W.reshape(-1,3),0,1))
def uv(nu,nv): u,v=np.meshgrid(np.linspace(-1,1,nu),np.linspace(0,1,nv)); return u,v
def daunpanjang(KD,p,az,L,w,rebah,c): # daun lanset yang berlipat di tengah
    u,v=uv(5,12); d=A(math.cos(az),math.sin(az),0); s=A(-d[1],d[0],0); l=w*np.sin(math.pi*np.minimum(1,v*.90+.09))**.7; o=.55*L*rebah*v**1.7; z=L*(v-.42*rebah*v**2.3); pt=rng.uniform(-.7,.7)*v; S=s[None,None]*np.cos(pt)[...,None]+d[None,None]*np.sin(pt)[...,None]
    P=A(*p)+d*o[...,None]+S*(u*l)[...,None]+A(0,0,1)*z[...,None]+(d*-.25+A(0,0,.35))*(np.abs(u)*l)[...,None]; kisi(KD,P,np.array(c)*(1-.12*np.abs(u)+.16*(np.abs(u)<.1)+.07*np.sin(u*15))[...,None]*(.75+.35*v)[...,None])
def tulip(KB,KT,KD,x,c,b,h,layu=0):
    a=rng.normal(0,.035); y=rng.uniform(-.03,.03); t=np.linspace(0,1,9)[:,None]; T=A(x,y,0)+A(a,rng.normal(0,.02),0)*t**1.8+A(0,0,h)*t; ar=T[-1]-T[-2]+A(rng.normal(0,.012),-.006-.02*layu,0); tabung(KT,T,np.linspace(.0042,.0033,9),(.17,.29,.085),8); B=basis(ar,rng.normal(size=3)); R=.0245*rng.uniform(.9,1.1); L=.060*rng.uniform(.92,1.12); c=np.array(c)
    for k in range(6 if layu<.5 else 4):
        u,v=uv(9,13); dalam=k%2; bb=np.clip(b*(1 if not dalam else .82)+rng.normal(0,.05),0,1.7); r=R*((1-min(bb,1))*np.sin(math.pi*(.07+.77*v))**.62+bb*(.34+.95*v**.85)*1.12)*(.88 if dalam else 1); z=L*(v-.24*bb*v**2-.55*max(0,bb-1)*v**2.2); ps=1.10*np.sin(math.pi*np.minimum(1,v*.86+.10))**.55*(1-.5*v**5)
        r=r*(1+.05*u*u)+.0010*np.sin(v*9+u*4+k); f=k*math.pi/3+rng.normal(0,.05)+u*ps; P=T[-1]+np.stack([r*np.cos(f),r*np.sin(f),z],-1)@B.T; g=(1-.075*np.abs(np.sin(u*17+np.sin(v*4)))**6)[...,None]; tp=(np.abs(u)**2.5*.35+.18*v**4)[...,None]; W=c*(1-tp)+np.minimum(1,c*1.25+.16)*tp; d=np.clip(1-v/.17,0,1)[...,None]; W=(W*(1-d*.65)+A(.78,.72,.34)*d*.65)*g; W=W*(1-layu*.55)+A(.40,.25,.13)*layu*.55; kisi(KB,P,W)
    az=rng.uniform(0,6.28)
    for k in range(int(rng.integers(2,4))): daunpanjang(KD,(x,y,.004),az+k*2.2+rng.normal(0,.3),h*rng.uniform(.55,.85),rng.uniform(.015,.024),rng.uniform(.25,.75),A(.085,.170,.070)*rng.uniform(.85,1.2))
def biji(KB,p,r,c,pj=1.,d=(0,0,1)): B=basis(d); KB.tambah([p+B@(A(*v)*A(r,r,r*pj)) for v in ((1,0,0),(-1,0,0),(0,1,0),(0,-1,0),(0,0,1),(0,0,-1))],np.array([(0,2,4),(2,1,4),(1,3,4),(3,0,4),(2,0,5),(1,2,5),(3,1,5),(0,3,5)]),np.array(c))
def lavender(KB,KT,KD,x,n):
    for _ in range(190): a=rng.uniform(0,6.28); q=rng.random()**.6*.10; bilah(KD,A(x+q*math.cos(a),q*.5*math.sin(a),0),rng.uniform(.05,.14),rng.uniform(.0012,.0020),A(.135,.190,.100)*rng.uniform(.7,1.25),rng.uniform(.2,.9),a+rng.normal(0,.5))
    for _ in range(n):
        a=rng.uniform(0,6.28); m=abs(rng.normal(0,.34)); L=rng.uniform(.23,.385); d=A(math.cos(a)*math.sin(m),math.sin(a)*math.sin(m)*.6,math.cos(m)); t=np.linspace(0,1,8)[:,None]; T=A(x+rng.normal(0,.03),rng.normal(0,.02),.02)+d*L*t+A(d[0],d[1],-.25)*L*.18*t**2; tabung(KT,T,np.linspace(.0011,.0008,8),A(.150,.215,.095)*rng.uniform(.8,1.15),4); e=T[-1]-T[-2]; e/=np.linalg.norm(e); S=rng.uniform(.028,.055); w=int(S/.0058); hh=rng.random(); c=A(.20,.125,.40)*(1-hh)+A(.36,.25,.62)*hh; tua=rng.random()<.14
        for j in range(w):
            q=T[-1]+e*(j*.0058-.004); rr=.0046*math.sin(math.pi*(.22+.72*j/w))
            for k in range(6): f=k*1.047+j*.5; B=basis(e); o=B@A(math.cos(f),math.sin(f),.55); biji(KB,q+o*rr,.0019,(c if not tua else A(.33,.28,.27))*rng.uniform(.65,1.35),1.7,o)
            if rng.random()<.5 and not tua: f=rng.uniform(0,6.28); o=basis(e)@A(math.cos(f),math.sin(f),.3); daunbulat(KB,q+o*rr*2.0,.0028,A(.46,.34,.74)*rng.uniform(.85,1.1))
def rosetK(KD,x,n,r0,r1,c,y0=0): 
    for _ in range(n): a=rng.uniform(0,6.28); daunpanjang(KD,(x+rng.normal(0,.035),y0+rng.normal(0,.02),0),a,rng.uniform(r0,r1),rng.uniform(.004,.009),rng.uniform(.4,1.1),np.array(c)*rng.uniform(.7,1.3))
def daisi(KB,KT,KD,x,n,lb=.075):
    for q in range(max(1,int(lb/.05))): rosetK(KD,x+rng.uniform(-lb,lb)*.8,26,.04,.09,(.085,.165,.035))
    for _ in range(n):
        h=rng.uniform(.07,.175); p=A(x+rng.uniform(-lb,lb),rng.uniform(-.04,.03),0); t=np.linspace(0,1,6)[:,None]; T=p+A(rng.normal(0,.02),rng.normal(0,.01),0)*t**2+A(0,0,h)*t; tabung(KT,T,[.0010]*6,(.16,.25,.07),4); ar=A(rng.normal(0,.4),rng.normal(-.45,.3),1.); B=basis(ar,rng.normal(size=3)); m=int(rng.integers(17,24)); R=rng.uniform(.0095,.0135); kun=rng.random()<.2
        for k in range(m):
            f=2*math.pi*k/m+rng.normal(0,.06); u,v=uv(3,4); l=.0017*np.sin(math.pi*np.minimum(1,v*.8+.15))**.6; o=A(math.cos(f),math.sin(f),0); s=A(-o[1],o[0],0); up=(.75 if kun else .12)+rng.normal(0,.08); P=T[-1]+(o*(.0026+R*v)[...,None]+s*(u*l)[...,None]+A(0,0,1)*(R*up*v-.25*R*v*v)[...,None])@B.T; kisi(KB,P,np.ones(P.shape)*A(.90,.895,.88)*(1-.10*np.abs(u))[...,None]-A(0,.10,.05)*(v[...,None]**3)*(rng.random()<.35))
        for k in range(34): q=math.sqrt((k+.5)/34); f=k*2.39996; biji(KB,T[-1]+B@A(q*.0035*math.cos(f),q*.0035*math.sin(f),.0018*(1-q*q)+.0004),.00062,A(.86,.60,.05)*rng.uniform(.8,1.1))
def muskari(KB,KT,KD,x,n):
    for _ in range(16): bilah(KD,A(x+rng.normal(0,.035),rng.normal(0,.02),0),rng.uniform(.11,.19),rng.uniform(.0018,.0028),A(.075,.165,.05)*rng.uniform(.8,1.2),rng.uniform(.4,1.1),rng.uniform(0,6.28))
    for _ in range(n):
        h=rng.uniform(.095,.155); p=A(x+rng.normal(0,.04),rng.normal(0,.02),0); t=np.linspace(0,1,5)[:,None]; T=p+A(rng.normal(0,.015),0,0)*t**2+A(0,0,h)*t; tabung(KT,T,[.0016]*5,(.18,.25,.10),5); S=rng.uniform(.035,.05); m=int(S/.0042); c=A(.098,.092,.275)*rng.uniform(.8,1.3)
        for j in range(m):
            v=j/m; r=.0085*math.sin(math.pi*(.30+.62*v))**.9
            for k in range(8): f=k*.785+j*.39; o=A(math.cos(f),math.sin(f),-.35+.7*v); biji(KB,T[-1]+A(0,0,v*S)+o*r,.0027,c*rng.uniform(.75,1.2)*(1+.5*v),1.25,o)
def sawi(KB,KT,KD,x,n,lb=.05): # nanohana, bunga kuning yang lazim menemani sakura di Jepang
    for _ in range(n):
        h=rng.uniform(.26,.42); p=A(x+rng.uniform(-lb,lb),rng.normal(0,.03),0); t=np.linspace(0,1,9)[:,None]; T=p+A(rng.normal(0,.05),rng.normal(0,.03),0)*t**1.7+A(0,0,h)*t; tabung(KT,T,np.linspace(.0030,.0016,9),(.21,.32,.11),6); uj=[(T[-1],T[-1]-T[-2])]
        for k in range(5): i=int(rng.integers(1,6)); daunpanjang(KD,T[i],rng.uniform(0,6.28),rng.uniform(.05,.11),rng.uniform(.010,.019),rng.uniform(.6,1.3),A(.095,.19,.065)*rng.uniform(.8,1.25))
        for k in range(3): i=int(rng.integers(4,8)); d=A(rng.normal(0,.6),rng.normal(0,.4),1.); e=T[i]+d/np.linalg.norm(d)*rng.uniform(.05,.10); tabung(KT,[T[i],(T[i]+e)/2+A(0,0,-.004),e],[.0014,.0012,.0010],(.21,.32,.11),4); uj.append((e,d))
        for e,d in uj:
            d=d/np.linalg.norm(d); B=basis(d)
            for k in range(26):
                f=k*2.39996; q=k/26; o=B@A(math.cos(f),math.sin(f),.55); g=e-d*q*.042+o*(.004+.013*min(1,q*2.2)); tabung(KT,[e-d*q*.046,g],[.0004,.0004],(.30,.38,.10),3)
                if q<.2: biji(KB,g,.0016,(.42,.48,.08),1.5,o); continue
                C=basis(o+rng.normal(size=3)*.3,rng.normal(size=3))
                for m in range(4): a=m*1.5708; daunbulat(KB,g+C@A(math.cos(a)*.0034,math.sin(a)*.0034,.0006),.0034,A(.88,.70,.035)*rng.uniform(.88,1.08))
def mawar(KB,KT,p,d,R,c,b,layu=0): # kuntum bermangkuk: kelopak dalam menggulung rapat, kelopak luar melebar lalu melengkung balik di ujungnya
    B=basis(d,rng.normal(size=3)); n=int(9+25*min(b,1)); c=np.array(c); t=1-(1-np.linspace(0,1,13))**1.35; u,v=np.meshgrid(np.linspace(-1,1,11),t)
    for i in range(n):
        f=((i+.5)/n)**.85; q=f*min(b,1.1); ph=i*2.39996+rng.normal(0,.16); L=R*(.70+.42*f)*rng.uniform(.93,1.07); w=R*(.46+.46*f)*(1 if b>.4 else .85)
        th=np.radians((4+80*q)*(1-t)+(-6+44*q+rng.normal(0,5))*t+(62*q+25*layu*f)*np.clip((t-.74)/.26,0,1)**1.4); dt=np.diff(t,prepend=0); o=R*(.03+.17*f*max(b,.5))+L*np.cumsum(np.sin(th)*dt); z=L*np.cumsum(np.cos(th)*dt)-R*.16*q
        l=w*np.sqrt(np.clip(1-np.clip((v-.52)/.48,0,1)**2.6,0,1))*(.42+.58*np.sin(np.clip(v/.58,0,1)*math.pi/2)); O=o[:,None]+R*(.13*q*np.abs(u)**2.4*v**1.5+.022*np.sin(u*4+i*1.7)*v**2); Z=z[:,None]+R*(.05*np.exp(-(u/.22)**2)*v**6+.030*np.sin(u*5+i)*v**2)-R*.10*q*np.abs(u)**3*v
        a=ph+u*l/np.maximum(O*.8+.20*R,.27*R); P=p+np.stack([O*np.cos(a),O*np.sin(a),Z],-1)@B.T; W=np.ones(P.shape)*c*(.80+.26*f)*rng.uniform(.95,1.05); tp=(.30*v**4+.10*np.abs(u)**3)[...,None]; W=W*(1-tp)+np.minimum(1,W*1.15+.09)*tp; k=(np.clip(1-v/.25,0,1)*.45)[...,None]; W=W*(1-k)+A(.80,.70,.42)*k; W=W*(1-layu*.5)+A(.46,.31,.18)*layu*.5; kisi(KB,P,W)
    for k in range(5): a=k*1.2566; o=B@A(math.cos(a),math.sin(a),-.15 if b>.4 else 1.1); s=B@A(-math.sin(a),math.cos(a),0); q=p-B[:,2]*R*.12; KT.tambah([q-s*R*.13,q+s*R*.13,q+o*R*.75],np.array([(0,1,2)]),(.12,.20,.05))
    biji(KT,p-B[:,2]*R*.20,R*.20,(.13,.21,.06),1.2,B[:,2])
def helaidaun(KD,p,d,L,c): u,v=uv(5,8); B=basis(d,A(rng.normal(0,.5),rng.normal(0,.5),1)); l=.30*L*np.sin(math.pi*np.minimum(1,v**.85*.95+.03))**.75*(1+.05*np.sin(v*46)); P=np.stack([u*l,-.12*L*v*v+np.abs(u)*l*.30,v*L],-1); kisi(KD,A(*p)+P@B.T,np.array(c)*(1-.15*np.abs(u)+.35*(np.abs(u)<.1))[...,None])
def majemuk(KD,KT,p,d,L): # daun mawar: lima helai pada satu tangkai
    d=np.asarray(d)/np.linalg.norm(d); s=satu(np.cross(d,A(rng.normal(0,.3),rng.normal(0,.3),1))); T=[p,p+d*L*.55+A(0,0,.003),p+d*L*.98-A(0,0,.004)]; tabung(KT,T,[.0010,.0008,.0006],(.20,.22,.08),4); h=rng.random(); c=A(.035,.085,.026)*(1-h)+A(.085,.155,.040)*h; c=c if rng.random()>.06 else A(.150,.085,.045)
    for t,sg in ((.42,1),(.42,-1),(.74,1),(.74,-1),(1,0)): q=p+(T[1]-p)*(t/.55) if t<.55 else T[1]+(T[2]-T[1])*((t-.55)/.45); helaidaun(KD,q,d*(.55 if sg else 1)+s*sg+rng.normal(size=3)*.15,L*rng.uniform(.42,.55),c*rng.uniform(.85,1.15))
satu=lambda v:v/(np.linalg.norm(v)+1e-9)
def semakmawar(KB,KT,KD,x,cs,n,nb):
    for k in range(n):
        a=rng.normal(0,.5); L=rng.uniform(.27,.43); t=np.linspace(0,1,12)[:,None]; T=A(x+rng.normal(0,.045),rng.uniform(-.05,.05),0)+A(math.sin(a)*L*.75,rng.normal(0,.05),0)*t**1.3+A(0,0,L*math.cos(a*.8))*t; T[:,0]=np.clip(T[:,0],x-.185,x+.185); tabung(KT,T,np.linspace(.0036,.0017,12),A(.13,.17,.06)*rng.uniform(.8,1.2),6)
        for i in range(1,12):
            for _ in range(1+(rng.random()<.75)): f=rng.uniform(0,6.28); majemuk(KD,KT,T[i],A(math.cos(f),math.sin(f)*.8,rng.uniform(.0,.7)),rng.uniform(.055,.082))
        d=satu(T[-1]-T[-2])*.40+A(rng.normal(0,.45),-.90+rng.normal(0,.35),.32)
        if k<nb: q=rng.random(); mawar(KB,KT,T[-1]+satu(d)*.006+A(0,-.03,0),d,rng.uniform(.029,.038)*(1 if q>.2 else .5),np.array(cs[k%len(cs)])*rng.uniform(.92,1.05),(rng.uniform(.8,1.1) if q>.2 else .22),float(q>.90))
        if k<nb: i=int(rng.integers(6,10)); e=np.clip(T[i]+A(rng.normal(0,.05),0,rng.uniform(.02,.06)),[x-.17,-9,0],[x+.17,9,.44])+A(0,-.10,0); tabung(KT,[T[i],(T[i]+e)/2+A(0,-.01,-.012),e],[.0016,.0014,.0013],(.15,.20,.07),5); d=A(rng.normal(0,.5),-1.,rng.uniform(.15,.7)); mawar(KB,KT,e,d,rng.uniform(.026,.036),np.array(cs[k%len(cs)])*rng.uniform(.92,1.05),rng.uniform(.6,1.1),float(rng.random()>.93))
        for _ in range(2): i=int(rng.integers(6,11)); e=T[i]+satu(A(rng.normal(0,.7),-.3,1.))*rng.uniform(.035,.065); tabung(KT,[T[i],e],[.0012,.0010],(.17,.22,.08),4); mawar(KB,KT,e,e-T[i],.0125,cs[k%len(cs)],.12)
def paku(KD,KT,x,n):
    for k in range(n):
        a=k*2.39996+rng.normal(0,.2); L=rng.uniform(.26,.42); d=A(math.cos(a),math.sin(a)*.6,0); t=np.linspace(0,1,26)[:,None]; R=rng.uniform(.45,.85); T=A(x,0,0)+d*L*R*t**1.25*.62+A(0,0,1)*L*(t-.52*R*t**2.4); T[:,0]=np.clip(T[:,0],x-.24,x+.24); tabung(KT,T,np.linspace(.0016,.0005,26),(.16,.17,.06),4); s=satu(np.cross(d,A(0,0,1))); c=A(.065,.145,.030)*rng.uniform(.8,1.4)
        for i in range(3,26):
            l=.056*math.sin(math.pi*min(1,(i/25)**.8*.93+.06))**.9*(L/.36)
            for sg in (1,-1): g=satu(T[i]-T[i-1]); e=satu(s*sg+g*.45+A(0,0,-.12)); u,v=uv(3,9); w=.17*l*(1-v)**.7*(.72+.28*np.abs(np.sin(v*22))); kisi(KD,T[i]+e*(v*l)[...,None]+g*(u*w)[...,None]+A(0,0,-.12)*(l*v*v)[...,None],np.ones((9,3,3))*c*(1+.2*(np.abs(u)<.1))[...,None])
Mu,Pt,Kr,Un=(.80,.30,.46),(.88,.84,.80),(.82,.30,.22),(.38,.13,.36); S=lambda k:-1+.125+.25*k; H=lambda k:-1+.25+.5*k
def baris(i,KB,KT,KD):
    if i==0:
        for k,(c,b,h,l) in enumerate([(Mu,.06,.30,0),(Mu,.42,.355,0),(Pt,.30,.34,0),((.86,.50,.58),.62,.37,0),(Kr,.24,.325,0),(Un,.36,.35,0),((.88,.60,.62),1.02,.33,.15),(Mu,1.45,.29,.95)]): tulip(KB,KT,KD,S(k),c,b,h,l)
    if i==1: lavender(KB,KT,KD,H(0),58); lavender(KB,KT,KD,H(1),40); daisi(KB,KT,KD,S(4),7); daisi(KB,KT,KD,S(5),11); muskari(KB,KT,KD,S(6),7); sawi(KB,KT,KD,S(7),3)
    if i==2: semakmawar(KB,KT,KD,H(0),[(.80,.34,.44),(.86,.50,.56)],8,5); semakmawar(KB,KT,KD,H(1),[(.90,.80,.74),(.89,.70,.66)],8,5); semakmawar(KB,KT,KD,H(2),[(.62,.07,.12),(.72,.12,.17)],7,4); semakmawar(KB,KT,KD,H(3),[Mu],9,0)
    if i==3: paku(KD,KT,H(0),11); paku(KD,KT,H(1),8); sawi(KB,KT,KD,H(2),7,.15); daisi(KB,KT,KD,H(3),22,.19)
import time
for i in ([int(sys.argv[-1])] if sys.argv[-1].isdigit() else range(4)):
    t0=time.time()
    for o in list(bpy.data.objects):
        if o.type=='MESH': m=o.data; bpy.data.objects.remove(o); bpy.data.meshes.remove(m)
    KB,KT,KD=Kumpul(),Kumpul(),Kumpul(); baris(i,KB,KT,KD)
    for q,mt in ((KB,MB),(KT,MT),(KD,MD)):
        if q.n: q.jadi('x',mt)
    s.view_settings.view_transform='Standard'; s.cycles.use_denoising=True; vl.material_override=None; foto(s,f'kerja/kartu/bw{i}.png',2048,512,56); s.view_settings.view_transform='Raw'; s.cycles.use_denoising=False; vl.material_override=NM; foto(s,f'kerja/kartu/bn{i}.png',2048,512,20); print('baris',i,round(time.time()-t0,1),'detik')
exec(open('./gabung.py').read().split("W=np.zeros")[0]); W=np.zeros((2048,2048,4)); N=np.zeros((2048,2048,4)); N[:]=(.5,.5,1,1)
for i in range(4):
    c=baca(D+f'bw{i}.png'); n=baca(D+f'bn{i}.png'); y=i*512; a=c[...,3:4]; W[y:y+512,:,:3]=dari(ke(c[...,:3])*a); W[y:y+512,:,3:]=a; v=n[...,:3]; v=np.where(v[...,2:3]<.5,1-v,v); N[y:y+512,:,:3]=np.where(n[...,3:4]>.5,v,np.array([.5,.5,1.])); print('tutupan',i,(a>.5).mean().round(2),'tepi',[round(float(a[:,x].max()),2) for x in range(0,2048,512)],'atas',round(float(a[:3].max()),2))
tulis(D+'bunga_w.png',W); tulis(D+'bunga_n.png',N)
