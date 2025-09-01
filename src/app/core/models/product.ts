/**
 * Representa un producto personalizable en el catálogo de Kustomi.
 * Contiene toda la información necesaria para mostrar, personalizar y vender un producto.
 *
 * @interface
 * @since v1.0.0
 *
 * @example
 * ```typescript
 * const product: Product = {
 *   id: 'prod_123456789',
 *   name: 'Camiseta Premium',
 *   description: 'Camiseta de algodón 100% personalizable',
 *   basePrice: 25.99,
 *   category: 'camisetas',
 *   mockupUrl: 'https://cdn.kustomi.com/mockups/camiseta-premium.jpg',
 *   customizableAreas: {
 *     x: 50,
 *     y: 100,
 *     width: 200,
 *     height: 250
 *   },
 *   variants: [
 *     {
 *       id: 'var_001',
 *       productId: 'prod_123456789',
 *       size: 'M',
 *       color: 'Blanco',
 *       colorHex: '#FFFFFF',
 *       stock: 15,
 *       additionalPrice: 0
 *     }
 *   ],
 *   images: [
 *     'https://cdn.kustomi.com/products/camiseta-1.jpg',
 *     'https://cdn.kustomi.com/products/camiseta-2.jpg'
 *   ],
 *   isActive: true,
 *   createdAt: new Date('2024-01-15')
 * };
 * ```
 *
 * @example
 * ```typescript
 * // Uso en componente con signals
 * @Component({
 *   selector: 'app-product-card',
 *   template: `
 *     @if (product(); as currentProduct) {
 *       <div class="product-card">
 *         <img [src]="currentProduct.mockupUrl" [alt]="currentProduct.name">
 *         <h3>{{ currentProduct.name }}</h3>
 *         <p>{{ currentProduct.description }}</p>
 *         <span class="price">{{ formatPrice(currentProduct.basePrice) }}</span>
 *         <button (click)="customize(currentProduct)">Personalizar</button>
 *       </div>
 *     }
 *   `
 * })
 * export class ProductCardComponent {
 *   private readonly productService = inject(ProductService);
 *
 *   @Input() productId!: string;
 *   protected readonly product = computed(() =>
 *     this.productService.getProduct(this.productId)()
 *   );
 *
 *   customize(product: Product): void {
 *     this.router.navigate(['/editor', product.id]);
 *   }
 * }
 * ```
 */
export interface Product {
  /**
   * Identificador único del producto en el sistema.
   * Formato: 'prod_' seguido de 9 dígitos numéricos.
   *
   * @example 'prod_123456789'
   */
  id: string;

  /**
   * Nombre comercial del producto.
   * Se muestra en el catálogo y páginas de producto.
   *
   * @example 'Camiseta Premium'
   */
  name: string;

  /**
   * Descripción detallada del producto.
   * Incluye características, materiales y beneficios.
   *
   * @example 'Camiseta de algodón 100% orgánico, perfecta para personalización con diseños únicos'
   */
  description: string;

  /**
   * Precio base del producto en USD.
   * No incluye costos adicionales de variantes o personalización.
   *
   * @example 25.99
   */
  basePrice: number;

  /**
   * Categoría del producto para organización y filtrado.
   * Se utiliza en navegación y búsqueda del catálogo.
   *
   * @example 'camisetas' | 'sudaderas' | 'tazas' | 'stickers'
   */
  category: string;

  /**
   * URL de la imagen mockup principal del producto.
   * Se usa para mostrar cómo se ve el producto sin personalización.
   *
   * @example 'https://cdn.kustomi.com/mockups/camiseta-premium.jpg'
   */
  mockupUrl: string;

  /**
   * Área rectangular donde se puede aplicar personalización.
   * Define las coordenadas y dimensiones en píxeles del área editable.
   *
   * @example
   * ```typescript
   * {
   *   x: 50,      // Posición X desde la esquina superior izquierda
   *   y: 100,     // Posición Y desde la esquina superior izquierda
   *   width: 200, // Ancho del área personalizable
   *   height: 250 // Alto del área personalizable
   * }
   * ```
   */
  customizableAreas: {
    /**
     * Coordenada X del punto superior izquierdo del área personalizable.
     */
    x: number;
    /**
     * Coordenada Y del punto superior izquierdo del área personalizable.
     */
    y: number;
    /**
     * Ancho en píxeles del área personalizable.
     */
    width: number;
    /**
     * Alto en píxeles del área personalizable.
     */
    height: number;
  };

