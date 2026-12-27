# mengumpulkan bentuk yang dipakai seluruh taman ke satu berkas: pohon dan semak, bangku, lentera, gerbang, pagar, batu
# python kumpul.py <folder aset> : membaca petak.* dan petak-rumput.*, menulis taman.json dan taman.bin
import sys,json,re,numpy as np
A=sys.argv[1]; J={'float32':'f4','int16':'i2','uint16':'u2','int8':'i1','uint8':'u1'}; peta={}; isi=bytearray()
def taruh(k,a):
    global isi; isi+=b'\0'*(-len(isi)%4); peta[k]=[len(isi),int(a.size),a.dtype.name]; isi+=a.tobytes()
for berkas,pola in (('petak',r'(b[0-3][pni]|r[0-4][abt]|k[0-3][pnui])$'),('petak-rumput',r'(bangku|lentera)[pni]$')):
    M=json.load(open(f'{A}/{berkas}.json')); B=open(f'{A}/{berkas}.bin','rb').read()
    for k,v in M.items():
        if re.match(r'k[0-3]b$',k): peta[k]=v
        elif re.match(pola,k): taruh(k,np.frombuffer(B,'<'+J[v[2]],v[1],v[0]))
# bangku: letak di gambar papan dihitung dari papan ke berapa tiap segi berada
P=np.frombuffer(isi,'<i2',peta['bangkup'][1],peta['bangkup'][0]).reshape(-1,4)/32767*2; W=np.frombuffer(isi,'i1',peta['bangkun'][1],peta['bangkun'][0]).reshape(-1,4)[:,3]>63; F=np.frombuffer(isi,'<u2',peta['bangkui'][1],peta['bangkui'][0]).reshape(-1,3).copy()
x,y,z=P[:,:3].T; l=np.where(W,(x+z)/.075+40,np.where(y<.5,(.221-z)/.112+8,(y-.5425)/.155+20)); papan=np.zeros(len(P)); papan[F]=np.floor(l[F].mean(1))[:,None]; r=np.modf(np.abs(np.sin(papan*91.7)*437.5))[0]
taruh('bangkuu',np.round(np.c_[np.where(W,y,x)/1.5+r*6+.6,(np.floor(r*13)+.1+.8*np.clip(l-papan,0,1))/13]*4096).astype('i2').ravel())
Z=np.load('kerja/gerbang.npz')
for k in sorted({x[:-2] for x in Z.files}): # titik yang sama persis digabung
    P,N,T,U=(Z[f'{k}_{q}'] for q in 'PNAU'); P,N=(a[:,[0,2,1]]*[1,1,-1] for a in (P,N)); p=np.c_[np.round(P/4*32767),np.round(T*32767)].astype('i2'); n=np.c_[np.round(N*127),np.zeros(len(N))].astype('i1'); u=np.round(U*4096).astype('i2') if U.any() else np.zeros((len(U),2),'i2')
    _,a,i=np.unique(np.c_[p,n,u],axis=0,return_index=True,return_inverse=True); taruh(k+'p',p[a].ravel()); taruh(k+'n',n[a].ravel()); taruh(k+'i',i.ravel().astype('u2'))
    if U.any(): taruh(k+'u',u[a].ravel())
    print(k,'titik',len(a),'segi',len(i.ravel())//3)
open(f'{A}/taman.bin','wb').write(isi); json.dump(peta,open(f'{A}/taman.json','w'),separators=(',',':')); print('taman.bin',len(isi))
