# hamparan rumput dilihat dari atas, 1 x 1 m, sambungannya tidak terlihat: alas untuk rumpun-rumpun rumput
import sys; sys.path.insert(0,'.')
exec(open('./rumput.py').read().split("MD=bahan('rumput'")[0]); rng=np.random.default_rng(5); K.rng=rng
MD=bahan('rumput',.38,.38,.4,(1.15,1.2,.55)); tn=bahan('tanah',0,.95,.1); bpy.data.objects.remove(cam); cam=kamera(1.0,(0,0,3),(0,0,0))
KD=Kumpul(); r2=np.random.default_rng(8).random((9,9)); r2[8]=r2[0]; r2[:,8]=r2[:,0]
def lebat(x,y): X,Y=(x+.5)*8,(y+.5)*8; i,j=min(7,int(X)),min(7,int(Y)); u,v=X-i,Y-j; return (r2[i,j]*(1-u)+r2[i+1,j]*u)*(1-v)+(r2[i,j+1]*(1-u)+r2[i+1,j+1]*u)*v
for _ in range(15000):
    x,y=rng.uniform(-.5,.5,2); q=lebat(x,y)
    if rng.random()>.45+q: continue
    bilah(KD,np.array([x,y,0]),rng.uniform(.026,.052)+.03*q,rng.uniform(.0011,.0023),warna()*(.8+.4*q),float(np.clip(rng.normal(.85,.35),.2,1.5)),rng.uniform(0,6.28))
for _ in range(420):
    x,y=rng.uniform(-.5,.5,2); c=np.array([.075,.155,.035])*rng.uniform(.7,1.35); r=rng.uniform(.004,.008); z=rng.uniform(.012,.034)
    if lebat(x,y)>.5: continue
    for k in range(3): a=k*2.094+rng.random(); daunbulat(KD,np.array([x+math.cos(a)*r*.95,y+math.sin(a)*r*.95,z]),r,c)
o=KD.jadi('d',MD)
for i in (-1,0,1):
    for j in (-1,0,1):
        if i or j: q=bpy.data.objects.new('s',o.data); q.location=(i,j,0); bpy.context.scene.collection.objects.link(q)
nn=121; g=np.linspace(-1.5,1.5,nn); X,Y=np.meshgrid(g,g); f=lambda a,b:.006*(np.sin(2*math.pi*(3*a+b))+np.sin(2*math.pi*(2*b-3*a)+1)); jala('tanah',np.stack([X,Y,f(X,Y)-.008],-1).reshape(-1,3),[(j*nn+i,j*nn+i+1,(j+1)*nn+i+1,(j+1)*nn+i) for j in range(nn-1) for i in range(nn-1)],np.tile([.050,.036,.024],(nn*nn,1)),tn)
m=NM.copy(); 
for l in list(m.node_tree.links):
    if l.from_node.type=='SEPXYZ': pass
nt=m.node_tree; sep=[n for n in nt.nodes if n.type=='SEPXYZ'][0]; com=[n for n in nt.nodes if n.type=='COMBXYZ'][0]
for k,ax in ((1,'Y'),(2,'Z')): q=com.inputs[k].links[0].from_node; nt.links.new(sep.outputs[ax],q.inputs[0]); q.inputs[1].default_value=.5
s.view_settings.view_transform='Standard'; s.cycles.use_denoising=True; vl.material_override=None; foto(s,'kerja/kartu/hamparan_w.png',1024,1024,64); s.view_settings.view_transform='Raw'; s.cycles.use_denoising=False; vl.material_override=m; foto(s,'kerja/kartu/hamparan_n0.png',1024,1024,24)
exec(open('./gabung.py').read().split("W=np.zeros")[0]); n=baca(D+'hamparan_n0.png'); v=n[...,:3]; v=np.where(v[...,2:3]<.5,1-v,v); n[...,:3]=v; n[...,3]=1; tulis(D+'hamparan_n.png',n); w=baca(D+'hamparan_w.png'); print('warna rata',(w[...,:3].mean((0,1))*255).round(),'alpha',w[...,3].min())
