// src/app/services/authservice.ts
import { Injectable } from '@angular/core';
import { Preferences } from '@capacitor/preferences';

const KEY_CURRENT_EMAIL = 'current_email';

@Injectable({ providedIn: 'root' })
export class Authservice {
  private isLoggedIn = false;
  private currentUser: { email: string } | null = null;

  async init(): Promise<void> {
    const { value } = await Preferences.get({ key: KEY_CURRENT_EMAIL });
    if (value) {
      this.isLoggedIn = true;
      this.currentUser = { email: value };
    }
  }

  async login(email: string) {
    this.isLoggedIn = true;
    this.currentUser = { email };
    await Preferences.set({ key: KEY_CURRENT_EMAIL, value: email });
  }

  async logout() {
    this.isLoggedIn = false;
    this.currentUser = null;
    await Preferences.remove({ key: KEY_CURRENT_EMAIL });
  }

  isAuthenticated(): boolean {
    return this.isLoggedIn;
  }

  getCurrentUserEmail(): string | null {
    return this.currentUser?.email ?? null;
  }

  getCurrentUser(): { email: string } | null {
    return this.currentUser;
  }
}
