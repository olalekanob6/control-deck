import unittest
from ratbag import snapshot, change


class Fake:
    owner = ':1.23'

    def __init__(self):
        self.data = {
            'Manager': dict(APIVersion=2, Devices=['m']),
            'Device': dict(Model='usb:046d:c08b:0', Profiles=['p']),
            'Profile': dict(Index=0, IsActive=True, IsDirty=False, Disabled=False,
                            Resolutions=['r'], Buttons=list(range(11)), Leds=['led']),
            'Resolution': dict(Index=1, Resolution=800, Resolutions=[800,1600], IsActive=True, IsDisabled=False),
            'Button': dict(Mapping=(1, 4), ActionTypes=[1, 2, 4]),
            'Led': dict(Index=0, Modes=[0,1,2], Mode=2, Color=(255,0,0), ColorDepth=1),
        }
        self.writes = []

    def get(self, obj, interface, name):
        if interface == 'Button' and name == 'Index':
            return obj
        return self.data[interface][name]

    def set(self, obj, interface, name, value):
        self.writes.append((obj, interface, name, value))
        self.data[interface][name] = value

    def commit(self, device):
        self.writes.append(device)


class TestRatbag(unittest.TestCase):
    def test_scoped(self):
        for kind, index, value in [('dpi',None,1600), ('mouseLight',0,[1,7,8,9]), ('button',3,[1,5])]:
            b = Fake()
            target = dict(kind=kind, index=index)
            before = snapshot(b, target)
            self.assertFalse(b.writes)
            self.assertEqual(change(b, target, before, value)['value'], value)
            self.assertEqual(b.writes.count('m'), 1)

    def test_stale(self):
        for interface, prop, value in [('Device','Model','usb:046d:ffff:0'), ('Profile','IsDirty',True),
                                      ('Resolution','Resolution',1600), ('Resolution','Resolutions',[800]),
                                      ('Profile','IsActive',False), ('Manager','Devices',['m','m2'])]:
            b = Fake()
            target = dict(kind='dpi')
            before = snapshot(b, target)
            b.data[interface][prop] = value
            with self.assertRaises(ValueError):
                change(b, target, before, 1600)
            self.assertFalse(b.writes)


if __name__ == '__main__':
    unittest.main()
