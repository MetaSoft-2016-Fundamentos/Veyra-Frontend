import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild,
  effect,
  inject
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import * as L from 'leaflet';
import { interval, Subscription } from 'rxjs';
import { TranslatePipe } from '@ngx-translate/core';
import { DatePipe } from '@angular/common';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatCard, MatCardContent } from '@angular/material/card';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { TrackingStore } from '../../../application/tracking.store';
import { Device } from '../../../domain/model/device.entity';
import { DeviceLocation as DeviceLocationEntity } from '../../../domain/model/device-location.entity';
import { trackingNav } from '../../tracking-routes';
import { APP_DISPLAY_TIMEZONE } from '../../../../shared/utils/datetime';

const LOCATION_POLL_INTERVAL_MS = 5_000;
const DEFAULT_ZOOM = 16;

@Component({
  selector: 'app-device-location',
  imports: [TranslatePipe, DatePipe, MatButton, MatIcon, MatCard, MatCardContent, MatProgressSpinner],
  templateUrl: './device-location.html',
  styleUrl: './device-location.css',
})
export class DeviceLocation implements OnInit, AfterViewInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly store = inject(TrackingStore);
  readonly displayTimezone = APP_DISPLAY_TIMEZONE;

  @ViewChild('mapContainer') private mapContainerRef?: ElementRef<HTMLDivElement>;

  deviceId: number | null = null;

  private map?: L.Map;
  private marker?: L.Marker;
  private locationPoll?: Subscription;

  constructor() {
    effect(() => {
      const location = this.store.deviceLocation();
      if (location) {
        this.renderLocation(location);
      }
    });
  }

  get device(): Device | null {
    if (!this.deviceId) return null;
    return this.store.getDeviceById(this.deviceId)() ?? null;
  }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.deviceId = params['id'] ? +params['id'] : null;
      this.locationPoll?.unsubscribe();
      this.store.clearDeviceLocation();
      if (!this.deviceId) return;
      this.store.loadDeviceById(this.deviceId);
      this.startLocationPolling(this.deviceId);
    });
  }

  ngAfterViewInit(): void {
    this.initMap();
    const current = this.store.deviceLocation();
    if (current) {
      this.renderLocation(current);
    }
  }

  ngOnDestroy(): void {
    this.locationPoll?.unsubscribe();
    this.store.clearDeviceLocation();
    this.map?.remove();
  }

  private startLocationPolling(deviceId: number): void {
    this.locationPoll?.unsubscribe();
    this.store.loadDeviceLocation(deviceId);
    this.locationPoll = interval(LOCATION_POLL_INTERVAL_MS).subscribe(() => {
      this.store.loadDeviceLocation(deviceId);
    });
  }

  private initMap(): void {
    if (!this.mapContainerRef) return;
    this.map = L.map(this.mapContainerRef.nativeElement, { zoomControl: true })
      .setView([-12.0464, -77.0428], DEFAULT_ZOOM);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(this.map);
  }

  private renderLocation(location: DeviceLocationEntity): void {
    if (!this.map) return;
    const latLng: L.LatLngExpression = [location.latitude, location.longitude];
    if (!this.marker) {
      this.marker = L.marker(latLng, { icon: this.buildMarkerIcon() }).addTo(this.map);
      this.map.setView(latLng, DEFAULT_ZOOM);
    } else {
      this.marker.setLatLng(latLng);
      this.map.panTo(latLng);
    }
  }

  private buildMarkerIcon(): L.DivIcon {
    return L.divIcon({
      className: 'device-location-marker',
      html: '<span class="marker-pin"><span class="marker-dot"></span></span>',
      iconSize: [28, 28],
      iconAnchor: [14, 14],
    });
  }

  refreshLocation(): void {
    if (this.deviceId) {
      this.store.loadDeviceLocation(this.deviceId);
    }
  }

  goBack(): void {
    if (this.deviceId) {
      this.router.navigate(trackingNav.deviceDetail(this.deviceId)).then();
    } else {
      this.router.navigate(trackingNav.devices()).then();
    }
  }
}
