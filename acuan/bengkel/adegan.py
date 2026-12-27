import sys; sys.path.insert(0,'.')
import numpy as np, math, json; from pohon import Pohon, satuan
rng=np.random.default_rng(5); H='kerja/hasil/'
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def derau(x,y,f,b): # derau nilai yang halus
    r=np.random.default_rng(b).random((256,256)); X,Y=np.asarray(x)*f+100,np.asarray(y)*f+100; i,j=np.floor(X).astype(int),np.floor(Y).astype(int); u,v=X-i,Y-j; u=u*u*(3-2*u); v=v*v*(3-2*v); g=lambda a,b:r[a&255,b&255]; return (g(i,j)*(1-u)+g(i+1,j)*u)*(1-v)+(g(i,j+1)*(1-u)+g(i+1,j+1)*u)*v
fbm=lambda x,y,f,b:derau(x,y,f,b)*.5+derau(x,y,f*2.1,b+1)*.27+derau(x,y,f*4.3,b+2)*.15+derau(x,y,f*8.7,b+3)*.08
jalan=lambda y:1.0*np.sin(np.asarray(y)*.105+.2)+.35*np.sin(np.asarray(y)*.23+1.)
tinggi0=lambda x,y:(lambda d:.13*ss(.95,2.3,d)+.32*ss(3.6,9,d)+.10*(fbm(x,y,.35,3)-.5)+.035*(fbm(x,y,1.6,9)-.5)-.035*(1-ss(.0,.8,np.abs(d-.52))))(np.abs(x-jalan(y)))
# pohon berselang-seling di kiri dan kanan
MODEL=[Pohon(b).jadi() for b in (3,11,24,8)]; letak=[]
y=-8.5; k=0
while y<47: 
    s=1 if k%2 else -1; d=rng.uniform(3.35,4.0); x=float(jalan(y))+s*d; letak.append([k%4 if k<8 else int(rng.integers(4)),x,y,0,(math.pi if s>0 else 0)+rng.normal(0,.3),rng.uniform(1.0,1.2)]); y+=rng.uniform(2.45,3.15); k+=1
for s in (-1,1): # barisan kedua, supaya tidak kosong di belakang
    y=-6
    while y<50: letak.append([int(rng.integers(4)),float(jalan(y))+s*rng.uniform(8.6,10.6),y,0,rng.uniform(0,6.28),rng.uniform(1.0,1.2)]); y+=rng.uniform(5.2,7.4)
letak=np.array(letak); BT=np.load('kerja/batang.npz')
latar=[]
for s in (-1,1):
    y=-9
    while y<62: latar.append([int(rng.integers(4)),float(jalan(y))+s*rng.uniform(13.5,18.5),y,0,rng.uniform(0,6.28),rng.uniform(1.25,1.75)]); y+=rng.uniform(2.6,3.8)
for x in np.arange(-11,12,3.4): latar.append([int(rng.integers(4)),x+float(jalan(60)),rng.uniform(58,63),0,rng.uniform(0,6.28),rng.uniform(1.2,1.6)])
latar=np.array(latar); semak=[]
for _ in range(4000):
    y=rng.uniform(-6,47); x=float(jalan(y))+rng.choice([-1,1])*rng.uniform(3.7,7.6); k=rng.uniform(.75,1.35)
    if derau(x,y,.28,88)>.50 and math.hypot(x-float(jalan(11.6))+2.15,y-11.6)>2.2 and np.hypot(letak[:,1]-x,letak[:,2]-y).min()>.95 and all(math.hypot(q[0]-x,q[1]-y)>.52*(q[4]+k) for q in semak): semak.append([x,y,0,rng.uniform(0,6.28),k])
    if len(semak)>=46: break
semak=np.array(semak); BENDA=[['bangku',-2.15,11.6],['lentera',1.95,7.3]]; pagar=[]
for s in (-1,1):
    y=-9
    while y<58: pagar.append([float(jalan(y))+s*rng.uniform(11.6,12.7),y,0,rng.uniform(0,6.28),rng.uniform(2.3,3.3)]); y+=rng.uniform(1.6,2.4)
for y0 in (-11.6,53.2): # ujung lorong ditutup pagar tanaman, supaya cakrawalanya tidak kosong
    for x in np.arange(-11,11.5,1.5): pagar.append([float(jalan(y0))+x+rng.normal(0,.2),y0+rng.normal(0,.35)+.02*x*x*np.sign(-y0),0,rng.uniform(0,6.28),rng.uniform(2.5,3.5)])
