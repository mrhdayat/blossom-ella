import numpy as np, math
def satuan(v): v=np.asarray(v,float); return v/(np.linalg.norm(v)+1e-9)
def halus(n,rng,k=3): # derau halus sepanjang cabang
    t=np.linspace(0,1,n)[:,None]; o=np.zeros((n,3))
    for i in range(1,k+1): o+=np.sin(t*math.pi*2*i*rng.uniform(.5,1.1)+rng.uniform(0,6.28,3))*rng.normal(size=3)/i
    return o-o[0]
class Pohon:
    def __init__(s,benih,condong=(1,0)): # condong = arah jalan, dahan di sisi itu lebih panjang dan melengkung di atasnya
        s.rng=np.random.default_rng(benih); s.P=[];s.N=[];s.UV=[];s.F=[];s.n=0; s.kartu=[]; s.tebal=[]; s.condong=np.array([*condong,0.]); s.batang()
    def tabung(s,T,r,sisi,benjol=0,akar=None):
        n=len(T); g=np.gradient(T,axis=0); x=np.cross(satuan(g[0]),(0,1,.01)); x=satuan(x); L=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(T,axis=0),axis=1))]); kel=max(1,round(2*math.pi*r[0]/.62)); P=np.zeros((n,sisi+1,3)); a=np.linspace(0,2*math.pi,sisi+1); f=s.rng.uniform(0,6.28,8)
        for i in range(n):
            d=satuan(g[i]); x=satuan(x-d*(x@d)); y=np.cross(d,x); q=np.ones(sisi+1)*r[i]
            if benjol: q*=1+benjol*(np.sin(a*2+f[0]+L[i]*2.1)*.5+np.sin(a*3+f[1]-L[i]*3.7)*.35+np.sin(a*5+f[2]+L[i]*6.)*.2+np.sin(L[i]*9+f[3])*.25)
            if akar is not None: h=max(0,1-L[i]/akar[0]); q*=1+akar[1]*h**2.2*(.55+.75*np.maximum(0,np.sin(a*akar[2]+f[4]))**1.5)
            P[i]=T[i]+q[:,None]*(np.cos(a)[:,None]*x+np.sin(a)[:,None]*y)
        du=np.gradient(P,axis=1); du[:,0]=du[:,-1]=(P[:,1]-P[:,-2])/2; N=np.cross(du,np.gradient(P,axis=0)); N/=np.linalg.norm(N,axis=2,keepdims=True)+1e-9; s.N.append(N.reshape(-1,3)); s.P.append(P.reshape(-1,3)); s.UV.append(np.stack([np.tile(a/(2*math.pi)*kel,n),np.repeat(L/.62,sisi+1)+f[5]],1))
        i,j=np.meshgrid(np.arange(n-1),np.arange(sisi),indexing='ij'); k=(i*(sisi+1)+j).ravel()+s.n; s.F.append((-sisi,np.concatenate([np.stack([k,k+1,k+sisi+2],1),np.stack([k,k+sisi+2,k+sisi+1],1)]))); s.n+=n*(sisi+1)
    def lengkung(s,a,d,L,n,naik,turun,goyang): # mulai ke arah d, makin ke ujung makin rebah lalu menunduk
        T=[np.asarray(a,float)]; d=satuan(d); g=halus(n,s.rng)*goyang
        k=np.zeros(3)
        for i in range(1,n): t=i/(n-1); k=k*.55+s.rng.normal(size=3)*goyang*(4.2 if s.rng.random()<.16 else 1.5); d=satuan(d+np.array([0,0,naik*(1-t)-turun*t])*(1/(n-1))*3+k); T.append(T[-1]+d*L/(n-1))
        return np.array(T)+g*L*.35
    def kelompok(s,T,mulai,jarak,skala=1.,ujung=True): # rumpun bunga di sepanjang ranting
        L=np.linalg.norm(np.diff(T,axis=0),axis=1).sum(); n=len(T)-1; t=mulai+s.rng.uniform(0,jarak/L); r=s.rng
        while t<1:
            i=min(n-1,int(t*n)); p=T[i]+(T[i+1]-T[i])*(t*n-i); d=satuan(T[i+1]-T[i]); q=satuan(d*r.uniform(.55,1.2)+r.normal(size=3)*.42+np.array([0,0,.02])); r.random()<.88 and s.kartu.append((p,q,r.uniform(0,6.28),r.uniform(.62,1.0)*skala,int(r.integers(8)))); t+=jarak*r.uniform(.6,1.4)/L
        if ujung: s.kartu.append((T[-2],satuan(T[-1]-T[-2]+np.array([0,0,-.12])),r.uniform(0,6.28),r.uniform(.85,1.1)*skala,int(r.integers(8))))
    def batang(s):
        r=s.rng; H=r.uniform(1.85,2.35); T=s.lengkung((0,0,-.25),(s.condong*r.uniform(.02,.16)+np.array([r.normal(0,.06),r.normal(0,.06),1])),H+.25,26,0,0,.012); R0=r.uniform(.17,.215); rr=np.linspace(R0,R0*.86,26); rr[-5:]*=np.array([1.02,1.03,1.0,.9,.72]); s.tabung(T,rr,26,.08,(.9,.75,int(r.integers(4,7)))); s.tebal.append((T,rr,.085,(1.0,.8,int(r.integers(5,8))))); s.puncak=T[-1]
        for k in range(int(r.integers(6,9))): # akar yang menyembul lalu masuk ke tanah
            a=k*2.399963+r.normal(0,.3); u=np.array([math.cos(a),math.sin(a),0]); l=r.uniform(.55,1.25); n=12; t=np.linspace(0,1,n)[:,None]; A=np.array([0,0,.06])+u*(R0*.55+l*t)+np.cross(u,(0,0,1))*np.cumsum(r.normal(0,.03,n))[:,None]; A[:,2]=.13*(1-t[:,0])**1.8-.10*t[:,0]**1.5+.012*np.sin(t[:,0]*9+a); s.tebal.append((A,np.linspace(R0*r.uniform(.30,.44),.020,n),.10,None))
        nl=int(r.integers(4,6)); az0=r.uniform(0,6.28)
        for k in range(nl):
            az=az0+2*math.pi*k/nl+r.normal(0,.22); u=np.array([math.cos(az),math.sin(az),0]); ke=float(u@s.condong); el=math.radians(r.uniform(40,64)-8*ke); L=r.uniform(4.0,5.0)*(1+.22*ke); a=T[-1-int(r.integers(1,6))]; d=u*math.cos(el)+np.array([0,0,math.sin(el)]); D=s.lengkung(a,d,L,26,.05,.15+.08*ke,.040); rd=R0*r.uniform(.44,.6)*(1-np.linspace(0,1,26)**.8*.86); s.tabung(D,rd,12,.09); q=max(4,int((rd>.036).sum())); s.tebal.append((D[:q],rd[:q]*1.05,.11,None)); s.dahan(D,rd,L)
    def dahan(s,D,rd,L):
        r=s.rng; n=len(D)-1; m=int(L*2.7); sisi=1
        for k in range(m):
            t=.2+.78*(k+r.random())/m; i=min(n-1,int(t*n)); p=D[i]+(D[i+1]-D[i])*(t*n-i); d=satuan(D[i+1]-D[i]); sm=satuan(np.cross(d,(0,0,1))); sisi=-sisi; q=satuan(d*r.uniform(.35,.95)+sm*sisi*r.uniform(.5,1.1)+np.array([0,0,r.normal(.20,.40)])); l=r.uniform(.8,1.75)*(1.12-.45*t); C=s.lengkung(p,q,l,12,.10,.24,.045); rc=np.linspace(min(rd[i]*.62,.026),.0055,12); s.tabung(C,rc,6); s.cabang(C,rc,l); 
        s.kelompok(D,.60,.22); s.kelompok(D[-8:],.1,.15)
    def cabang(s,C,rc,l):
        r=s.rng; m=max(3,int(l*4.3)); n=len(C)-1; sisi=1; s.kelompok(C,.34,.27)
        for k in range(m):
            t=.12+.85*(k+r.random())/m; i=min(n-1,int(t*n)); p=C[i]+(C[i+1]-C[i])*(t*n-i); d=satuan(C[i+1]-C[i]); sm=satuan(np.cross(d,(0,0,1))); sisi=-sisi; q=satuan(d*r.uniform(.4,1.)+sm*sisi*r.uniform(.4,1.)+np.array([0,0,r.normal(.05,.45)])); ll=r.uniform(.24,.62); A=s.lengkung(p,q,ll,6,.05,.30,.05); s.tabung(A,np.linspace(min(rc[i]*.6,.0085),.003,6),4); s.kelompok(A,.12,.24)
    def jadi(s): return dict(P=np.concatenate(s.P).astype(np.float32),N=np.concatenate(s.N).astype(np.float32),UV=np.concatenate(s.UV).astype(np.float32),F=np.concatenate([f for _,f in sorted(s.F,key=lambda q:q[0])]).astype(np.uint32),besar=sum(len(f) for q,f in s.F if q<-4)), dict(p=np.array([k[0] for k in s.kartu],np.float32),d=np.array([k[1] for k in s.kartu],np.float32),g=np.array([k[2] for k in s.kartu],np.float32),s=np.array([k[3] for k in s.kartu],np.float32),t=np.array([k[4] for k in s.kartu],np.int32))
if __name__=='__main__':
    for b in (3,11,24): B,K=Pohon(b).jadi(); print(b,'titik',len(B['P']),'segi',len(B['F']),'kartu',len(K['p']),'tinggi',B['P'][:,2].max().round(2),'lebar',np.ptp(B['P'],axis=0).round(2))
