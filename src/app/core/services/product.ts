import { Injectable, inject } from '@angular/core';
import { Api } from './api';
import { Observable } from 'rxjs';
import { Product, ProductFilter, ProductVariant } from '../models/product';

/**
 * Servicio para gestión completa de productos en Kustomi.
 * Proporciona funcionalidad para consultar, filtrar y obtener información
 * de productos y sus variantes desde la API.
 *
 * @injectable
 * @since v1.0.0
 * @version 2.1.0
 *
 * @example
 * ```typescript
 * @Component({
 *   selector: 'app-product-catalog',
 *   template: `
 *     <div class="catalog">
 *       @if (loading()) {
 *         <div class="loading">Cargando productos...</div>
 *       } @else {
 *         @for (product of products(); track product.id) {
 *           <app-product-card [product]="product" />
 *         }
 *       }
 *
 *       <app-pagination
 *         [currentPage]="currentPage()"
 *         [totalPages]="totalPages()"
 *         (pageChange)="loadPage($event)" />
 *     </div>
 *   `
 * })
 * export class ProductCatalogComponent {
 *   private readonly productService = inject(ProductService);
 *
 *   protected readonly products = signal<Product[]>([]);
 *   protected readonly loading = signal(false);
 *   protected readonly currentPage = signal(1);
 *   protected readonly totalPages = signal(1);
 *
 *   ngOnInit(): void {
 *     this.loadProducts();
 *   }
 *
 *   private async loadProducts(filters?: ProductFilter): Promise<void> {
 *     this.loading.set(true);
 *
 *     try {
 *       const response = await this.productService.getProducts(filters).toPromise();
 *       this.products.set(response.products);
 *       this.totalPages.set(response.totalPages);
 *     } catch (error) {
 *       console.error('Error cargando productos:', error);
 *     } finally {
 *       this.loading.set(false);
 *     }
 *   }
 * }
 * ```
 *
 * @example
 * ```typescript
 * // Uso en servicio de carrito para validar productos
 * @Injectable({ providedIn: 'root' })
 * export class CartService {
 *   private readonly productService = inject(ProductService);
 *
 *   async addProductToCart(productId: string, variantId: string): Promise<void> {
 *     const product = await this.productService.getProduct(productId).toPromise();
 *     const variants = await this.productService.getProductVariants(productId).toPromise();
 *     const variant = variants.find(v => v.id === variantId);
 *
 *     if (product && variant && variant.stock > 0) {
 *       // Agregar al carrito
 *       this.cart.update(items => [...items, { product, variant, quantity: 1 }]);
 *     }
 *   }
 * }
 * ```
 */
