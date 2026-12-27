import sys; sys.path.insert(0,'.')
import json, numpy as np, math; G='kerja/unduh/model/'; H='kerja/hasil/'; rng=np.random.default_rng(12)
def baca(k):
    j=json.load(open(G+k+'/'+k+'.gltf')); b=open(G+k+'/'+j['buffers'][0]['uri'],'rb').read(); T={5126:np.float32,5123:np.uint16,5125:np.uint32,5121:np.uint8}; Z={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}; o={}
    def ac(i): a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; n=Z[a['type']]; assert not v.get('byteStride') or v['byteStride']==n*np.dtype(T[a['componentType']]).itemsize; return np.frombuffer(b,T[a['componentType']],a['count']*n,v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,n)
    for q in j['nodes']:
        if 'mesh' in q: p=j['meshes'][q['mesh']]['primitives'][0]; o[q['name'].replace(k+'_','').replace('_LOD0','')]=(ac(p['attributes']['POSITION'])*np.array(q.get('scale',[1,1,1])),ac(p['attributes']['NORMAL']),ac(p['attributes']['TEXCOORD_0']),ac(p['indices']).ravel())
    return o
A=np.load('kerja/adegan.npz'); letak=A['letak']; peta=A['peta']/255.; mh,mw=peta.shape[:2]
import importlib.util; src=open('./adegan.py').read(); src=src.split('# pohon berselang')[0]; exec(src); rng=np.random.default_rng(12); gundukan=lambda x,y:sum(.10*np.exp(-((x-a)**2+(y-b)**2)/.32) for a,b in letak[:,1:3]); tinggi=lambda x,y:tinggi0(x,y)+gundukan(x,y)
def nilai(x,y,c): i=np.clip(((x+13.5)/27*mw).astype(int),0,mw-1); j=np.clip(((y+14)/67.2*mh).astype(int),0,mh-1); return peta[j,i,c]
def sebar(n,jauh,f): # titik acak di pinggir jalan, diterima sesuai kepadatan f(x,y,d)
    y=rng.uniform(-7,46,n); s=rng.choice([-1,1],n); d=.55+(jauh-.55)*rng.random(n)**1.15; x=jalan(y)+s*d; ok=rng.random(n)<f(x,y,d); return x[ok],y[ok]
B=bytearray(); M={}
def taruh(nama,a):
    while len(B)%4: B.append(0)
    M[nama]=[len(B),a.size,str(a.dtype)]; B.extend(a.tobytes())
kelompok=[]
def tanam(tex,k,nama,x,y,sk,miring=.12):
    P,N,U,I=nama; key=f'{tex}{len(kelompok)}'; taruh(key+'p',P.astype(np.float32)); taruh(key+'n',np.concatenate([np.clip(N*127,-127,127).round(),np.zeros((len(N),1))],1).astype(np.int8)); taruh(key+'u',np.clip(U*65535,0,65535).round().astype(np.uint16)); taruh(key+'i',I.astype(np.uint16)); o=np.argsort(y); x,y=x[o],y[o]; n=len(x)
    taruh(key+'a',np.stack([x,tinggi(x,y),-y,rng.uniform(0,6.28,n)],1).astype(np.float32)); taruh(key+'b',np.stack([sk*rng.uniform(.75,1.25,n),rng.normal(0,miring,n),rng.normal(0,miring,n),rng.random(n)],1).astype(np.float32)); kelompok.append([tex,key,round(float(P[:,1].max()),3)]); return n*len(I)//3
tot=0; b=baca('grass_bermuda_01'); c=baca('celandine_01'); w=baca('weed_plant_02'); dd=baca('dandelion_01')
R=lambda x,y,d:nilai(x,y,2)
for k in ['dead_a','dead_b','seedling_c']:
    x,y=sebar(1000 if 'dead' not in k else 700,3.6,lambda x,y,d:np.clip(R(x,y,d)*1.5-.05,0,1)); tot+=tanam('b',k,b[k],x,y,1.75)
