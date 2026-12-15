"""Generate the editable G502 study, transparent Cycles views and projected UI paths.
Run with bpy 4.5 from the project root. Only the rendered assets ship in Electron.
"""
import json
import math
import os
from pathlib import Path
from math import cos, sin, sqrt, pi, radians
import bpy
import bmesh
from mathutils import Vector, Matrix

HERE = Path(__file__).resolve().parent
OUT = HERE.parents[1] / 'src/assets/g502'
OUT.mkdir(exist_ok=True, parents=True)
preview = bool(os.getenv('DRAFT'))
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.unit_settings.system = 'METRIC'
sc.unit_settings.scale_length = 0.001
sc.unit_settings.length_unit = 'MILLIMETERS'
sc.render.engine = 'CYCLES'
sc.cycles.samples = 4 if preview else 14
sc.cycles.max_bounces = 4
sc.cycles.use_denoising = True
sc.render.threads_mode = 'FIXED'
sc.render.threads = 6
sc.render.film_transparent = True
sc.render.resolution_percentage = 100
sc.render.image_settings.file_format = 'PNG' if preview else 'WEBP'
sc.render.image_settings.quality = 97
sc.render.image_settings.color_mode = 'RGBA'
sc.view_settings.view_transform = 'AgX'
sc.view_settings.look = 'AgX - Medium High Contrast'
sc.world = bpy.data.worlds.new('Studio fill')
sc.world.color = (.22, .25, .31)
bpy.context.preferences.filepaths.save_version = 0

def group(name):
    global collection
    collection = bpy.data.collections.new(name)
    sc.collection.children.link(collection)

def finish(name, rgb, rough, metallic=0, grain=0):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*rgb, 1)
    mat.use_nodes = True
    tree = mat.node_tree
    bs = tree.nodes.get('Principled BSDF')
    bs.inputs['Base Color'].default_value = mat.diffuse_color
    bs.inputs['Roughness'].default_value = rough
    bs.inputs['Metallic'].default_value = metallic
    if grain:
        noise = tree.nodes.new('ShaderNodeTexNoise')
        noise.inputs['Scale'].default_value = 420
        noise.location = (-620, -220)
        bump = tree.nodes.new('ShaderNodeBump')
        bump.location = (-270, -180)
        bump.inputs['Strength'].default_value = grain
        bump.inputs['Distance'].default_value = .07
        tree.links.new(noise.outputs['Fac'], bump.inputs['Height'])
        tree.links.new(bump.outputs['Normal'], bs.inputs['Normal'])
    return mat

shell = finish('Graphite satin', (.024, .029, .037), .49, .15, .26)
click = finish('Charcoal key plate', (.032, .039, .05), .43, .22, .25)
rubber = finish('Soft grip', (.013, .016, .021), .61, .04, .32)
grip = finish('Moulded rubber', (.021, .025, .032), .48, .1)
glass = finish('Polished inset', (.007, .009, .014), .18, .45)
edge = finish('Gunmetal', (.067, .081, .101), .28, .58)
steel = finish('Wheel alloy', (.22, .25, .29), .35, .84)
print_mat = finish('Laser etching', (.23, .26, .29), .47)
lens = finish('Light pipes', (.026, .035, .044), .32)

# Work in millimetres, x across the shell, t from cable to heel, z above the desk.
def V(x, t, z):
    return Vector((x, 66-t, z))

def mesh(name, verts, faces, mat, bevel=0, smooth=True):
    data = bpy.data.meshes.new(name)
    data.from_pydata(verts, [], faces)
    bm = bmesh.new()
    bm.from_mesh(data)
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    bm.to_mesh(data)
    bm.free()
    obj = bpy.data.objects.new(name, data)
    collection.objects.link(obj)
    data.materials.append(mat)
    if smooth:
        for poly in data.polygons:
            poly.use_smooth = True
    if bevel:
        mod = obj.modifiers.new('Edge break', 'BEVEL')
        mod.width = bevel
        mod.segments = 4
        mod.harden_normals = True
        mod.angle_limit = radians(28)
        obj.modifiers.new('Surface normals', 'WEIGHTED_NORMAL')
    return obj

