import { Component, ChangeDetectorRef, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { KunjunganService, hariIni } from '../kunjungan.service';
@Component({ selector: 'app-home', templateUrl: 'home.page.html', styleUrls: ['home.page.scss'], standalone: false })
export class HomePage implements OnInit {
  svc = inject(KunjunganService); private cdr = inject(ChangeDetectorRef); private router = inject(Router);
  total = 0; selesai = 0;
  private ke(url: string, filter = 'Semua', aksi = '') { this.svc.filterAwal = filter; this.svc.aksi = aksi; this.router.navigateByUrl(url); }
  menu = [
    { nama: 'Kunjungan Hari Ini', ikon: 'list', aksi: () => this.ke('/tabs/tab2') },
    { nama: 'Kunjungan Baru', ikon: 'add-circle', aksi: () => this.ke('/tabs/tab3') },
    { nama: 'Peta Rute', ikon: 'map', aksi: () => this.ke('/tabs/maps') },
    { nama: 'Urutkan Rute', ikon: 'swap-vertical', aksi: () => this.ke('/tabs/tab2', 'Semua', 'urut') },
    { nama: 'Kendala', ikon: 'alert-circle', aksi: () => this.ke('/tabs/tab2', 'Kendala') },
    { nama: 'Selesai', ikon: 'checkmark-circle', aksi: () => this.ke('/tabs/tab2', 'Selesai') },
    { nama: 'Rekap CSV', ikon: 'document-text', aksi: () => this.ke('/tabs/tab2', 'Semua', 'csv') },
    { nama: 'Tambah via Peta', ikon: 'locate', aksi: () => { this.svc.pick = true; this.router.navigateByUrl('/tabs/maps'); } },
    { nama: 'Profil Petugas', ikon: 'person-circle', aksi: () => this.ke('/tabs/tab1') },
  ];
  ngOnInit() {
    this.svc.watch(d => {
      const h = d.filter(k => k.tanggal === hariIni());
      this.total = h.length; this.selesai = h.filter(k => k.status === 'Selesai').length; this.cdr.detectChanges();
    });
  }
  get aktif() { try { const s = JSON.parse(localStorage.getItem('shift2') || '{}'); return s.mulai > 0 && !s.akhir; } catch { return false; } }
}