  /**
   * Lista de variantes disponibles del producto.
   * Incluye diferentes tallas, colores y opciones con sus respectivos stocks.
   *
   * @example
   * ```typescript
   * [
   *   { id: 'var_001', size: 'S', color: 'Blanco', stock: 10 },
   *   { id: 'var_002', size: 'M', color: 'Negro', stock: 15 }
   * ]
   * ```
   */
  variants: ProductVariant[];

  /**
   * URLs de imágenes adicionales del producto.
   * Se usan en galerías y vistas detalladas del producto.
   *
   * @example
   * ```typescript
   * [
   *   'https://cdn.kustomi.com/products/camiseta-frontal.jpg',
   *   'https://cdn.kustomi.com/products/camiseta-posterior.jpg',
   *   'https://cdn.kustomi.com/products/camiseta-detalle.jpg'
   * ]
   * ```
   */
  images: string[];

  /**
   * Indica si el producto está activo y disponible para venta.
   * Los productos inactivos no se muestran en el catálogo público.
   *
   * @example true
   */
  isActive: boolean;

  /**
   * Fecha y hora de creación del producto en el sistema.
   * Se utiliza para ordenamiento y auditoría.
   *
   * @example new Date('2024-01-15T10:30:00Z')
   */
  createdAt: Date;
}

/**
 * Representa una variante específica de un producto.
 * Define las opciones disponibles como talla, color, stock y precio adicional.
 *
 * @interface
 * @since v1.0.0
 *
 * @example
 * ```typescript
 * const variant: ProductVariant = {
 *   id: 'var_123456789',
 *   productId: 'prod_123456789',
 *   size: 'M',
 *   color: 'Azul Navy',
 *   colorHex: '#1e3a8a',
 *   stock: 25,
 *   additionalPrice: 2.50,
 *   mockupUrl: 'https://cdn.kustomi.com/mockups/camiseta-azul-m.jpg'
 * };
 * ```
 *
 * @example
 * ```typescript
 * // Uso en selector de variantes
 * @Component({
 *   selector: 'app-variant-selector',
 *   template: `
 *     <div class="variant-selector">
 *       <h4>Selecciona talla y color:</h4>
 *       @for (variant of availableVariants(); track variant.id) {
 *         <button
 *           [class.selected]="selectedVariant()?.id === variant.id"
 *           [disabled]="variant.stock === 0"
 *           (click)="selectVariant(variant)">
 *           {{ variant.size }} - {{ variant.color }}
 *           @if (variant.stock === 0) {
 *             <span class="out-of-stock">(Agotado)</span>
 *           }
 *         </button>
 *       }
 *       @if (selectedVariant(); as variant) {
 *         <div class="price-info">
 *           Precio: {{ calculateTotalPrice(variant) | currency }}
 *         </div>
 *       }
 *     </div>
 *   `
 * })
 * export class VariantSelectorComponent {
 *   @Input() product!: Product;
 *   protected readonly selectedVariant = signal<ProductVariant | null>(null);
 *
 *   protected readonly availableVariants = computed(() =>
 *     this.product.variants.filter(v => v.stock > 0)
 *   );
 *
 *   selectVariant(variant: ProductVariant): void {
 *     this.selectedVariant.set(variant);
 *   }
 *
 *   calculateTotalPrice(variant: ProductVariant): number {
 *     return this.product.basePrice + variant.additionalPrice;
 *   }
 * }
 * ```
 */
export interface ProductVariant {
  /**
   * Identificador único de la variante.
   * Formato: 'var_' seguido de 9 dígitos numéricos.
   *
   * @example 'var_123456789'
   */
  id: string;

  /**
   * ID del producto al que pertenece esta variante.
   * Establece la relación entre producto y sus variantes.
   *
   * @example 'prod_123456789'
   */
  productId: string;

  /**
   * Talla de la variante.
   * Soporta tallas estándar desde XS hasta XXL.
   *
   * @example 'M'
   */
  size: 'XS' | 'S' | 'M' | 'L' | 'XL' | 'XXL';

