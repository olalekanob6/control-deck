import type { DeviceCapabilities } from './device';

/** A false capability is unsupported or unverified, not proof of hardware support. */
export type CapabilityResult =
  | { kind: 'available'; provenance: 'demo-mock'; capabilities: Readonly<DeviceCapabilities> }
  | { kind: 'not-found' };

/** Read-only lookup by a supplied ID; this contract does not discover or write devices.
 * A physical adapter remains blocked pending the exact Keychron model/revision,
 * firmware, transport and OS. Demo declarations are not hardware claims.
 */
export interface DeviceAdapter {
  getCapabilities(deviceId: string): CapabilityResult;
}
