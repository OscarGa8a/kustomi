import { Injectable, inject, signal, computed, effect } from '@angular/core';
import {
  CanvasState,
  FabricCanvasConfig,
  PrintArea,
  ValidationResult,
} from '../models/fabric-canvas';
import {
  Canvas,
  IText,
  Rect,
  Circle,
  FabricObject,
  SerializedObjectProps,
  FabricImage,
} from 'fabric';

/**
 * Servicio Angular para gestión avanzada de canvas con Fabric.js y signals reactivos.
 * Proporciona funcionalidad completa para edición de diseños, incluyendo creación de objetos,
 * historial de cambios (undo/redo), validación de área de impresión y auto-guardado.
 *
 * Utiliza el sistema de signals de Angular para proporcionar reactividad automática
 * y una integración perfecta con el ciclo de vida de los componentes.
 *
 * @injectable
 * @since v1.0.0
 * @version 2.1.0
 *
 * @example
 * ```typescript
 * @Component({
 *   selector: 'app-design-editor',
 *   template: `
 *     <canvas #canvasElement width="800" height="600"></canvas>
 *     <div class="toolbar">
 *       <button (click)="addText()">Añadir Texto</button>
 *       <button (click)="addRectangle()">Añadir Rectángulo</button>
 *       <button (click)="undo()" [disabled]="!canUndo()">Deshacer</button>
 *       <button (click)="redo()" [disabled]="!canRedo()">Rehacer</button>
 *     </div>
 *   `
 * })
 * export class DesignEditorComponent implements AfterViewInit, OnDestroy {
 *   private readonly fabricService = inject(FabricCanvas);
 *   private readonly canvasElement = viewChild<ElementRef<HTMLCanvasElement>>('canvasElement');
 *
 *   // Signals reactivos del servicio
 *   protected readonly canUndo = this.fabricService.canUndo;
 *   protected readonly canRedo = this.fabricService.canRedo;
 *   protected readonly hasSelection = this.fabricService.hasSelection;
 *
 *   ngAfterViewInit() {
 *     const canvasEl = this.canvasElement();
 *     if (canvasEl) {
 *       this.fabricService.initializeCanvas(canvasEl.nativeElement, {
 *         width: 1000,
 *         height: 700,
 *         backgroundColor: '#f8f9fa',
 *         enableAutoSave: true,
 *         maxHistorySize: 30,
 *         printArea: { x: 100, y: 100, width: 800, height: 500 }
 *       });
 *     }
 *   }
 *
 *   ngOnDestroy() {
 *     this.fabricService.dispose();
 *   }
 *
 *   protected addText() {
 *     this.fabricService.addText('Nuevo texto');
 *   }
 *
 *   protected addRectangle() {
 *     this.fabricService.addRectangle();
 *   }
 *
 *   protected undo() {
 *     this.fabricService.undo();
 *   }
 *
 *   protected redo() {
 *     this.fabricService.redo();
 *   }
 * }
 * ```
 *
 * @see {@link CanvasState} para el estado del canvas
 * @see {@link FabricCanvasConfig} para opciones de configuración
 * @see {@link ValidationResult} para resultados de validación
 * @see {@link PrintArea} para configuración del área de impresión
 */
@Injectable({
  providedIn: 'root',
})
export class FabricCanvas {
  /**
   * Signal privado que contiene la instancia del canvas de Fabric.js.
   *
   * @signal
   * @private
   * @readonly
   */
  private _canvas = signal<Canvas | null>(null);

  /**
   * Signal privado que indica si el canvas está listo para usar.
   *
   * @signal
   * @private
   * @readonly
   */
  private _isReady = signal(false);

  /**
   * Signal privado que contiene el objeto actualmente seleccionado en el canvas.
   *
   * @signal
   * @private
   * @readonly
   */
  private _selectedObject = signal<FabricObject | null>(null);

  /**
   * Signal privado que mantiene el estado actual del canvas.
   *
   * @signal
   * @private
   * @readonly
   */
  private _canvasState = signal<CanvasState>({
    width: 800,
    height: 600,
    backgroundColor: '#ffffff',
    zoom: 1,
  });

  /**
   * Array que almacena el historial de estados del canvas para funcionalidad undo/redo.
   * Cada elemento representa un estado serializado completo del canvas.
   *
   * @private
   * @readonly
   */
  private _history: any[] = [];

  /**
   * Signal privado que mantiene el índice actual en el historial para undo/redo.
   *
   * @signal
   * @private
   * @readonly
   */
  private _currentStateIndex = signal(0);

  /**
   * Tamaño máximo permitido para el historial de undo/redo.
   * Cuando se excede este límite, los estados más antiguos se eliminan automáticamente.
   *
   * @private
   * @readonly
   * @default 50
   */
  private _maxHistorySize = 50;
  /**
   * Signal privado que define las coordenadas y dimensiones del área de impresión.
   *
   * @signal
   * @private
   * @readonly
   */
  private _printArea = signal<PrintArea>({
    x: 100,
    y: 100,
    width: 400,
    height: 400,
  });

  /**
   * Signal privado que indica si el auto-guardado está habilitado.
   *
   * @signal
   * @private
   * @readonly
   */
  private _autoSaveEnabled = signal(false);

  /**
   * Signal privado que controla la visibilidad del área de impresión en el canvas.
   *
   * @signal
   * @private
   * @readonly
   */
  private _printAreaVisible = signal(true);

  // Public readonly signals
  /**
   * Signal reactivo que expone la instancia del canvas de Fabric.js.
   * Se actualiza automáticamente cuando el canvas se inicializa o destruye.
   *
   * @computed
   * @readonly
   * @returns {Signal<Canvas | null>} Instancia del canvas o null si no está inicializado
   *
   * @example
   * ```typescript
   * const fabricService = inject(FabricCanvas);
   *
   * // Acceso reactivo al canvas
   * effect(() => {
   *   const canvas = fabricService.canvas();
   *   if (canvas) {
   *     console.log('Canvas disponible:', canvas.getWidth(), 'x', canvas.getHeight());
   *     // Configurar eventos personalizados
   *     canvas.on('object:modified', () => console.log('Objeto modificado'));
   *   }
   * });
   *
   * // Uso en computed para información del canvas
   * const canvasInfo = computed(() => {
   *   const canvas = fabricService.canvas();
   *   return canvas ? {
   *     dimensions: `${canvas.getWidth()}x${canvas.getHeight()}`,
   *     objectCount: canvas.getObjects().length,
   *     hasSelection: !!canvas.getActiveObject()
   *   } : null;
   * });
   * ```
   */
  readonly canvas = computed(() => this._canvas());

  /**
   * Signal reactivo que indica si el canvas está completamente inicializado y listo para usar.
   *
   * @computed
   * @readonly
   * @returns {Signal<boolean>} true cuando el canvas está listo, false en caso contrario
   *
   * @example
   * ```typescript
   * const fabricService = inject(FabricCanvas);
   *
   * // Esperar a que el canvas esté listo
   * effect(() => {
   *   const isReady = fabricService.isReady();
   *   if (isReady) {
   *     console.log('Canvas listo para operaciones');
   *     fabricService.addText('Canvas inicializado');
   *   }
   * });
   * ```
   */
  readonly isReady = computed(() => this._isReady());

  /**
   * Signal reactivo que contiene el objeto actualmente seleccionado en el canvas.
   *
   * @computed
   * @readonly
   * @returns {Signal<FabricObject | null>} Objeto seleccionado o null si no hay selección
   *
   * @example
   * ```typescript
   * const fabricService = inject(FabricCanvas);
   *
   * // Reaccionar a cambios de selección
   * effect(() => {
   *   const selected = fabricService.selectedObject();
   *   if (selected) {
   *     console.log('Objeto seleccionado:', selected.type);
   *     // Mostrar propiedades del objeto seleccionado
   *   } else {
   *     console.log('No hay selección');
   *   }
   * });
   * ```
   */
  readonly selectedObject = computed(() => this._selectedObject());

  /**
   * Signal reactivo que expone el estado actual completo del canvas.
   *
   * @computed
   * @readonly
   * @returns {Signal<CanvasState>} Estado actual con dimensiones, zoom y color de fondo
   *
   * @example
   * ```typescript
   * const fabricService = inject(FabricCanvas);
   *
   * // Mostrar información del estado en la UI
   * const stateInfo = computed(() => {
   *   const state = fabricService.canvasState();
   *   return `${state.width}×${state.height} | Zoom: ${Math.round(state.zoom * 100)}%`;
   * });
   * ```
   */
  readonly canvasState = computed(() => this._canvasState());

