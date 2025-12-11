import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastController } from '@ionic/angular';

@Component({
  selector: 'app-publicar',
  templateUrl: './publicar.page.html',
  styleUrls: ['./publicar.page.scss'],
  standalone: false,
})
export class PublicarPage {
  form: FormGroup;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private toastCtrl: ToastController
  ) {
    this.form = this.fb.group({
      title: ['', Validators.required],
      body: ['', Validators.required],
    });
  }

  async onSubmit() {
    if (this.form.invalid) return;

    const { title, body } = this.form.value;
    try {
      const resp = await fetch('https://jsonplaceholder.typicode.com/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, body, userId: 1 }),
      });
      if (!resp.ok) throw new Error(`Error: ${resp.status}`);
      const newNews = await resp.json();

      await this.presentToast('Noticia publicada (simulada)', 'success');
      this.router.navigate(['/biblioteca']); // Navega a biblioteca para ver
    } catch (e) {
      console.error(e);
      await this.presentToast('Error publicando noticia', 'danger');
    }
  }

  private async presentToast(message: string, color: 'success' | 'danger') {
    const t = await this.toastCtrl.create({ message, duration: 2000, color });
    await t.present();
  }
}