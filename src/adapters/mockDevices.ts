import type { Device } from "../domain/device";

/** Synthetic fixtures only; these values make no claims about real hardware. */
const DEMO_DEVICES: readonly Device[] = [
  {
    id: "demo-controller",
    name: "Demo Controller",
    transport: "unknown",
    status: { kind: "online", since: "2026-01-01T00:00:00.000Z" },
    capabilities: {
      mapping: true,
      macros: false,
      lighting: false,
      firmwareUpdate: false,
      actuation: false,
    },
    provenance: "demo-mock",
  },
  {
    id: "demo-peripheral",
    name: "Demo Peripheral",
    transport: "unknown",
    status: { kind: "offline" },
    capabilities: {
      mapping: false,
      macros: false,
      lighting: false,
      firmwareUpdate: false,
      actuation: false,
    },
    provenance: "demo-mock",
  },
];

/** Returns a fresh list of synthetic demo devices, never connected hardware. */
export function getDemoDevices(): Device[] {
  return DEMO_DEVICES.map((device) => ({
    ...device,
    status: { ...device.status },
    capabilities: { ...device.capabilities },
  }));
}

/** Looks up a synthetic demo fixture by ID; unknown IDs return undefined. */
export function getDemoDeviceById(id: string): Device | undefined {
  return getDemoDevices().find((device) => device.id === id);
}
