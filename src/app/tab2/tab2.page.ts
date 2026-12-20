import { Component, ChangeDetectorRef, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { KunjunganService, Kunjungan, hariIni, WARNA } from '../kunjungan.service';
@Component({ selector: 'app-tab2', templateUrl: 'tab2.page.html', styleUrls: ['tab2.page.scss'], standalone: false })
export class Tab2Page implements OnInit {
  svc = inject(KunjunganService); private cdr = inject(ChangeDetectorRef); private router = inject(Router);
  data: Kunjungan[] = []; tanggal = hariIni(); cari = ''; filter = 'Semua'; warna = WARNA;
  ngOnInit() { this.svc.watch(d => { this.data = d; this.cdr.detectChanges(); }); }
    ionViewWillEnter() {
    const f = this.svc.filterAwal, a = this.svc.aksi;
    this.svc.filterAwal = ''; this.svc.aksi = '';
    if (f) { this.filter = f; this.tanggal = hariIni(); this.cari = ''; }
    if (a) { a === 'urut' ? this.svc.urutkan(this.list) : this.csv(); }
    this.cdr.detectChanges();
  }
  get list() {
    return this.data.filter(k => k.tanggal === this.tanggal && (this.filter === 'Semua' || k.status === this.filter)
      && `${k.name} ${k.alamat}`.toLowerCase().includes(this.cari.toLowerCase()));
  }
  today() { this.tanggal = hariIni(); }
  reorder(e: any) { e.detail.complete(this.list).forEach((k: Kunjungan, i: number) => this.svc.update(k.key!, { urutan: i })); }
  jadwalUlang(k: Kunjungan) {
    this.svc.tanya('Tanggal baru', 'date', v => { if (v) this.svc.update(k.key!, { tanggal: v, status: 'Menunggu' }); });
  }
  peta(k: Kunjungan) { this.svc.focusKey = k.key!; this.router.navigateByUrl('/tabs/maps'); }
  wa(k: Kunjungan) { return 'https://wa.me/' + k.kontak.replace(/\D/g, '').replace(/^0/, '62'); }
  private baris() {
    return this.data.filter(k => k.tanggal === this.tanggal)
      .map(k => [k.name, k.jam, k.status, [k.alasan, k.description].filter(Boolean).join('; '), k.coordinates]);
  }
  async salin() {
    await navigator.clipboard.writeText(`Rekap ${this.tanggal}\n` + this.baris().map((b, i) => `${i + 1}. ${b.join(' | ')}`).join('\n'));
    alert('Rekap disalin.');
  }
  csv() {
    const sel = (v: any) => `"${String(v ?? '').replace(/^([=+@]|-(?!\d))/, "'$1").replace(/"/g, '""')}"`;
    const isi = [['Nama', 'Jam', 'Status', 'Catatan', 'Koordinat'], ...this.baris()].map(b => b.map(sel).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff' + isi], { type: 'text/csv' }));
    a.download = `rekap-${this.tanggal}.csv`; a.click(); URL.revokeObjectURL(a.href);
  }
}
