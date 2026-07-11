/** Mirrors the backend's `LocationResource` (GET /api/v1/locations/{deviceId} once it exists). */
export interface LocationResource {
  id: string;
  deviceId: number;
  latitude: number;
  longitude: number;
  recordedAt: string;
}
