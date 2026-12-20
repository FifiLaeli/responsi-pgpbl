import { Component, ChangeDetectorRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { KunjunganService, Kunjungan, hariIni, latlng } from '../kunjungan.service';
@Component({ selector: 'app-tab3', templateUrl: 'tab3.page.html', styleUrls: ['tab3.page.scss'], standalone: false })
export class Tab3Page {
  private svc = inject(KunjunganService); private cdr = inject(ChangeDetectorRef); private router = inject(Router);
  private data: Kunjungan[] = []; key = ''; f: Kunjungan = this.kosong();
  constructor() { this.svc.watch(d => this.data = d); }
  kosong(): Kunjungan {
    return { name: '', alamat: '', kontak: '', tanggal: hariIni(), jam: '', prioritas: 'Normal', kategori: 'Pengantaran Barang',
      description: '', coordinates: '', status: 'Menunggu', urutan: Date.now() };
  }
  ionViewWillEnter() {
    const e = this.svc.editData;
    if (e) { this.f = { ...e }; this.key = e.key!; this.svc.editData = undefined; }
    if (this.svc.baru) { this.batal(); this.f.coordinates = this.svc.baru; this.svc.baru = ''; }
    if (this.svc.picked) { this.f.coordinates = this.svc.picked; this.svc.picked = ''; }
    this.cdr.detectChanges();
  }
  pilihPeta() { this.svc.pick = true; this.router.navigateByUrl('/tabs/maps'); }
  gps() {
    navigator.geolocation.getCurrentPosition(
      p => { this.f.coordinates = `${p.coords.latitude.toFixed(6)},${p.coords.longitude.toFixed(6)}`; this.cdr.detectChanges(); },
      () => alert('Lokasi tidak terbaca.'));
  }
  preset(t: string) { this.f.description = [this.f.description, t].filter(Boolean).join(', '); }
  duplikat() {
    this.f = { ...this.f, tanggal: hariIni(), jam: '', status: 'Menunggu', alasan: '', selesaiAt: '', urutan: Date.now() };
    this.key = ''; alert('Data disalin. Atur tanggal dan jam, lalu simpan.');
        this.f.foto = this.f.checkin = '';
  }
  batal() { this.f = this.kosong(); this.key = ''; }
  simpan() {
    if (!this.f.name || !latlng(this.f.coordinates)) { alert('Isi nama klien dan koordinat (lat,lng).'); return; }
    const bentrok = this.data.find(k => k.key !== this.key && this.f.jam && k.tanggal === this.f.tanggal && k.jam === this.f.jam);
    if (bentrok && !confirm(`Jam bentrok dengan ${bentrok.name}. Tetap simpan?`)) return;
    const { key, ...d } = this.f;
    let id = this.key;
    if (id) this.svc.update(id, d); else id = this.svc.add(d);
    this.svc.focusKey = id; this.batal(); this.router.navigateByUrl('/tabs/maps');
  }
}
