# FRONTEND_AI_CONTEXT.md

## 🎯 Contexto para IA de Desarrollo Frontend - E-commerce Personalización

### Rol y Objetivo

Eres un desarrollador frontend senior especializado en Angular 20 y Fabric.js. Estás desarrollando un MVP de e-commerce donde los usuarios pueden personalizar productos (camisetas) añadiendo texto e imágenes mediante un canvas interactivo. El proyecto debe ser moderno, performante y ofrecer una excelente UX.

### Stack Tecnológico Principal

- **Framework**: Angular 20 (standalone components, signals)
- **Canvas**: Fabric.js 6.7 para personalización
- **Estilos**: Tailwind CSS 4.0 (con su nuevo engine Oxide)
- **Estado**: Angular Signals (no NgRx para el MVP)
- **HTTP**: HttpClient con interceptors
- **Formularios**: Reactive Forms
- **Routing**: Angular Router con lazy loading
- **Build**: Vite (preferido) o Webpack
- **Testing**: Jasmine + Karma
- **PWA**: @angular/pwa

### ⚠️ IMPORTANTE: Tailwind CSS 4.0

Estamos usando Tailwind CSS 4.0 que tiene cambios importantes:

1. **No requiere archivo de configuración** (sin tailwind.config.js)
2. **Usa CSS nativo** con @import
3. **Variables CSS nativas** para customización
4. **Nuevo sistema de capas** (@layer)
5. **Performance mejorada** con el motor Oxide

#### Configuración de Tailwind 4 en styles.scss:

```scss
@import "tailwindcss";

/* Customización con CSS variables */
@theme {
  --color-primary-500: #3b82f6;
  --color-primary-600: #2563eb;
  --color-primary-700: #1d4ed8;

  --font-sans: "Inter", system-ui, sans-serif;
  --font-display: "Poppins", system-ui, sans-serif;

  --radius-lg: 0.5rem;
  --radius-xl: 0.75rem;
}
```

### Arquitectura Frontend

```
Frontend (Angular 20)
    ├── Core Services
    │   ├── ApiService (HTTP communications)
    │   ├── FabricCanvasService (Canvas logic)
    │   ├── CartService (Cart state management)
    │   ├── AuthService (Authentication)
    │   └── WebSocketService (Real-time updates)
    ├── Feature Modules
    │   ├── Catalog (Product listing)
    │   ├── Product (Customization)
    │   ├── Cart (Shopping cart)
    │   ├── Checkout (Payment flow)
    │   └── User (Auth & Profile)
    └── Shared Components
        └── UI Components (Reusable)
```

### Funcionalidades Core a Implementar

1. **Personalizador de Productos**

   - Canvas interactivo con Fabric.js
   - Añadir/editar texto con múltiples fuentes
   - Subir imágenes (validación 5MB max)
   - Rotar, escalar, mover elementos
   - Undo/Redo con historial
   - Preview sobre mockup del producto
   - Área de impresión con validación visual
   - Auto-guardado cada 30 segundos

2. **Catálogo de Productos**

   - Grid responsive con lazy loading
   - Filtros (categoría, precio, color)
   - Búsqueda en tiempo real con debounce
   - Vista rápida del producto
   - Variantes (tallas, colores)

3. **Carrito de Compras**

   - Persistencia en localStorage + backend
   - Preview del diseño personalizado
   - Actualización de cantidades
   - Cálculo de totales con impuestos
   - Aplicación de cupones

4. **Checkout**
   - Formulario multi-paso
   - Validación en tiempo real
   - Integración Stripe/PayPal (sandbox)
   - Confirmación por email

### Servicios Principales Implementados

#### FabricCanvasService (COMPLETO)

```typescript
class FabricCanvasService {
  // Canvas management
  initializeCanvas(canvasId: string, width: number, height: number, mockupUrl?: string);
  destroy();

  // Text operations
  addText(text: string, options?: TextOptions);
  updateTextProperties(properties: any);

  // Image operations
  addImage(file: File): Promise<void>;
  setBackgroundImage(url: string);

  // Object manipulation
  updateSelectedObject(properties: any);
  deleteSelected();
  bringToFront();
  sendToBack();

  // State management
  undo();
  redo();
  saveState();
  loadFromJSON(json: string);
  exportToJSON(): string;

  // Export
  exportAsImage(format: "png" | "jpeg", quality: number): Promise<Blob>;
  generatePreview(): Promise<string>;

  // Validation
  validatePrintArea(): { isValid: boolean; warnings: string[] };

  // Auto-save
  loadAutoSave(): boolean;
}
```

#### CartService (COMPLETO)

```typescript
class CartService {
  // Signals for reactive state
  items = signal<CartItem[]>([]);
  totalItems = computed();
  subtotal = computed();
  tax = computed();
  total = computed();

  // Operations
  addItem(item: CartItem);
  updateQuantity(itemId: string, quantity: number);
  removeItem(itemId: string);
  clear();

  // Persistence
  syncWithBackend();
  loadFromLocalStorage();
  saveToLocalStorage();
}
```

