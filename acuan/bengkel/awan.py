# Derau awan yang bersambung di semua tepinya. r: gumpalan besar, g: serabut halus, b: gumpalan besar yang dikaburkan (untuk cahayanya)
import numpy as np, sys
n=1024; rng=np.random.default_rng(5); y,x=np.meshgrid(np.arange(n)/n,np.arange(n)/n,indexing='ij')
def perlin(s,u,v):
    a=rng.uniform(0,2*np.pi,(s,s)); X,Y=u*s,v*s; i,j=np.floor(X).astype(int),np.floor(Y).astype(int); f,g=X-i,Y-j; F,G=f*f*f*(f*(f*6-15)+10),g*g*g*(g*(g*6-15)+10)
    def h(di,dj): q=a[(j+dj)%s,(i+di)%s]; return np.cos(q)*(f-di)+np.sin(q)*(g-dj)
    return (h(0,0)*(1-F)+h(1,0)*F)*(1-G)+(h(0,1)*(1-F)+h(1,1)*F)*G
def lapis(s,o,u,v,k=.5): return sum(perlin(s*2**i,u,v)*k**i for i in range(o))
def sel(s,u,v): # jarak ke titik terdekat: gumpalan bulat
    p=rng.random((s,s,2)); X,Y=u*s,v*s; i,j=np.floor(X).astype(int),np.floor(Y).astype(int); m=np.full(u.shape,9.)
    for a in (-1,0,1):
        for b in (-1,0,1): q=p[(j+b)%s,(i+a)%s]; m=np.minimum(m,(i+a+q[...,0]-X)**2+(j+b+q[...,1]-Y)**2)
    return 1-np.sqrt(np.minimum(m,1))
rata=lambda h:(h-np.percentile(h,.5))/(np.percentile(h,99.5)-np.percentile(h,.5))
bx,by=lapis(4,4,x,y)*.055,lapis(4,4,x,y)*.055; u,v=(x+bx)%1,(y+by)%1
besar=rata(lapis(4,7,u,v,.53)*1.0+(sel(8,u,v)*.6+sel(16,u,v)*.3+sel(32,u,v)*.15-.5)*.42); serabut=rata(lapis(12,6,(u+bx*.6)%1,(v+by*.6)%1,.6)+sel(40,u,v)*.25)
f=np.fft.fft2(besar); k=np.fft.fftfreq(n)[:,None]**2+np.fft.fftfreq(n)[None]**2; kabur=np.real(np.fft.ifft2(f*np.exp(-k*2*(np.pi*9)**2)))
o=(np.clip(np.stack([besar,serabut,kabur],-1),0,1)*255).astype(np.uint8); open(sys.argv[1],'wb').write(b'P6\n%d %d\n255\n'%(n,n)+o.tobytes())
