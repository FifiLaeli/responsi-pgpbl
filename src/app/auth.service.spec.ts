import { Injectable } from '@angular/core';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut
} from 'firebase/auth';

import { auth } from './firebase';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  // LOGIN
  login(email: string, password: string) {
    return signInWithEmailAndPassword(auth, email, password);
  }

  // REGISTER
  register(email: string, password: string) {
    return createUserWithEmailAndPassword(auth, email, password);
  }

  // LOGOUT
  logout() {
    return signOut(auth);
  }
}
