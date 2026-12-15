import { describe, expect, it } from 'vitest';
import { mockDeviceAdapter } from '../adapters/mockDeviceAdapter';

describe('Logitech compatibility status', () => {
  it('marks the Logitech G502 HERO profile as demo data, not a detected device', () => {
    const device = mockDeviceAdapter.getCapabilities('logitech-g502-hero');

    expect(device).toEqual({ kind: 'not-found' });
  });

  it('does not claim unsupported capabilities for the demo peripheral', () => {
    const device = mockDeviceAdapter.getCapabilities('demo-peripheral');

    expect(device).toEqual({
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
