import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { CapacitorSQLite, SQLiteConnection, SQLiteDBConnection } from '@capacitor-community/sqlite';

@Injectable({ providedIn: 'root' })
export class DbConnectionService {
  private sqlite = new SQLiteConnection(CapacitorSQLite);
  private db?: SQLiteDBConnection;
  private readonly dbName = 'appdb';
  private initPromise?: Promise<SQLiteDBConnection>;
  private schemaInitialized = false;

  async getDb(): Promise<SQLiteDBConnection> {
    if (this.db) return this.db;
    if (this.initPromise) return this.initPromise;

    this.initPromise = this.init();
    this.db = await this.initPromise;
    this.initPromise = undefined;
    return this.db!;
  }

  private async init(): Promise<SQLiteDBConnection> {
    if (Capacitor.getPlatform() === 'web') {
      await customElements.whenDefined('jeep-sqlite');
      if ((CapacitorSQLite as any).initWebStore) {
        await (CapacitorSQLite as any).initWebStore();
      } else if ((CapacitorSQLite as any).createWebStore) {
        await (CapacitorSQLite as any).createWebStore();
      }
    }

    await this.sqlite.checkConnectionsConsistency();
    const isConn = (await this.sqlite.isConnection(this.dbName, false)).result;

    const db = isConn
      ? await this.sqlite.retrieveConnection(this.dbName, false)
      : await this.sqlite.createConnection(this.dbName, false, 'no-encryption', 1, false);

    if (!(await db.isDBOpen()).result) {
      await db.open();
    }

    // Inicializa esquema una sola vez
    if (!this.schemaInitialized) {
      await db.execute(`
        CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          nombre TEXT NOT NULL,
          email TEXT NOT NULL UNIQUE,
          password TEXT NOT NULL,
          createdAt TEXT NOT NULL DEFAULT (datetime('now'))
        );
      `);
      await db.execute(`
        CREATE TABLE IF NOT EXISTS profiles (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          email TEXT UNIQUE NOT NULL,
          nombre TEXT NOT NULL,
          apellido TEXT NOT NULL,
          fechaNacimiento TEXT NOT NULL,
          ciudad TEXT NOT NULL,
          foto TEXT
        );
      `);
      await db.execute(`
        CREATE TABLE IF NOT EXISTS bandas (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          nombre TEXT NOT NULL,
          fechaInicio TEXT NOT NULL,
          descripcion TEXT NOT NULL,
          integrantes TEXT NOT NULL,
          estilo TEXT NOT NULL
        );
      `);
      this.schemaInitialized = true;
    }

    return db;
  }
}