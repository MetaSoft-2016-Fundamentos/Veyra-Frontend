import { DeviceLocation } from '../domain/model/device-location.entity';
import { LocationResource } from './locations-response';
import { parseUtcTimestamp } from '../../shared/utils/datetime';

export class LocationAssembler {
  toEntityFromResource(resource: LocationResource): DeviceLocation {
    return new DeviceLocation({
      id: resource.id,
      deviceId: resource.deviceId,
      latitude: resource.latitude,
      longitude: resource.longitude,
      recordedAt: parseUtcTimestamp(resource.recordedAt)
    });
  }
}
