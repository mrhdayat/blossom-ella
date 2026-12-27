import bpy, math, sys, os, random
import numpy as np
from mathutils import Vector, Matrix, Quaternion
def kosong():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type='METAL'; p.get_devices()
    for d in p.devices: d.use = d.type=='METAL'
    s = bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='GPU'; s.view_settings.view_transform='Standard'; s.view_settings.look='None'
    s.render.film_transparent=True; s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'; s.cycles.use_denoising=True
    try: s.cycles.denoiser='OPENIMAGEDENOISE'
    except Exception as e: print(e)
    s.cycles.max_bounces=10; s.cycles.transmission_bounces=8; s.cycles.diffuse_bounces=6; s.cycles.transparent_max_bounces=16
    return s
def langit(atas=1.0, bawah=.5):
    w = bpy.data.worlds.new('w'); bpy.context.scene.world=w; w.use_nodes=True; n=w.node_tree.nodes; l=w.node_tree.links; n.clear()
    o=n.new('ShaderNodeOutputWorld'); b=n.new('ShaderNodeBackground'); t=n.new('ShaderNodeTexCoord'); s=n.new('ShaderNodeSeparateXYZ'); r=n.new('ShaderNodeValToRGB'); m=n.new('ShaderNodeMapRange')
    l.new(t.outputs['Generated'], s.inputs[0]); m.inputs['From Min'].default_value=-1; l.new(s.outputs['Z'], m.inputs['Value']); l.new(m.outputs[0], r.inputs[0]); l.new(r.outputs[0], b.inputs[0]); l.new(b.outputs[0], o.inputs[0])
    e=r.color_ramp.elements; e[0].position=.46; e[0].color=(bawah*1.0,bawah*.98,bawah*.93,1); e[1].position=.54; e[1].color=(atas*.72,)*3+(1,); k=e.new(1.0); k.color=(atas*1.12,)*3+(1,)
def jala(nama, P, F, warna=None, mat=None, halus=True, uv=None):
    m=bpy.data.meshes.new(nama); P=np.asarray(P,np.float32); F=np.asarray(F,np.int32); m.vertices.add(len(P)); m.vertices.foreach_set('co',P.ravel()); m.loops.add(F.size); m.loops.foreach_set('vertex_index',F.ravel()); m.polygons.add(len(F)); m.polygons.foreach_set('loop_start',np.arange(0,F.size,F.shape[1],dtype=np.int32)); m.update(calc_edges=True); m.validate()
    if warna is not None:
        a=m.color_attributes.new('w','FLOAT_COLOR','POINT'); w=np.ones((len(P),4),np.float32); w[:,:3]=np.asarray(warna)[:,:3]; a.data.foreach_set('color', w.ravel())
    if halus: m.polygons.foreach_set('use_smooth', [True]*len(m.polygons))
    o=bpy.data.objects.new(nama,m); bpy.context.scene.collection.objects.link(o)
    if mat: m.materials.append(mat)
    return o
def bahan(nama, tembus=.0, kasar=.5, kilap=.3, warna_tembus=(1,1,1)):
    m=bpy.data.materials.new(nama); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; n.clear()
    a=n.new('ShaderNodeAttribute'); a.attribute_name='w'; o=n.new('ShaderNodeOutputMaterial'); p=n.new('ShaderNodeBsdfPrincipled'); p.inputs['Roughness'].default_value=kasar; p.inputs['Specular IOR Level'].default_value=kilap; l.new(a.outputs['Color'], p.inputs['Base Color'])
    if tembus:
        t=n.new('ShaderNodeBsdfTranslucent'); x=n.new('ShaderNodeMixShader'); x.inputs[0].default_value=tembus; q=n.new('ShaderNodeMix'); q.data_type='RGBA'; q.blend_type='MULTIPLY'; q.inputs[0].default_value=1; l.new(a.outputs['Color'], q.inputs[6]); q.inputs[7].default_value=(*warna_tembus,1); l.new(q.outputs[2], t.inputs[0]); l.new(p.outputs[0], x.inputs[1]); l.new(t.outputs[0], x.inputs[2]); l.new(x.outputs[0], o.inputs[0])
    else: l.new(p.outputs[0], o.inputs[0])
    return m
class Kumpul:
    def __init__(s): s.P=[]; s.F=[]; s.W=[]; s.n=0
    def tambah(s,P,F,W):
        P=np.asarray(P,float); s.P.append(P); F=F if isinstance(F,np.ndarray) else np.array([t for f in F for t in ((f[0],f[1],f[2]),(f[0],f[2],f[-1]))[:len(f)-2]],int); s.F.append(F+s.n); W=np.asarray(W,float); s.W.append(np.broadcast_to(W,(len(P),3)) if W.ndim==1 else W); s.n+=len(P)
    def jadi(s,nama,mat,halus=True):
        return jala(nama,np.concatenate(s.P),np.concatenate(s.F),np.concatenate(s.W),mat,halus)
def basis(d, atas=(0,0,1)):
    d=np.asarray(d,float); d/=np.linalg.norm(d)+1e-9; u=np.asarray(atas,float); x=np.cross(u,d); 
    if np.linalg.norm(x)<1e-3: x=np.cross((1,0,0),d)
    x/=np.linalg.norm(x); y=np.cross(d,x); return np.stack([x,y,d],1)   # kolom: x, y, z=arah
def tabung(K, titik, r, w, sisi=6):
    T=np.asarray(titik,float); n=len(T); r=np.broadcast_to(np.asarray(r,float),(n,)); P=[]; F=[]; g=np.gradient(T,axis=0); B=basis(g[0]); x=B[:,0]
    for i in range(n):
        d=g[i]/(np.linalg.norm(g[i])+1e-9); x=x-d*np.dot(x,d); x/=np.linalg.norm(x)+1e-9; y=np.cross(d,x)
        for j in range(sisi): a=2*math.pi*j/sisi; P.append(T[i]+r[i]*(math.cos(a)*x+math.sin(a)*y))
    for i in range(n-1):
        for j in range(sisi): a=i*sisi+j; b=i*sisi+(j+1)%sisi; F.append((a,b,b+sisi,a+sisi))
    K.tambah(P,F,w)
def foto(s, berkas, w, h, sampel=128):
    s.render.resolution_x=w; s.render.resolution_y=h; s.render.resolution_percentage=100; s.cycles.samples=sampel; s.render.filepath=berkas; bpy.ops.render.render(write_still=True)
def kamera(lebar, dari=(0,-5,0), ke=(0,0,0), orto=True):
    c=bpy.data.cameras.new('k'); o=bpy.data.objects.new('k',c); bpy.context.scene.collection.objects.link(o); bpy.context.scene.camera=o
    if orto: c.type='ORTHO'; c.ortho_scale=lebar
    o.location=dari; o.rotation_euler=(Vector(ke)-Vector(dari)).to_track_quat('-Z','Y').to_euler(); return o
