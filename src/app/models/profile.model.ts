export interface Profile {
  id?: number;                 // autoincrement
  email: string;               
  nombre: string;
  apellido: string;
  fechaNacimiento: Date;       // se guarda como TEXT (ISO) en DB
  ciudad: string;
  foto?: string;               // data URL o file URI 
}