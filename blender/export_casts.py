"""In foundry.blend, enable export_edit on every desired replacement object, then run this script."""
import bpy,json,pathlib
from mathutils import Vector
assert any('game_id' in o for o in bpy.context.scene.objects), 'Open foundry.blend first'
root=pathlib.Path(bpy.data.filepath).parent.parent
out={}
bpy.context.view_layer.update()
def put(dest,vals):dest.extend(round(x,5) for x in vals)
for ob in bpy.context.scene.objects:
 if not ob.get('export_edit'):continue
 key=ob['game_id']
 obj=ob.evaluated_get(bpy.context.evaluated_depsgraph_get())
 m=obj.to_mesh();m.calc_loop_triangles()
 attr=m.color_attributes.get('Baked');uv=m.uv_layers.active
 p=[];ix=[];n=[];col=[];u=[]
 o=Vector(ob['origin_game'])
 for tri in m.loop_triangles:
  for li in tri.loops:
   vi=m.loops[li].vertex_index
   v=obj.matrix_world@m.vertices[vi].co
   co=Vector((v.x,v.z,-v.y))-o
   put(p,co);ix.append(len(ix))
   normal=obj.matrix_world.to_3x3().inverted_safe().transposed()@tri.normal
   normal.normalize();put(n,(normal.x,normal.z,-normal.y))
   put(u,uv.data[li].uv if uv else (0,0))
   put(col,attr.data[vi if attr.domain=='POINT' else li].color_srgb if attr else (.4,.44,.5,1))
 out[key]=dict(positions=p,indices=ix,colors=col,uvs=u,normals=n)
 obj.to_mesh_clear()
path=root/'js'/'casts.js'
path.write_text('window.BETH_CASTS = '+json.dumps(out,separators=(',',':'))+';\n')
print('Wrote',path,list(out))
