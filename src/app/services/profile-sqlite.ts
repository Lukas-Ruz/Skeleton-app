import { Injectable } from '@angular/core';
import { DbConnectionService } from './db-connection.service';
import { Profile } from '../models/profile.model';

@Injectable({ providedIn: 'root' })
export class ProfileSqlite {
  constructor(private dbConn: DbConnectionService) {}

  private toISO(date: Date | string): string {
    return (date instanceof Date ? date : new Date(date)).toISOString();
  }

  async upsertProfile(p: Profile): Promise<void> {
    const db = await this.dbConn.getDb();
    const sql = `
      INSERT INTO profiles (email, nombre, apellido, fechaNacimiento, ciudad, foto)
      VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(email) DO UPDATE SET
        nombre=excluded.nombre,
        apellido=excluded.apellido,
        fechaNacimiento=excluded.fechaNacimiento,
        ciudad=excluded.ciudad,
        foto=excluded.foto
    `;
    await db.run(sql, [
      p.email,
      p.nombre,
      p.apellido,
      this.toISO(p.fechaNacimiento),
      p.ciudad,
      p.foto ?? null,
    ]);
  }

  async getProfileByEmail(email: string): Promise<Profile | null> {
    const db = await this.dbConn.getDb();
    const res = await db.query('SELECT * FROM profiles WHERE email = ?', [email]);
    const r = (res.values ?? [])[0];
    if (!r) return null;
    return {
      id: r.id,
      email: r.email,
      nombre: r.nombre,
      apellido: r.apellido,
      fechaNacimiento: new Date(r.fechaNacimiento),
      ciudad: r.ciudad,
      foto: r.foto || undefined,
    };
  }

  async updatePhoto(email: string, fotoDataUrl: string): Promise<void> {
    const db = await this.dbConn.getDb();
    await db.run('UPDATE profiles SET foto = ? WHERE email = ?', [fotoDataUrl, email]);
  }

  async updateCity(email: string, ciudad: string): Promise<void> {
    const db = await this.dbConn.getDb();
    await db.run('UPDATE profiles SET ciudad = ? WHERE email = ?', [ciudad, email]);
  }
}