def mix(x, y, a):
    return x*(1-a) + y*a

def spline(points):
    def curve(t):
        for i, (t1, b) in enumerate(points[1:]):
            if t > t1:
                continue
            t0, a = points[i]
            p, c = points[max(0, i-1)]
            q, d = points[min(len(points)-1, i+2)]
            u = max(0, (t-t0)/(t1-t0))
            return mix(a,b,u*u*(3-2*u)) + u*(1-u)*(t1-t0)*((1-u)*(b-c)/(t1-p)-u*(d-a)/(q-t0))
        return points[-1][1]
    return curve

def slab(name, points, delta, mat, radius=.4):
    n = len(points)
    return mesh(name, points + [v+Vector(delta) for v in points],
                [tuple(range(n)), tuple(range(n, 2*n))] +
                [(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)], mat, radius)

def panel(name, fn, mat, depth=1.6, radius=.42, nx=16, ny=24):
    top = [fn(i/nx,j/ny) for j in range(ny+1) for i in range(nx+1)]
    w = nx+1
    n = len(top)
    rows = [i+j*w for j in range(ny) for i in range(nx)]
    faces = [(a,a+1,a+w+1,a+w) for a in rows + [a+n for a in rows]]
    rim = [*range(nx), *range(nx,n-w,w), *range(n-1,n-w,-1), *range(n-w,0,-w)]
    faces += [(a,b,b+n,a+n) for a,b in zip(rim,rim[1:]+rim[:1])]
    mesh(name, top+[v-Vector((0,0,depth)) for v in top], faces, mat, radius)
    return [top[k] for k in rim]

def tube(name, points, radius, mat):
    curve = bpy.data.curves.new(name,'CURVE')
    curve.dimensions = '3D'
    curve.bevel_depth = radius
    curve.bevel_resolution = 4
    curve.use_fill_caps = True
    path = curve.splines.new('POLY')
    path.points.add(len(points)-1)
    for p,v in zip(path.points, points):
        p.co = (*v,1)
    obj = bpy.data.objects.new(name, curve)
    curve.materials.append(mat)
    collection.objects.link(obj)

group('01   Chassis and cable')
height = spline([(0,14),(15,19),(45,32),(69,39.6),(83,40.5),(99,38.2),(113,31.7),(124,21.5),(132,6)])
left = spline([(0,-3),(7,-17),(14,-25),(38,-31),(74,-27),(92,-27.5),(115,-21),(127,-13),(132,-1)])
right = spline([(0,3),(7,15),(14,24),(36,29),(66,28),(91,31),(104,30),(119,23),(128,13),(132,1)])
def roof(x,t):
    return height(t) - .0058*x*x - .028*x

def hull(name, finish, z0, z1):
    verts, faces = [], []
    seg = 80
    for j in range(133):
        t = j
        l,r = left(t),right(t)
        for i in range(seg):
            a = i*2*pi/seg
            q = math.copysign(abs(cos(a))**.63,cos(a))
            u = .5+.5*math.copysign(abs(sin(a))**.55,sin(a))
            x = mix(l,r,(q+1)/2) * (1-.15*(1-u)**3)
            # Narrow the front under the overhanging switch plates.
            x *= min(1,.66+.012*t)
            z = mix(z0,roof(x,t)-3.4 if z1 is None else z1,u)
            verts.append(V(x,t+(max(0,12-t)**2)*.034,z))
            if j:
                k = j*seg+i
                m = j*seg+(i+1)%seg
                faces.append((k,m,m-seg,k-seg))
    mesh(name,verts,faces+[tuple(range(seg)),tuple(range(132*seg,133*seg))],finish)

