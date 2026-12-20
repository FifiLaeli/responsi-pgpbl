
import { Component, ChangeDetectorRef, ElementRef, ViewChild, inject } from '@angular/core';
import { Router } from '@angular/router';
import * as L from 'leaflet';
import { KunjunganService, Kunjungan, hariIni, latlng, WARNA } from '../kunjungan.service';

@Component({
  selector: 'app-maps',
  templateUrl: 'maps.page.html',
  styleUrls: ['maps.page.scss'],
  standalone: false
})
export class MapsPage {
  @ViewChild('peta') peta!: ElementRef<HTMLDivElement>;

  svc = inject(KunjunganService);
  private cdr = inject(ChangeDetectorRef);
  private router = inject(Router);

  private map?: L.Map;
  private layer = L.layerGroup();
  private saya?: L.CircleMarker;
  private versi = 0;
  private fokusKunjungan = false;

  private data: Kunjungan[] = [];

  dipilih?: Kunjungan;
  tanggal = hariIni();
  filter = 'Semua';
  total = '';

  ionViewDidEnter() {
    if (!this.map) {
      const map = this.map = L.map(this.peta.nativeElement)
        .setView([-6.9147, 107.6098], 11);

      const jalan = L.tileLayer(
        'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
        { attribution: '© OpenStreetMap' }
      ).addTo(map);

      const satelit = L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        { attribution: '© Esri' }
      );

      const kontrol = L.control.layers({
        Jalan: jalan,
        Satelit: satelit
      }).addTo(map);

      this.layer.addTo(map);

      // Menambahkan batas wilayah GeoJSON
      this.tambahWilayah(map, kontrol);

      map.on('click', (e: L.LeafletMouseEvent) => {
        const c = `${e.latlng.lat.toFixed(6)},${e.latlng.lng.toFixed(6)}`;

        if (this.svc.pick) {
          this.svc.pick = false;
          this.svc.picked = c;
          this.router.navigateByUrl('/tabs/tab3');
        }
        else if (this.dipilih) {
          this.dipilih = undefined;
          this.cdr.detectChanges();
        }
        else if (confirm('Tambah kunjungan di titik ini?')) {
          this.svc.baru = c;
          this.router.navigateByUrl('/tabs/tab3');
        }
      });

      this.svc.watch(d => {
        this.data = d;
        this.gambar();
      });
    }

    this.map.invalidateSize();

    const k = this.data.find(d => d.key === this.svc.focusKey);

    if (k) {
      this.fokusKunjungan = true;
      this.svc.focusKey = '';
      this.tanggal = k.tanggal;
      this.filter = 'Semua';
      this.dipilih = k;
      this.gambar();

      const p = latlng(k.coordinates);

      if (p) this.map.setView(p, 15);
    }
  }

 private tambahWilayah(map: L.Map, kontrol: L.Control.Layers) {
  fetch('assets/data/bandung.geojson')
    .then(response => {
      if (!response.ok) {
        throw new Error('File GeoJSON tidak ditemukan');
      }

      return response.json();
    })
    .then(data => {
      const wilayah = L.geoJSON(data, {

        // Tampilan batas administrasi
        style: {
          color: '#a4161a',
          weight: 2,
          opacity: 1,
          fillColor: '#e8a5a8',
          fillOpacity: 0.08
        },

        // Interaksi ketika polygon diklik
        onEachFeature: (feature, layer) => {
          const namaDesa = feature.properties?.NAMOBJ || 'Nama desa tidak tersedia';

          layer.bindPopup(`
            <div style="text-align:center; min-width:120px;">
              <b style="font-size:14px;">${namaDesa}</b>
              <br>
              <small>Batas Administrasi Desa</small>
            </div>
          `);

          layer.on('click', () => {
            console.log('Desa dipilih:', namaDesa);
          });
        }
      });

      // Menambahkan layer batas administrasi
      kontrol.addOverlay(wilayah, 'Batas Administrasi');

      // Fokus peta mengikuti batas GeoJSON
      if (!this.fokusKunjungan && !this.svc.focusKey) {
        const bounds = wilayah.getBounds();

        if (bounds.isValid()) {
          map.fitBounds(bounds, {
            padding: [20, 20],
            maxZoom: 13
          });
        }
      }
    })
    .catch(error => {
      console.error('Gagal memuat GeoJSON:', error);
    });
}
  gambar() {
    this.layer.clearLayers();

    const versi = ++this.versi;
    const jalur: L.LatLng[] = [];

    this.data
      .filter(k => !this.tanggal || k.tanggal === this.tanggal)
      .forEach(k => {
        const p = latlng(k.coordinates);
        if (!p) return;

        jalur.push(L.latLng(p));

        if (this.filter !== 'Semua' && k.status !== this.filter) return;

        const icon = L.divIcon({
          className: '',
          iconSize: [30, 30],
          iconAnchor: [15, 15],
          html: `<div style="width:30px;height:30px;box-sizing:border-box;border-radius:50%;background:${WARNA[k.status]};border:3px solid ${k.prioritas === 'Urgent' ? '#000' : '#fff'};color:#fff;font-weight:700;text-align:center;line-height:24px">${jalur.length}</div>`
        });

        const m = L.marker(p, {
          icon,
          draggable: true
        }).addTo(this.layer);

        m.on('click', () => {
          this.dipilih = k;
          this.cdr.detectChanges();
        });

        m.on('dragend', () => {
          const l = m.getLatLng();

          if (confirm(`Pindahkan ${k.name}?`)) {
            this.svc.update(k.key!, {
              coordinates: `${l.lat.toFixed(6)},${l.lng.toFixed(6)}`
            });
          }
          else {
            m.setLatLng(p);
          }
        });
      });

    this.total = '';

    if (this.tanggal && jalur.length > 1) {
      this.rute(jalur, versi);
    }

    this.dipilih = this.data.find(
      k => k.key === this.dipilih?.key
    );

    this.cdr.detectChanges();
  }

  private async rute(jalur: L.LatLng[], versi: number) {
    let garis = jalur;
    let info = '';

    try {
      const url = 'https://router.project-osrm.org/route/v1/driving/' +
        jalur.map(p => `${p.lng},${p.lat}`).join(';');

      const r = (await (await fetch(
        url + '?overview=full&geometries=geojson'
      )).json()).routes[0];

      garis = r.geometry.coordinates.map(
        (c: number[]) => L.latLng(c[1], c[0])
      );

      info = `${(r.distance / 1000).toFixed(1)} km, ${Math.round(r.duration / 60)} menit`;
    }
    catch {
      const m = jalur.slice(1).reduce(
        (t, p, i) => t + jalur[i].distanceTo(p),
        0
      );

      info = `${(m / 1000).toFixed(1)} km (garis lurus)`;
    }

    if (versi !== this.versi) return;

    L.polyline(garis, {
      color: '#d70000',
      weight: 4
    }).addTo(this.layer);

    this.total = info;
    this.cdr.detectChanges();
  }

  navigasi() {
    window.open(
      'https://www.google.com/maps/dir/?api=1&destination=' +
      latlng(this.dipilih!.coordinates),
      '_blank'
    );
  }

  edit() {
    this.svc.editData = this.dipilih;
    this.router.navigateByUrl('/tabs/tab3');
  }

  locate() {
    this.map?.once('locationfound', (e: L.LocationEvent) => {
      this.saya?.remove();

      this.saya = L.circleMarker(e.latlng, {
        radius: 9,
        color: '#7c3aed'
      }).addTo(this.map!);

    }).locate({
      setView: true,
      maxZoom: 15
    });
  }
}
