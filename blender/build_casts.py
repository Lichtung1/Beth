"""Run from the project root after node tools/casts.js > casts.json. Rebuilds the source for the v48 layer."""
import bpy,json,pathlib
root=pathlib.Path(__file__).resolve().parent.parent
bpy.ops.wm.read_factory_settings(use_empty=True)
painted=bpy.data.materials.new("Enamel and equipment")
painted.use_nodes=True
nodes=painted.node_tree.nodes
tex=nodes.new('ShaderNodeTexImage')
tex.image=bpy.data.images.load(str(root/'textures'/'equipment.png'))
tex.image.filepath="//../textures/equipment.png"
tex.interpolation='Closest'
colour=nodes.new('ShaderNodeVertexColor');colour.layer_name="Baked"
mix=nodes.new('ShaderNodeMixRGB');mix.blend_type='MULTIPLY';mix.inputs[0].default_value=1
tex.location=(-800,200);colour.location=(-800,-120);mix.location=(-410,100)
link=painted.node_tree.links.new
link(tex.outputs[0],mix.inputs[1]);link(colour.outputs[0],mix.inputs[2]);link(mix.outputs[0],nodes.get("Principled BSDF").inputs["Base Color"])
cols=[]
for n in ['01 North Court','02 Descent','03 Reliquary','04 Hall']:
 c=bpy.data.collections.new(n)
 bpy.context.scene.collection.children.link(c)
 cols.append(c)
def xyz(p):return (p[0],-p[2],p[1])
for g in json.loads((root/'casts.json').read_text()):
 name=g['name']; mesh=bpy.data.meshes.new(name)
 pos=g['positions'];colors=g['colors'];uvs=g['uvs']
 mesh.from_pydata([xyz(pos[i:i+3]) for i in range(0,len(pos),3)],[],[(i,i+1,i+2,i+3) for i in range(0,len(pos)//3,4)])
 mesh.update()
 uv=mesh.uv_layers.new(name='UVMap')
 attr=mesh.color_attributes.new(name='Baked',type='FLOAT_COLOR',domain='POINT')
 for i,d in enumerate(attr.data):d.color_srgb=colors[4*i:4*i+4]
 for i,d in enumerate(uv.data):d.uv=uvs[2*i:2*i+2]
 ob=bpy.data.objects.new(name,mesh);cols[g['room']].objects.link(ob)
 ob.location=xyz(g['origin']);ob['origin_game']=g['origin'];ob['game_id']=name;ob['export_edit']=False
 if name.startswith(('Rotor','Bearing','Lid ','Receiver','Brood','Reliquary','Hall • service')):
  mesh.materials.append(painted)
for screen in bpy.data.screens:
 for area in screen.areas:
  if area.type=='VIEW_3D':
   v=area.spaces.active;v.shading.color_type='VERTEX';v.shading.light='FLAT';v.overlay.show_overlays=False
   v.region_3d.view_distance=48;v.region_3d.view_location=(0,-5,9)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(root/'blender'/'foundry.blend'),compress=True)