gugus=lambda x,y:np.clip((fbm(x,y,.55,77)-.5)*7,0,1)
for k in ['a','b','e']: x,y=sebar(520,4.2,lambda x,y,d:gugus(x,y)*(d>1.2)*(d<3.8)); tot+=tanam('c',k,c[k],x,y,.8)
for k in ['c','d']: x,y=sebar(150,3.4,lambda x,y,d:(d>.95)*.6*(d<2.8)); tot+=tanam('w',k,w[k],x,y,1.05)
for k in ['c','d','e']: x,y=sebar(60,3.6,lambda x,y,d:(d>1.1)*.6*(d<3.2)); tot+=tanam('d',k,dd[k],x,y,.85)
x,y=sebar(56000,10.5,lambda x,y,d:np.clip(R(x,y,d)*2.0-.30,0,1)*np.clip(.35+1.5*fbm(x,y,1.1,71)-.35*(d<1.7),0,1)*np.clip(1.25-d*.05,.5,1)); o=np.argsort(y); x,y=x[o],y[o]; d=np.abs(x-jalan(y)); n=len(x); dp=np.min([np.hypot(x-a,y-b) for a,b in letak[:,1:3]],0); u=rng.random(n); ub=np.where((dp<1.0)&(u<.6),3,np.where(gugus(x,y)*.8>u,2,np.where(d<2.2,0,np.where(u<.5,1,np.where(u<.62,3,0))))); sk=rng.uniform(.6,1.15,n)*np.where(d<1.9,.68,1.0)*np.clip(.45+R(x,y,d),.5,1.15)
taruh('Ra',np.stack([x,tinggi(x,y)-.012,-y,ub],1).astype(np.float32)); taruh('Rb',np.stack([sk,rng.random(n),rng.random(n),R(x,y,d)],1).astype(np.float32)); print('rumpun rumput',n)
# --- bunga: tiap baris = letak, lalu [besar, kiri kotak gambar, lebar kotak, baris gambar]
FA=[];FB=[]; petakan=lambda x,y,sk,u,w,b:(FA.append((x,float(tinggi(np.array([x]),np.array([y]))[0])-.012,-y,rng.random())),FB.append((sk,u,w,b)))
JL=lambda y:float(jalan(y))
def taman(n,y0,y1,s,d0,d1,f,jarak): # sebar n titik di satu petak bunga, tidak saling menempel
    P=[]
    for _ in range(n*14):
        y=rng.uniform(y0,y1); d=rng.uniform(d0,d1); x=JL(y)+s*d
        if len(P)>=n: break
        if min((y-y0),(y1-y))<.5*rng.random() or np.hypot(letak[:,1]-x,letak[:,2]-y).min()<.38 or nilai(np.array([x]),np.array([y]),0)[0]>.35: continue
        if all(math.hypot(a-x,b-y)>jarak for a,b in P): P.append((x,y)); f(x,y)
W8=[0,0,1,1,1,2,2,3,3,3,4,5,6,6,7]; satu=lambda k,b:(lambda x,y:petakan(x,y,rng.uniform(.82,1.08),k*.125,.125,b))
tulip=lambda x,y:petakan(x,y,rng.uniform(.78,1.08),W8[rng.integers(len(W8))]*.125,.125,0)
BK=[[0,1,1,1,3],[2,2,2,3],[4,4,4,6],[5,5,5,1],[3,3,6,6,2]] # tiap gerombol punya satu warna utama, seperti umbi yang ditanam bersama
def gerombol(x0,y0):
    g=BK[rng.integers(5)]; n=int(rng.integers(12,20)); P=[]
    for _ in range(200):
        a=rng.uniform(0,6.28); q=.34*math.sqrt(rng.random()); x,y=x0+q*math.cos(a),y0+q*1.25*math.sin(a)
        if len(P)<n and all(math.hypot(a-x,b-y)>.075 for a,b in P) and nilai(np.array([x]),np.array([y]),0)[0]<.3: P.append((x,y)); petakan(x,y,rng.uniform(.74,1.04),(7 if rng.random()<.07 else g[rng.integers(len(g))])*.125,.125,0)
for y0,y1,s,n in ((.9,5.8,-1,11),(2.4,6.3,1,8),(17.,21.8,-1,10),(29,34,1,8)): taman(n,y0,y1,s,1.35,2.35,gerombol,.52); taman(n*2,y0-.4,y1+.4,s,1.15,2.1,satu(6,1),.16)
def lav(x,y):
    a=rng.integers(2)
    for k in range(3): petakan(x+rng.normal(0,.05),y+rng.normal(0,.05),rng.uniform(.95,1.25),((a+k)%2)*.25,.25,1)
