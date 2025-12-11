import { Component } from '@angular/core';
import { BandasSqlite } from '../services/bandas-sqlite';
import { Lista } from '../models/lista.model';

@Component({
  selector: 'app-comunidad',
  templateUrl: './comunidad.page.html',
  styleUrls: ['./comunidad.page.scss'],
  standalone: false,
})
export class ComunidadPage {
  bandas: Lista[] = [];

  constructor(private bandasDb: BandasSqlite) {}

  async ionViewWillEnter() {
    this.bandas = await this.bandasDb.getAllBands();
  }
}