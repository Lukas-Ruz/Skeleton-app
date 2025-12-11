import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-biblioteca',
  templateUrl: './biblioteca.page.html',
  styleUrls: ['./biblioteca.page.scss'],
  standalone: false,
})
export class BibliotecaPage implements OnInit {
  news: any[] = [];

  constructor(private router: Router) {}

  async ngOnInit() {
    await this.loadNews();
  }

  async loadNews() {
    try {
      const resp = await fetch('https://jsonplaceholder.typicode.com/posts');
      if (!resp.ok) throw new Error(`Error: ${resp.status}`);
      this.news = await resp.json();
    } catch (e) {
      console.error('Error cargando noticias:', e);
    }
  }

  goToPublicar() {
    this.router.navigate(['/publicar']);
  }
}