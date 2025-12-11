import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class NewsService {
  private baseUrl = 'https://jsonplaceholder.typicode.com';

  // Obtener lista de "noticias" (posts)
  async getNews(): Promise<any[]> {
    const resp = await fetch(`${this.baseUrl}/posts`);
    if (!resp.ok) throw new Error(`Error: ${resp.status}`);
    return await resp.json();
  }

  // "Crear" una noticia (POST simulado)
  async createNews(title: string, body: string, userId: number = 1): Promise<any> {
    const resp = await fetch(`${this.baseUrl}/posts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, body, userId }),
    });
    if (!resp.ok) throw new Error(`Error: ${resp.status}`);
    return await resp.json(); // Devuelve el post creado (fake)
  }
}