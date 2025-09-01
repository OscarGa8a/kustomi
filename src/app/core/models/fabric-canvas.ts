/**
 * Interfaz que define el estado fundamental del canvas de Fabric.js.
 * Representa las propiedades básicas que determinan la apariencia y comportamiento
 * del canvas en tiempo de ejecución.
 *
 * @interface
 * @since v1.0.0
 *
 * @example
 * ```typescript
 * const canvasState: CanvasState = {
 *   width: 1200,
 *   height: 800,
 *   backgroundColor: '#f8f9fa',
 *   zoom: 1.5
 * };
 *
 * // Uso con signals en componente
 * const canvasStateSignal = signal<CanvasState>(canvasState);
 *
 * // Uso en computed
 * const canvasInfo = computed(() => {
 *   const state = canvasStateSignal();
 *   return `Canvas: ${state.width}x${state.height} (zoom: ${state.zoom * 100}%)`;
 * });
 * ```
 *
 * @see {@link FabricCanvasConfig} para configuración inicial del canvas
 * @see {@link FabricCanvasService} para gestión del estado
 */
export interface CanvasState {
  /** Ancho del canvas en píxeles */
  width: number;
  /** Alto del canvas en píxeles */
  height: number;
  /** Color de fondo del canvas en formato hexadecimal, RGB o nombre de color */
  backgroundColor: string;
  /** Factor de zoom aplicado al canvas (1.0 = 100%, 2.0 = 200%, etc.) */
  zoom: number;
}

/**
 * Interfaz que define las coordenadas y dimensiones del área de impresión.
 * Especifica la región rectangular dentro del canvas donde se puede colocar
 * contenido que será visible en la impresión final.
 *
 * @interface
 * @since v1.0.0
 *
 * @example
 * ```typescript
 * const printArea: PrintArea = {
 *   x: 100,
 *   y: 50,
 *   width: 600,
 *   height: 400
 * };
 *
 * // Uso en configuración del canvas
 * const config: FabricCanvasConfig = {
 *   printArea,
 *   width: 800,
 *   height: 500
 * };
 *
 * // Validación del área de impresión
 * const isValidArea = (area: PrintArea, canvasWidth: number, canvasHeight: number): boolean => {
 *   return area.x + area.width <= canvasWidth && area.y + area.height <= canvasHeight;
 * };
 * ```
 *
 * @see {@link FabricCanvasConfig.printArea} para uso en configuración
 * @see {@link ValidationResult} para validación del área
 */
export interface PrintArea {
  /** Coordenada X del punto superior izquierdo del área de impresión */
  x: number;
  /** Coordenada Y del punto superior izquierdo del área de impresión */
  y: number;
  /** Ancho del área de impresión en píxeles */
  width: number;
  /** Alto del área de impresión en píxeles */
  height: number;
}

/**
 * Interfaz de configuración para la inicialización del canvas de Fabric.js.
 * Define todas las opciones disponibles para personalizar el comportamiento,
 * apariencia y funcionalidades del canvas al momento de creación.
 *
 * @interface
 * @since v1.0.0
 *
 * @example
 * ```typescript
 * // Configuración básica
 * const basicConfig: FabricCanvasConfig = {
 *   width: 800,
 *   height: 600,
 *   backgroundColor: '#ffffff'
 * };
 *
 * // Configuración avanzada con área de impresión y auto-guardado
 * const advancedConfig: FabricCanvasConfig = {
 *   width: 1200,
 *   height: 800,
 *   backgroundColor: '#f0f0f0',
 *   selection: true,
 *   preserveObjectStacking: true,
 *   enableAutoSave: true,
 *   maxHistorySize: 50,
 *   printArea: {
 *     x: 100,
 *     y: 100,
 *     width: 1000,
 *     height: 600
 *   }
 * };
 *
 * // Uso en componente Angular con inject()
 * @Component({
 *   selector: 'app-canvas-editor',
 *   template: '<canvas #canvasElement></canvas>'
 * })
 * export class CanvasEditorComponent {
 *   private readonly fabricService = inject(FabricCanvasService);
 *   private readonly canvasElement = viewChild<ElementRef<HTMLCanvasElement>>('canvasElement');
 *
 *   ngAfterViewInit() {
 *     const canvasEl = this.canvasElement();
 *     if (canvasEl) {
 *       this.fabricService.initializeCanvas(canvasEl.nativeElement, advancedConfig);
 *     }
 *   }
 * }
 * ```
 *
 * @see {@link CanvasState} para propiedades de estado del canvas
 * @see {@link PrintArea} para definición del área de impresión
 * @see {@link FabricCanvasService.initializeCanvas} para uso de la configuración
 */