hull('Undershell',rubber,1,None)
hull('Base trim',glass,.25,3.8)
tube('Cable',[V(0,-29,8),V(0,14,8)],1.65,rubber)
tube('Strain relief',[V(0,-5,8),V(0,9,8)],2.3,rubber)
for t in range(-4,7,2):
    tube('Cable rib',[V(0,t,8),V(0,t+1.05,8)],2.65,grip)

group('02   Primary switches')
targets = {}
def main_key(u, v, side):
    t = mix(mix(1 if side==1 else 3,14,u),mix(62 if side==1 else 66,67 if side==1 else 74,u),v)
    x = side*mix(6.5+1.2*sin(v*pi),22.7+3.1*sin(v*pi)-1.2*v,u)
    return V(x,t,roof(x,t) - .7*sin(pi*u)*sin(v*pi) + .4)
for index,side in [(1,-1),(2,1)]:
    fn = lambda u,v: main_key(u,v,side)
    targets[index] = (fn(.51,.16 if index==1 else .27),panel('Primary '+str(index),fn,click,2.4,.57))

def rail(u,v):
    t = 10+58*v
    x = (u-.5)*(11.6+2.2*sin(pi*v))
    return V(x,t,roof(x,t)-1.2)
panel('Spine',rail,glass,3,.42)
def key_rect(name,x0,x1,start,end,rise,material):
    def shape(u,v):
        x,t = mix(x0,x1,u),mix(start,end,v)
        return V(x,t,roof(x,t)+rise+.28*sin(pi*u))
    return shape(.5,.5),panel(name,shape,material,2,.48,6,6)
key_rect('Mechanical wheel lock',-4,4,48,54.8,.65,edge)
targets[11] = key_rect('G9 Profile',-3.85,3.85,56.5,64,.55,click)
for i,side in [(9,-1),(10,1)]:
    x=side*9.8
    pt=V(x,33,roof(x,33)+.45)
    marks=[pt+Vector((side*du,dv,0)) for du,dv in [(-1,1.8),(1,0),(-1,-1.8)]]
    slab('Wheel tilt',marks,(0,0,-.8),glass,.07)
    targets[i]=(pt,[pt+Vector((a,b,0)) for a,b in [(-2,-4),(2,-4),(2,4),(-2,4)]])

group('03   Scroll wheel')
def wheel(name, width, radius, teeth, mat):
    n = 240
    verts,faces=[],[]
    for sign in (-1,1):
        for i in range(n):
            angle=2*pi*i/n
            r=radius+(.44 if teeth and 2<=i%8<=5 else 0)
            verts.append(V(width*sign/2,33+r*cos(angle),24+r*sin(angle)))
    for i in range(n):
        j=(i+1)%n
        faces.append((i,j,n+j,n+i))
    mesh(name,verts,faces+[tuple(range(n)),tuple(range(n,2*n))],mat,.12)
wheel('Alloy rim',7.4,10.5,False,steel)
wheel('Knurled tread',5.9,10.65,True,steel)
wheel('Hub',7.65,8.7,False,glass)
targets[3]=(V(0,33,35),[V(x,t,z) for x,t,z in [(-4,22,27),(4,22,27),(4,43,29),(-4,43,29)]])

group('04   Palm rest')
def palm(u,v):
    # V-shaped split behind the scroll wheel and a rounded heel.
    offset = u*2-1
    t0 = 67+max(0,-offset)*13+max(0,offset)*5
    t1 = 130-12*offset*offset
    t = mix(t0,t1,v)
    x = mix(left(t)+3,right(t)-4,u)
    z = roof(x,t) - (abs(offset)**5)*(1.7+v*5)
    return V(x,t,z)
panel('Dorsal shell',palm,shell,3,.65,36,32)
for edge_u in [0,1]:
    tube('Polished seam',[palm(edge_u,i/40)-Vector((0,0,1.25)) for i in range(41)],.65,glass)

group('05   Thumb cluster')
def switch(index, title, contour, delta, material=click, bevel=.52):
    points=[V(*p) for p in contour]
    slab(title,points,delta,material,bevel)
    if index:
        targets[index]=(sum(points,Vector())/len(points),points)

