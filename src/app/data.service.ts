import { Injectable } from '@angular/core';
import { ref, push, remove, get, update } from 'firebase/database';
import { database } from './firebase';

@Injectable({
  providedIn: 'root'
})
export class DataService {

  // Menyimpan titik baru
  savePoint(point: {
    name: string,
    coordinates: string,
    description: string,
    createdAt: number
  }) {
    const pointsRef = ref(database, 'points');
    return push(pointsRef, point);
  }

  // Mengubah titik
  updatePoint(
    key: string,
    point: { name: string, coordinates: string, description?: string }
  ) {
    const pointRef = ref(database, `points/${key}`);
    return update(pointRef, point);
  }

  deletePoint(key: string) {
    const pointRef = ref(database, `points/${key}`);
    return remove(pointRef);
  }

  getPoints() {
    const pointsRef = ref(database, 'points');
    return get(pointsRef);
  }

  getPoint(key: string) {
    const pointRef = ref(database, `points/${key}`);
    return get(pointRef).then(snapshot => snapshot.val());
  }
}
