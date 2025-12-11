import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Lista } from '../models/lista.model';
import { BandasSqlite } from '../services/bandas-sqlite';
import { ToastController } from '@ionic/angular';

@Component({
  selector: 'app-registrar',
  templateUrl: './registrar.page.html',
  styleUrls: ['./registrar.page.scss'],
  standalone: false,
})
export class RegistrarPage {
  registroForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private bandasDb: BandasSqlite,
    private router: Router,
    private toastCtrl: ToastController
  ) {
    this.registroForm = this.fb.group({
      nombre: ['', Validators.required],
      fechaInicio: ['', Validators.required],
      descripcion: ['', Validators.required],
      integrantes: ['', Validators.required],
      estilo: ['', Validators.required],
    });
  }

  async onSubmit(): Promise<void> {
    if (this.registroForm.invalid) return;

    const formValue = this.registroForm.value;
    const lista: Omit<Lista, 'id'> = {
      nombre: formValue.nombre,
      fechaInicio: new Date(formValue.fechaInicio),
      descripcion: formValue.descripcion,
      integrantes: formValue.integrantes.split(',').map((i: string) => i.trim()),
      estilo: formValue.estilo,
    };

    try {
      const id = await this.bandasDb.addBand(lista);
      await this.presentToast(`Banda registrada con ID ${id}`, 'success');

      // Redirige a comunidad
      this.router.navigate(['/comunidad']);
    } catch (e) {
      console.error(e);
      await this.presentToast('Error al registrar la banda', 'danger');
    }
  }

  private async presentToast(message: string, color: 'success' | 'danger') {
    const t = await this.toastCtrl.create({ message, duration: 2000, color });
    await t.present();
  }
}