import { HttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';

interface Producto {
  readonly codigo: string;
  readonly nombre: string;
  readonly stock: number;
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mfe-layout">
      <!-- NAVBAR COMPARTIDO -->
      <header class="tpi-navbar">
        <div class="nav-container">
          <div class="nav-left">
            <a href="/" class="brand-link">
              <span class="brand-badge">UTN TUP</span>
              <span class="brand-title">Microfrontends & Gateway</span>
            </a>
            <nav class="nav-links">
              <a href="/" class="nav-item">Dashboard (Shell)</a>
              <a href="/usuarios/" class="nav-item">Usuarios MFE</a>
              <a href="/productos/" class="nav-item active">Productos MFE</a>
            </nav>
          </div>

          <div class="nav-right">
            <div class="user-chip">
              <span class="status-dot"></span>
              <span class="user-email">docente@example.test</span>
            </div>
            <button type="button" class="btn-logout" (click)="logout()">
              Cerrar Sesión
            </button>
          </div>
        </div>
      </header>

      <!-- CONTENIDO MFE PRODUCTOS -->
      <main class="main-content">
        <div class="header-actions">
          <div>
            <div class="eyebrow">Microfrontend Independiente · Equipo Productos</div>
            <h2>Catálogo e Inventario de Productos</h2>
            <p class="subtitle">Datos consultados en tiempo real a <strong>ms-productos</strong> (PostgreSQL) a través del Backend API Gateway y el BFF.</p>
          </div>
          <button type="button" class="btn-refresh" (click)="load()">
            🔄 Consultar API (/api/v1/productos)
          </button>
        </div>

        @if (loading()) {
          <div class="status-box info">
            <span>⏳</span>
            <span>Consultando microservicio de productos mediante el Backend API Gateway...</span>
          </div>
        }

        @if (error(); as err) {
          <div class="status-box error">
            <span>⚠️</span>
            <span>{{ err }}</span>
          </div>
        }

        <div class="table-card">
          <table class="styled-table">
            <thead>
              <tr>
                <th>Código</th>
                <th>Nombre del Producto</th>
                <th style="text-align: right;">Estado de Inventario</th>
              </tr>
            </thead>
            <tbody>
              @for (producto of productos(); track producto.codigo) {
                <tr>
                  <td class="code-cell">
                    <span class="code-badge">{{ producto.codigo }}</span>
                  </td>
                  <td class="name-cell">
                    <strong>{{ producto.nombre }}</strong>
                    <span class="db-tag">Almacenado en products-db</span>
                  </td>
                  <td style="text-align: right;">
                    <span class="stock-badge" [class.in-stock]="producto.stock > 0" [class.out-stock]="producto.stock <= 0">
                      {{ producto.stock }} unidades disponibles
                    </span>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </main>
    </div>
  `,
  styles: `
    .mfe-layout { min-height: 100vh; background: #0b0f19; color: #f8fafc; font-family: system-ui, sans-serif; }
    .tpi-navbar { background: #111827; border-bottom: 1px solid #1f2937; position: sticky; top: 0; z-index: 50; }
    .nav-container { max-width: 80rem; margin: 0 auto; padding: 0 1.5rem; height: 4rem; display: flex; align-items: center; justify-content: space-between; }
    .nav-left { display: flex; align-items: center; gap: 2rem; }
    .brand-link { display: flex; align-items: center; gap: 0.75rem; text-decoration: none; color: #ffffff; font-weight: 700; font-size: 1.1rem; }
    .brand-badge { background: #e11d48; color: #ffffff; font-size: 0.7rem; font-weight: 800; padding: 0.2rem 0.5rem; border-radius: 0.375rem; text-transform: uppercase; }
    .nav-links { display: flex; gap: 0.5rem; }
    .nav-item { color: #9ca3af; text-decoration: none; font-size: 0.875rem; font-weight: 500; padding: 0.5rem 0.875rem; border-radius: 0.375rem; transition: all 0.15s; }
    .nav-item:hover { background: #1f2937; color: #ffffff; }
    .nav-item.active { background: #1e293b; color: #f43f5e; font-weight: 600; }
    .nav-right { display: flex; align-items: center; gap: 1rem; }
    .user-chip { display: flex; align-items: center; gap: 0.5rem; background: #1f2937; border: 1px solid #374151; padding: 0.375rem 0.75rem; border-radius: 9999px; font-size: 0.8rem; color: #e5e7eb; }
    .status-dot { width: 0.5rem; height: 0.5rem; border-radius: 9999px; background: #10b981; }
    .btn-logout { background: #ef4444; color: #ffffff; border: none; border-radius: 0.375rem; padding: 0.375rem 0.75rem; font-size: 0.8rem; font-weight: 600; cursor: pointer; }

    .main-content { max-width: 80rem; margin: 0 auto; padding: 2.5rem 1.5rem; }
    .header-actions { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 2rem; gap: 1.5rem; flex-wrap: wrap; }
    .eyebrow { color: #f43f5e; font-size: 0.8rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 0.25rem; }
    .header-actions h2 { font-size: 2rem; font-weight: 800; color: #ffffff; margin: 0 0 0.5rem 0; }
    .subtitle { color: #94a3b8; font-size: 0.95rem; margin: 0; max-width: 45rem; line-height: 1.5; }
    .btn-refresh { background: #e11d48; color: white; border: none; border-radius: 0.5rem; padding: 0.65rem 1.25rem; font-size: 0.9rem; font-weight: 600; cursor: pointer; transition: background 0.15s; }
    .btn-refresh:hover { background: #be123c; }

    .status-box { display: flex; align-items: center; gap: 0.75rem; padding: 0.875rem 1.25rem; border-radius: 0.5rem; margin-bottom: 1.5rem; font-size: 0.9rem; }
    .status-box.info { background: #4c0519; border: 1px solid #9f1239; color: #ffe4e6; }
    .status-box.error { background: #450a0a; border: 1px solid #991b1b; color: #fecaca; }

    .table-card { background: #1e293b; border: 1px solid #334155; border-radius: 0.75rem; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.3); }
    .styled-table { width: 100%; border-collapse: collapse; text-align: left; }
    th { background: #0f172a; color: #94a3b8; font-size: 0.8rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; padding: 1rem 1.5rem; border-bottom: 1px solid #334155; }
    td { padding: 1.25rem 1.5rem; border-bottom: 1px solid #334155; font-size: 0.95rem; }
    tr:last-child td { border-bottom: none; }
    .code-badge { font-family: monospace; background: #0f172a; border: 1px solid #334155; color: #f43f5e; padding: 0.25rem 0.5rem; border-radius: 0.375rem; font-weight: 700; }
    .name-cell { display: flex; flex-direction: column; gap: 0.25rem; }
    .db-tag { font-size: 0.75rem; color: #64748b; }
    .stock-badge { display: inline-block; padding: 0.35rem 0.75rem; border-radius: 9999px; font-size: 0.8rem; font-weight: 600; }
    .stock-badge.in-stock { background: #064e3b; border: 1px solid #059669; color: #6ee7b7; }
    .stock-badge.out-stock { background: #450a0a; border: 1px solid #dc2626; color: #fca5a5; }
  `
})
export class ProductosHomePage implements OnInit {
  private readonly http = inject(HttpClient);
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
        this.error.set('No se pudieron obtener los productos. Verificá que la sesión siga activa.');
        this.loading.set(false);
      },
    });
  }

  logout(): void {
    this.http.post('/api/v1/auth/logout', {}).subscribe({
      next: () => window.location.href = '/',
      error: () => window.location.href = '/'
    });
  }
}
