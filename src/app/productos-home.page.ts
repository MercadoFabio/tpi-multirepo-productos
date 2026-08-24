import { HttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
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
      <p class="eyebrow">tpi-multirepo-productos</p>
      <h1>Productos</h1>
      <p>Otra aplicación Angular independiente, entregada por el Gateway.</p>
      <table>
        <thead><tr><th>Código</th><th>Producto</th><th>Stock</th></tr></thead>
        <tbody>
          @for (producto of productos(); track producto.codigo) {
          <tr [class]="cardClass"><td>{{ producto.codigo }}</td><td>{{ producto.nombre }}</td><td [class]="statusClass(producto.stock > 0 ? 'active' : 'pending')">{{ producto.stock }}</td></tr>
          }
        </tbody>
      </table>
      <a href="/">Volver al Shell</a>
    </main>
  `,
  styles: `
    main { margin: auto; max-inline-size: 55rem; padding: 3rem 2rem; }
    .eyebrow { color: #be123c; font-size: .8rem; font-weight: 800; letter-spacing: .08em; text-transform: uppercase; }
    table { background: white; border-collapse: collapse; margin-block: 1.5rem; width: 100%; }
    td, th { border: 1px solid #fecdd3; padding: .75rem; text-align: start; } th { background: #fff1f2; }
    a { color: #9f1239; }
  `,
})
export class ProductosHomePage {
  private readonly http = inject(HttpClient);
  protected readonly cardClass = cardClass;
  protected readonly statusClass = statusClass;
  readonly productos = toSignal(
    this.http.get<readonly Producto[]>('/api/v1/productos'),
    { initialValue: [] },
  );
}