switch(8,'G8', [(-24,14,16),(-31.8,29,20.5),(-34,37,22.2),(-26.1,34,25)],(0,0,-3.3))
switch(7,'G7', [(-33.8,38,22),(-28.5,55,29),(-25.8,54,32),(-26.3,35,25.3)],(0,0,-3))
switch(None,'DPI light bar',[(-28.7,51,27.7),(-24,74,35.6),(-30.8,78,30.2)],(1.5,0,-2.5),edge)
switch(5,'G5 Forward',[(-33,50,24),(-32.8,71,26.6),(-33.7,70,20.3),(-33.9,55,18.3)],(5,0,-.8))
switch(4,'G4 Back',[(-32.8,72.4,26.7),(-30.8,94,28),(-31.4,90,22.5),(-33.5,73.2,20.5)],(5,0,-1))
switch(6,'G6 Precision paddle',[(-35,42,16),(-34.2,53.8,16.9),(-33,65,6),(-34.7,52,5.6)],(5,0,-.45),edge,.78)

def wing(u,v):
    t = mix(44+18*u,113-21*u,v)
    x = left(t)+6-u*(7+14*sin(pi*v)**.47)
    return V(x,t,2+9*(1-u)**3+2*u**7+1.5*v)
panel('Thumb ledge',wing,rubber,1.9,.6,24,32)
tube('Ledge piping',[wing(1,i/50)-Vector((0,0,.7)) for i in range(51)],.62,glass)
def grip_x(t,z):
    return left(t) - (4.25-.0035*(t-70)**2) + .017*(z-12)**2
def flank(u,v):
    t=mix(45-10*u,99+11*u,v)
    z=mix(3.2+40*(v-.5)**4, min(roof(left(t),t)-5,18+(t-50)*.094),u)
    return V(grip_x(t,z)+6*(2*v-1)**6,t,z)
panel('Rubber sidewall',flank,rubber,1,.25)
for row in range(5):
    for col in range(12):
        t,z=61+col*3.25+row%2*1.6,6+row*2.85
        corners=[(-1.5,-1.16),(1.5,-1.16),(0,1.23)]
        if (row+col)%7==0 or t>94:
            continue
        slab('Grip facet',[V(grip_x(t+a,z+b)-.17,t+a,z+b) for a,b in corners],(.27,0,0),grip,.06)

group('06   Details')
def etch(text, pos, rotation, size, material):
    font = bpy.data.curves.new(text, 'FONT')
    font.body = text
    font.align_x = 'CENTER'
    font.align_y = 'CENTER'
    font.size = size
    font.extrude = .04
    font.materials.append(material)
    obj=bpy.data.objects.new(text,font)
    obj.location=pos
    obj.rotation_euler=rotation
    collection.objects.link(obj)
for i in [4,5]:
    etch('G'+str(i),targets[i][0]+Vector((-.38,0,0)),(pi/2,0,-pi/2),2.6,print_mat)
for i in [7,8,11]:
    etch('G'+str(9 if i==11 else i),targets[i][0]+Vector((0,0,.72 if i==7 else .35)),(-.36,-.54 if i!=11 else 0,0),2.2,print_mat)
tube('Precision ring',[V(-34.8,53+2.35*cos(i*pi/20),11.5+2.35*sin(i*pi/20)) for i in range(41)],.16,print_mat)
for dx,dy in [(0,1),(1,0)]:
    tube('Precision axes',[V(-34.83,53+a*dx,11.5+a*dy) for a in [-3.1,3.1]],.12,print_mat)

group('07   Light guides')
lights=[]
def light_guide(name, contour):
    lights.append(contour)
    slab(name,contour,(0,0,-.7),lens,.09)

# Split circular inlay projected to the curved palm surface.
def emblem(x,y):
    px,t=-12+x,89+y
    return V(px,t,roof(px,t)+.25)