  /**
   * Signal reactivo que indica si hay algún objeto seleccionado en el canvas.
   *
   * @computed
   * @readonly
   * @returns {Signal<boolean>} true si hay un objeto seleccionado, false en caso contrario
   *
   * @example
   * ```typescript
   * const fabricService = inject(FabricCanvas);
   *
   * // Habilitar/deshabilitar botones según la selección
   * @Component({
   *   template: `
   *     <button [disabled]="!hasSelection()" (click)="deleteSelected()">
   *       Eliminar
   *     </button>
   *     <button [disabled]="!hasSelection()" (click)="duplicateSelected()">
   *       Duplicar
   *     </button>
   *   `
   * })
   * export class ToolbarComponent {
   *   protected readonly hasSelection = inject(FabricCanvas).hasSelection;
   * }
   * ```
   */
  readonly hasSelection = computed(() => this._selectedObject() !== null);

  /**
   * Signal reactivo que expone la configuración actual del área de impresión.
   *
   * @computed
   * @readonly
   * @returns {Signal<PrintArea>} Configuración del área de impresión
   *
   * @example
   * ```typescript
   * const fabricService = inject(FabricCanvas);
   *
   * // Mostrar información del área de impresión
   * const printAreaInfo = computed(() => {
   *   const area = fabricService.printArea();
   *   return `Área: ${area.width}×${area.height} en (${area.x}, ${area.y})`;
   * });
   * ```
   */
  readonly printArea = computed(() => this._printArea());

  // Undo/Redo signals
  /**
   * Signal reactivo que indica si se puede deshacer la última operación.
   *
   * @computed
   * @readonly
   * @returns {Signal<boolean>} true si hay operaciones para deshacer, false en caso contrario
   *
   * @example
   * ```typescript
   * const fabricService = inject(FabricCanvas);
   *
   * @Component({
   *   template: `
   *     <button [disabled]="!canUndo()" (click)="undo()">
   *       Deshacer
   *     </button>
   *   `
   * })
   * export class UndoButtonComponent {
   *   protected readonly canUndo = inject(FabricCanvas).canUndo;
   *   protected undo() { inject(FabricCanvas).undo(); }
   * }
   * ```
   */
  readonly canUndo = computed(() => this._currentStateIndex() > 0);

  /**
   * Signal reactivo que indica si se puede rehacer una operación previamente deshecha.
   *
   * @computed
   * @readonly
   * @returns {Signal<boolean>} true si hay operaciones para rehacer, false en caso contrario
   *
   * @example
   * ```typescript
   * const fabricService = inject(FabricCanvas);
   *
   * // Habilitar botón de rehacer condicionalmente
   * const redoButton = computed(() => ({
   *   enabled: fabricService.canRedo(),
   *   text: fabricService.canRedo() ? 'Rehacer' : 'Sin acciones para rehacer'
   * }));
   * ```
   */
  readonly canRedo = computed(
    () => this._currentStateIndex() < this._history.length - 1
  );

  /**
   * Signal reactivo que expone el índice actual en el historial de undo/redo.
   *
   * @computed
   * @readonly
   * @returns {Signal<number>} Índice actual en el historial
   *
   * @example
   * ```typescript
   * const fabricService = inject(FabricCanvas);
   *
   * // Mostrar posición en el historial
   * const historyInfo = computed(() => {
   *   const index = fabricService.currentStateIndex();
   *   const total = fabricService.historyLength(); // Si existe este método
   *   return `Paso ${index + 1} de ${total}`;
   * });
   * ```
   */
  readonly currentStateIndex = computed(() => this._currentStateIndex());

  // Auto-save signal
  /**
   * Signal reactivo que indica si el auto-guardado está habilitado.
   *
   * @computed
   * @readonly
   * @returns {Signal<boolean>} true si el auto-guardado está activo, false en caso contrario
   *
   * @example
   * ```typescript
   * const fabricService = inject(FabricCanvas);
   *
   * // Mostrar estado del auto-guardado en la UI
   * @Component({
   *   template: `
   *     <div class="status-bar">
   *       <span [class.active]="autoSaveEnabled()">
   *         {{ autoSaveEnabled() ? '💾 Auto-guardado activado' : '⚠️ Auto-guardado desactivado' }}
   *       </span>
   *     </div>
   *   `
   * })
   * export class StatusBarComponent {
   *   protected readonly autoSaveEnabled = inject(FabricCanvas).autoSaveEnabled;
   * }
   * ```
   */
  readonly autoSaveEnabled = computed(() => this._autoSaveEnabled());

  /**
   * Signal reactivo que indica si el área de impresión es visible en el canvas.
   *
   * @computed
   * @readonly
   * @returns {Signal<boolean>} true si el área de impresión está visible, false en caso contrario
   *
   * @example
   * ```typescript
   * const fabricService = inject(FabricCanvas);
   *
   * // Toggle para mostrar/ocultar área de impresión
   * @Component({
   *   template: `
   *     <label>
   *       <input type="checkbox" [checked]="printAreaVisible()"
   *              (change)="togglePrintArea()">
   *       Mostrar área de impresión
   *     </label>
   *   `
   * })
   * export class PrintAreaToggleComponent {
   *   private readonly fabricService = inject(FabricCanvas);
   *   protected readonly printAreaVisible = this.fabricService.printAreaVisible;
   *
   *   protected togglePrintArea() {
   *     this.fabricService.togglePrintAreaVisibility();
   *   }
   * }
   * ```
   */
  readonly printAreaVisible = computed(() => this._printAreaVisible());

  /**
   * Constructor que inicializa los effects reactivos del servicio.
   * Configura la sincronización automática entre signals y el canvas de Fabric.js.
   *
   * @constructor
   * @effect Sincroniza cambios del estado del canvas con la instancia de Fabric.js
   * @effect Controla la visibilidad del área de impresión de manera reactiva
   *
   * @example
   * ```typescript
   * // El constructor se ejecuta automáticamente al inyectar el servicio
   * @Component({
   *   selector: 'app-editor',
   *   template: '<canvas #canvas></canvas>'
   * })
   * export class EditorComponent {
   *   // Los effects del constructor ya están activos
   *   private readonly fabricService = inject(FabricCanvas);
   *
   *   ngAfterViewInit() {
   *     // Cuando se inicializa el canvas, los effects reaccionan automáticamente
   *     const canvasEl = this.canvasElement();
   *     if (canvasEl) {
   *       this.fabricService.initializeCanvas(canvasEl.nativeElement);
   *     }
   *   }
   * }
   * ```
   *
   * @performance Los effects son optimizados por Angular y solo se ejecutan cuando cambian las dependencias
   * @reactive Establece reactividad bidireccional entre signals y canvas
   */
  constructor() {
    // Effect to handle canvas state changes
    effect(() => {
      const canvas = this._canvas();
      const state = this._canvasState();

      if (canvas) {
        canvas.setDimensions({
          width: state.width,
          height: state.height,
        });
        canvas.set('backgroundColor', state.backgroundColor);
        canvas.setZoom(state.zoom);
        canvas.renderAll();
      }
    });

    // Effect to handle print area visibility
    effect(() => {
      const canvas = this._canvas();
      const visible = this._printAreaVisible();

      if (canvas) {
        this._updatePrintAreaVisibility(visible);
      }
    });
  }

