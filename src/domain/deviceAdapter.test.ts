import { describe, expect, expectTypeOf, it } from 'vitest';
import { mockDeviceAdapter } from '../adapters/mockDeviceAdapter';
import type { DeviceCapabilities } from './device';
import type { CapabilityResult, DeviceAdapter } from './deviceAdapter';

describe('DeviceAdapter capability contract', () => {
  const adapter: DeviceAdapter = mockDeviceAdapter;

  it('returns only not-found for unknown or empty IDs', () => {
    for (const id of ['missing-device', '']) {
      const result: CapabilityResult = adapter.getCapabilities(id);
      expect(result).toStrictEqual({ kind: 'not-found' });
    }
  });

  it('returns the explicitly declared demo controller capabilities with demo provenance', () => {
    const result: CapabilityResult = adapter.getCapabilities('demo-controller');
    expect(result).toStrictEqual({
      kind: 'available',
      provenance: 'demo-mock',
      capabilities: {
        mapping: true,
        macros: false,
        lighting: false,
        firmwareUpdate: false,
        actuation: false,
      },
    });

    if (result.kind !== 'available') throw new Error('Expected demo capabilities');
    expectTypeOf(result.capabilities).toEqualTypeOf<Readonly<DeviceCapabilities>>();
    expectTypeOf(result.provenance).toEqualTypeOf<'demo-mock'>();
  });

  it('preserves explicit false declarations for the demo peripheral', () => {
    expect(adapter.getCapabilities('demo-peripheral')).toStrictEqual({
      kind: 'available',
      provenance: 'demo-mock',
      capabilities: {
        mapping: false,
        macros: false,
        lighting: false,
        firmwareUpdate: false,
        actuation: false,
      },
    });
  });
});
