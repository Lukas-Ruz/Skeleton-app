import { Component, ElementRef, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController, Animation, AnimationController } from '@ionic/angular';
import { Sqlite } from '../services/sqlite';
import { Authservice } from '../services/authservice';
// Opcional si usas contraseñas hasheadas:
// import * as bcrypt from 'bcryptjs';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: false,
})
export class LoginPage {
  email: string = '';
  password: string = '';
  private animation!: Animation;
  isSubmitting = false;

  constructor(
    private alertcontroller: AlertController,
    private router: Router,
    private animationCtrl: AnimationController,
    private sqliteService: Sqlite,
    private authService: Authservice
  ) {}

  @ViewChild('guitarra', { read: ElementRef }) guitarra!: ElementRef<HTMLImageElement>;

  ngAfterViewInit() {
    this.animation = this.animationCtrl
      .create()
      .addElement(this.guitarra.nativeElement)
      .duration(3000)
      .iterations(Infinity)
      .keyframes([
        { offset: 0, transform: 'rotate(0deg)' },
        { offset: 1, transform: 'rotate(360deg)' },
      ]);
    this.animation.play();
  }

  // Mensaje error
  async mostrarAlerta(mensaje: string) {
    const alert = await this.alertcontroller.create({
      header: 'ERROR',
      message: mensaje,
      buttons: ['OK'],
    });
    await alert.present();
  }

  // Validar Email
  validarEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  async login() {
    if (this.isSubmitting) return;

    // Validaciones básicas
    if (!this.email) return this.mostrarAlerta('El campo de correo no puede estar vacío.');
    if (!this.validarEmail(this.email)) return this.mostrarAlerta('El formato del correo es inválido.');
    if (!this.password) return this.mostrarAlerta('El campo de contraseña no puede estar vacío.');
    if (this.password.length < 6) return this.mostrarAlerta('La contraseña debe tener mínimo 6 caracteres.');

    this.isSubmitting = true;
    try {
      const email = this.email.toLowerCase().trim();
      const user = await this.sqliteService.getUserByEmailWithPassword(email);

      if (!user) {
        await this.mostrarAlerta('Usuario no encontrado. Regístrate primero.');
        return;
      }

      const passwordOk = this.password === user.password;

      if (!passwordOk) {
        await this.mostrarAlerta('Contraseña incorrecta.');
        return;
      }

      // Login OK
      this.authService.login(user.email);

      // Navega a tu ruta
      this.router.navigate(['/biblioteca'], { state: { user: user.email } });
    } catch (e) {
      console.error(e);
      await this.mostrarAlerta('Ocurrió un error al iniciar sesión. Intenta nuevamente.');
    } finally {
      this.isSubmitting = false;
    }
  }
}