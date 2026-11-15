import type { DeviceAdapter } from '../domain/deviceAdapter';

/**
 * Deliberately unsupported seam: the current contract has no unverified state
 * and only permits demo-mock provenance. No Keychron hardware is claimed.
 */
export const keychronAdapter: DeviceAdapter = {
  getCapabilities(_deviceId) {
    return { kind: 'not-found' };
  },
};
