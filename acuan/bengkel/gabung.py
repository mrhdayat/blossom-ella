# menyatukan 8 kartu jadi satu lembar: warna (sudah dikali alpha) dan arah permukaan
import bpy, numpy as np, sys
D='kerja/kartu/'
def baca(f):
    i=bpy.data.images.load(f); i.colorspace_settings.name='Non-Color'; w,h=i.size; a=np.empty(w*h*4,np.float32); i.pixels.foreach_get(a); bpy.data.images.remove(i); return a.reshape(h,w,4)[::-1]
def tulis(f,a):
    h,w=a.shape[:2]; i=bpy.data.images.new('x',w,h,alpha=True); i.colorspace_settings.name='Non-Color'; i.alpha_mode='CHANNEL_PACKED'; i.pixels.foreach_set(a[::-1].astype(np.float32).ravel()); i.filepath_raw=f; i.file_format='PNG'; i.save()
ke=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4); dari=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.maximum(c,1e-9)**(1/2.4)-.055)
W=np.zeros((2048,2048,4)); N=np.zeros((2048,2048,4)); N[:]=(.5,.5,1,1); tutup=[]
for i in range(8):
    c=baca(D+f'w{i}.png'); n=baca(D+f'n{i}.png'); y,x=(i//2)*512,(i%2)*1024; a=c[...,3:4]; W[y:y+512,x:x+1024,:3]=dari(ke(c[...,:3])*a); W[y:y+512,x:x+1024,3:]=a; na=n[...,3:4]; v=n[...,:3]/np.maximum(na,1e-3) if False else n[...,:3]; v=np.where(v[...,2:3]<.5,1-v,v); N[y:y+512,x:x+1024,:3]=v*(na>.5)+np.array([.5,.5,1])*(na<=.5); tutup.append(round(float((a>.5).mean()),3))
tulis('kerja/kartu/atlas_w.png',W); tulis('kerja/kartu/atlas_n.png',N); m=W[...,3]>.9; L=ke(W[...,:3][m]); s=dari(L.mean(0)); print('tutupan',tutup,'warna rata',(s*255).round(),'kepekatan',round(1-s.min()/s.max(),3))
