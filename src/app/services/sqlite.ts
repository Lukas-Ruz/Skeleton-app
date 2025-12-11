import { Injectable } from '@angular/core';
import { DbConnectionService } from './db-connection.service';

@Injectable({ providedIn: 'root' })
export class Sqlite {
  constructor(private dbConn: DbConnectionService) {}

  async addUser(nombre: string, email: string, password: string): Promise<number> {
    const db = await this.dbConn.getDb();
    const sql = `INSERT INTO users (nombre, email, password) VALUES (?, ?, ?)`;
    const res = await db.run(sql, [nombre, email.toLowerCase().trim(), password]);
    const id = res.changes?.lastId ?? 0;
    if (!id) throw new Error('No se insertó el usuario');
    return id;
  }

  async userExists(email: string): Promise<boolean> {
    const db = await this.dbConn.getDb();
    const res = await db.query(`SELECT 1 FROM users WHERE email = ? LIMIT 1`, [email.toLowerCase().trim()]);
    return (res.values ?? []).length > 0;
  }

  async getUserByEmail(email: string): Promise<{ id: number; nombre: string; email: string } | null> {
    const db = await this.dbConn.getDb();
    const res = await db.query(`SELECT id, nombre, email FROM users WHERE email = ?`, [email.toLowerCase().trim()]);
    const row = (res.values ?? [])[0];
    return row ? { id: row.id, nombre: row.nombre, email: row.email } : null;
  }

  async getUserByEmailWithPassword(email: string): Promise<{ id: number; nombre: string; email: string; password: string } | null> {
    const db = await this.dbConn.getDb();
    const res = await db.query(
      `SELECT id, nombre, email, password FROM users WHERE email = ? LIMIT 1`,
      [email.toLowerCase().trim()]
    );
    const row = (res.values ?? [])[0];
    return row ? { id: row.id, nombre: row.nombre, email: row.email, password: row.password } : null;
  }
}