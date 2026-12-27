import sys; sys.path.insert(0,'.')
from umum import *
rng=np.random.default_rng(7)
def kelopak(buka, s, layu=0):
    # kelopak sakura: bulat telur, ujungnya bertakik, sedikit cekung dan bergelombang. s = panjang (m)
    nu,nv=13,16; P=[];W=[]; f=rng.uniform(0,6.28); tak=rng.uniform(.08,.16); lb=rng.uniform(.76,.9)
    for j in range(nv):
        v=j/(nv-1); lebar=lb*.5*(math.sin(math.pi*min(1,v*.86+.06))**.72)*(1-.12*v)+.02
        for i in range(nu):
            u=i/(nu-1)*2-1; L=v*(1-tak*max(0,1-abs(u)*2.6)**1.4*(v**6)); x=u*lebar*s; y=L*s*(1-.10*u*u*v)
            z=s*(.16*u*u*(.4+v)+.10*v*v*(1 if buka>.6 else .5)+.022*math.sin(4*u+f+5*v)+.010*math.sin(9*u*v+f*2))
            P.append((x,y,z)); g=(1-v)**2.2; t=abs(u)**3*.25+max(0,v-.8)*.7
            c=np.array([.955,.885,.905])*(1-g*.75)+np.array([.86,.56,.66])*(g*.75); c=c*(1-t*.5)+np.array([.93,.76,.82])*(t*.5); c*=1-.05*(abs(math.sin(u*16+math.sin(v*5)))**8); W.append(c*(1-layu*.18)*np.array([1,1-layu*.12,1-layu*.22]))
    F=[(j*nu+i,j*nu+i+1,(j+1)*nu+i+1,(j+1)*nu+i) for j in range(nv-1) for i in range(nu-1)]
    return np.array(P),F,np.array(W)
def bunga(KL,KT,pos,arah,buka,ukur):
    B=basis(arah,rng.normal(size=3)); layu=min(.7,max(0,rng.normal(-.55,.6)))
    for k in range(5):
        a=2*math.pi*k/5+rng.normal(0,.08); P,F,W=kelopak(buka,ukur*rng.uniform(.93,1.06),layu); e=math.radians(14+ (1-buka)*62+rng.normal(0,7)) # sudut angkat
        R=np.array(Matrix.Rotation(e,3,'X')); P=P@R.T; P[:,1]+=ukur*.07; c,s=math.cos(a),math.sin(a); P=np.stack([P[:,0]*c-P[:,1]*s,P[:,0]*s+P[:,1]*c,P[:,2]],1); KL.tambah(P@B.T+pos,F,W)
    for k in range(int(20*buka)+4): # benang sari
        a=rng.uniform(0,6.28); m=rng.uniform(.08,.62)*buka+.05; q=ukur*rng.uniform(.34,.56); d=np.array([math.cos(a)*m,math.sin(a)*m,1.0]); d/=np.linalg.norm(d); p1=d*q; tabung(KT,[pos+B@(d*q*t+np.array([0,0,0])) for t in (0,.5,1)],[.00016,.00014,.00012],(.93,.80,.82),3)
        o=pos+B@p1; r=.00055; KT.tambah([o+np.array(v)*r for v in ((1,0,0),(-1,0,0),(0,1,0),(0,-1,0),(0,0,1),(0,0,-1))],[(0,2,4),(2,1,4),(1,3,4),(3,0,4),(2,0,5),(1,2,5),(3,1,5),(0,3,5)],(.80,.60,.25) if rng.random()<.75 else (.45,.28,.14))
    tabung(KT,[pos-B[:,2]*.0085,pos-B[:,2]*.004,pos+B[:,2]*.0005],[.0011,.0019,.0021],(.42,.20,.17),6)
    for k in range(5): a=2*math.pi*(k+.5)/5; v=B@np.array([math.cos(a),math.sin(a),.25]); w=B@np.array([-math.sin(a),math.cos(a),0]); KT.tambah([pos-w*.0013,pos+w*.0013,pos+v*.0062],[(0,1,2)],(.45,.27,.18))
def kuncup(KL,KT,pos,arah,u):
    B=basis(arah); P=[];W=[];n=7;m=6
    for j in range(m):
        v=j/(m-1); r=u*.42*math.sin(math.pi*(.08+.92*v))**.8*(1-.25*v)
        for i in range(n): a=2*math.pi*i/n+v*1.2; P.append(pos+B@np.array([math.cos(a)*r,math.sin(a)*r,v*u])); W.append(np.array([.86,.45,.58])*(1-v*.3)+np.array([.93,.68,.76])*v*.3)
    KL.tambah(P,[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(m-1) for i in range(n)],W); tabung(KT,[pos-B[:,2]*.007,pos+B[:,2]*.002],[.0011,.0022],(.42,.2,.16),6)
def daun(KD,pos,arah,L):
    B=basis(arah,rng.normal(size=3)); nu,nv=5,9; P=[];W=[]; h=rng.uniform(0,1); c0=np.array([.36,.16,.07])*(1-h)+np.array([.30,.33,.08])*h
    for j in range(nv):
        v=j/(nv-1); l=.24*L*math.sin(math.pi*v**.85)**.9
        for i in range(nu): u=i/(nu-1)*2-1; P.append(pos+B@np.array([u*l,.10*L*math.sin(v*2.2)+abs(u)*l*.5,v*L])); W.append(c0*(1-.25*abs(u))*(1.25 if i==2 else 1))
    KD.tambah(P,[(j*nu+i,j*nu+i+1,(j+1)*nu+i+1,(j+1)*nu+i) for j in range(nv-1) for i in range(nu-1)],W)
def payung(KL,KT,KD,pangkal,luar,n,pDaun=.12,pKuncup=.12):
    for _ in range(n):
        d=np.asarray(luar)*.9+rng.normal(size=3)*.62; d[2]-=.15; d/=np.linalg.norm(d); L=rng.uniform(.016,.032); lengkung=np.array([0,0,-.006]); T=[pangkal, pangkal+d*L*.5+lengkung*.25, pangkal+d*L+lengkung]; tabung(KT,T,[.0006,.00055,.0007],(.38,.33,.13) if rng.random()<.6 else (.45,.24,.16),4)
        a=T[2]-T[1]; a=a/np.linalg.norm(a)+rng.normal(size=3)*.28
        if rng.random()<pKuncup: kuncup(KL,KT,T[2]+a*.006,a,rng.uniform(.009,.013))
        else: bunga(KL,KT,T[2]+a/np.linalg.norm(a)*.0085,a,np.clip(rng.normal(.86,.16),.25,1),rng.uniform(.0155,.0185))
    if rng.random()<pDaun:
        for _ in range(rng.integers(1,3)): daun(KD,pangkal,np.asarray(luar)+rng.normal(size=3)*.6,rng.uniform(.018,.034))
def ranting(KK,a,b,r0,r1,goyang=.012,n=9):
    a=np.asarray(a,float);b=np.asarray(b,float); L=np.linalg.norm(b-a); t=np.linspace(0,1,n)[:,None]; o=np.cumsum(rng.normal(size=(n,3)),0)*goyang*L*.6; o-=t*o[-1]; o[0]=0; T=a+(b-a)*t+o; T[:,2]-=.05*L*(t[:,0]**2); tabung(KK,T,np.linspace(r0,r1,n),np.array([.105,.082,.074])*rng.uniform(.8,1.3),6); return T
