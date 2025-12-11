export interface Lista {
  id?: number;             // ID autoincrement (SQLite)
  nombre: string;
  fechaInicio: Date;       // En DB se guarda como TEXT (ISO)
  descripcion: string;
  integrantes: string[];   // En DB se guarda como TEXT (JSON)
  estilo: string;
}