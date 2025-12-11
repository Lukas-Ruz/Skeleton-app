import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ToastController, AlertController } from '@ionic/angular';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Authservice } from '../services/authservice';
import { ProfileSqlite } from '../services/profile-sqlite';
import { Profile } from '../models/profile.model';
import { environment } from '../../environments/environment';

type ToastColor = 'success' | 'warning' | 'danger' | 'medium';

@Component({
  selector: 'app-perfil',
  templateUrl: './perfil.page.html',
  styleUrls: ['./perfil.page.scss'],
  standalone: false,
})
export class PerfilPage implements OnInit {
  form: FormGroup;
  email = '';
  fotoPreview?: string;

  isSaving = false;

  constructor(
    private fb: FormBuilder,
    private profileDb: ProfileSqlite,
    private auth: Authservice,
    private toastCtrl: ToastController,
    private alertCtrl: AlertController,
  ) {
    this.form = this.fb.group({
      nombre: ['', Validators.required],
      apellido: ['', Validators.required],
      fechaNacimiento: ['', Validators.required], // yyyy-MM-dd
      ciudad: ['', Validators.required],
    });
  }

  async ngOnInit() {
    this.email = this.auth.getCurrentUserEmail() || '';
    if (!this.email) {
      await this.presentAlert('No hay usuario logueado', 'Inicia sesión para ver/editar tu perfil.');
      return;
    }
    await this.loadProfile();

  }

  private async loadProfile(): Promise<void> {
    try {
      const p = await this.profileDb.getProfileByEmail(this.email);
      if (p) {
        this.form.patchValue({
          nombre: p.nombre,
          apellido: p.apellido,
          fechaNacimiento: p.fechaNacimiento.toISOString().substring(0, 10),
          ciudad: p.ciudad,
        });
        this.fotoPreview = p.foto;
      }
    } catch (e) {
      console.error(e);
      this.presentToast('Error cargando el perfil', 'danger');
    }
  }

  async guardar(): Promise<void> {
    if (!this.email) return;
    if (this.form.invalid || this.isSaving) {
      this.presentToast('Completa todos los campos', 'warning');
      return;
    }

    this.isSaving = true;
    const v = this.form.value;
    const profile: Profile = {
      email: this.email,
      nombre: v.nombre,
      apellido: v.apellido,
      fechaNacimiento: new Date(v.fechaNacimiento),
      ciudad: v.ciudad,
      foto: this.fotoPreview,
    };

    try {
      await this.profileDb.upsertProfile(profile);
      this.presentToast('Perfil guardado', 'success');
    } catch (e) {
      console.error(e);
      this.presentToast('Error al guardar el perfil', 'danger');
    } finally {
      this.isSaving = false;
    }
  }

  async tomarFoto(): Promise<void> {
    await this.pickPhoto(CameraSource.Camera);
  }

  async elegirDeGaleria(): Promise<void> {
    await this.pickPhoto(CameraSource.Photos);
  }

  private async pickPhoto(source: CameraSource): Promise<void> {
    if (!this.email) return;
    try {
      const photo = await Camera.getPhoto({
        source,
        quality: 80,
        resultType: CameraResultType.DataUrl,
        correctOrientation: true,
        allowEditing: false,
      });

      if (photo?.dataUrl) {
        this.fotoPreview = photo.dataUrl;
        await this.profileDb.updatePhoto(this.email, photo.dataUrl);
        this.presentToast('Foto de perfil actualizada', 'success');
      }
    } catch (e: any) {
      if (e?.message) console.debug('Camera cancelled or error:', e.message);
    }
  }

  limpiarFoto(): void {
    this.fotoPreview = undefined;
    if (this.email) {
      this.profileDb.updatePhoto(this.email, '');
    }
  }

  private async presentToast(message: string, color: ToastColor = 'medium') {
    const t = await this.toastCtrl.create({ message, duration: 2200, color });
    await t.present();
  }

  private async presentAlert(header: string, message: string) {
    const alert = await this.alertCtrl.create({ header, message, buttons: ['OK'] });
    await alert.present();
  }
}
