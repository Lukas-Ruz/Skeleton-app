  import { Component } from '@angular/core';
  import { BandasSqlite } from '../services/bandas-sqlite';
  import { Lista } from '../models/lista.model';

  @Component({
    selector: 'app-buscar',
    templateUrl: './buscar.page.html',
    styleUrls: ['./buscar.page.scss'],
    standalone: false,
  })
  export class BuscarPage {
    idText = '';
    nameText = '';
    resultado: Lista | null = null;
    resultados: Lista[] = []; // Para búsquedas por nombre
    notFound = false;
    isSearchingById = true; // Flag para determinar tipo de búsqueda

    constructor(private bandasDb: BandasSqlite) {}

    async buscar() {
      this.notFound = false;
      this.resultado = null;
      this.resultados = [];

      if (this.isSearchingById) {
        // Búsqueda por ID
        const id = Number(this.idText);
        if (!id || isNaN(id)) return;

        const band = await this.bandasDb.getBandById(id);
        if (band) {
          this.resultado = band;
        } else {
          this.notFound = true;
        }
      } else {
        // Búsqueda por nombre
        if (!this.nameText.trim()) return;

        const bands = await this.bandasDb.getBandsByName(this.nameText.trim());
        if (bands.length > 0) {
          this.resultados = bands;
        } else {
          this.notFound = true;
        }
      }
    }

    toggleSearchType() {
      this.isSearchingById = !this.isSearchingById;
      this.idText = '';
      this.nameText = '';
      this.resultado = null;
      this.resultados = [];
      this.notFound = false;
    }
  }
  