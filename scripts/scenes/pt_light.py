"""
P.T. の世界の廊下の、回りこんでくる光を焼く。じかに当たる光は、サイトの側で、揺れる灯りから計算するので、ここでは、壁や床で跳ね返った分だけ（朝の光は、じかの分も）。
R＝1 つめの灯り、G＝2 つめの灯り、B＝突き当たりの戸から入る朝の光、A＝まわりのふさがれ具合。壁ごとの場所は src/lib/stage/pt/plan.json。
使い方: blender -b --factory-startup -P scripts/scenes/pt_light.py -- <書き出すフォルダ（絶対パス）> [標本の数]
"""
import json, math, sys
from pathlib import Path
import bpy, numpy as np

HERE = Path(__file__).resolve().parent; PLAN = json.loads((HERE.parent.parent / 'src/lib/stage/pt/plan.json').read_text(encoding='utf-8'))
OUT = Path(sys.argv[sys.argv.index('--') + 1]); MANY = int((sys.argv[sys.argv.index('--') + 2:] or [900])[0])
A, H, HIGH, FAR, NEAR, END = PLAN['atlas'], PLAN['half'], PLAN['high'], PLAN['far'], PLAN['near'], PLAN['end']
W_, H_ = A['wide'], A['high']
for one in list(bpy.data.objects): bpy.data.objects.remove(one)
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = MANY; sc.cycles.max_bounces = 8; sc.cycles.diffuse_bounces = 8; sc.cycles.use_adaptive_sampling = False
prefs = bpy.context.preferences.addons['cycles'].preferences
for kind in ('OPTIX', 'CUDA'):
    try: prefs.compute_device_type = kind; prefs.get_devices(); [setattr(d, 'use', d.type == kind) for d in prefs.devices]; sc.cycles.device = 'GPU'; break
    except Exception as e: print(kind, e)
world = bpy.data.worlds.new('w'); sc.world = world; world.use_nodes = True; world.node_tree.nodes['Background'].inputs[1].default_value = 0; world.light_settings.distance = .75
image = bpy.data.images.new('bake', W_, H_, float_buffer=True, alpha=False); image.colorspace_settings.name = 'Non-Color'

def look(name, tone):
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; t.nodes['Principled BSDF'].inputs['Base Color'].default_value = (tone,) * 3 + (1,); t.nodes['Principled BSDF'].inputs['Roughness'].default_value = 1; t.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = 0
    n = t.nodes.new('ShaderNodeTexImage'); n.image = image; t.nodes.active = n; n.select = True; return m
FLOOR, CEIL, WALL, WOOD = look('floor', .055), look('ceil', .22), look('wall', .20), look('wood', .05)
T = lambda x, y, z: (x, -z, y)  # サイトの座標（y が上、-z が奥）から
def mesh(name, verts, faces, mats, uvs=None, kinds=None):
    me = bpy.data.meshes.new(name); me.from_pydata([T(*v) for v in verts], [], faces); [me.materials.append(m) for m in mats]
    if kinds: me.polygons.foreach_set('material_index', kinds)
    if uvs is not None: me.uv_layers.new(name='UVMap').data.foreach_set('uv', np.array(uvs, np.float32).ravel())
    ob = bpy.data.objects.new(name, me); sc.collection.objects.link(ob); return ob
