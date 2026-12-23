# Looks at the room before anything is baked.  shot.py -- <out> <az,el,fov,x,y,z>...
import sys, math; import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, room, kit
a = sys.argv[sys.argv.index('--') + 1:]; room.build(); kit.setup_render(1720, 642, 30, samples=48)
s = bpy.context.scene; s.view_settings.view_transform = 'Standard'; s.cycles.max_bounces = 6; s.render.image_settings.file_format = 'JPEG'; s.render.image_settings.quality = 92; s.render.use_persistent_data = True
d = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', d); s.collection.objects.link(cam); s.camera = cam; d.sensor_fit = 'VERTICAL'; d.clip_start = .02
for i, v in enumerate(a[1:]):
    az, el, fov, x, y, z = map(float, v.split(',')); d.angle_y = math.radians(fov); cam.location = (x, y, z); cam.rotation_euler = (math.radians(90 + el), 0, -math.radians(az)); s.render.filepath = f'{a[0]}{i}.jpg'; bpy.ops.render.render(write_still=True)