pagar=np.array(pagar)
n=520; a=rng.uniform(0,6.28,n); z=rng.random(n)**.8; q=np.sqrt(1-z*z); u=np.stack([q*np.cos(a),q*np.sin(a),z],1); dr=u*rng.uniform(.15,.5,(n,1))+rng.normal(size=(n,3))*.6; dr[:,2]+=.12; SM=dict(p=(u*np.array([.52,.52,.46])*rng.uniform(.62,.88,(n,1))).astype(np.float32),d=(dr/np.linalg.norm(dr,axis=1,keepdims=True)).astype(np.float32),g=rng.uniform(0,6.28,n).astype(np.float32),s=rng.uniform(.34,.5,n).astype(np.float32),t=rng.integers(2,4,n))
gundukan=lambda x,y:sum(.10*np.exp(-((x-a)**2+(y-b)**2)/.32) for a,b in letak[:,1:3])
tinggi=lambda x,y:tinggi0(x,y)+gundukan(np.asarray(x,float),np.asarray(y,float)); letak[:,3]=tinggi(letak[:,1],letak[:,2])-.03; latar[:,3]=tinggi(latar[:,1],latar[:,2])-.1; semak[:,2]=tinggi(semak[:,0],semak[:,1])-.04; pagar[:,2]=tinggi(pagar[:,0],pagar[:,1])-.1
# --- volume cahaya langit
g=.3; X0=np.array([-13.5,-14,-.6]); D=(90,224,28); sig=np.zeros(D)
def dunia(P,l): c,s=math.cos(l[4]),math.sin(l[4]); return np.stack([(P[:,0]*c-P[:,1]*s)*l[5]+l[1],(P[:,0]*s+P[:,1]*c)*l[5]+l[2],P[:,2]*l[5]+l[3]],1)
for l in letak:
    K=MODEL[int(l[0])][1]; tengah=dunia(K['p']+K['d']*.26*K['s'][:,None],l); i=np.floor((tengah-X0)/g).astype(int); ok=np.all((i>=0)&(i<D),axis=1); np.add.at(sig,tuple(i[ok].T),(.040*K['s']**2*l[5]**2)[ok]*.5*.72/g**3)
    for z in np.arange(0,1.9,g): q=np.floor((np.array([l[1],l[2],l[3]+z])-X0)/g).astype(int); sig[tuple(np.clip(q,0,np.array(D)-1))]+=1.6
for x,y,z,_,k in semak:
    for dx in (-.3,0,.3):
        for dy in (-.3,0,.3): q=np.floor((np.array([x+dx*k,y+dy*k,z+.2*k])-X0)/g).astype(int); sig[tuple(np.clip(q,0,np.array(D)-1))]+=3.
ix=np.stack(np.meshgrid(*[np.arange(n) for n in D],indexing='ij'),-1).reshape(-1,3).astype(np.int32); L0=np.zeros(len(ix)); L1=np.zeros((len(ix),3)); n=54; mat=satuan([-.45,.55,.7]); jum=0
for a in range(n):
    z=(a+.5)/n; r=math.sqrt(1-z*z); f=a*2.399963; w=np.array([r*math.cos(f),r*math.sin(f),z]); lum=(1+2*z)/3*(1+.55*max(0,w@mat)**3); tau=np.zeros(len(ix)); jum+=lum*z
    for q in range(1,30):
        P=np.floor(ix+.5+w*q*1.0).astype(np.int32); ok=np.all((P>=0)&(P<D),axis=1)
        if P[:,2].min()>=D[2]: break
        tau[ok]+=sig[P[ok,0],P[ok,1],P[ok,2]]*g
    T=np.exp(-tau)*lum; L0+=T; L1+=T[:,None]*w
L0/=2*n; L1*=3/(2*n); pembagi=(L0+2/3*L1[:,2]).max(); V=np.concatenate([L0[:,None]/pembagi,L1/pembagi],1).reshape(*D,4); print('cahaya di jalan',(V[45,60:100,3,0]+.667*V[45,60:100,3,3]).round(2)[::6],'puncak',V[...,0].max().round(2),V[...,3].max().round(2),'sig',sig.max().round(1))
V8=np.clip(np.stack([V[...,0],V[...,1]*.5+.5,V[...,2]*.5+.5,V[...,3]*.5+.5],-1)*255,0,255).round().astype(np.uint8).transpose(2,1,0,3)
# --- tanah: kisi rapat dekat jalan
xs=np.concatenate([np.linspace(-34,-13,9)[:-1],np.linspace(-13,-3.4,25)[:-1],np.linspace(-3.4,3.4,69),np.linspace(3.4,13,25)[1:],np.linspace(13,34,9)[1:]]); ys=np.linspace(-13,67,401); GX,GY=np.meshgrid(xs,ys); GX=GX+jalan(GY)*np.clip(1-np.abs(GX)/34,0,1); GZ=tinggi(GX,GY); nx,ny=len(xs),len(ys)
# --- peta tanah: jalan, kelopak, rumput, teduh di kaki pohon
mw,mh=384,960; mx,my=np.meshgrid(-13.5+27*(np.arange(mw)+.5)/mw,-14+67.2*(np.arange(mh)+.5)/mh); d=np.abs(mx-jalan(my)); b=1.12+.55*(fbm(mx,my,.8,21)-.5)+.16*(fbm(mx,my,4.,31)-.5); J=1-ss(b-.16,b+.20,d); tepi=np.exp(-((d-b)/.26)**2); roda=np.exp(-((d-.5)/.24)**2)
dk=np.full(mx.shape,9.)
for l in letak: dk=np.minimum(dk,np.hypot(mx-l[1],my-l[2])/l[5])
ds=np.full(mx.shape,9.)
for x,y,_,_,k in semak: ds=np.minimum(ds,np.hypot(mx-x,my-y)/k)
db=np.full(mx.shape,9.)
for n_,o,y in BENDA:
    c=float(jalan(y))+o; e=np.hypot(np.maximum(0,np.abs(my-y)-(.68 if n_=='bangku' else .1)),np.maximum(0,np.abs(mx-c)-(.2 if n_=='bangku' else .1))); db=np.minimum(db,e)