# 部屋の面：それぞれ (u, v) = (0,0)(1,0)(1,1)(0,1) の角の場所
CORNERS = {
    'floorA': [(-H, 0, 0), (-H, 0, -FAR), (H, 0, -FAR), (H, 0, 0)], 'floorB': [(H, 0, -NEAR), (END, 0, -NEAR), (END, 0, -FAR), (H, 0, -FAR)],
    'ceilA': [(-H, HIGH, 0), (-H, HIGH, -FAR), (H, HIGH, -FAR), (H, HIGH, 0)], 'ceilB': [(H, HIGH, -NEAR), (END, HIGH, -NEAR), (END, HIGH, -FAR), (H, HIGH, -FAR)],
    'left': [(-H, 0, 0), (-H, 0, -FAR), (-H, HIGH, -FAR), (-H, HIGH, 0)], 'right': [(H, 0, 0), (H, 0, -NEAR), (H, HIGH, -NEAR), (H, HIGH, 0)],
    'outer': [(-H, 0, -FAR), (END, 0, -FAR), (END, HIGH, -FAR), (-H, HIGH, -FAR)], 'inner': [(H, 0, -NEAR), (END, 0, -NEAR), (END, HIGH, -NEAR), (H, HIGH, -NEAR)],
    'end': [(END, 0, -NEAR), (END, 0, -FAR), (END, HIGH, -FAR), (END, HIGH, -NEAR)], 'start': [(-H, 0, 0), (H, 0, 0), (H, HIGH, 0), (-H, HIGH, 0)],
}
MIDDLE = {'left': (0, 1.4, -3), 'right': (0, 1.4, -3), 'start': (0, 1.4, -3)}
verts, faces, uvs, kinds = [], [], [], []
for f, (sx, sy) in zip(PLAN['faces'], PLAN['seats']):
    name, (lu, lv) = f['name'], f['u']; P = np.array(CORNERS[name], float); mid = np.array(MIDDLE.get(name) or ((0, 1.4, -3) if name.endswith('A') else (4, 1.4, -6))); q = [(sx, sy), (sx + lu * A['scale'], sy), (sx + lu * A['scale'], sy + lv * A['scale']), (sx, sy + lv * A['scale'])]
    q = [(x / W_, 1 - y / H_) for x, y in q]; order = [0, 1, 2, 3]
    B = np.array([T(*v) for v in P]); n = np.cross(B[1] - B[0], B[2] - B[0])
    if n @ (np.array(T(*mid)) - B.mean(0)) < 0: order = order[::-1]
    b = len(verts); verts += [tuple(P[i]) for i in order]; uvs += [q[i] for i in order]; faces.append(tuple(range(b, b + 4))); kinds.append(0 if name.startswith('floor') else 1 if name.startswith('ceil') else 2)
room = mesh('room', verts, faces, [FLOOR, CEIL, WALL], uvs, kinds)
def box(x, y, z, w, h, d):
    X, Y, Z = (x - w / 2, x + w / 2), (y, y + h), (z - d / 2, z + d / 2); v = [(a, b, c) for a in X for b in Y for c in Z]; mesh('box', v, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], [WOOD])
t = PLAN['table']; tx = -H + t['deep'] / 2 + .01; box(tx, t['high'] - .035, t['z'], t['deep'], .035, t['wide']); box(tx, t['high'] - .17, t['z'], t['deep'] - .05, .135, t['wide'] - .08)
for a in (-1, 1):
    for b in (-1, 1): box(tx + a * (t['deep'] / 2 - .04), 0, t['z'] + b * (t['wide'] / 2 - .06), .045, t['high'] - .1, .045)
for z, w, h in ((-.45, .30, .15), (.42, .26, .15), (.06, .17, .30)): box(tx, t['high'], t['z'] + z, .18, h, w)
def lamp(at):
    d = bpy.data.lights.new('lamp', 'SPOT'); d.energy = 100; d.spot_size = math.radians(PLAN['cone'] * 2); d.spot_blend = .12; d.shadow_soft_size = .04; ob = bpy.data.objects.new('lamp', d); ob.location = T(*at); sc.collection.objects.link(ob); return ob
lamps = [lamp(at) for at in PLAN['bulbs']]
d = bpy.data.lights.new('day', 'AREA'); d.shape = 'RECTANGLE'; d.size, d.size_y, d.energy = 1.5, 2.1, 100; day = bpy.data.objects.new('day', d); day.location = T(END - .01, 1.12, -PLAN['mid']); day.rotation_euler = (math.radians(90), 0, math.radians(90)); sc.collection.objects.link(day)
def bake(kind, on, passes=()):
    for one in (*lamps, day): one.hide_render = one is not on
    bpy.ops.object.select_all(action='DESELECT'); room.select_set(True); bpy.context.view_layer.objects.active = room; b = sc.render.bake; b.margin = 5; b.use_pass_color = False; b.use_pass_direct = 'DIRECT' in passes; b.use_pass_indirect = 'INDIRECT' in passes
    bpy.ops.object.bake(type=kind); a = np.empty(W_ * H_ * 4, np.float32); image.pixels.foreach_get(a); return a.reshape(H_, W_, 4)[::-1, :, 0].copy()
OUT.mkdir(parents=True, exist_ok=True)
np.savez(OUT / 'pt-light.npz', one=bake('DIFFUSE', lamps[0], {'INDIRECT'}), two=bake('DIFFUSE', lamps[1], {'INDIRECT'}), day=bake('DIFFUSE', day, {'DIRECT', 'INDIRECT'}), open=bake('AO', None), one_direct=bake('DIFFUSE', lamps[0], {'DIRECT'}))
print('baked')