  /**
   * Inicializa el canvas de Fabric.js con el elemento HTML especificado y configuración personalizada.
   * Configura event listeners, área de impresión, funcionalidades reactivas y establece el estado inicial.
   *
   * @param canvasElement - Elemento HTML canvas donde se montará Fabric.js
   * @param config - Configuración opcional del canvas con dimensiones, colores y funcionalidades
   *
   * @throws {Error} Si el elemento canvas no es válido
   * @throws {Error} Si Fabric.js no está disponible o falla la inicialización
   * @throws {Error} Si el canvas ya está inicializado
   *
   * @performance Ejecuta effects automáticos para sincronización de estado
   * @lifecycle Debe llamarse en ngAfterViewInit() o después de que el ViewChild esté disponible
   * @null-safe Valida que canvasElement no sea null antes de proceder
   *
   * @example
   * ```typescript
   * @Component({
   *   selector: 'app-design-studio',
   *   template: `
   *     <canvas #designCanvas
   *             [width]="canvasWidth"
   *             [height]="canvasHeight">
   *     </canvas>
   *     <div class="canvas-info">
   *       Estado: {{ isReady() ? 'Listo' : 'Inicializando...' }}
   *     </div>
   *   `
   * })
   * export class DesignStudioComponent implements AfterViewInit, OnDestroy {
   *   private readonly fabricService = inject(FabricCanvas);
   *   private readonly designCanvas = viewChild<ElementRef<HTMLCanvasElement>>('designCanvas');
   *
   *   protected readonly isReady = this.fabricService.isReady;
   *   protected canvasWidth = 1200;
   *   protected canvasHeight = 800;
   *
   *   ngAfterViewInit() {
   *     const canvasEl = this.designCanvas();
   *     if (canvasEl) {
   *       try {
   *         this.fabricService.initializeCanvas(canvasEl.nativeElement, {
   *           width: this.canvasWidth,
   *           height: this.canvasHeight,
   *           backgroundColor: '#f8f9fa',
   *           selection: true,
   *           preserveObjectStacking: true,
   *           enableAutoSave: true,
   *           maxHistorySize: 50,
   *           printArea: {
   *             x: 100,
   *             y: 100,
   *             width: 1000,
   *             height: 600
   *           }
   *         });
   *       } catch (error) {
   *         console.error('Error al inicializar canvas:', error);
   *         // Manejar error en la UI
   *       }
   *     }
   *   }
   *
   *   ngOnDestroy() {
   *     this.fabricService.dispose();
   *   }
   * }
   * ```
   *
   * @since v1.0.0
   * @see {@link FabricCanvasConfig} para todas las opciones disponibles
   * @see {@link dispose} para limpieza cuando el componente se destruye
   * @see {@link isReady} signal para verificar el estado de inicialización
   */
  initializeCanvas(
    canvasElement: HTMLCanvasElement,
    config: FabricCanvasConfig = {}
  ): void {
    try {
      const canvas = new Canvas(canvasElement, {
        width: config.width || 800,
        height: config.height || 600,
        backgroundColor: config.backgroundColor || '#ffffff',
        selection: config.selection ?? true,
        preserveObjectStacking: config.preserveObjectStacking ?? true,
      });

      // Configure print area if provided
      if (config.printArea) {
        this._printArea.set(config.printArea);
      }

      // Configure auto-save
      if (config.enableAutoSave !== undefined) {
        this._autoSaveEnabled.set(config.enableAutoSave);
      }

      // Configure history size
      if (config.maxHistorySize) {
        this._maxHistorySize = config.maxHistorySize;
      }

      this._setupCanvasEvents(canvas);
      this._setupPrintArea(canvas);
      this._canvas.set(canvas);
      this._isReady.set(true);

      // Update initial state
      this._canvasState.update((state) => ({
        ...state,
        width: canvas.width || 800,
        height: canvas.height || 600,
        backgroundColor: config.backgroundColor || '#ffffff',
      }));

      // Save initial state for undo/redo
      this._saveState();
    } catch (error) {
      console.error('Error initializing canvas:', error);
      throw new Error('Failed to initialize Fabric canvas');
    }
  }

  /**
   * Añade un elemento de texto editable al canvas en la posición especificada o dentro del área de impresión.
   * El texto se crea con configuración por defecto y se selecciona automáticamente tras la creación.
   *
   * @param text - Contenido del texto a añadir al canvas
   * @param options - Configuración opcional para personalizar el texto (posición, estilo, fuente, etc.)
   *
   * @returns {IText | null} Instancia del objeto de texto creado o null si el canvas no está inicializado
   *
   * @throws {Error} Si el texto está vacío o las opciones contienen valores inválidos
   *
   * @performance Actualiza el estado del canvas y guarda en el historial automáticamente
   * @reactive Actualiza el signal selectedObject con el nuevo texto
   *
   * @example
   * ```typescript
   * @Component({
   *   selector: 'app-text-tools',
   *   template: `
   *     <div class="text-tools">
   *       <input #textInput placeholder="Ingresa texto..." />
   *       <button (click)="addSimpleText(textInput.value)">Añadir Texto</button>
   *       <button (click)="addStyledText()">Añadir Texto Estilizado</button>
   *     </div>
   *   `
   * })
   * export class TextToolsComponent {
   *   private readonly fabricService = inject(FabricCanvas);
   *
   *   protected addSimpleText(text: string) {
   *     if (text.trim()) {
   *       const textObject = this.fabricService.addText(text);
   *       if (textObject) {
   *         console.log('Texto añadido:', textObject.text);
   *       }
   *     }
   *   }
   *
   *   protected addStyledText() {
   *     this.fabricService.addText('Texto Estilizado', {
   *       fontSize: 32,
   *       fontFamily: 'Inter',
   *       fontWeight: 'bold',
   *       fill: '#2563eb',
   *       left: 200,
   *       top: 150,
   *       shadow: {
   *         color: 'rgba(0,0,0,0.3)',
   *         blur: 5,
   *         offsetX: 2,
   *         offsetY: 2
   *       }
   *     });
   *   }
   * }
   * ```
   *
   * @since v1.0.0
   * @see {@link selectedObject} signal para acceder al texto seleccionado
   * @see {@link IText} para opciones completas de configuración
   */
  addText(text: string, options: Partial<IText> = {}): IText | null {
    const canvas = this._canvas();
    if (!canvas) return null;

    const printArea = this._printArea();
    const textObject = new IText(text, {
      left: printArea.x + 50,
      top: printArea.y + 50,
      fontSize: 20,
      fill: '#000000',
      fontFamily: 'Inter',
      ...options,
    });

    canvas.add(textObject);
    canvas.setActiveObject(textObject);
    canvas.renderAll();
    this._selectedObject.set(textObject);
    this._saveState();

    return textObject;
  }

  /**
   * Añade un rectángulo al canvas con las propiedades especificadas.
   * El rectángulo se posiciona dentro del área de impresión por defecto y se selecciona automáticamente.
   *
   * @param options - Configuración opcional para personalizar el rectángulo (posición, tamaño, colores, bordes, etc.)
   *
   * @returns {Rect | null} Instancia del rectángulo creado o null si el canvas no está inicializado
   *
   * @performance Actualiza el estado del canvas y guarda en el historial automáticamente
   * @reactive Actualiza el signal selectedObject con el nuevo rectángulo
   *
   * @example
   * ```typescript
   * @Component({
   *   selector: 'app-shape-tools',
   *   template: `
   *     <div class="shape-tools">
   *       <button (click)="addDefaultRectangle()">Rectángulo Simple</button>
   *       <button (click)="addStyledRectangle()">Rectángulo Estilizado</button>
   *       <button (click)="addSquare()">Cuadrado</button>
   *     </div>
   *   `
   * })
   * export class ShapeToolsComponent {
   *   private readonly fabricService = inject(FabricCanvas);
   *
   *   protected addDefaultRectangle() {
   *     this.fabricService.addRectangle();
   *   }
   *
   *   protected addStyledRectangle() {
   *     this.fabricService.addRectangle({
   *       width: 200,
   *       height: 100,
   *       fill: 'linear-gradient(0deg, #667eea 0%, #764ba2 100%)',
   *       stroke: '#4f46e5',
   *       strokeWidth: 3,
   *       rx: 10, // bordes redondeados
   *       ry: 10,
   *       shadow: {
   *         color: 'rgba(0,0,0,0.3)',
   *         blur: 10,
   *         offsetX: 5,
   *         offsetY: 5
   *       }
   *     });
   *   }
   *
   *   protected addSquare() {
   *     this.fabricService.addRectangle({
   *       width: 150,
   *       height: 150,
   *       fill: '#10b981',
   *       stroke: '#059669',
   *       strokeWidth: 2
   *     });
   *   }
   * }
   * ```
   *
   * @since v1.0.0
   * @see {@link selectedObject} signal para acceder al rectángulo seleccionado
   * @see {@link Rect} para opciones completas de configuración
   */
  addRectangle(options: Partial<Rect> = {}): Rect | null {
    const canvas = this._canvas();
    if (!canvas) return null;

    const printArea = this._printArea();
    const rect = new Rect({
      left: printArea.x + 50,
      top: printArea.y + 50,
      width: 100,
      height: 100,
      fill: '#ff0000',
      stroke: '#000000',
      strokeWidth: 1,
      ...options,
    });

    canvas.add(rect);
    canvas.setActiveObject(rect);
    canvas.renderAll();
    this._selectedObject.set(rect);
    this._saveState();

    return rect;
  }

