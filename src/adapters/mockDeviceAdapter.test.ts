import { describe, expect, it } from 'vitest';
import { mockDeviceAdapter } from './mockDeviceAdapter';

describe('mock device adapter', () => {
  it('returns declared demo capabilities for a known fixture', () => {
    expect(mockDeviceAdapter.getCapabilities('demo-controller')).toEqual({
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
  });

  it('reports unknown IDs without inventing capabilities', () => {
    expect(mockDeviceAdapter.getCapabilities('missing')).toEqual({ kind: 'not-found' });
    expect(mockDeviceAdapter.getCapabilities('')).toEqual({ kind: 'not-found' });
  });

  it('returns deterministic independent capability snapshots', () => {
    const first = mockDeviceAdapter.getCapabilities('demo-controller');
    const second = mockDeviceAdapter.getCapabilities('demo-controller');
    expect(first).toEqual(second);
    if (first.kind !== 'available' || second.kind !== 'available') throw new Error('Missing demo fixture');
    expect(first.capabilities).not.toBe(second.capabilities);
    // Model a consumer bypassing the compile-time readonly guarantee.
    (first.capabilities as { mapping: boolean }).mapping = false;
    expect(mockDeviceAdapter.getCapabilities('demo-controller')).toEqual(second);
  });

  it('does not promote unsupported fixture capabilities', () => {
    expect(mockDeviceAdapter.getCapabilities('demo-peripheral')).toEqual({
      kind: 'available',
      provenance: 'demo-mock',
      capabilities: { mapping: false, macros: false, lighting: false, firmwareUpdate: false, actuation: false },
    });
  });
});
