import { Injectable } from '@angular/core';
import { DbConnectionService } from './db-connection.service';
import { Lista } from '../models/lista.model';

@Injectable({ providedIn: 'root' })
export class BandasSqlite {
  constructor(private dbConn: DbConnectionService) {}

  // Crea un registro y devuelve el id
  async addBand(lista: Omit<Lista, 'id'>): Promise<number> {
    const db = await this.dbConn.getDb();
    const fechaISO =
      lista.fechaInicio instanceof Date ? lista.fechaInicio.toISOString() : new Date(lista.fechaInicio).toISOString();
    const integrantesStr = JSON.stringify(lista.integrantes);

    const sql = `INSERT INTO bandas (nombre, fechaInicio, descripcion, integrantes, estilo)
                 VALUES (?, ?, ?, ?, ?)`;
    const res = await db.run(sql, [
      lista.nombre,
      fechaISO,
      lista.descripcion,
      integrantesStr,
      lista.estilo,
    ]);

    const id = res.changes?.lastId ?? 0;
    return id;
  }

  async getBandById(id: number): Promise<Lista | null> {
    const db = await this.dbConn.getDb();
    const res = await db.query('SELECT * FROM bandas WHERE id = ?', [id]);
    const rows = res.values ?? [];
    if (!rows.length) return null;

    const row = rows[0];
    return {
      id: row.id,
      nombre: row.nombre,
      fechaInicio: new Date(row.fechaInicio),
      descripcion: row.descripcion,
      integrantes: JSON.parse(row.integrantes || '[]'),
      estilo: row.estilo,
    };
  }

  async getAllBands(): Promise<Lista[]> {
    const db = await this.dbConn.getDb();
    const res = await db.query('SELECT * FROM bandas ORDER BY id DESC');
    const rows = res.values ?? [];
    return rows.map((row: any) => ({
      id: row.id,
      nombre: row.nombre,
      fechaInicio: new Date(row.fechaInicio),
      descripcion: row.descripcion,
      integrantes: JSON.parse(row.integrantes || '[]'),
      estilo: row.estilo,
    }));
  }

  async deleteBand(id: number): Promise<void> {
    const db = await this.dbConn.getDb();
    await db.run('DELETE FROM bandas WHERE id = ?', [id]);
  }

  async getBandsByName(name: string): Promise<Lista[]> {
    const db = await this.dbConn.getDb();
    const res = await db.query(
      `SELECT * FROM bandas WHERE LOWER(nombre) LIKE LOWER(?) ORDER BY id DESC`,
      [`%${name}%`]
    );
    const rows = res.values ?? [];
    return rows.map((row: any) => ({
      id: row.id,
      nombre: row.nombre,
      fechaInicio: new Date(row.fechaInicio),
      descripcion: row.descripcion,
      integrantes: JSON.parse(row.integrantes || '[]'),
      estilo: row.estilo,
    }));
  }
  
}