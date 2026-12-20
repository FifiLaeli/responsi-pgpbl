import { Component, ChangeDetectorRef, OnInit, inject } from '@angular/core';
import { KunjunganService, Kunjungan, hariIni } from '../kunjungan.service';
@Component({ selector: 'app-tab1', templateUrl: 'tab1.page.html', styleUrls: ['tab1.page.scss'], standalone: false })
export class Tab1Page implements OnInit {
  svc = inject(KunjunganService); private cdr = inject(ChangeDetectorRef);
  hari: Kunjungan[] = []; edit = false;
  profil = this.load('profil', { wilayah: 'D.I. Yogyakarta', kendaraan: 'Motor', muatan: '', servis: '' });
  shift = this.load('shift2', { mulai: 0, akhir: 0 });
  private load(k: string, d: any) { return JSON.parse(localStorage.getItem(k) || 'null') ?? d; }
  ngOnInit() {
    this.svc.watch(d => { this.hari = d.filter(k => k.tanggal === hariIni()); this.cdr.detectChanges(); });
    setInterval(() => this.cdr.detectChanges(), 30000);
  }
  jumlah(s: string) { return this.hari.filter(k => k.status === s).length; }
  get online() { return this.shift.mulai > 0 && !this.shift.akhir; }
  get durasi() {
    const m = this.shift.mulai ? Math.floor(((this.shift.akhir || Date.now()) - this.shift.mulai) / 60000) : 0;
    return `${Math.floor(m / 60)} jam ${m % 60} menit`;
  }
  simpanShift() { localStorage.setItem('shift2', JSON.stringify(this.shift)); }
  mulai() { this.shift = { mulai: Date.now(), akhir: 0 }; this.simpanShift(); }
  tutup() {
    const kendala = this.hari.filter(k => k.status === 'Kendala').map(k => `- ${k.name}: ${k.alasan || '-'}`).join('\n');
    if (!confirm(`Tutup shift?\nDurasi: ${this.durasi}\nSelesai: ${this.jumlah('Selesai')}\nKendala: ${this.jumlah('Kendala')}\n${kendala}`)) return;
    this.shift.akhir = Date.now(); this.simpanShift();
  }
  reset() { this.shift = { mulai: 0, akhir: 0 }; this.simpanShift(); }
  simpanProfil() { localStorage.setItem('profil', JSON.stringify(this.profil)); this.edit = false; }
}