export interface FabricCanvasConfig {
  /** Ancho inicial del canvas en píxeles. Si no se especifica, usa el ancho del elemento HTML */
  width?: number;
  /** Alto inicial del canvas en píxeles. Si no se especifica, usa el alto del elemento HTML */
  height?: number;
  /** Color de fondo inicial del canvas. Por defecto: '#ffffff' */
  backgroundColor?: string;
  /** Habilita la selección múltiple de objetos. Por defecto: true */
  selection?: boolean;
  /** Preserva el orden de apilamiento de objetos durante operaciones. Por defecto: true */
  preserveObjectStacking?: boolean;
  /** Configuración del área de impresión visible en el canvas */
  printArea?: PrintArea;
  /** Habilita el guardado automático de cambios. Por defecto: false */
  enableAutoSave?: boolean;
  /** Número máximo de estados en el historial para undo/redo. Por defecto: 50 */
  maxHistorySize?: number;
}

/**
 * Interfaz que representa el resultado de la validación del canvas y sus elementos.
 * Proporciona información sobre la validez del diseño y advertencias específicas
 * que pueden afectar la funcionalidad o la salida final.
 *
 * @interface
 * @since v1.1.0
 *
 * @example
 * ```typescript
 * // Resultado de validación exitosa
 * const validResult: ValidationResult = {
 *   isValid: true,
 *   warnings: []
 * };
 *
 * // Resultado con advertencias
 * const warningResult: ValidationResult = {
 *   isValid: true,
 *   warnings: [
 *     'Algunos objetos están fuera del área de impresión',
 *     'La resolución puede ser baja para impresión'
 *   ]
 * };
 *
 * // Resultado inválido
 * const invalidResult: ValidationResult = {
 *   isValid: false,
 *   warnings: [
 *     'El canvas está vacío',
 *     'No se ha definido área de impresión'
 *   ]
 * };
 *
 * // Uso en componente con signals
 * @Component({
 *   selector: 'app-validation-panel',
 *   template: `
 *     <div class="validation-panel" [class.error]="!validation().isValid">
 *       <h4>Estado de Validación</h4>
 *       <p>{{ validation().isValid ? '✓ Válido' : '⚠ Revisar' }}</p>
 *       @for (warning of validation().warnings; track warning) {
 *         <p class="warning">{{ warning }}</p>
 *       }
 *     </div>
 *   `
 * })
 * export class ValidationPanelComponent {
 *   private readonly fabricService = inject(FabricCanvasService);
 *
 *   protected readonly validation = computed(() =>
 *     this.fabricService.validatePrintArea()
 *   );
 *
 *   protected readonly hasWarnings = computed(() =>
 *     this.validation().warnings.length > 0
 *   );
 * }
 * ```
 *
 * @see {@link FabricCanvasService.validatePrintArea} para obtener resultados de validación
 * @see {@link PrintArea} para configuración del área a validar
 */
export interface ValidationResult {
  /** Indica si el canvas y su contenido pasan todas las validaciones críticas */
  isValid: boolean;
  /** Array de mensajes de advertencia que no impiden la funcionalidad pero requieren atención */
  warnings: string[];
}
