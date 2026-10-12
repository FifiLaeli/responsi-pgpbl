import { Component, OnInit } from '@angular/core';
import * as L from 'leaflet';
import { DataService } from '../data.service';

@Component({
  selector: 'app-maps',
  templateUrl: './maps.page.html',
  styleUrls: ['./maps.page.scss'],
  standalone: false,
})
export class MapsPage implements OnInit {

  map!: L.Map;

  constructor(private dataService: DataService) {}

  ngOnInit() {
    if (!this.map) {
      setTimeout(() => {

        // Membuat peta
        this.map = L.map('map').setView(
          [-7.7956, 110.3695],
          13
        );

        // Basemap OpenStreetMap
        const osm = L.tileLayer(
          'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
          {
            attribution: '&copy; OpenStreetMap contributors'
          }
        );

        osm.addTo(this.map);

        // Memuat titik dari Firebase
        this.loadPoints();

      }, 100);
    }
  }

  async loadPoints() {

    try {

      const snapshot = await this.dataService.getPoints();

      // Jika belum ada data
      if (!snapshot.exists()) {
        console.log('Belum ada titik di Firebase.');
        return;
      }

      const points = snapshot.val();

      // Ikon untuk titik BARU
      const newIcon = L.icon({
        iconUrl: 'assets/location.png',
        iconSize: [60, 75],
        iconAnchor: [30, 75],
        popupAnchor: [0, -65]
      });

      // Ikon untuk titik LAMA
      const oldIcon = L.icon({
        iconUrl: 'assets/logo.png',
        iconSize: [45, 56],
        iconAnchor: [22, 56],
        popupAnchor: [0, -50]
      });

      // Menampilkan semua titik
      Object.keys(points).forEach(key => {

        const point = points[key];

        // Memisahkan latitude dan longitude
        const coords = point.coordinates
          .split(',')
          .map((value: string) => parseFloat(value.trim()));

        const latitude = coords[0];
        const longitude = coords[1];

        // Mengecek koordinat
        if (
          isNaN(latitude) ||
          isNaN(longitude)
        ) {
          console.warn(
            'Koordinat tidak valid:',
            point.coordinates
          );
          return;
        }

        // Titik dianggap BARU jika dibuat dalam 5 menit terakhir
        const isNew =
          point.createdAt &&
          (Date.now() - point.createdAt < 5 * 60 * 1000);

        // Membuat marker
        const marker = L.marker(
          [latitude, longitude],
          {
            icon: isNew ? newIcon : oldIcon
          }
        ).addTo(this.map);

        // Popup ketika marker diklik
        marker.bindPopup(`
          <div style="min-width: 150px;">
            <strong>${point.name}</strong>
            <br><br>
            ${point.description}
            <br><br>
            <small>
              Koordinat:<br>
              ${point.coordinates}
            </small>
          </div>
        `);

      });

    } catch (error) {

      console.error(
        'Gagal mengambil data titik:',
        error
      );

    }

  }

}
