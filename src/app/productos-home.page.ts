import { HttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { cardClass, statusClass } from '@tpi-demo/ui-kit';

interface Producto {
  readonly codigo: string;
  readonly nombre: string;
  readonly stock: number;
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main>
      <div class="header-actions">
        <div>
          <p class="eyebrow">Microfrontend Independiente · Equipo Productos (SSR)</p>
          <h1>Catálogo de Productos (PostgreSQL)</h1>
          <p class="subtitle">Esta pantalla vive en su propio repositorio y contenedor Docker (puerto 4000 de productos-ssr).</p>
        </div>
        <button type="button" class="btn-refresh" (click)="load()">
          🔄 Consultar API (/api/v1/productos)
        </button>
      </div>

      @if (loading()) {
        <div class="status-msg info">⏳ Consultando microservicio de productos...</div>
      }

      @if (error(); as err) {
        <div class="status-msg error">⚠️ {{ err }}</div>
      }

      @if (!loading() && productos().length === 0 && !error()) {
        <div class="status-msg empty">No hay productos disponibles. Iniciá sesión en el Shell para consultar la base de datos.</div>
      }

      <div class="table-container">
        <table>
          <thead>
            <tr>
              <th>Código</th>
              <th>Producto</th>
              <th style="text-align: right;">Stock Disponible</th>
            </tr>
          </thead>
          <tbody>
            @for (producto of productos(); track producto.codigo) {
              <tr [class]="cardClass">
                <td class="code-col">{{ producto.codigo }}</td>
                <td class="name-col">{{ producto.nombre }}</td>
                <td style="text-align: right;">
                  <span [class]="statusClass(producto.stock > 0 ? 'active' : 'pending')">
                    {{ producto.stock }} unidades
                  </span>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
      <a class="back" href="/">← Volver al Shell Principal</a>
    </main>
  `,
  styles: `
    main { margin: auto; max-inline-size: 55rem; padding: 3rem 2rem; }
    .header-actions { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1.5rem; gap: 1rem; flex-wrap: wrap; }
    .eyebrow { color: #be123c; font-size: .8rem; font-weight: 800; letter-spacing: .08em; text-transform: uppercase; margin-bottom: 0.25rem; }
    .subtitle { color: #475569; font-size: 0.9rem; margin-top: 0.25rem; }
    .btn-refresh { background-color: #e11d48; color: white; border: none; border-radius: 0.375rem; padding: 0.5rem 1rem; font-size: 0.875rem; font-weight: 600; cursor: pointer; transition: background-color 0.15s; }
    .btn-refresh:hover { background-color: #be123c; }
    .status-msg { padding: 0.75rem 1rem; border-radius: 0.375rem; margin-bottom: 1rem; font-size: 0.9rem; }
    .status-msg.info { background-color: #fff1f2; border: 1px solid #fecdd3; color: #9f1239; }
    .status-msg.error { background-color: #fef2f2; border: 1px solid #fecaca; color: #b91c1c; }
    .status-msg.empty { background-color: #f8fafc; border: 1px solid #e2e8f0; color: #64748b; }
    .table-container { background: white; border: 1px solid #fecdd3; border-radius: 0.5rem; overflow: hidden; box-shadow: 0 1px 2px rgba(0,0,0,0.05); }
    table { background: white; border-collapse: collapse; width: 100%; text-align: left; }
    th { background: #fff1f2; color: #9f1239; font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; padding: 0.75rem 1rem; border-bottom: 1px solid #fecdd3; }
    td { padding: 0.875rem 1rem; border-bottom: 1px solid #fff1f2; font-size: 0.9rem; }
    .code-col { font-family: monospace; font-weight: 700; color: #be123c; }
    .name-col { font-weight: 500; color: #1e293b; }
    .back { color: #9f1239; display: inline-block; margin-block-start: 1.5rem; font-weight: 600; text-decoration: none; }
    .back:hover { text-decoration: underline; }
  `,
})
export class ProductosHomePage implements OnInit {
  private readonly http = inject(HttpClient);
  protected readonly cardClass = cardClass;
  protected readonly statusClass = statusClass;
  readonly productos = signal<readonly Producto[]>([]);
  readonly loading = signal<boolean>(false);
  readonly error = signal<string | null>(null);

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.http.get<readonly Producto[]>('/api/v1/productos').subscribe({
      next: (data) => {
        this.productos.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set('No se pudieron obtener los productos. Asegurate de haber iniciado sesión con la cookie HttpOnly.');
        this.loading.set(false);
      },
    });
  }
}
