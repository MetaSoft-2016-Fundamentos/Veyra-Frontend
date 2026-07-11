export class DeviceLocation {
  private readonly _id: string;
  private readonly _deviceId: number;
  private readonly _latitude: number;
  private readonly _longitude: number;
  private readonly _recordedAt: Date;

  constructor(location: {
    id: string;
    deviceId: number;
    latitude: number;
    longitude: number;
    recordedAt: Date;
  }) {
    this._id = location.id;
    this._deviceId = location.deviceId;
    this._latitude = location.latitude;
    this._longitude = location.longitude;
    this._recordedAt = location.recordedAt;
  }

  get id(): string { return this._id; }
  get deviceId(): number { return this._deviceId; }
  get latitude(): number { return this._latitude; }
  get longitude(): number { return this._longitude; }
  get recordedAt(): Date { return this._recordedAt; }
}
