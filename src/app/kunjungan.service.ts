import { Injectable, inject } from '@angular/core';
import { ActionSheetController, AlertController } from '@ionic/angular/lazy';
import { ref, push, update, remove, onValue } from 'firebase/database';
import { onAuthStateChanged } from 'firebase/auth';
import * as L from 'leaflet';
import { auth, database } from './firebase';
export type Status = 'Menunggu' | 'Selesai' | 'Kendala';
export interface Kunjungan {
  key?: string; name: string; alamat: string; kontak: string; tanggal: string; jam: string;
  prioritas: 'Normal' | 'Urgent'; kategori: string; description: string; coordinates: string;
  status: Status; urutan: number; createdAt?: number | string; selesaiAt?: string; alasan?: string;
  foto?: string; checkin?: string;
}
export const RADIUS = 100; // meter
export const hariIni = () => new Date().toLocaleDateString('sv');
export const WARNA: Record<Status, string> = { Menunggu: '#a4161a', Selesai: '#e8a5a8', Kendala: '#5a0d10' };
export const latlng = (s: any): [number, number] | null => {
  const p = (typeof s === 'string' ? s.split(',') : [s?.lat, s?.lng]).map((v: any) => parseFloat(v));
  return p.length === 2 && p.every(v => !isNaN(v)) ? [p[0], p[1]] : null;
};
const posisi = () => new Promise<L.LatLng>((ok, gagal) => navigator.geolocation.getCurrentPosition(
  p => ok(L.latLng(p.coords.latitude, p.coords.longitude)), gagal, { enableHighAccuracy: true, timeout: 10000 }));
@Injectable({ providedIn: 'root' })
export class KunjunganService {
  private sheet = inject(ActionSheetController); private alert = inject(AlertController);
  focusKey = ''; pick = false; picked = ''; baru = ''; editData?: Kunjungan; online = false; tertunda = 0;  filterAwal = ''; aksi = '';
  get sinkron() { return !this.online ? 'Offline (data cadangan lokal)' : this.tertunda ? 'Menyimpan...' : 'Tersimpan di cloud'; }
  watch(cb: (d: Kunjungan[]) => void) {
    let data: Kunjungan[] = JSON.parse(localStorage.getItem('cadangan') || '[]');
    let stop = () => {};
    cb(data);
    onValue(ref(database, '.info/connected'), s => { this.online = !!s.val(); cb(data); });
    onAuthStateChanged(auth, () => {
      stop();
      stop = onValue(ref(database, 'points'), s => {
        data = Object.entries<any>(s.val() || {}).map(([key, v]) => {
          const d = new Date(v.createdAt || Date.now());
          return { alamat: '', kontak: '', jam: '', prioritas: 'Normal', kategori: 'Pengantaran Barang', description: '',
            status: 'Menunggu', urutan: d.getTime(), tanggal: d.toLocaleDateString('sv'), ...v, key } as Kunjungan;
        }).sort((a, b) => a.urutan - b.urutan);
        localStorage.setItem('cadangan', JSON.stringify(data.map(k => ({ ...k, foto: '' }))));
        cb(data);
      }, err => console.error(err.message));
    });
  }
  private kirim(p: PromiseLike<unknown>) {
    this.tertunda++;
    p.then(() => this.tertunda--, e => { this.tertunda--; window.alert('Gagal menyimpan: ' + e.message); });
  }
  add(k: Kunjungan) { const r = push(ref(database, 'points'), { ...k, createdAt: Date.now() }); this.kirim(r); return r.key!; }
  update(key: string, d: Partial<Kunjungan>) { this.kirim(update(ref(database, 'points/' + key), d)); }
  remove(key: string) { if (confirm('Hapus kunjungan ini?')) this.kirim(remove(ref(database, 'points/' + key))); }
  async pilihStatus(k: Kunjungan) {
    const a = await this.sheet.create({ header: 'Ubah status', buttons: (['Menunggu', 'Selesai', 'Kendala'] as Status[])
      .map(s => ({ text: s, handler: () => { this.ubahStatus(k, s); } })) });
    await a.present();
  }
  async ubahStatus(k: Kunjungan, status: Status) {
    let checkin = '';
    if (status === 'Selesai') {
      const tujuan = latlng(k.coordinates);
      try {
        const p = await posisi();
        const jarak = tujuan ? p.distanceTo(tujuan) : Infinity;
        if (jarak > RADIUS) return window.alert(`Check-in ditolak. Jarak Anda ${Math.round(jarak)} m, maksimal ${RADIUS} m.`);
        checkin = `${p.lat.toFixed(6)},${p.lng.toFixed(6)}`;
      } catch { return window.alert('Lokasi tidak terbaca, check-in gagal.'); }
    }
    const set = (alasan: string) => this.update(k.key!, { status, alasan, checkin, selesaiAt: status === 'Menunggu' ? '' : new Date().toISOString() });
    const catatan = () => this.tanya(status === 'Selesai' ? 'Catatan hasil' : 'Catatan kendala', 'text', set);
    if (status === 'Menunggu') return set('');
    if (status === 'Selesai') return catatan();
    const a = await this.sheet.create({ header: 'Alasan kendala', buttons: [
      ...['Alamat tidak ditemukan', 'Klien tutup', 'Jadwal ulang'].map(t => ({ text: t, handler: () => { set(t); } })),
      { text: 'Catatan bebas', handler: () => { catatan(); } }, { text: 'Batal', role: 'cancel' }] });
    await a.present();
  }
  async urutkan(list: Kunjungan[]) {
    let asal: L.LatLng;
    try { asal = await posisi(); } catch { return window.alert('Lokasi tidak terbaca.'); }
    const hasil = list.filter(k => k.status !== 'Menunggu');
    for (const prioritas of ['Urgent', 'Normal']) {
      const sisa = list.filter(k => k.status === 'Menunggu' && k.prioritas === prioritas);
      const jarak = (k: Kunjungan) => { const p = latlng(k.coordinates); return p ? asal.distanceTo(p) : 1e12; };
      while (sisa.length) {
        sisa.sort((a, b) => jarak(a) - jarak(b));
        const k = sisa.shift()!; hasil.push(k);
        const p = latlng(k.coordinates); if (p) asal = L.latLng(p);
      }
    }
    hasil.forEach((k, i) => this.update(k.key!, { urutan: i }));
  }
  foto(k: Kunjungan) {
    const input = Object.assign(document.createElement('input'), { type: 'file', accept: 'image/*' });
    input.setAttribute('capture', 'environment');
    input.onchange = async () => {
      const file = input.files?.[0]; if (!file) return;
      const img = await createImageBitmap(file);
      const s = Math.min(1, 800 / Math.max(img.width, img.height));
      const c = Object.assign(document.createElement('canvas'), { width: img.width * s, height: img.height * s });
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
      this.update(k.key!, { foto: c.toDataURL('image/jpeg', 0.6) });
    };
    input.click();
  }
  async tanya(header: string, type: 'text' | 'date', ok: (v: string) => void) {
    const a = await this.alert.create({ header, inputs: [{ name: 'v', type }],
      buttons: ['Batal', { text: 'Simpan', handler: d => ok(d.v || '') }] });
    await a.present();
  }
}
