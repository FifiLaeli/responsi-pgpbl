import { Component, ElementRef, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import * as L from 'leaflet';
import { DataService } from '../data.service';

@Component({
  selector: 'app-maps',
  templateUrl: './maps.page.html',
  styleUrls: ['./maps.page.scss'],
  standalone: false,
})
export class MapsPage {
  @ViewChild('mapContainer', { static: true }) mapContainer!: ElementRef<HTMLDivElement>;
  map!: L.Map;
  markerLayer = L.layerGroup();

  constructor(private dataService: DataService, private router: Router) {}

  ionViewDidEnter() {
    if (!this.map) {
      this.map = L.map(this.mapContainer.nativeElement).setView([-7.7956, 110.3695], 13);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(this.map);
      this.markerLayer.addTo(this.map);
    }
    setTimeout(() => this.map.invalidateSize(), 100);
    this.loadPoints();
  }

  goToCreate() {
    this.router.navigate(['/createpoint']);
  }

  async loadPoints() {
    try {
      const snapshot = await this.dataService.getPoints();
      this.markerLayer.clearLayers();

      if (!snapshot.exists()) {
        console.log('Belum ada titik di Firebase.');
        return;
      }

      const points = snapshot.val();

      const newIcon = L.icon({
        iconUrl: 'assets/location.png',
        iconSize: [60, 75],
        iconAnchor: [30, 75],
        popupAnchor: [0, -65]
      });

      const oldIcon = L.icon({
        iconUrl: 'assets/logo.png',
        iconSize: [45, 56],
        iconAnchor: [22, 56],
        popupAnchor: [0, -50]
      });

      Object.keys(points).forEach(key => {
        const point = points[key];
        const coords = point.coordinates.split(',').map((v: string) => parseFloat(v.trim()));
        const latitude = coords[0];
        const longitude = coords[1];

        if (isNaN(latitude) || isNaN(longitude)) {
          console.warn('Koordinat tidak valid:', point.coordinates);
          return;
        }

        // Titik dianggap BARU jika dibuat dalam 5 menit terakhir
        const isNew = point.createdAt && (Date.now() - point.createdAt < 5 * 60 * 1000);

        const marker = L.marker([latitude, longitude], {
          icon: isNew ? newIcon : oldIcon
        }).addTo(this.markerLayer);

        marker.bindPopup(this.buildPopup(key, point));
      });
    } catch (error) {
      console.error('Gagal mengambil data titik:', error);
    }
  }

  // Popup: nama + Edit | Delete
  buildPopup(key: string, point: any): HTMLElement {
    const div = document.createElement('div');
    div.innerHTML = `${point.name}<br><a href="#" class="edit-link">Edit</a> | <a href="#" class="delete-link">Delete</a>`;

    div.querySelector('.edit-link')!.addEventListener('click', (e) => {
      e.preventDefault();
      this.router.navigate(['/editpoint', key]);
    });

    div.querySelector('.delete-link')!.addEventListener('click', (e) => {
      e.preventDefault();
      this.deletePoint(key);
    });

    return div;
  }

  async deletePoint(key: string) {
    await this.dataService.deletePoint(key);
    this.map.closePopup();
    this.loadPoints();
  }
}
