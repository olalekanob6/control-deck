export type DeviceTransport = "usb" | "bluetooth" | "wifi" | "unknown";

export type DeviceStatus =
  | { kind: "online"; since: string }
  | { kind: "offline"; lastSeen?: string }
  | { kind: "unavailable"; reason?: string };

/** Capabilities are explicit declarations; false means unsupported or unverified. */
export interface DeviceCapabilities {
  mapping: boolean;
  macros: boolean;
  lighting: boolean;
  firmwareUpdate: boolean;
  actuation: boolean;
}

export interface Device {
  id: string;
  name: string;
  transport: DeviceTransport;
  status: DeviceStatus;
  capabilities: Readonly<DeviceCapabilities>;
  provenance: "demo-mock";
}
