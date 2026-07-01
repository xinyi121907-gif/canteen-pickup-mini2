import { nanoid } from 'nanoid';

const DEVICE_ID_KEY = 'canteen-device-id';

/** Get or create a persistent device ID for customer identification */
export function getDeviceId(): string {
  let deviceId = localStorage.getItem(DEVICE_ID_KEY);
  if (!deviceId) {
    deviceId = nanoid(21);
    localStorage.setItem(DEVICE_ID_KEY, deviceId);
  }
  return deviceId;
}