arc=[i*pi/40 for i in range(20,61)]
light_guide('Palm arc',[emblem(r*cos(a),r*sin(a)) for r,angles in [(5.9,arc),(3.45,reversed(arc))] for a in angles])
light_guide('Palm bar',[emblem(x,y) for x,y in [(0,-1),(5.5,-1),(5.5,4.2),(3.15,4.2),(3.15,1.4),(0,1.4)]])
for i in range(3):
    t=60+5.25*i
    x=-27.85+.22*i
    z=30.25+1.18*i
    light_guide('DPI '+str(i+1),[V(x+a,t+b,z+a*.9) for a,b in [(-1.45,-.8),(.2+i*.55,-.8),(.2+i*.55,.8),(-1.45,.8)]])

group('08   Studio')
def area(name, position, power, size, height, color):
    light=bpy.data.lights.new(name,'AREA')
    light.energy=power
    light.shape='RECTANGLE'
    light.size=size
    light.size_y=height
    light.color=color
    obj=bpy.data.objects.new(name,light)
    collection.objects.link(obj)
    obj.location=position
    obj.rotation_euler=(Vector((0,0,16))-obj.location).to_track_quat('-Z','Y').to_euler()
area('Softbox',(-95,70,140),196000,105,155,(.93,.96,1))
area('Right rim',(94,-20,80),193000,38,172,(.63,.8,1))
area('Heel',(-25,-145,65),165000,125,35,(.84,.93,1))
area('Side strip',(-100,-55,25),104000,28,125,(.61,.78,1))
area('Front',(25,145,30),164000,75,25,(1,.96,.93))

def camera(name,angle,side,span):
    # Angles are measured from the top normal toward the thumb.
    a=radians(angle)
    normal=Vector((-sin(a),0,cos(a)))
    across=Vector((cos(a),0,sin(a)))
    y=Vector((0,1,0))
    right,up=(-y,across) if side else (across,y)
    focus=V(-6,66,21)
    data=bpy.data.cameras.new(name)
    data.type='ORTHO'
    data.ortho_scale=span
    obj=bpy.data.objects.new(name,data)
    collection.objects.link(obj)
    obj.matrix_world=Matrix((right,up,normal)).transposed().to_4x4()
    obj.location=focus+normal*350
    def project(p):
        return [round(300+(p-focus).dot(right)*600/span,1), round(210-(p-focus).dot(up)*600/span,1)]
    def path(points):
        return 'M'+' '.join('%g,%g'%tuple(project(v)) for v in points)+'Z'
    active=[4,5,6,7,8] if side else list(range(1,12))
    return obj,dict(pins=[dict(button=i,at=project(targets[i][0]),path=path(targets[i][1])) for i in active],
                    leds=[path(led) for led in lights])

views={'top':camera('Top',22,False,218), 'side':camera('Thumb side',67,True,166)}
sc.camera=views['top'][0]
sc.render.resolution_x=900 if preview else 1800
sc.render.resolution_y=630 if preview else 1260
if not preview:
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type == 'VIEW_3D':
                space = area.spaces.active
                space.clip_end = 2000
                space.region_3d.view_distance = 195
                space.region_3d.view_location = (0,0,20)
                space.region_3d.view_rotation = sc.camera.matrix_world.to_quaternion()
                space.region_3d.view_perspective = 'ORTHO'
                space.shading.color_type = 'MATERIAL'
                space.overlay.show_overlays = False
    sc.render.filepath = '//g502-preview.webp'
    bpy.ops.wm.save_as_mainfile(filepath=str(HERE/'G502-HERO.blend'),compress=True)
for name,(cam,meta) in views.items():
    if os.getenv("G502_VIEW",name) != name:
        continue
    sc.camera=cam
    sc.render.filepath=str((Path('/tmp') if preview else OUT)/('g502-'+name+('.png' if preview else '.webp')))
    bpy.ops.render.render(write_still=True)
    print(name,[pin['at'] for pin in meta['pins']],meta['leds'][-1])
if not preview:
    (OUT/'projection.json').write_text(json.dumps({k:m for k,(_,m) in views.items()},indent=2)+'\n')