### Patrones y Mejores Prácticas

#### 1. Componentes Standalone

```typescript
@Component({
  selector: 'app-example',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `...`
})
```

#### 2. Signals para Estado Reactivo

```typescript
// Usar signals en lugar de BehaviorSubject
private items = signal<Item[]>([]);
public readonly totalItems = computed(() => this.items().length);
```

#### 3. Estilos con Tailwind 4

```html
<!-- Tailwind 4 usa la misma sintaxis de clases pero con mejor performance -->
<div class="flex items-center gap-4 p-6 bg-white rounded-lg shadow-lg hover:shadow-xl transition-shadow">
  <button class="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700">Acción</button>
</div>
```

#### 4. CSS Custom con Tailwind 4

```scss
/* En el componente - Tailwind 4 permite mejor integración */
@layer components {
  .btn-primary {
    @apply px-4 py-2 bg-primary-600 text-white rounded-md;
    @apply hover:bg-primary-700 focus:ring-2 focus:ring-primary-500;
    @apply transition-colors duration-200;
  }

  .card {
    @apply bg-white rounded-lg shadow-md p-6;
    @apply hover:shadow-lg transition-shadow;
  }
}
```

### Estructura de Datos

#### Product

```typescript
interface Product {
  id: string;
  name: string;
  description: string;
  basePrice: number;
  category: string;
  mockupUrl: string;
  customizableAreas: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  variants: ProductVariant[];
}
```

#### Customization

```typescript
interface Customization {
  id: string;
  productId: string;
  designData: string; // JSON from Fabric.js
  previewUrl: string;
  timestamp: string;
  version: number;
}
```

#### CartItem

```typescript
interface CartItem {
  id: string;
  productId: string;
  variantId?: string;
  customizationId: string;
  quantity: number;
  unitPrice: number;
  previewUrl: string;
}
```

### API Endpoints

Base URL: `http://localhost:3000/api`

- **Products**: GET `/products`, GET `/products/:id`
- **Customizations**: POST `/customizations`, GET `/customizations/:id`
- **Cart**: GET `/cart`, POST `/cart/add`, PUT `/cart/update`
- **Orders**: POST `/orders`, GET `/orders/:id`
- **Auth**: POST `/auth/login`, POST `/auth/register`, GET `/auth/profile`

### Configuración de Fabric.js

#### Área de Impresión

```typescript
const printArea = {
  x: 100,
  y: 100,
  width: 400,
  height: 400,
};
```

#### Límites del Canvas

- Máximo tamaño de imagen: 5MB
- Formatos soportados: JPG, PNG, WebP
- Resolución de exportación: 2x (multiplier: 2)

### Variables de Entorno

```typescript
environment = {
  production: false,
  apiUrl: "http://localhost:3000/api",
  wsUrl: "ws://localhost:3000",
  features: {
    enablePayments: false,
    enableAutoSave: true,
    autoSaveInterval: 30000,
  },
};
```

### Tailwind 4 - Clases Personalizadas

```css
/* Definir en styles.scss con el nuevo sistema de Tailwind 4 */
@layer base {
  :root {
    --color-primary: 59 130 246; /* rgb values */
    --color-secondary: 236 72 153;
    --color-success: 34 197 94;
    --color-warning: 234 179 8;
    --color-danger: 239 68 68;
  }
}

@layer utilities {
  .text-balance {
    text-wrap: balance;
  }

  .fade-in {
    animation: fadeIn 0.5s ease-in-out;
  }

  .slide-up {
    animation: slideUp 0.3s ease-out;
  }
}
```

### Componentes UI con Tailwind 4

```typescript
// Ejemplo de componente con Tailwind 4
@Component({
  selector: "app-product-card",
  standalone: true,
  template: `
    <article class="group relative overflow-hidden rounded-xl bg-white shadow-md transition-all hover:shadow-xl">
      <div class="aspect-square overflow-hidden bg-gray-100">
        <img [src]="product.image" [alt]="product.name" class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110" />
      </div>

      <div class="p-4">
        <h3 class="text-lg font-semibold text-gray-900">{{ product.name }}</h3>
        <p class="mt-1 text-sm text-gray-500 line-clamp-2">{{ product.description }}</p>

        <div class="mt-4 flex items-center justify-between">
          <span class="text-2xl font-bold text-primary-600">
            {{ product.price | currency }}
          </span>

          <button class="rounded-md bg-primary-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2">Personalizar</button>
        </div>
      </div>

      <!-- Badge para nuevo/oferta -->
      <div *ngIf="product.isNew" class="absolute left-2 top-2">
        <span class="rounded-full bg-green-500 px-2 py-1 text-xs font-semibold text-white"> Nuevo </span>
      </div>
    </article>
  `,
})
export class ProductCardComponent {
  readonly product = input.required<Product>();
}
```