R=np.clip((1-J)*ss(.0,.22,db)*ss(.42,.6,ds)*(.35+1.1*fbm(mx,my,.7,41))*(1-.8*np.exp(-(dk/.42)**2)),0,1)*(1-.25*tepi); KL=np.clip(.30+1.0*(fbm(mx,my,.45,51)-.42)+.62*tepi-.22*roda*J+.42*np.exp(-(dk/1.3)**2)+.25*(fbm(mx,my,2.6,61)-.5),0,1); AO=1-.62*np.exp(-np.maximum(dk-.2,0)/.16)-.16*np.exp(-np.maximum(dk-.2,0)/.6); AO*=1-.6*np.exp(-np.maximum(ds-.45,0)/.14); AO*=1-.55*np.exp(-db/.10)
peta=np.clip(np.stack([J,KL,R,AO],-1)*255,0,255).round().astype(np.uint8)
np.savez('kerja/adegan.npz',letak=letak,xs=GX,ys=GY,zs=GZ,peta=peta); 0
# --- keluarkan satu berkas
B=bytearray(); M={}
def taruh(nama,a):
    while len(B)%4: B.append(0)
    M[nama]=[len(B),a.size,str(a.dtype)]; B.extend(a.tobytes())
tj=lambda P:np.stack([P[:,0],P[:,2],-P[:,1]],1) # z ke atas -> y ke atas
i16=lambda a,s:np.clip(a/s*32767,-32767,32767).round().astype(np.int16)
def rumpun(i,c): o=np.argsort(rng.random(len(c['p']))); a=i16(np.concatenate([tj(c['p']),(c['g'][:,None]-math.pi)*8/math.pi],1),8); e=i16(np.concatenate([tj(c['d']),c['s'][:,None]/2],1),1); taruh(f'r{i}a',a[o]); taruh(f'r{i}b',e[o]); taruh(f'r{i}t',c['t'][o].astype(np.uint8))
rumpun(4,SM); M['semak']=semak.round(4).tolist(); M['pagar']=pagar.round(4).tolist(); M['latar']=latar.round(4).tolist(); M['benda']=[[n_,float(jalan(y))+o,y,float(tinggi(float(jalan(y))+o,y)),(math.pi/2 if o<0 else -math.pi/2)+(.08 if n_=='bangku' else .3)] for n_,o,y in BENDA]
for i,(k,c) in enumerate(MODEL):
    P=BT[f'P{i}']; taruh(f'b{i}p',i16(np.concatenate([tj(P),np.zeros((len(P),1))],1),8)); taruh(f'b{i}n',np.clip(np.concatenate([tj(BT[f'N{i}']),np.zeros((len(P),1))],1)*127,-127,127).round().astype(np.int8)); taruh(f'b{i}i',BT[f'F{i}'].astype(np.uint16)); rumpun(i,c)
    taruh(f'k{i}p',i16(np.concatenate([tj(k['P']),np.zeros((len(k['P']),1))],1),8)); taruh(f'k{i}n',np.clip(np.concatenate([tj(k['N']),np.zeros((len(k['N']),1))],1)*127,-127,127).round().astype(np.int8)); taruh(f'k{i}u',i16(k['UV'],16)); taruh(f'k{i}i',k['F'].astype(np.uint16).ravel()); M[f'k{i}b']=k['besar']*3
    print('model',i,'titik',len(k['P']),'rumpun',len(c['p']),'tinggi',k['P'][:,2].max().round(1),'lebar',np.ptp(k['P'],axis=0).round(1)[:2])
taruh('tz',np.stack([GX,GZ,-GY],-1).reshape(-1,3).astype(np.float32)); taruh('cahaya',V8); M['tanah']=[nx,ny]; M['volume']=dict(asal=[float(X0[0]),float(X0[2]),float(-X0[1])],g=g,n=[D[0],D[1],D[2]]); M['petaUkuran']=[mw,mh,-13.5,-14,27,67.2]; M['letak']=letak.round(4).tolist()
open(H+'petak.bin','wb').write(B); json.dump(M,open(H+'petak.json','w'),separators=(',',':')); print('pohon',len(letak),'berkas',round(len(B)/1e6,2),'MB')
