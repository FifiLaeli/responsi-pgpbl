import {
  Component,
  AfterViewInit,
  OnDestroy,
  inject
} from '@angular/core';

import { NavController, AlertController } from '@ionic/angular';
import * as L from 'leaflet';

import { DataService } from '../data.service';

@Component({
  selector: 'app-createpoint',
  templateUrl: './createpoint.page.html',
  styleUrls: ['./createpoint.page.scss'],
  standalone: false,
})
export class CreatepointPage implements AfterViewInit, OnDestroy {

  map!: L.Map;
  marker!: L.Marker;

  name = '';
  coordinates = '-7.7956, 110.3695';
  description = '';

  editMode = false;
  pointKey: string | null = null;

  private navCtrl = inject(NavController);
  private alertCtrl = inject(AlertController);
  private dataService = inject(DataService);

  ngAfterViewInit() {

    setTimeout(() => {
      this.initializeMap();
    }, 100);

  }

  initializeMap() {

    // Koordinat awal Yogyakarta
    const initialLat = -7.7956;
    const initialLng = 110.3695;

    // Membuat peta
    this.map = L.map('create-map').setView(
      [initialLat, initialLng],
      16
    );

    // OpenStreetMap
    const osm = L.tileLayer(
      'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      {
        attribution: '&copy; OpenStreetMap contributors'
      }
    );

    // Esri World Imagery
    const satellite = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      {
        attribution:
          'Tiles &copy; Esri'
      }
    );

    // Tambahkan OSM sebagai default
    osm.addTo(this.map);

    // Layer control
    const baseMaps = {
      'OpenStreetMap': osm,
      'Esri World Imagery': satellite
    };

    L.control.layers(baseMaps).addTo(this.map);

    // Icon lokasi
    const locationIcon = L.icon({
      iconUrl: 'assets/location.png',
      iconSize: [55, 70],
      iconAnchor: [27, 70],
      popupAnchor: [0, -65]
    });

    // Marker awal
    this.marker = L.marker(
      [initialLat, initialLng],
      {
        icon: locationIcon,
        draggable: true
      }
    ).addTo(this.map);

    // Popup
    this.marker.bindPopup(
      'Geser marker untuk mengubah lokasi'
    );

    // Ketika marker digeser
    this.marker.on('dragend', () => {

      const position = this.marker.getLatLng();

      this.updateCoordinates(
        position.lat,
        position.lng
      );

      // Pusatkan peta ke marker
      this.map.panTo(position);

    });

    // Ketika peta selesai digeser
    this.map.on('moveend', () => {

      const center = this.map.getCenter();

      // Pindahkan marker ke tengah peta
      this.marker.setLatLng(center);

      this.updateCoordinates(
        center.lat,
        center.lng
      );

    });

    // Tampilkan koordinat awal
    this.updateCoordinates(
      initialLat,
      initialLng
    );

  }

  // Mengubah nilai koordinat
  updateCoordinates(
    lat: number,
    lng: number
  ) {

    this.coordinates =
      `${lat.toFixed(7)},${lng.toFixed(7)}`;

  }

  async save() {

    if (
      !this.name.trim() ||
      !this.coordinates.trim() ||
      !this.description.trim()
    ) {

      const alert = await this.alertCtrl.create({
        header: 'Data Tidak Lengkap',
        message:
          'Name, Coordinates, dan Description harus diisi.',
        buttons: ['OK']
      });

      await alert.present();

      return;
    }

    try {

      const pointData = {

        name: this.name.trim(),

        coordinates: this.coordinates,

        description: this.description.trim(),

        createdAt: Date.now()

      };

      if (
        this.editMode &&
        this.pointKey
      ) {

        await this.dataService.updatePoint(
          this.pointKey,
          pointData
        );

      } else {

        await this.dataService.savePoint(
          pointData
        );

      }

      // Kembali ke Maps
      this.navCtrl.navigateBack('/maps');

    } catch (error: any) {

      console.error(
        'Gagal menyimpan titik:',
        error
      );

      const alert = await this.alertCtrl.create({
        header: 'Save Failed',
        message:
          error?.message ||
          'Data gagal disimpan.',
        buttons: ['OK']
      });

      await alert.present();

    }

  }

  ngOnDestroy() {

    if (this.map) {
      this.map.remove();
    }

  }

}
