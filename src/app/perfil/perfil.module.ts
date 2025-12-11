import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';

import { PerfilPage } from './perfil.page';
import { RouterModule } from '@angular/router';

@NgModule({
  declarations: [PerfilPage],
  imports: [
    CommonModule,
    IonicModule,
    ReactiveFormsModule,
    FormsModule,
    RouterModule.forChild([{ path: '', component: PerfilPage }]),
  ],
})
export class PerfilPageModule {}