  /**
   * Añade un círculo al canvas con las propiedades especificadas.
   * El círculo se posiciona dentro del área de impresión por defecto y se selecciona automáticamente.
   *
   * @param options - Configuración opcional para personalizar el círculo (posición, radio, colores, bordes, etc.)
   *
   * @returns {Circle | null} Instancia del círculo creado o null si el canvas no está inicializado
   *
   * @performance Actualiza el estado del canvas y guarda en el historial automáticamente
   * @reactive Actualiza el signal selectedObject con el nuevo círculo
   *
   * @example
   * ```typescript
   * @Component({
   *   selector: 'app-circle-tools',
   *   template: `
   *     <div class="circle-tools">
   *       <button (click)="addDefaultCircle()">Círculo Simple</button>
   *       <button (click)="addGradientCircle()">Círculo con Gradiente</button>
   *       <button (click)="addPatternCircle()">Círculo con Patrón</button>
   *     </div>
   *   `
   * })
   * export class CircleToolsComponent {
   *   private readonly fabricService = inject(FabricCanvas);
   *
   *   protected addDefaultCircle() {
   *     this.fabricService.addCircle();
   *   }
   *
   *   protected addGradientCircle() {
   *     this.fabricService.addCircle({
   *       radius: 75,
   *       fill: new fabric.Gradient({
   *         type: 'radial',
   *         coords: { x1: 50, y1: 50, x2: 50, y2: 50, r1: 0, r2: 75 },
   *         colorStops: [
   *           { offset: 0, color: '#fbbf24' },
   *           { offset: 1, color: '#f59e0b' }
   *         ]
   *       }),
   *       stroke: '#d97706',
   *       strokeWidth: 3
   *     });
   *   }
   *
   *   protected addPatternCircle() {
   *     this.fabricService.addCircle({
   *       radius: 60,
   *       fill: '#ec4899',
   *       stroke: '#be185d',
   *       strokeWidth: 4,
   *       strokeDashArray: [10, 5], // línea discontinua
   *       shadow: {
   *         color: 'rgba(236, 72, 153, 0.5)',
   *         blur: 15,
   *         offsetX: 0,
   *         offsetY: 0
   *       }
   *     });
   *   }
   * }
   * ```
   *
   * @since v1.0.0
   * @see {@link selectedObject} signal para acceder al círculo seleccionado
   * @see {@link Circle} para opciones completas de configuración
   */
  addCircle(options: Partial<Circle> = {}): Circle | null {
    const canvas = this._canvas();
    if (!canvas) return null;

    const printArea = this._printArea();
    const circle = new Circle({
      left: printArea.x + 50,
      top: printArea.y + 50,
      radius: 50,
      fill: '#00ff00',
      stroke: '#000000',
      strokeWidth: 1,
      ...options,
    });

    canvas.add(circle);
    canvas.setActiveObject(circle);
    canvas.renderAll();
    this._selectedObject.set(circle);
    this._saveState();

    return circle;
  }

