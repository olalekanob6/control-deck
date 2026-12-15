"""Private Linux adapter. Only the Electron main process supplies requests."""
import json
import re
import sys

ROOT = '/org/freedesktop/ratbag1'
SERVICE = 'org.freedesktop.ratbag1'
PROPS = 'org.freedesktop.DBus.Properties'


def require(condition):
    if not condition:
        raise ValueError('unsupported or changed')


def snapshot(bus, target):
    get = bus.get
    require(get(ROOT, 'Manager', 'APIVersion') == 2)
    device, = [d for d in get(ROOT, 'Manager', 'Devices')
               if re.fullmatch(r'usb:046d:c08b:[0-9]+', get(d, 'Device', 'Model'))]
    profiles = get(device, 'Device', 'Profiles')
    require(not any(get(p, 'Profile', 'IsDirty') for p in profiles))
    profile, = [p for p in profiles if get(p, 'Profile', 'IsActive')]
    require(not get(profile, 'Profile', 'Disabled'))
    label = 'Profile index ' + str(get(profile, 'Profile', 'Index'))
    kind = target['kind']
    if kind == 'dpi':
        obj, = [r for r in get(profile, 'Profile', 'Resolutions') if get(r, 'Resolution', 'IsActive')]
        require(not get(obj, 'Resolution', 'IsDisabled'))
        value = get(obj, 'Resolution', 'Resolution')
        choices = get(obj, 'Resolution', 'Resolutions')
        require(type(value) is int and value in choices)
        label += ' · DPI slot ' + str(get(obj, 'Resolution', 'Index'))
    elif kind == 'button':
        buttons = get(profile, 'Profile', 'Buttons')
        require(len(buttons) == 11 and 2 <= target['index'] <= 10)
        obj, = [b for b in buttons if get(b, 'Button', 'Index') == target['index']]
        value = get(obj, 'Button', 'Mapping')
        choices = get(obj, 'Button', 'ActionTypes')
        require(value[0] in choices and value[0] in (1, 2, 4))
    else:
        require(kind == 'mouseLight' and target['index'] in (0, 1))
        obj, = [l for l in get(profile, 'Profile', 'Leds') if get(l, 'Led', 'Index') == target['index']]
        require(get(obj, 'Led', 'ColorDepth') == 1)
        value = [get(obj, 'Led', 'Mode'), *get(obj, 'Led', 'Color')]
        choices = get(obj, 'Led', 'Modes')
        require(value[0] in choices)
    # Normalize tuples across the JSON boundary. Paths stay in the main process.
    return json.loads(json.dumps(dict(id=[bus.owner, device, profile, obj], label=label,
                                      value=value, choices=choices)))


def change(bus, target, before, value):
    require(snapshot(bus, target) == before)
    owner, device, profile, obj = before['id']
    kind = target['kind']
    require((value if kind == 'dpi' else value[0]) in before['choices'])
    if kind == 'dpi':
        bus.set(obj, 'Resolution', 'Resolution', value)
    elif kind == 'button':
        bus.set(obj, 'Button', 'Mapping', value)
    else:
        if before['value'][0] != value[0]:
            bus.set(obj, 'Led', 'Mode', value[0])
        if before['value'][1:] != value[1:]:
            bus.set(obj, 'Led', 'Color', tuple(value[1:]))
    bus.commit(device)
    return snapshot(bus, target)


def encode(name, value):
    if name == 'Mapping':
        tag, action = value
        inner = GLib.Variant('a(uu)', [tuple(pair) for pair in action]) if tag == 4 else GLib.Variant('u', action)
        return GLib.Variant('(uv)', (tag, inner))
    if name == 'Resolution':
        return GLib.Variant('v', GLib.Variant('u', value))
    return GLib.Variant('(uuu)' if name == 'Color' else 'u', value)


class Ratbag:
    def __init__(self):
        self.conn = Gio.bus_get_sync(Gio.BusType.SYSTEM, None)
        self.owner = SERVICE
        self.get(ROOT, 'Manager', 'APIVersion')  # Allow normal D-Bus service activation.
        self.owner, = self.conn.call_sync('org.freedesktop.DBus', '/org/freedesktop/DBus',
            'org.freedesktop.DBus', 'GetNameOwner', GLib.Variant('(s)', (SERVICE,)),
            None, Gio.DBusCallFlags.NONE, 1500, None).unpack()
        self.resync = False
        self.conn.signal_subscribe(self.owner, SERVICE+'.Device', 'Resync', None, None,
                                   Gio.DBusSignalFlags.NONE, self.failed)

    def failed(self, *args):
        self.resync = True

    def call(self, path, interface, method, params):
        return self.conn.call_sync(self.owner, path, interface, method, params, None,
                                   Gio.DBusCallFlags.NONE, 3000, None).unpack()

    def get(self, obj, interface, name):
        return self.call(obj, PROPS, 'Get', GLib.Variant('(ss)', (SERVICE+'.'+interface, name)))[0]

    def set(self, obj, interface, name, value):
        self.call(obj, PROPS, 'Set', GLib.Variant('(ssv)', (SERVICE+'.'+interface, name, encode(name, value))))

    def commit(self, device):
        require(self.call(device, SERVICE+'.Device', 'Commit', None) == (0,))
        # Commit queues work. Listen for asynchronous failure, then require clean profiles.
        loop = GLib.MainLoop()
        GLib.timeout_add(3000, loop.quit)
        loop.run()
        require(not self.resync)


if __name__ == '__main__':
    try:
        from gi.repository import Gio, GLib
        args = json.load(sys.stdin)
        bus = Ratbag()
        if 'before' in args:
            result = change(bus, args['target'], args['before'], args['value'])
        else:
            result = snapshot(bus, args['target'])
        require(not bus.resync)
        print(json.dumps(result))
    except Exception:
        sys.exit(1)