  /**
   * Nombre descriptivo del color de la variante.
   * Se muestra al usuario en la interfaz de selección.
   *
   * @example 'Azul Navy' | 'Rojo Cereza' | 'Blanco Puro'
   */
  color: string;

  /**
   * Código hexadecimal del color.
   * Se utiliza para mostrar previsualizaciones del color real.
   *
   * @example '#1e3a8a' (azul navy) | '#dc2626' (rojo) | '#ffffff' (blanco)
   */
  colorHex: string;

  /**
   * Cantidad disponible en inventario.
   * Se decrementa con cada venta y se usa para control de stock.
   *
   * @example 25
   */
  stock: number;

  /**
   * Precio adicional sobre el precio base del producto.
   * Puede ser 0 si no hay costo extra por esta variante.
   *
   * @example 2.50 (para colores premium) | 0 (para colores estándar)
   */
  additionalPrice: number;

  /**
   * URL opcional del mockup específico para esta variante.
   * Si no se proporciona, se usa el mockup general del producto.
   *
   * @example 'https://cdn.kustomi.com/mockups/camiseta-azul-m.jpg'
   */
  mockupUrl?: string;
}

/**
 * Interfaz para filtrar productos en búsquedas y listados.
 * Permite crear consultas específicas para el catálogo de productos.
 *
 * @interface
 * @since v1.0.0
 *
 * @example
 * ```typescript
 * const filter: ProductFilter = {
 *   category: 'camisetas',
 *   minPrice: 15.00,
 *   maxPrice: 50.00,
 *   search: 'algodón orgánico',
 *   page: 1,
 *   limit: 20
 * };
 *
 * // Uso en servicio
 * const products = await productService.getProducts(filter);
 * ```
 *
 * @example
 * ```typescript
 * // Uso en componente de búsqueda
 * @Component({
 *   selector: 'app-product-search',
 *   template: `
 *     <form [formGroup]="searchForm" (ngSubmit)="search()">
 *       <input formControlName="search" placeholder="Buscar productos...">
 *       <select formControlName="category">
 *         <option value="">Todas las categorías</option>
 *         <option value="camisetas">Camisetas</option>
 *         <option value="sudaderas">Sudaderas</option>
 *       </select>
 *       <input formControlName="minPrice" type="number" placeholder="Precio mínimo">
 *       <input formControlName="maxPrice" type="number" placeholder="Precio máximo">
 *       <button type="submit">Buscar</button>
 *     </form>
 *   `
 * })
 * export class ProductSearchComponent {
 *   private readonly productService = inject(ProductService);
 *   private readonly fb = inject(FormBuilder);
 *
 *   protected readonly searchForm = this.fb.group({
 *     search: [''],
 *     category: [''],
 *     minPrice: [null],
 *     maxPrice: [null]
 *   });
 *
 *   protected readonly searchResults = signal<Product[]>([]);
 *
 *   async search(): Promise<void> {
 *     const filter: ProductFilter = {
 *       ...this.searchForm.value,
 *       page: 1,
 *       limit: 20
 *     };
 *
 *     const products = await this.productService.getProducts(filter);
 *     this.searchResults.set(products);
 *   }
 * }
 * ```
 */
export interface ProductFilter {
  /**
   * Filtrar por categoría específica.
   * Si no se especifica, se incluyen todas las categorías.
   *
   * @example 'camisetas' | 'sudaderas' | 'tazas'
   */
  category?: string;

  /**
   * Precio mínimo para filtrar productos.
   * Solo se incluyen productos con precio >= a este valor.
   *
   * @example 15.00
   */
  minPrice?: number;

  /**
   * Precio máximo para filtrar productos.
   * Solo se incluyen productos con precio <= a este valor.
   *
   * @example 50.00
   */
  maxPrice?: number;

  /**
   * Término de búsqueda para filtrar por nombre o descripción.
   * Se busca coincidencias parciales (case-insensitive).
   *
   * @example 'algodón orgánico' | 'premium' | 'personalizable'
   */
  search?: string;

  /**
   * Número de página para paginación de resultados.
   * Comienza en 1, por defecto se usa página 1.
   *
   * @example 1 | 2 | 3
   */
  page?: number;

  /**
   * Cantidad máxima de productos por página.
   * Por defecto se usan 20 productos por página.
   *
   * @example 10 | 20 | 50
   */
  limit?: number;
}