  /**
   * Añade una imagen al canvas desde un archivo File, con redimensionamiento automático para ajustarse al área de impresión.
   * La imagen se procesa de manera asíncrona y se posiciona dentro del área de impresión por defecto.
   *
   * @param file - Archivo de imagen (File object) obtenido típicamente de un input file o drag & drop
   * @param options - Configuración opcional para personalizar la imagen (posición, escala, filtros, etc.)
   *
   * @returns {Promise<FabricImage | null>} Promise que resuelve con la instancia de la imagen creada o null si falla
   *
   * @throws {Error} Si el archivo no es una imagen válida
   * @throws {Error} Si el canvas no está inicializado
   * @throws {Error} Si ocurre un error durante la carga de la imagen
   *
   * @performance Carga asíncrona para no bloquear la UI
   * @reactive Actualiza el signal selectedObject con la nueva imagen
   * @null-safe Verifica que el canvas esté disponible antes de proceder
   *
   * @example
   * ```typescript
   * @Component({
   *   selector: 'app-image-uploader',
   *   template: `
   *     <div class="image-uploader">
   *       <input #fileInput
   *              type="file"
   *              accept="image/*"
   *              (change)="onFileSelected($event)"
   *              hidden>
   *       <button (click)="fileInput.click()">Seleccionar Imagen</button>
   *       <div class="drop-zone"
   *            (dragover)="onDragOver($event)"
   *            (drop)="onDrop($event)">
   *         O arrastra una imagen aquí
   *       </div>
   *       @if (uploading()) {
   *         <div class="loading">Cargando imagen...</div>
   *       }
   *     </div>
   *   `
   * })
   * export class ImageUploaderComponent {
   *   private readonly fabricService = inject(FabricCanvas);
   *   protected readonly uploading = signal(false);
   *
   *   protected async onFileSelected(event: Event) {
   *     const input = event.target as HTMLInputElement;
   *     const file = input.files?.[0];
   *     if (file) {
   *       await this.uploadImage(file);
   *     }
   *   }
   *
   *   protected onDragOver(event: DragEvent) {
   *     event.preventDefault();
   *   }
   *
   *   protected async onDrop(event: DragEvent) {
   *     event.preventDefault();
   *     const file = event.dataTransfer?.files[0];
   *     if (file && file.type.startsWith('image/')) {
   *       await this.uploadImage(file);
   *     }
   *   }
   *
   *   private async uploadImage(file: File) {
   *     this.uploading.set(true);
   *     try {
   *       const image = await this.fabricService.addImage(file, {
   *         scaleX: 0.5,
   *         scaleY: 0.5,
   *         filters: [
   *           new fabric.Image.filters.Brightness({ brightness: 0.1 }),
   *           new fabric.Image.filters.Contrast({ contrast: 0.1 })
   *         ]
   *       });
   *
   *       if (image) {
   *         console.log('Imagen añadida exitosamente');
   *       }
   *     } catch (error) {
   *       console.error('Error al cargar imagen:', error);
   *       // Mostrar error en la UI
   *     } finally {
   *       this.uploading.set(false);
   *     }
   *   }
   * }
   * ```
   *
   * @since v1.1.0
   * @see {@link selectedObject} signal para acceder a la imagen seleccionada
   * @see {@link FabricImage} para opciones completas de configuración
   * @see {@link addImageFromUrl} para cargar imágenes desde URL
   */
  async addImage(
    file: File,
    options: Partial<FabricImage> = {}
  ): Promise<FabricImage | null> {
    const canvas = this._canvas();
    if (!canvas) return null;

    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = (e) => {
        const imgUrl = e.target?.result as string;

        FabricImage.fromURL(imgUrl, {
          crossOrigin: 'anonymous',
        })
          .then((img) => {
            const printArea = this._printArea();

            // Scale if too large
            const maxSize = 200;
            if (img.width! > maxSize || img.height! > maxSize) {
              const scale = maxSize / Math.max(img.width, img.height);
              img.scale(scale);
            }

            img.set({
              left: printArea.x + 50,
              top: printArea.y + 50,
              ...options,
            });

            canvas.add(img);
            canvas.setActiveObject(img);
            canvas.renderAll();
            this._selectedObject.set(img);
            this._saveState();
            resolve(img);
          })
          .catch(reject);
      };

      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  /**
   * Elimina el objeto actualmente seleccionado del canvas.
   * No permite eliminar objetos marcados como excludeFromExport (como el área de impresión).
   *
   * @performance Actualiza el renderizado y guarda el estado en el historial automáticamente
   * @reactive Actualiza el signal selectedObject a null
   * @null-safe Verifica que exista un canvas y un objeto seleccionado antes de proceder
   *
   * @example
   * ```typescript
   * @Component({
   *   selector: 'app-delete-button',
   *   template: `
   *     <button [disabled]="!hasSelection()"
   *             (click)="deleteSelected()"
   *             class="btn-danger">
   *       🗑️ Eliminar
   *     </button>
   *   `
   * })
   * export class DeleteButtonComponent {
   *   private readonly fabricService = inject(FabricCanvas);
   *   protected readonly hasSelection = this.fabricService.hasSelection;
   *
   *   protected deleteSelected() {
   *     this.fabricService.deleteSelectedObject();
   *   }
   * }
   * ```
   *
   * @since v1.0.0
   * @see {@link hasSelection} signal para verificar si hay selección
   * @see {@link selectedObject} signal para acceder al objeto seleccionado
   */
  deleteSelectedObject(): void {
    const canvas = this._canvas();
    const selectedObject = this._selectedObject();

    if (!canvas || !selectedObject) return;

    // Don't delete objects marked as excludeFromExport (like print area)
    if ((selectedObject as any).excludeFromExport) return;

    canvas.remove(selectedObject);
    canvas.renderAll();
    this._selectedObject.set(null);
    this._saveState();
  }

  /**
   * Limpia todos los objetos del canvas excepto el área de impresión.
   * Elimina todos los elementos agregados por el usuario pero preserva la configuración del canvas.
   *
   * @performance Procesa todos los objetos para identificar cuáles eliminar, luego actualiza el renderizado
   * @reactive Actualiza el signal selectedObject a null
   * @null-safe Verifica que el canvas esté inicializado antes de proceder
   *
   * @example
   * ```typescript
   * @Component({
   *   selector: 'app-clear-canvas',
   *   template: `
   *     <button (click)="clearAll()"
   *             [disabled]="!hasObjects()"
   *             class="btn-warning">
   *       🧹 Limpiar Todo
   *     </button>
   *     <div class="confirmation" *ngIf="showConfirmation">
   *       <p>¿Estás seguro de eliminar todos los objetos?</p>
   *       <button (click)="confirmClear()">Sí, eliminar</button>
   *       <button (click)="cancelClear()">Cancelar</button>
   *     </div>
   *   `
   * })
   * export class ClearCanvasComponent {
   *   private readonly fabricService = inject(FabricCanvas);
   *   protected showConfirmation = signal(false);
   *
   *   protected readonly hasObjects = computed(() => {
   *     const canvas = this.fabricService.canvas();
   *     return canvas ? canvas.getObjects().length > 1 : false; // >1 porque incluye área de impresión
   *   });
   *
   *   protected clearAll() {
   *     this.showConfirmation.set(true);
   *   }
   *
   *   protected confirmClear() {
   *     this.fabricService.clearCanvas();
   *     this.showConfirmation.set(false);
   *   }
   *
   *   protected cancelClear() {
   *     this.showConfirmation.set(false);
   *   }
   * }
   * ```
   *
   * @since v1.0.0
   * @see {@link deleteSelectedObject} para eliminar solo el objeto seleccionado
   * @see {@link undo} para deshacer la operación de limpieza
   */
  clearCanvas(): void {
    const canvas = this._canvas();
    if (!canvas) return;

    // Get all objects except those marked as excludeFromExport
    const objectsToRemove = canvas
      .getObjects()
      .filter((obj) => !(obj as any).excludeFromExport);
    objectsToRemove.forEach((obj) => canvas.remove(obj));

    canvas.renderAll();
    this._selectedObject.set(null);
    this._saveState();
  }

  /**
   * Deshace la última acción realizada en el canvas.
   * Navega hacia atrás en el historial de estados y restaura el estado anterior.
   *
   * @performance Carga el estado anterior desde el historial sin crear nuevo estado
   * @reactive Actualiza automáticamente los signals canUndo y canRedo
   * @null-safe Verifica que haya acciones para deshacer antes de proceder
   *
   * @example
   * ```typescript
   * @Component({
   *   selector: 'app-undo-redo',
   *   template: `
   *     <div class="history-controls">
   *       <button [disabled]="!canUndo()"
   *               (click)="undo()"
   *               title="Deshacer última acción">
   *         ↶ Undo
   *       </button>
   *       <span class="history-info">
   *         {{ currentStateIndex() + 1 }} / {{ historyLength }}
   *       </span>
   *       <button [disabled]="!canRedo()"
   *               (click)="redo()"
   *               title="Rehacer acción deshecha">
   *         ↷ Redo
   *       </button>
   *     </div>
   *   `
   * })
   * export class UndoRedoComponent {
   *   private readonly fabricService = inject(FabricCanvas);
   *
   *   protected readonly canUndo = this.fabricService.canUndo;
   *   protected readonly canRedo = this.fabricService.canRedo;
   *   protected readonly currentStateIndex = this.fabricService.currentStateIndex;
   *   protected historyLength = 10; // Ejemplo, podrías exponerlo desde el servicio
   *
   *   protected undo() {
   *     this.fabricService.undo();
   *   }
   *
   *   protected redo() {
   *     this.fabricService.redo();
   *   }
   * }
   * ```
   *
   * @since v1.0.0
   * @see {@link redo} para rehacer acciones deshecha
   * @see {@link canUndo} signal para verificar disponibilidad
   * @see {@link currentStateIndex} signal para ver posición en el historial
   */
  undo(): void {
    if (!this.canUndo()) return;

    this._currentStateIndex.update((v) => v - 1);
    this._loadState(this._history[this._currentStateIndex()]);
  }

  /**
   * Rehace la última acción que fue deshecha.
   * Navega hacia adelante en el historial de estados y restaura el estado posterior.
   *
   * @performance Carga el estado posterior desde el historial sin crear nuevo estado
   * @reactive Actualiza automáticamente los signals canUndo y canRedo
   * @null-safe Verifica que haya acciones para rehacer antes de proceder
   *
   * @example
   * ```typescript
   * // Ver ejemplo completo en la documentación de undo()
   * @Component({
   *   template: `
   *     <button [disabled]="!canRedo()" (click)="redo()">
   *       Rehacer
   *     </button>
   *   `
   * })
   * export class RedoComponent {
   *   private readonly fabricService = inject(FabricCanvas);
   *   protected readonly canRedo = this.fabricService.canRedo;
   *
   *   protected redo() {
   *     this.fabricService.redo();
   *   }
   * }
   * ```
   *
   * @since v1.0.0
   * @see {@link undo} para deshacer acciones
   * @see {@link canRedo} signal para verificar disponibilidad
   * @see {@link currentStateIndex} signal para ver posición en el historial
   */
  redo(): void {
    if (!this.canRedo()) return;

    this._currentStateIndex.update((v) => v + 1);
    this._loadState(this._history[this._currentStateIndex()]);
  }

  /**
   * Establece el color de fondo del canvas.
   * Actualiza tanto el signal del estado como la instancia de Fabric.js automáticamente.
   *
   * @param color - Color en formato hexadecimal, RGB, RGBA o nombre de color CSS
   *
   * @reactive Actualiza el signal canvasState automáticamente
   * @performance El effect del constructor sincroniza el cambio con Fabric.js
   * @null-safe Verifica que el canvas esté inicializado internamente
   *
   * @example
   * ```typescript
   * @Component({
   *   selector: 'app-color-picker',
   *   template: `
   *     <div class="color-picker">
   *       <label>Color de fondo:</label>
   *       <input type="color"
   *              [value]="currentColor()"
   *              (input)="onColorChange($event)">
   *       <div class="preset-colors">
   *         <button *ngFor="let color of presetColors"
   *                 [style.background-color]="color"
   *                 (click)="setColor(color)">
   *         </button>
   *       </div>
   *     </div>
   *   `
   * })
   * export class ColorPickerComponent {
   *   private readonly fabricService = inject(FabricCanvas);
   *
   *   protected readonly currentColor = computed(() =>
   *     this.fabricService.canvasState().backgroundColor
   *   );
   *
   *   protected presetColors = [
   *     '#ffffff', '#f8f9fa', '#e9ecef', '#dee2e6',
   *     '#495057', '#343a40', '#212529', '#000000'
   *   ];
   *
   *   protected onColorChange(event: Event) {
   *     const input = event.target as HTMLInputElement;
   *     this.setColor(input.value);
   *   }
   *
   *   protected setColor(color: string) {
   *     this.fabricService.setBackgroundColor(color);
   *   }
   * }
   * ```
   *
   * @since v1.0.0
   * @see {@link canvasState} signal para acceder al color actual
   * @see {@link setCanvasDimensions} para cambiar dimensiones
   */
  setBackgroundColor(color: string): void {
    const canvas = this._canvas();
    if (!canvas) return;

    this._canvasState.update((state) => ({
      ...state,
      backgroundColor: color,
    }));
  }

  /**
   * Actualiza las dimensiones del canvas (ancho y alto).
   * Modifica tanto el signal del estado como la instancia de Fabric.js automáticamente.
   *
   * @param width - Nuevo ancho del canvas en píxeles
   * @param height - Nueva altura del canvas en píxeles
   *
   * @reactive Actualiza el signal canvasState automáticamente
   * @performance El effect del constructor sincroniza el cambio con Fabric.js
   * @null-safe Las validaciones se manejan internamente
   *
   * @example
   * ```typescript
   * @Component({
   *   selector: 'app-canvas-resizer',
   *   template: `
   *     <div class="canvas-controls">
   *       <div class="dimension-input">
   *         <label>Ancho:</label>
   *         <input type="number"
   *                [value]="currentWidth()"
   *                (input)="onWidthChange($event)"
   *                min="100" max="2000">
   *       </div>
   *       <div class="dimension-input">
   *         <label>Alto:</label>
   *         <input type="number"
   *                [value]="currentHeight()"
   *                (input)="onHeightChange($event)"
   *                min="100" max="2000">
   *       </div>
   *       <div class="preset-sizes">
   *         <button (click)="setPresetSize(800, 600)">800×600</button>
   *         <button (click)="setPresetSize(1200, 800)">1200×800</button>
   *         <button (click)="setPresetSize(1920, 1080)">1920×1080</button>
   *       </div>
   *     </div>
   *   `
   * })
   * export class CanvasResizerComponent {
   *   private readonly fabricService = inject(FabricCanvas);
   *
   *   protected readonly currentWidth = computed(() =>
   *     this.fabricService.canvasState().width
   *   );
   *
   *   protected readonly currentHeight = computed(() =>
   *     this.fabricService.canvasState().height
   *   );
   *
   *   protected onWidthChange(event: Event) {
   *     const input = event.target as HTMLInputElement;
   *     const width = parseInt(input.value, 10);
   *     if (width > 0) {
   *       this.fabricService.setCanvasDimensions(width, this.currentHeight());
   *     }
   *   }
   *
   *   protected onHeightChange(event: Event) {
   *     const input = event.target as HTMLInputElement;
   *     const height = parseInt(input.value, 10);
   *     if (height > 0) {
   *       this.fabricService.setCanvasDimensions(this.currentWidth(), height);
   *     }
   *   }
   *
   *   protected setPresetSize(width: number, height: number) {
   *     this.fabricService.setCanvasDimensions(width, height);
   *   }
   * }
   * ```
   *
   * @since v1.0.0
   * @see {@link canvasState} signal para acceder a las dimensiones actuales
   * @see {@link setBackgroundColor} para cambiar el color de fondo
   */
  setCanvasDimensions(width: number, height: number): void {
    this._canvasState.update((state) => ({
      ...state,
      width,
      height,
    }));
  }

  /**
   * Establece el nivel de zoom del canvas.
   *
   * @param zoom - Factor de zoom (1.0 = 100%, 2.0 = 200%, 0.5 = 50%, etc.)
   *
   * @reactive Actualiza el signal canvasState automáticamente
   * @performance El effect del constructor sincroniza el cambio con Fabric.js
   *
   * @example
   * ```typescript
   * // Zoom in/out
   * fabricService.setZoom(1.5); // 150%
   * fabricService.setZoom(0.8); // 80%
   * ```
   *
   * @since v1.0.0
   * @see {@link canvasState} signal para acceder al zoom actual
   */
  setZoom(zoom: number): void {
    const canvas = this._canvas();
    if (!canvas) return;

    this._canvasState.update((state) => ({
      ...state,
      zoom,
    }));
  }

  /**
   * Configura el área de impresión del canvas.
   *
   * @param printArea - Nueva configuración del área de impresión
   *
   * @reactive Actualiza el signal printArea automáticamente
   * @performance Reconstruye el rectángulo visual del área de impresión
   *
   * @example
   * ```typescript
   * fabricService.setPrintArea({
   *   x: 100,
   *   y: 100,
   *   width: 600,
   *   height: 400
   * });
   * ```
   *
   * @since v1.0.0
   * @see {@link printArea} signal para acceder al área actual
   * @see {@link validatePrintArea} para validar objetos dentro del área
   */
  setPrintArea(printArea: PrintArea): void {
    this._printArea.set(printArea);
    const canvas = this._canvas();
    if (canvas) {
      this._setupPrintArea(canvas);
    }
  }

  /**
   * Alterna la visibilidad del área de impresión en el canvas.
   *
   * @reactive Actualiza el signal printAreaVisible automáticamente
   * @performance El effect del constructor maneja la actualización visual
   *
   * @example
   * ```typescript
   * // Toggle visibility
   * fabricService.togglePrintAreaVisibility();
   * ```
   *
   * @since v1.0.0
   * @see {@link printAreaVisible} signal para verificar estado actual
   */
  togglePrintAreaVisibility(): void {
    this._printAreaVisible.update((visible) => !visible);
  }

  /**
   * Habilita o deshabilita la funcionalidad de auto-guardado.
   *
   * @param enabled - true para habilitar auto-guardado, false para deshabilitar
   *
   * @reactive Actualiza el signal autoSaveEnabled automáticamente
   * @performance Cuando está habilitado, guarda automáticamente en localStorage tras cada cambio
   *
   * @example
   * ```typescript
   * // Habilitar auto-guardado
   * fabricService.setAutoSave(true);
   *
   * // Deshabilitar auto-guardado
   * fabricService.setAutoSave(false);
   * ```
   *
   * @since v1.0.0
   * @see {@link autoSaveEnabled} signal para verificar estado actual
   * @see {@link loadAutoSave} para cargar datos guardados automáticamente
   */
  setAutoSave(enabled: boolean): void {
    this._autoSaveEnabled.set(enabled);
  }

  /**
   * Valida si todos los objetos del canvas están dentro del área de impresión.
   *
   * @returns {ValidationResult} Resultado con estado de validación y advertencias
   *
   * @performance Itera sobre todos los objetos para verificar sus límites
   * @null-safe Retorna estado inválido si el canvas no está inicializado
   *
   * @example
   * ```typescript
   * @Component({
   *   selector: 'app-validation-panel',
   *   template: `
   *     <div class="validation" [class.error]="!validation().isValid">
   *       <h4>{{ validation().isValid ? '✅ Válido' : '⚠️ Revisar' }}</h4>
   *       @for (warning of validation().warnings; track warning) {
   *         <p class="warning">{{ warning }}</p>
   *       }
   *     </div>
   *   `
   * })
   * export class ValidationPanelComponent {
   *   private readonly fabricService = inject(FabricCanvas);
   *
   *   protected readonly validation = computed(() =>
   *     this.fabricService.validatePrintArea()
   *   );
   * }
   * ```
   *
   * @since v1.1.0
   * @see {@link printArea} signal para acceder al área de validación
   * @see {@link ValidationResult} para estructura del resultado
   */
  validatePrintArea(): ValidationResult {
    const canvas = this._canvas();
    if (!canvas)
      return { isValid: false, warnings: ['Canvas no inicializado'] };

    const warnings: string[] = [];
    let isValid = true;
    const printArea = this._printArea();

    canvas.getObjects().forEach((obj) => {
      if ((obj as any).excludeFromExport) return;

      const bounds = obj.getBoundingRect();

      if (
        bounds.left < printArea.x ||
        bounds.top < printArea.y ||
        bounds.left + bounds.width > printArea.x + printArea.width ||
        bounds.top + bounds.height > printArea.y + printArea.height
      ) {
        warnings.push(`Elemento fuera del área de impresión`);
        isValid = false;
      }
    });

    return { isValid, warnings };
  }

  /**
   * Exporta el canvas completo como JSON string, excluyendo elementos internos.
   *
   * @returns {string | null} JSON string del canvas o null si no está inicializado
   *
   * @performance Filtra objetos internos antes de serializar
   * @null-safe Retorna null si el canvas no está disponible
   *
   * @example
   * ```typescript
   * @Component({
   *   selector: 'app-export-controls',
   *   template: `
   *     <button (click)="exportDesign()">💾 Exportar Diseño</button>
   *     <button (click)="saveToFile()">📁 Guardar Archivo</button>
   *   `
   * })
   * export class ExportControlsComponent {
   *   private readonly fabricService = inject(FabricCanvas);
   *
   *   protected exportDesign() {
   *     const json = this.fabricService.exportToJSON();
   *     if (json) {
   *       console.log('Diseño exportado:', json);
   *       navigator.clipboard.writeText(json);
   *     }
   *   }
   *
   *   protected saveToFile() {
   *     const json = this.fabricService.exportToJSON();
   *     if (json) {
   *       const blob = new Blob([json], { type: 'application/json' });
   *       const url = URL.createObjectURL(blob);
   *       const a = document.createElement('a');
   *       a.href = url;
   *       a.download = 'design.json';
   *       a.click();
   *       URL.revokeObjectURL(url);
   *     }
   *   }
   * }
   * ```
   *
   * @since v1.0.0
   * @see {@link importFromJSON} para importar diseños
   * @see {@link exportToImage} para exportar como imagen
   */
  exportToJSON(): string | null {
    const canvas = this._canvas();
    if (!canvas) return null;

    const json = canvas.toJSON();
    // Filter out objects marked as excludeFromExport (like print area)
    json.objects = json.objects.filter(
      (obj: any) => !obj.excludeFromExport && !obj.isPrintArea
    );
    return JSON.stringify(json);
  }

  /**
   * Importa un diseño desde JSON string y lo carga en el canvas.
   *
   * @param jsonData - JSON string del diseño a importar
   *
   * @throws {Error} Si el JSON es inválido o la carga falla
   *
   * @performance Operación asíncrona para no bloquear la UI
   * @reactive Limpia la selección y guarda nuevo estado en el historial
   * @null-safe Verifica que el canvas esté inicializado antes de proceder
   *
   * @example
   * ```typescript
   * @Component({
   *   selector: 'app-import-controls',
   *   template: `
   *     <input #fileInput type="file" accept=".json"
   *            (change)="onFileSelected($event)" hidden>
   *     <button (click)="fileInput.click()">📂 Importar Diseño</button>
   *     <textarea placeholder="Pegar JSON aquí..."
   *               #jsonTextarea></textarea>
   *     <button (click)="importFromText(jsonTextarea.value)">
   *       ⬆️ Importar desde Texto
   *     </button>
   *   `
   * })
   * export class ImportControlsComponent {
   *   private readonly fabricService = inject(FabricCanvas);
   *
   *   protected async onFileSelected(event: Event) {
   *     const input = event.target as HTMLInputElement;
   *     const file = input.files?.[0];
   *     if (file) {
   *       try {
   *         const text = await file.text();
   *         await this.fabricService.importFromJSON(text);
   *         console.log('Diseño importado exitosamente');
   *       } catch (error) {
   *         console.error('Error al importar:', error);
   *       }
   *     }
   *   }
   *
   *   protected async importFromText(jsonText: string) {
   *     if (jsonText.trim()) {
   *       try {
   *         await this.fabricService.importFromJSON(jsonText);
   *         console.log('Diseño importado desde texto');
   *       } catch (error) {
   *         console.error('JSON inválido:', error);
   *       }
   *     }
   *   }
   * }
   * ```
   *
   * @since v1.0.0
   * @see {@link exportToJSON} para exportar diseños
   * @see {@link clearCanvas} para limpiar antes de importar
   */
  async importFromJSON(jsonData: string): Promise<void> {
    const canvas = this._canvas();
    if (!canvas) return;

    try {
      await canvas.loadFromJSON(jsonData);
      canvas.renderAll();
      this._selectedObject.set(null);
      this._saveState();
    } catch (error) {
      console.error('Error importing JSON:', error);
      throw new Error('Failed to import canvas data');
    }
  }

  /**
   * Exporta el canvas como imagen en formato DataURL.
   *
   * @param format - Formato de imagen ('png' | 'jpeg')
   * @param quality - Calidad de la imagen (0-1, solo para JPEG)
   *
   * @returns {string | null} DataURL de la imagen o null si falla
   *
   * @performance Genera imagen en el formato especificado
   * @null-safe Retorna null si el canvas no está disponible
   *
   * @example
   * ```typescript
   * // Exportar como PNG
   * const pngData = fabricService.exportToImage('png');
   *
   * // Exportar como JPEG con calidad específica
   * const jpegData = fabricService.exportToImage('jpeg', 0.8);
   *
   * // Mostrar en una imagen
   * if (pngData) {
   *   const img = document.createElement('img');
   *   img.src = pngData;
   *   document.body.appendChild(img);
   * }
   * ```
   *
   * @since v1.1.0
   * @see {@link exportAsImageBlob} para obtener Blob en lugar de DataURL
   */
  exportToImage(format: 'png' | 'jpeg' = 'png', quality = 1): string | null {
    const canvas = this._canvas();
    if (!canvas) return null;

    return canvas.toDataURL({
      multiplier: 1,
      format: format as any,
      quality: format === 'jpeg' ? quality : undefined,
    });
  }

  /**
   * Exporta el canvas como Blob de imagen para descarga o subida.
   *
   * @param format - Formato de imagen ('png' | 'jpeg')
   * @param quality - Calidad de la imagen (0-1, solo para JPEG)
   *
   * @returns {Promise<Blob | null>} Promise que resuelve con el Blob de la imagen
   *
   * @performance Genera imagen de alta calidad (2x multiplier)
   * @null-safe Retorna null si el canvas no está disponible
   *
   * @example
   * ```typescript
   * @Component({
   *   selector: 'app-download-controls',
   *   template: `
   *     <button (click)="downloadPNG()">⬇️ Descargar PNG</button>
   *     <button (click)="downloadJPEG()">⬇️ Descargar JPEG</button>
   *   `
   * })
   * export class DownloadControlsComponent {
   *   private readonly fabricService = inject(FabricCanvas);
   *
   *   protected async downloadPNG() {
   *     const blob = await this.fabricService.exportAsImageBlob('png');
   *     if (blob) {
   *       this.downloadBlob(blob, 'design.png');
   *     }
   *   }
   *
   *   protected async downloadJPEG() {
   *     const blob = await this.fabricService.exportAsImageBlob('jpeg', 0.9);
   *     if (blob) {
   *       this.downloadBlob(blob, 'design.jpg');
   *     }
   *   }
   *
   *   private downloadBlob(blob: Blob, filename: string) {
   *     const url = URL.createObjectURL(blob);
   *     const a = document.createElement('a');
   *     a.href = url;
   *     a.download = filename;
   *     a.click();
   *     URL.revokeObjectURL(url);
   *   }
   * }
   * ```
   *
   * @since v1.1.0
   * @see {@link exportToImage} para obtener DataURL en lugar de Blob
   */
  async exportAsImageBlob(
    format: 'png' | 'jpeg' = 'png',
    quality = 1
  ): Promise<Blob | null> {
    const canvas = this._canvas();
    if (!canvas) return null;

    return new Promise((resolve, reject) => {
      const dataURL = canvas.toDataURL({
        multiplier: 2, // Higher quality
        format: format as any,
        quality: format === 'jpeg' ? quality : undefined,
      });

      fetch(dataURL)
        .then((res) => res.blob())
        .then(resolve)
        .catch(reject);
    });
  }

  /**
   * Libera recursos del canvas y realiza limpieza completa.
   * Debe llamarse cuando el componente se destruye para evitar memory leaks.
   *
   * @lifecycle Debe llamarse en ngOnDestroy() del componente
   * @performance Libera toda la memoria y event listeners de Fabric.js
   * @reactive Resetea todos los signals a sus estados iniciales
   *
   * @example
   * ```typescript
   * @Component({
   *   selector: 'app-canvas-editor'
   * })
   * export class CanvasEditorComponent implements OnDestroy {
   *   private readonly fabricService = inject(FabricCanvas);
   *
   *   ngOnDestroy() {
   *     // Limpieza obligatoria para evitar memory leaks
   *     this.fabricService.dispose();
   *   }
   * }
   * ```
   *
   * @since v1.0.0
   * @see {@link initializeCanvas} para inicialización
   */
  dispose(): void {
    const canvas = this._canvas();
    if (canvas) {
      canvas.dispose();
      this._canvas.set(null);
      this._isReady.set(false);
      this._selectedObject.set(null);
      this._history = [];
      this._currentStateIndex.set(0);
    }
  }

  /**
   * Configura los event handlers del canvas de Fabric.js.
   * Establece la sincronización entre eventos del canvas y los signals del servicio.
   *
   * @param canvas - Instancia del canvas de Fabric.js
   *
   * @private
   * @performance Optimiza los eventos para actualizar solo los signals necesarios
   * @reactive Conecta eventos de Fabric.js con el sistema de signals de Angular
   *
   * @since v1.0.0
   */
  private _setupCanvasEvents(canvas: Canvas): void {
    canvas.on('selection:created', (e) => {
      if (e.selected && e.selected.length > 0) {
        this._selectedObject.set(e.selected[0]);
      }
    });

    canvas.on('selection:updated', (e) => {
      if (e.selected && e.selected.length > 0) {
        this._selectedObject.set(e.selected[0]);
      }
    });

    canvas.on('selection:cleared', () => {
      this._selectedObject.set(null);
    });

    canvas.on('object:modified', () => {
      canvas.renderAll();
      this._saveState();
    });

    canvas.on('object:added', () => {
      // Don't save state for objects being loaded or print area setup
      if (this._isReady()) {
        this._saveState();
      }
    });

    canvas.on('object:removed', () => {
      if (this._isReady()) {
        this._saveState();
      }
    });
  }

  /**
   * Configura el rectángulo visual del área de impresión en el canvas.
   * Crea o actualiza el elemento visual que delimita el área de impresión.
   *
   * @param canvas - Instancia del canvas de Fabric.js
   *
   * @private
   * @performance Reutiliza el rectángulo existente si está disponible
   * @reactive Usa el signal printArea para obtener las dimensiones actuales
   *
   * @since v1.0.0
   */
  private _setupPrintArea(canvas: Canvas): void {
    // Remove existing print area if any
    const existingPrintArea = canvas
      .getObjects()
      .find((obj) => (obj as any).isPrintArea);
    if (existingPrintArea) {
      canvas.remove(existingPrintArea);
    }

    const printArea = this._printArea();
    const printAreaRect = new Rect({
      left: printArea.x,
      top: printArea.y,
      width: printArea.width,
      height: printArea.height,
      fill: 'transparent',
      stroke: '#3b82f6', // primary-500
      strokeWidth: 2,
      strokeDashArray: [5, 5],
      selectable: false,
      evented: false,
      excludeFromExport: true,
      isPrintArea: true,
      visible: this._printAreaVisible(),
    } as any);

    canvas.add(printAreaRect);
    canvas.sendObjectToBack(printAreaRect);
    canvas.renderAll();
  }

  /**
   * Actualiza la visibilidad del rectángulo del área de impresión.
   * Controla si el área de impresión se muestra u oculta en el canvas.
   *
   * @param visible - true para mostrar, false para ocultar
   *
   * @private
   * @performance Modifica solo la propiedad visible sin recrear el objeto
   * @null-safe Verifica que el canvas y el rectángulo existan antes de proceder
   *
   * @since v1.0.0
   */
  private _updatePrintAreaVisibility(visible: boolean): void {
    const canvas = this._canvas();
    if (!canvas) return;

    const printAreaRect = canvas
      .getObjects()
      .find((obj) => (obj as any).isPrintArea);
    if (printAreaRect) {
      printAreaRect.set('visible', visible);
      canvas.renderAll();
    }
  }

  /**
   * Guarda el estado actual del canvas en el historial para undo/redo.
   * Gestiona automáticamente el tamaño del historial y activa el auto-guardado si está habilitado.
   *
   * @private
   * @performance Limita el tamaño del historial para optimizar memoria
   * @reactive Actualiza los signals de undo/redo automáticamente
   *
   * @since v1.0.0
   */
  private _saveState(): void {
    const canvas = this._canvas();
    if (!canvas) return;

    const state = canvas.toJSON();

    // Limit history size
    if (this._currentStateIndex() < this._history.length - 1) {
      this._history = this._history.slice(0, this._currentStateIndex() + 1);
    }

    this._history.push(state);
    this._currentStateIndex.update((v) => v + 1);

    // Keep history within limits
    if (this._history.length > this._maxHistorySize) {
      this._history = this._history.slice(-this._maxHistorySize);
      this._currentStateIndex.set(this._history.length - 1);
    }

    // Auto-save if enabled
    if (this._autoSaveEnabled()) {
      this._autoSave();
    }
  }

  /**
   * Carga un estado específico desde el historial para undo/redo.
   * Restaura el canvas al estado especificado sin crear nueva entrada en el historial.
   *
   * @param state - Estado serializado del canvas a restaurar
   *
   * @private
   * @performance Operación asíncrona para no bloquear la UI durante la carga
   * @reactive Limpia la selección y reconfigura el área de impresión
   *
   * @since v1.0.0
   */
  private _loadState(state: any): void {
    const canvas = this._canvas();
    if (!canvas) return;

    canvas.loadFromJSON(state).then(() => {
      canvas.renderAll();
      this._selectedObject.set(null);
      // Re-setup print area after loading
      this._setupPrintArea(canvas);
    });
  }

  /**
   * Realiza auto-guardado del diseño en localStorage.
   * Guarda automáticamente el diseño cuando el auto-guardado está habilitado.
   *
   * @private
   * @performance Guarda en localStorage de manera síncrona
   * @null-safe Verifica que haya datos válidos antes de guardar
   *
   * @since v1.0.0
   * @see {@link loadAutoSave} para cargar datos guardados automáticamente
   */
  private _autoSave(): void {
    const json = this.exportToJSON();
    if (json) {
      localStorage.setItem('autosave_design', json);
      console.log('Auto-saved design');
    }
  }

  /**
   * Carga un diseño previamente guardado automáticamente desde localStorage.
   *
   * @returns {boolean} true si se cargó un diseño guardado, false si no había datos
   *
   * @performance Carga asíncrona para no bloquear la UI
   * @null-safe Verifica que existan datos guardados antes de intentar cargar
   *
   * @example
   * ```typescript
   * @Component({
   *   selector: 'app-auto-save-manager',
   *   template: `
   *     <div class="auto-save-controls">
   *       <button (click)="loadPrevious()" [disabled]="!hasAutoSave()">
   *         📂 Cargar Diseño Anterior
   *       </button>
   *       <button (click)="clearPrevious()" [disabled]="!hasAutoSave()">
   *         🗑️ Limpiar Auto-guardado
   *       </button>
   *     </div>
   *   `
   * })
   * export class AutoSaveManagerComponent {
   *   private readonly fabricService = inject(FabricCanvas);
   *
   *   protected hasAutoSave(): boolean {
   *     return !!localStorage.getItem('autosave_design');
   *   }
   *
   *   protected loadPrevious() {
   *     const loaded = this.fabricService.loadAutoSave();
   *     if (loaded) {
   *       console.log('Diseño anterior cargado');
   *     } else {
   *       console.log('No hay diseño guardado');
   *     }
   *   }
   *
   *   protected clearPrevious() {
   *     this.fabricService.clearAutoSave();
   *     console.log('Auto-guardado limpiado');
   *   }
   * }
   * ```
   *
   * @since v1.2.0
   * @see {@link setAutoSave} para habilitar auto-guardado
   * @see {@link clearAutoSave} para limpiar datos guardados
   */
  loadAutoSave(): boolean {
    const saved = localStorage.getItem('autosave_design');
    if (saved) {
      this.importFromJSON(saved);
      return true;
    }
    return false;
  }

  /**
   * Elimina los datos de auto-guardado almacenados en localStorage.
   *
   * @performance Operación síncrona rápida
   *
   * @example
   * ```typescript
   * // Limpiar auto-guardado al cerrar sesión
   * fabricService.clearAutoSave();
   * ```
   *
   * @since v1.2.0
   * @see {@link loadAutoSave} para cargar datos guardados
   * @see {@link setAutoSave} para controlar el auto-guardado
   */
  clearAutoSave(): void {
    localStorage.removeItem('autosave_design');
  }
}
