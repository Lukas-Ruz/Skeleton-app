import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Sqlite } from '../services/sqlite';
import { Authservice } from '../services/authservice';
import { ToastController } from '@ionic/angular';

@Component({
  selector: 'app-registro',
  templateUrl: './registrarusuario.page.html',
  styleUrls: ['./registrarusuario.page.scss'],
  standalone: false,
})
export class RegistrarusuarioPage {
  registroForm: FormGroup;
  isSubmitting = false;

  constructor(
    private fb: FormBuilder,
    private sqliteService: Sqlite,
    private authService: Authservice,
    private router: Router,
    private toastCtrl: ToastController
  ) {
    this.registroForm = this.fb.group({
      nombre: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
    });
  }

  async onSubmit() {
    if (this.registroForm.invalid || this.isSubmitting) return;

    this.isSubmitting = true;
    const { nombre, email, password } = this.registroForm.value;

    try {
      // Valida si el email ya existe
      const exists = await this.sqliteService.userExists(email);
      if (exists) {
        await this.presentToast('El email ya está registrado', 'danger');
        return;
      }

      // Inserta en SQLite
      await this.sqliteService.addUser(nombre, email, password);

      // Marca sesión iniciada
      this.authService.login(email);

      await this.presentToast('Usuario registrado', 'success');

      // Redirige a home (o a la ruta que prefieras)
      this.router.navigate(['/login']);
    } catch (e: any) {
      console.error(e);
      // Si viene de UNIQUE constraint
      if (String(e?.message || '').includes('UNIQUE')) {
        await this.presentToast('El email ya está registrado', 'danger');
      } else {
        await this.presentToast('Error al registrar', 'danger');
      }
    } finally {
      this.isSubmitting = false;
    }
  }

  private async presentToast(message: string, color: 'success' | 'danger') {
    const t = await this.toastCtrl.create({ message, duration: 2000, color });
    await t.present();
  }
}