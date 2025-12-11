import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { Router, NavigationEnd, RedirectCommand } from '@angular/router';
import { filter } from 'rxjs/operators';
import { Animation, AnimationController, MenuController, ToastController } from '@ionic/angular';

import { Authservice } from './services/authservice';
import { ProfileSqlite } from './services/profile-sqlite';

import { App as CapacitorApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false,
})
export class AppComponent implements OnInit{

  showTabs: boolean = true;
  private animation!: Animation;

  //datos mostrados en el menú
  userName = '';
  userEmail = '';
  photoUrl = '';

  // estado de autenticación para mostrar/ocultar UI
  isLoggedIn = false;

  constructor(
    private router: Router,
    private animationCtrl: AnimationController,

    // inyectar servicios de menú, toasts, auth y sqlite
    private menuCtrl: MenuController,
    private toastCtrl: ToastController,
    private auth: Authservice,
    private profileDb: ProfileSqlite
  ) {

    // Tabs para la aplicación completa
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        console.log('NavigationEnd - URL:', event.url);

        // Actualiza estado de sesión en cada navegación
        this.isLoggedIn = this.auth.isAuthenticated();
        this.menuCtrl.enable(this.isLoggedIn);

        this.updateShowTabs(event.url);
      });
  }

  // Animacion
  @ViewChild('persiana', { read: ElementRef }) persiana!: ElementRef<HTMLImageElement>;

  ngAfterViewInit() {
    this.animation = this.animationCtrl
      .create()
      .addElement(this.persiana.nativeElement)
      .duration(1200)  // Duración en ms
      .iterations(1)
      .keyframes([
        { offset: 0, transform: 'translateY(-100%)', opacity: '1' },  // Inicio
        { offset: 0.5, transform: 'translateY(0)', opacity: '1' },     // Mitad
        { offset: 1, transform: 'translateY(-100%)', opacity: '1' }    // Fin
      ]);
  }

  // Usar tabs en todas las páginas
  ngOnInit() {
    console.log('ngOnInit - Initial URL:', this.router.url);

    // Inicializa estado de sesión al arrancar
    this.isLoggedIn = this.auth.isAuthenticated();
    this.menuCtrl.enable(this.isLoggedIn);

    this.updateShowTabs(this.router.url);
    console.log('App component initialized');

    //cargar datos del menú al iniciar
    this.refreshMenu();
  }

  private updateShowTabs(url: string) {
    // Oculta tabs si no hay sesión o si estás en rutas públicas
    const cleanUrl = url.split('?')[0];
    const publicRoutes = ['/', '/login', '/registrarusuario'];
    this.showTabs = this.isLoggedIn && !publicRoutes.includes(cleanUrl);
  }

  // Método para navegar a Biblioteca
  navBiblioteca() {
    this.router.navigate(['/biblioteca']);
    this.animation.play();
  }

  // Método para navegar a Registrar
  navRegistrar() {
    this.router.navigate(['/registrar']);
    this.animation.play();
  }

   // Método para navegar a Publicar
  navPublicar() {
    this.router.navigate(['/publicar']);
    this.animation.play();
  }

  // Método para navegar a Buscar
  navBuscar() {
    this.router.navigate(['/buscar']);
    this.animation.play();
  }

  // Método para navegar a Comunidad
  navComunidad() {
    this.router.navigate(['/comunidad']);
    this.animation.play();
  }

  //Lógica para el menú
  async refreshMenu() {
    try {
      const email = this.auth.getCurrentUserEmail?.() ?? null;
      this.userEmail = email || '';
      this.userName = '';
      this.photoUrl = '';

      if (!email) return;

      const profile = await this.profileDb.getProfileByEmail(email);
      if (profile) {
        this.userName = [profile.nombre, profile.apellido].filter(Boolean).join(' ') || email;
        this.photoUrl = profile.foto || '';
      } else {
        this.userName = email;
      }
    } catch (e) {
      console.error('Error cargando perfil en menú:', e);
    }
  }

  async closeMenu() {
    await this.menuCtrl.close();
  }

  async logout() {
    try {
      this.auth.logout();
      this.isLoggedIn = false;            
      await this.menuCtrl.enable(false);    
      await this.menuCtrl.close();

      await this.router.navigate(['/login']);
      const t = await this.toastCtrl.create({ message: 'Sesión cerrada', duration: 1500 });
      await t.present();

      // Oculta tabs tras logout
      this.updateShowTabs('/login');
    } catch (e) {
      console.error('Error al cerrar sesión:', e);
    }
  }

  async exitApp() {
    try {
      if (Capacitor.getPlatform() !== 'web') {
        CapacitorApp.exitApp();
      } else {
        const t = await this.toastCtrl.create({
          message: 'Salir solo está disponible en la app nativa',
          duration: 2000,
        });
        await t.present();
      }
    } catch (e) {
      console.error('Error al salir de la app:', e);
    }
  }
}