for y0,y1,s,n in ((8.4,13.4,1,24),(23.4,28.2,-1,24),(36,41,1,16)): taman(n,y0,y1,s,1.30,2.05,lav,.30)
def mawar(x,y,w,k):
    for t in range(13): a=t*2.4; q=.30*k*math.sqrt((t+.3)/13); petakan(x+q*math.cos(a),y+q*math.sin(a),k*rng.uniform(.95,1.2)*(1.32-.55*q/(.30*k)),(w if rng.random()<.72 else 3)*.25,.25,2)
for y,s,d,w,k in ((9.7,-1,2.15,0,1.35),(13.6,-1,2.2,1,1.4),(14.7,-1,2.5,0,1.2),(15.6,1,2.0,2,1.3),(16.7,1,2.2,1,1.45),(22.6,1,2.1,0,1.4),(24.,1,2.3,2,1.25),(32,-1,2.1,1,1.4),(8.6,-1,2.7,1,1.2)): mawar(JL(y)+s*d,y,w,k)
for l in letak[:20]:
    for k in range(2): a=rng.uniform(0,6.28); r=rng.uniform(.38,.7); x,y=l[1]+r*math.cos(a),l[2]+r*math.sin(a); abs(x-JL(y))>1.5 and petakan(x,y,rng.uniform(.75,1.15),rng.integers(2)*.25,.25,3)
for s in (-1,1): taman(60,-4,44,s,2.6,5.5,lambda x,y:derau(x,y,.5,201)>.56 and [petakan(x+rng.normal(0,.16),y+rng.normal(0,.16),rng.uniform(.9,1.3),*((.5,.25,3) if rng.random()<.6 else (.875,.125,1))) for _ in range(3)],.35); taman(230,-4,44,s,1.2,5.2,lambda x,y:derau(x,y,.8,301)>.45 and petakan(x,y,rng.uniform(.85,1.2),*((.75,.25,3) if rng.random()<.4 else (.5+.125*rng.integers(2),.125,1))),.16)
FA=np.array(FA,np.float32); FB=np.array(FB,np.float32); o=np.argsort(-FA[:,2]); taruh('Fa',FA[o]); taruh('Fb',FB[o]); print('kartu bunga',len(FA))
px,py=np.meshgrid(-13.5+27*(np.arange(mw)+.5)/mw,-14+67.2*(np.arange(mh)+.5)/mh); teduh=np.zeros((mh,mw)) # bayangan lembut di kaki bunga
for (x,_,z,_r),(sk,u,w,b) in zip(FA,FB):
    q,g=((.20*sk,.55) if b==2 else (.13*sk,.55) if (b==1 and w>.2) else (.17*sk,.35) if b==3 else (.055,.35)); i0,i1=np.searchsorted(px[0],[x-3*q,x+3*q]); j0,j1=np.searchsorted(py[:,0],[-z-3*q,-z+3*q]); teduh[j0:j1,i0:i1]+=g*np.exp(-((px[j0:j1,i0:i1]-x)**2+(py[j0:j1,i0:i1]+z)**2)/(q*q))
P8=A['peta'].copy(); P8[...,3]=np.clip(P8[...,3]*np.exp(-.9*np.minimum(teduh,1.5)),0,255).round(); taruh('peta',P8)
Q=np.load('kerja/benda.npz')
for k in ('bangku','lentera'):
    P,N,a,F=(Q[f'{k}_{c}'] for c in 'PNAF'); tj=lambda v:np.stack([v[:,0],v[:,2],-v[:,1]],1); kaki=((np.abs(np.abs(P[:,0])-.56)<.05)&((P[:,2]<.405)|(P[:,2]>.47)&((P[:,1]+.17*0)<.245+.155*0))).astype(float)
    taruh(k+'p',np.clip(np.concatenate([tj(P)/2,a[:,None]],1)*32767,-32767,32767).round().astype(np.int16)); taruh(k+'n',np.clip(np.concatenate([tj(N),kaki[:,None]],1)*127,-127,127).round().astype(np.int8)); taruh(k+'i',F.ravel().astype(np.uint16)); print(k,len(P),len(F))
M['kelompok']=kelompok; open(H+'petak-rumput.bin','wb').write(B); json.dump(M,open(H+'petak-rumput.json','w'),separators=(',',':')); print('segitiga seluruhnya',tot,'berkas MB',len(B)/1e6,'kelompok',len(kelompok),'batang',sum(M[k[1]+'a'][1]//4 for k in kelompok))
