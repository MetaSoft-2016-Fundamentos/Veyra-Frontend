import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';
import { DeviceLocation } from '../domain/model/device-location.entity';
import { LocationAssembler } from './location-assembler';
import { LocationResource } from './locations-response';

/**
 * The backend only exposes `POST /api/v1/locations` to record a GPS reading — there is
 * still no GET to read one back. This class stands in for that missing read endpoint so
 * the rest of the app (store, views) can be built against the real `DeviceLocation` shape
 * today. Once the backend adds a GET, replace this file's body with an HttpClient call
 * that returns the same `Observable<DeviceLocation>` and nothing else has to change.
 */
const NURSING_HOME_BASE_COORDS = { latitude: -12.0464, longitude: -77.0428 }; // Lima, Perú

export class MockLocationSource {
  private readonly assembler = new LocationAssembler();
  private readonly lastByDevice = new Map<number, { latitude: number; longitude: number }>();

  getLatestDeviceLocation(deviceId: number): Observable<DeviceLocation> {
    const previous = this.lastByDevice.get(deviceId) ?? NURSING_HOME_BASE_COORDS;
    const next = this.jitter(previous);
    this.lastByDevice.set(deviceId, next);

    const resource: LocationResource = {
      id: `mock-${deviceId}-${Date.now()}`,
      deviceId,
      latitude: next.latitude,
      longitude: next.longitude,
      recordedAt: new Date().toISOString(),
    };

    return of(this.assembler.toEntityFromResource(resource)).pipe(delay(300));
  }

  private jitter(coords: { latitude: number; longitude: number }): { latitude: number; longitude: number } {
    const offset = () => (Math.random() - 0.5) * 0.0015;
    return {
      latitude: coords.latitude + offset(),
      longitude: coords.longitude + offset(),
    };
  }
}