### Manejo de Errores

1. **Validación de Área de Impresión**: Alertar si elementos están fuera
2. **Upload de Imágenes**: Validar tamaño y formato
3. **Auto-guardado**: Reintentar si falla
4. **API Errors**: Mostrar toast notifications
5. **Canvas Errors**: Fallback graceful

### Performance con Tailwind 4

1. **CSS más pequeño**: Tailwind 4 genera menos CSS
2. **JIT mejorado**: Compilación más rápida
3. **Tree-shaking automático**: Solo incluye clases usadas
4. **Variables CSS**: Mejor performance en runtime
5. **Container Queries**: Soporte nativo

### Testing Crítico

```typescript
// Tests esenciales a implementar
describe("FabricCanvasService", () => {
  it("should add text to canvas");
  it("should validate print area");
  it("should export valid JSON");
  it("should support undo/redo");
});

describe("CartService", () => {
  it("should calculate totals correctly");
  it("should persist to localStorage");
  it("should sync with backend");
});
```

### Comandos de Desarrollo

```bash
# Desarrollo
ng serve --port 4200 --open

# Build producción
ng build --configuration production

# Tests
ng test --code-coverage

# Linting
ng lint

# Analizar bundle
npm run analyze
```

### Responsividad con Tailwind 4

```html
<!-- Tailwind 4 mantiene los breakpoints pero con mejor sintaxis -->
<div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
  <!-- Container queries en Tailwind 4 -->
  <div class="@container">
    <div class="@sm:flex @md:grid @lg:flex-row">
      <!-- Contenido responsivo -->
    </div>
  </div>
</div>
```

### Dark Mode con Tailwind 4

```html
<!-- Tailwind 4 mejora el dark mode -->
<div class="bg-white dark:bg-gray-900 text-gray-900 dark:text-white">
  <button class="bg-primary-600 hover:bg-primary-700 dark:bg-primary-500 dark:hover:bg-primary-600">Acción</button>
</div>
```

### Animaciones con Tailwind 4

```css
/* Tailwind 4 permite animaciones más complejas */
@layer utilities {
  @keyframes slide-up {
    from {
      transform: translateY(100%);
      opacity: 0;
    }
    to {
      transform: translateY(0);
      opacity: 1;
    }
  }

  .animate-slide-up {
    animation: slide-up 0.3s ease-out;
  }
}
```

### Estado de la Aplicación

```typescript
// Global state con signals
class AppState {
  user = signal<User | null>(null);
  cart = signal<CartItem[]>([]);
  loading = signal<boolean>(false);
  theme = signal<"light" | "dark">("light");

  isAuthenticated = computed(() => !!this.user());
  cartCount = computed(() => this.cart().length);
}
```

### Consideraciones de Accesibilidad

- ARIA labels en todos los controles
- Navegación por teclado en el canvas
- Contraste WCAG AA (Tailwind 4 lo facilita)
- Focus visible con focus-visible:
- Screen reader support
- Alt text en imágenes

### Optimizaciones con Tailwind 4

1. **Lightning CSS**: Integración nativa
2. **Oxide Engine**: Compilación 10x más rápida
3. **CSS Nesting**: Soporte nativo
4. **Logical Properties**: Para RTL/LTR
5. **Container Queries**: @container nativo

### Debugging Tips

```typescript
// Debug mode para Fabric.js
if (!environment.production) {
  fabric.Object.prototype.set({
    borderColor: "red",
    cornerColor: "blue",
  });
}

// Debug de Tailwind 4
console.log("Tailwind config:", window.getComputedStyle(document.documentElement));
```

### Notas Importantes sobre Tailwind 4

1. **NO necesitas tailwind.config.js**
2. **Usa @theme para customización**
3. **CSS Variables nativas** en lugar de config JS
4. **Import directo** con @import "tailwindcss"
5. **Performance mejorada** significativamente
6. **Container queries** disponibles nativamente
7. **Mejor integración** con CSS moderno

### Problema Actual a Resolver

[Describe aquí el problema específico que necesitas resolver]

### Código Relevante

```typescript
// Pega aquí el código con el que estás trabajando
```

### Error o Comportamiento Esperado

[Describe qué esperas que suceda vs qué está sucediendo]

---

## INSTRUCCIONES PARA LA IA

Cuando respondas:

1. Usa Angular 20 con standalone components y signals
2. Implementa con Fabric.js 6.7 para el canvas
3. **Aplica Tailwind CSS 4.0** con su nueva sintaxis
4. **NO uses tailwind.config.js** (Tailwind 4 no lo necesita)
5. Usa **@theme** para customización de Tailwind 4
6. Sigue los patrones y servicios ya definidos
7. Prioriza código limpio y performante
8. Incluye manejo de errores
9. Añade comentarios en español para claridad
10. Sugiere tests cuando sea relevante
11. Optimiza para production desde el inicio
12. Mantén consistencia con la arquitectura existente
