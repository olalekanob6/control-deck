import { describe, expect, it } from 'vitest';
import { getDemoDeviceById, getDemoDevices } from '../adapters/mockDevices';

describe('mock device catalog', () => {
  it('marks every fixture as demo data and returns independent copies', () => {
    const first = getDemoDevices();
    const second = getDemoDevices();

    expect(first.length).toBeGreaterThan(0);
    expect(first.every((device) => device.provenance === 'demo-mock')).toBe(true);
    expect(first[0]).not.toBe(second[0]);
    expect(first[0].capabilities).not.toBe(second[0].capabilities);
  });

  it('returns undefined for an unknown device id', () => {
    expect(getDemoDeviceById('not-a-real-id')).toBeUndefined();
  });
});