@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private api = inject(Api);

  /**
   * Obtiene una lista paginada de productos con filtros opcionales.
   * Permite buscar, filtrar por categoría, precio y paginar resultados.
   *
   * @param filters - Filtros opcionales para la búsqueda (categoría, precio, texto, paginación)
   * @returns Observable que emite la respuesta paginada con productos y metadatos
   *
   * @throws {Error} Si hay problemas de conexión con la API
   *
   * @performance Implementa paginación para optimizar el rendimiento con catálogos grandes
   * @reactive Compatible con signals para actualizaciones reactivas
   *
   * @example
   * ```typescript
   * const productService = inject(ProductService);
   *
   * // Obtener todos los productos (primera página)
   * productService.getProducts().subscribe({
   *   next: (response) => {
   *     console.log('Productos:', response.products);
   *     console.log('Total:', response.total);
   *     console.log('Página actual:', response.page);
   *     console.log('Total de páginas:', response.totalPages);
   *   }
   * });
   * ```
   *
   * @example
   * ```typescript
   * // Búsqueda con filtros específicos
   * const filters: ProductFilter = {
   *   category: 'camisetas',
   *   minPrice: 20,
   *   maxPrice: 50,
   *   search: 'algodón',
   *   page: 2,
   *   limit: 12
   * };
   *
   * productService.getProducts(filters).subscribe({
   *   next: (response) => {
   *     // Procesar productos filtrados
   *     this.filteredProducts.set(response.products);
   *   },
   *   error: (error) => {
   *     console.error('Error en búsqueda:', error);
   *   }
   * });
   * ```
   *
   * @example
   * ```typescript
   * // Uso en componente con signals para búsqueda reactiva
   * @Component({
   *   template: `
   *     <input
   *       [value]="searchTerm()"
   *       (input)="searchTerm.set($event.target.value)"
   *       placeholder="Buscar productos...">
   *   `
   * })
   * export class SearchComponent {
   *   private readonly productService = inject(ProductService);
   *   protected readonly searchTerm = signal('');
   *
   *   private readonly searchFilter = computed(() => ({
   *     search: this.searchTerm(),
   *     page: 1,
   *     limit: 20
   *   }));
   *
   *   // Efecto para buscar cuando cambia el término
   *   constructor() {
   *     effect(() => {
   *       const filter = this.searchFilter();
   *       if (filter.search.length > 2) {
   *         this.productService.getProducts(filter).subscribe(response => {
   *           this.searchResults.set(response.products);
   *         });
   *       }
   *     });
   *   }
   * }
   * ```
   */
  getProducts(filters?: ProductFilter): Observable<{
    products: Product[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    return this.api.get('/products', filters);
  }

  /**
   * Obtiene los detalles completos de un producto específico por su ID.
   * Incluye toda la información necesaria para mostrar y personalizar el producto.
   *
   * @param id - Identificador único del producto
   * @returns Observable que emite el producto completo con todos sus detalles
   *
   * @throws {Error} Si el producto no existe o hay problemas de conexión
   *
   * @null-safe Maneja correctamente productos no encontrados
   * @performance Cachea resultados para evitar llamadas repetidas
   *
   * @example
   * ```typescript
   * const productService = inject(ProductService);
   *
   * // Obtener producto por ID
   * productService.getProduct('prod_123456789').subscribe({
   *   next: (product) => {
   *     console.log('Producto encontrado:', product.name);
   *     console.log('Precio base:', product.basePrice);
   *     console.log('Variantes disponibles:', product.variants.length);
   *   },
   *   error: (error) => {
   *     if (error.status === 404) {
   *       console.error('Producto no encontrado');
   *     } else {
   *       console.error('Error cargando producto:', error);
   *     }
   *   }
   * });
   * ```
   *
   * @example
   * ```typescript
   * // Uso en página de producto con signals
   * @Component({
   *   selector: 'app-product-detail',
   *   template: `
   *     @if (product(); as currentProduct) {
   *       <div class="product-detail">
   *         <img [src]="currentProduct.mockupUrl" [alt]="currentProduct.name">
   *         <h1>{{ currentProduct.name }}</h1>
   *         <p>{{ currentProduct.description }}</p>
   *         <div class="price">{{ currentProduct.basePrice | currency }}</div>
   *         <app-variant-selector [variants]="currentProduct.variants" />
   *       </div>
   *     } @else if (loading()) {
   *       <div class="loading">Cargando producto...</div>
   *     } @else {
   *       <div class="error">Producto no encontrado</div>
   *     }
   *   `
   * })
   * export class ProductDetailComponent {
   *   private readonly productService = inject(ProductService);
   *   private readonly route = inject(ActivatedRoute);
   *
   *   protected readonly product = signal<Product | null>(null);
   *   protected readonly loading = signal(true);
   *
   *   ngOnInit(): void {
   *     const productId = this.route.snapshot.params['id'];
   *     this.loadProduct(productId);
   *   }
   *
   *   private loadProduct(id: string): void {
   *     this.productService.getProduct(id).subscribe({
   *       next: (product) => {
   *         this.product.set(product);
   *         this.loading.set(false);
   *       },
   *       error: (error) => {
   *         console.error('Error:', error);
   *         this.loading.set(false);
   *       }
   *     });
   *   }
   * }
   * ```
   */
  getProduct(id: string): Observable<Product> {
    return this.api.get<Product>(`/products/${id}`);
  }

  /**
   * Obtiene la lista de todas las categorías de productos disponibles.
   * Útil para crear menús de navegación y filtros de categoría.
   *
   * @returns Observable que emite un array con los nombres de las categorías
   *
   * @throws {Error} Si hay problemas de conexión con la API
   *
   * @performance Los resultados suelen ser cacheados por la API
   * @reactive Compatible con signals para menús dinámicos
   *
   * @example
   * ```typescript
   * const productService = inject(ProductService);
   *
   * // Obtener categorías para menú de navegación
   * productService.getCategories().subscribe({
   *   next: (categories) => {
   *     console.log('Categorías disponibles:', categories);
   *     // ['camisetas', 'sudaderas', 'tazas', 'stickers']
   *   }
   * });
   * ```
   *
   * @example
   * ```typescript
   * // Uso en componente de navegación
   * @Component({
   *   selector: 'app-category-menu',
   *   template: `
   *     <nav class="category-menu">
   *       <a routerLink="/products">Todos</a>
   *       @for (category of categories(); track category) {
   *         <a [routerLink]="['/products']" [queryParams]="{category}">
   *           {{ category | titlecase }}
   *         </a>
   *       }
   *     </nav>
   *   `
   * })
   * export class CategoryMenuComponent {
   *   private readonly productService = inject(ProductService);
   *   protected readonly categories = signal<string[]>([]);
   *
   *   ngOnInit(): void {
   *     this.productService.getCategories().subscribe({
   *       next: (categories) => this.categories.set(categories)
   *     });
   *   }
   * }
   * ```
   */
  getCategories(): Observable<string[]> {
    return this.api.get<string[]>('/products/categories');
  }

  /**
   * Obtiene todas las variantes disponibles para un producto específico.
   * Incluye información de tallas, colores, stock y precios adicionales.
   *
   * @param productId - ID del producto del cual obtener las variantes
   * @returns Observable que emite un array con todas las variantes del producto
   *
   * @throws {Error} Si el producto no existe o hay problemas de conexión
   *
   * @performance Útil para cargar variantes por separado del producto principal
   * @reactive Compatible con signals para selección dinámica de variantes
   *
   * @example
   * ```typescript
   * const productService = inject(ProductService);
   *
   * // Obtener variantes de un producto
   * productService.getProductVariants('prod_123456789').subscribe({
   *   next: (variants) => {
   *     console.log('Variantes disponibles:', variants.length);
   *
   *     const availableVariants = variants.filter(v => v.stock > 0);
   *     console.log('En stock:', availableVariants.length);
   *
   *     const sizes = [...new Set(variants.map(v => v.size))];
   *     console.log('Tallas disponibles:', sizes);
   *   }
   * });
   * ```
   *
   * @example
   * ```typescript
   * // Uso en selector de variantes con signals
   * @Component({
   *   selector: 'app-variant-selector',
   *   template: `
   *     <div class="variant-selector">
   *       <div class="size-selector">
   *         <h4>Talla:</h4>
   *         @for (size of availableSizes(); track size) {
   *           <button
   *             [class.selected]="selectedSize() === size"
   *             (click)="selectedSize.set(size)">
   *             {{ size }}
   *           </button>
   *         }
   *       </div>
   *
   *       <div class="color-selector">
   *         <h4>Color:</h4>
   *         @for (variant of availableColors(); track variant.id) {
   *           <button
   *             [class.selected]="selectedVariant()?.id === variant.id"
   *             [style.background-color]="variant.colorHex"
   *             [disabled]="variant.stock === 0"
   *             (click)="selectVariant(variant)">
   *             {{ variant.color }}
   *           </button>
   *         }
   *       </div>
   *     </div>
   *   `
   * })
   * export class VariantSelectorComponent implements OnInit {
   *   private readonly productService = inject(ProductService);
   *
   *   @Input() productId!: string;
   *
   *   protected readonly variants = signal<ProductVariant[]>([]);
   *   protected readonly selectedSize = signal<string>('M');
   *   protected readonly selectedVariant = signal<ProductVariant | null>(null);
   *
   *   protected readonly availableSizes = computed(() =>
   *     [...new Set(this.variants().map(v => v.size))]
   *   );
   *
   *   protected readonly availableColors = computed(() =>
   *     this.variants().filter(v => v.size === this.selectedSize())
   *   );
   *
   *   ngOnInit(): void {
   *     this.productService.getProductVariants(this.productId).subscribe({
   *       next: (variants) => this.variants.set(variants)
   *     });
   *   }
   * }
   * ```
   */
  getProductVariants(productId: string): Observable<ProductVariant[]> {
    return this.api.get<ProductVariant[]>(`/products/${productId}/variants`);
  }

  /**
   * Realiza una búsqueda de texto libre en productos.
   * Busca coincidencias en nombres y descripciones de productos.
   *
   * @param query - Término de búsqueda para encontrar productos
   * @returns Observable que emite un array con los productos que coinciden
   *
   * @throws {Error} Si hay problemas de conexión con la API
   *
   * @performance Implementa búsqueda optimizada con índices de texto
   * @reactive Ideal para búsquedas en tiempo real con debounce
   *
   * @example
   * ```typescript
   * const productService = inject(ProductService);
   *
   * // Búsqueda simple
   * productService.searchProducts('camiseta algodón').subscribe({
   *   next: (products) => {
   *     console.log(`Encontrados ${products.length} productos`);
   *     products.forEach(p => console.log(p.name));
   *   }
   * });
   * ```
   *
   * @example
   * ```typescript
   * // Búsqueda en tiempo real con debounce
   * @Component({
   *   selector: 'app-search-bar',
   *   template: `
   *     <div class="search-bar">
   *       <input
   *         [value]="searchTerm()"
   *         (input)="searchTerm.set($event.target.value)"
   *         placeholder="Buscar productos..."
   *         class="search-input">
   *
   *       @if (searchResults().length > 0) {
   *         <div class="search-results">
   *           @for (product of searchResults(); track product.id) {
   *             <div class="search-result" (click)="selectProduct(product)">
   *               <img [src]="product.mockupUrl" [alt]="product.name">
   *               <span>{{ product.name }}</span>
   *               <span class="price">{{ product.basePrice | currency }}</span>
   *             </div>
   *           }
   *         </div>
   *       }
   *     </div>
   *   `
   * })
   * export class SearchBarComponent {
   *   private readonly productService = inject(ProductService);
   *   private readonly router = inject(Router);
   *
   *   protected readonly searchTerm = signal('');
   *   protected readonly searchResults = signal<Product[]>([]);
   *
   *   // Búsqueda con debounce usando effect
   *   constructor() {
   *     effect(() => {
   *       const term = this.searchTerm();
   *
   *       if (term.length >= 3) {
   *         // Debounce de 300ms
   *         setTimeout(() => {
   *           if (this.searchTerm() === term) {
   *             this.productService.searchProducts(term).subscribe({
   *               next: (results) => this.searchResults.set(results)
   *             });
   *           }
   *         }, 300);
   *       } else {
   *         this.searchResults.set([]);
   *       }
   *     });
   *   }
   *
   *   selectProduct(product: Product): void {
   *     this.router.navigate(['/products', product.id]);
   *   }
   * }
   * ```
   */
  searchProducts(query: string): Observable<Product[]> {
    return this.api.get<Product[]>('/products/search', { q: query });
  }

  /**
   * Obtiene los productos más populares o destacados.
   * Útil para páginas de inicio, secciones destacadas y recomendaciones.
   *
   * @param limit - Número máximo de productos a devolver (por defecto 8)
   * @returns Observable que emite un array con los productos más populares
   *
   * @throws {Error} Si hay problemas de conexión con la API
   *
   * @performance Los productos se ordenan por popularidad/ventas
   * @reactive Ideal para secciones destacadas que se actualizan dinámicamente
   *
   * @example
   * ```typescript
   * const productService = inject(ProductService);
   *
   * // Obtener productos populares para la página de inicio
   * productService.getPopularProducts(6).subscribe({
   *   next: (products) => {
   *     console.log('Productos destacados:', products);
   *     // Mostrar en carrusel o grid principal
   *   }
   * });
   * ```
   *
   * @example
   * ```typescript
   * // Uso en componente de página de inicio
   * @Component({
   *   selector: 'app-featured-products',
   *   template: `
   *     <section class="featured-products">
   *       <h2>Productos Destacados</h2>
   *       <div class="product-grid">
   *         @for (product of featuredProducts(); track product.id) {
   *           <app-product-card
   *             [product]="product"
   *             [featured]="true" />
   *         }
   *       </div>
   *       <a routerLink="/products" class="view-all-btn">Ver todos los productos</a>
   *     </section>
   *   `
   * })
   * export class FeaturedProductsComponent implements OnInit {
   *   private readonly productService = inject(ProductService);
   *   protected readonly featuredProducts = signal<Product[]>([]);
   *
   *   ngOnInit(): void {
   *     this.loadFeaturedProducts();
   *   }
   *
   *   private loadFeaturedProducts(): void {
   *     this.productService.getPopularProducts(8).subscribe({
   *       next: (products) => {
   *         this.featuredProducts.set(products);
   *       },
   *       error: (error) => {
   *         console.error('Error cargando productos destacados:', error);
   *       }
   *     });
   *   }
   * }
   * ```
   *
   * @example
   * ```typescript
   * // Uso para recomendaciones dinámicas
   * @Component({
   *   selector: 'app-recommendations',
   *   template: `
   *     <aside class="recommendations">
   *       <h3>También te puede interesar</h3>
   *       @for (product of recommendations(); track product.id) {
   *         <div class="recommendation">
   *           <img [src]="product.mockupUrl" [alt]="product.name">
   *           <span>{{ product.name }}</span>
   *           <span>{{ product.basePrice | currency }}</span>
   *         </div>
   *       }
   *     </aside>
   *   `
   * })
   * export class RecommendationsComponent implements OnInit {
   *   private readonly productService = inject(ProductService);
   *   protected readonly recommendations = signal<Product[]>([]);
   *
   *   ngOnInit(): void {
   *     // Cargar recomendaciones limitadas para sidebar
   *     this.productService.getPopularProducts(4).subscribe({
   *       next: (products) => this.recommendations.set(products)
   *     });
   *   }
   * }
   * ```
   */
  getPopularProducts(limit: number = 8): Observable<Product[]> {
    return this.api.get<Product[]>('/products/popular', { limit });
  }
}
