/// <reference types="vite/client" />

interface UsbSnapshot {
  model: 'keyboard' | 'mouse';
  usbId: string;
  deviceRelease: string;
  canReadDpi?: boolean;
  firmwareMatch?: '1.1.1';
  build?: string;
  usbVersion: string;
  configuration: number;
  interfaces: { number: number; classCode: string; subclass: string; protocol: string; intervals?: string[]; access?: 'available' | 'denied' | 'unknown' }[];
}
type UsbResult = { error: true } | { devices: UsbSnapshot[]; partial: boolean };
type KeyboardResult =
  | { firmware: string; codes: number[]; error?: never }
  | { error: string; firmware?: string; codes?: never };
interface Window {
  controlDeck?: {
    apply?: (input: DeviceAction) => Promise<ActionResult>;
    search: () => Promise<UsbResult>;
    readDpi: () => Promise<{ dpi: number } | { error: string }>;
    readKeyboard: () => Promise<KeyboardResult>;
  };
}

type DeviceAction =
  | { kind: 'dpi'; value: number }
  | { kind: 'button' | 'mouseLight'; index: number; value: string }
  | { kind: 'key'; layer: number; key: string; value: string }
  | { kind: 'keyboardLight'; value: string }
  | { kind: 'macro'; steps: string[] }
  | { kind: 'undo'; token: string };
type ActionResult = { error?: string; status?: string; token?: string; summary?: string };
