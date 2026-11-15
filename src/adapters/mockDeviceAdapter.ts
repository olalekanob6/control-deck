import type { DeviceAdapter } from '../domain/deviceAdapter';
import { getDemoDeviceById } from './mockDevices';

/** Looks up synthetic fixtures only. No device I/O or discovery occurs. */
export const mockDeviceAdapter: DeviceAdapter = {
  getCapabilities(deviceId) {
    const device = getDemoDeviceById(deviceId);
    if (!device) return { kind: 'not-found' };
    return {
      kind: 'available',
      provenance: device.provenance,
      capabilities: device.capabilities,
    };
  },
};
