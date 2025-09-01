# FabricCanvasService - Servicio Completo

Un servicio Angular 20 completo para integrar Fabric.js con signals, sistema de historial (undo/redo), área de impresión, auto-guardado y arquitectura moderna.

## 🚀 Características Principales

- 🎯 **Signals**: Estado reactivo con Angular signals
- 🏗️ **Standalone**: Compatible con componentes standalone
- 🎨 **Fabric.js**: Integración completa con Fabric.js v6.7.1
- 🔄 **Reactive**: Estado derivado con `computed()`
- ↩️ **Undo/Redo**: Sistema completo de historial
- 📐 **Print Area**: Área de impresión configurable con validación
- 💾 **Auto-save**: Guardado automático en localStorage
- 🖼️ **Images**: Soporte completo para imágenes con escalado
- 🧹 **Clean**: Gestión automática de memoria y eventos

## ⭐ Nuevas Funcionalidades Integradas

### 1. Sistema de Undo/Redo

- Historial completo de acciones
- Navegación con `canUndo()` y `canRedo()`
- Configuración de tamaño máximo de historial

### 2. Área de Impresión

- Rectángulo visual configurable
- Validación automática de contenido
- Posicionamiento inteligente de objetos

### 3. Auto-guardado

- Guardado automático en localStorage
- Activación/desactivación dinámica
- Recuperación de sesiones

### 4. Soporte de Imágenes

- Carga desde archivos
- Escalado automático
- Posicionamiento dentro del área de impresión

### 5. Validación en Tiempo Real

- Verificación de límites del área de impresión
- Advertencias descriptivas
- Estados reactivos

## Instalación

```bash
npm install fabric@^6.7.1
```

## Uso Básico

### 1. Inicialización

```typescript
import { Component, inject, viewChild, ElementRef } from "@angular/core";
import { FabricCanvasService } from "./core/services/fabric-canvas.service";

@Component({
  selector: "app-design-editor",
  template: `<canvas #canvasElement></canvas>`,
})
export class DesignEditorComponent implements AfterViewInit, OnDestroy {
  private readonly canvasElement = viewChild<ElementRef<HTMLCanvasElement>>("canvasElement");
  private readonly fabricService = inject(FabricCanvasService);

  ngAfterViewInit(): void {
    const canvasEl = this.canvasElement();
    if (canvasEl) {
      this.fabricService.initializeCanvas(canvasEl.nativeElement, {
        width: 800,
        height: 600,
        backgroundColor: "#ffffff",
        enableAutoSave: true,
        maxHistorySize: 50,
        printArea: {
          x: 100,
          y: 100,
          width: 600,
          height: 400,
        },
      });
    }
  }

  ngOnDestroy(): void {
    this.fabricService.dispose();
  }
}
```

### 2. Estado Reactivo

```typescript
export class DesignEditorComponent {
  protected readonly fabricService = inject(FabricCanvasService);

  // Signals disponibles
  readonly canvas = this.fabricService.canvas;
  readonly isReady = this.fabricService.isReady;
  readonly canUndo = this.fabricService.canUndo;
  readonly canRedo = this.fabricService.canRedo;
  readonly printArea = this.fabricService.printArea;
  readonly validationResult = computed(() => this.fabricService.validatePrintArea());

  // Template reactivo
  template: `
    @if (isReady()) {
      <div class="editor-controls">
        <button 
          (click)="fabricService.undo()" 
          [disabled]="!canUndo()">
          Deshacer
        </button>
        
        <button 
          (click)="fabricService.redo()" 
          [disabled]="!canRedo()">
          Rehacer
        </button>
        
        <div [class]="validationResult().isValid ? 'valid' : 'invalid'">
          {{ validationResult().isValid ? 'Válido' : 'Elementos fuera del área' }}
        </div>
      </div>
    }
  `;
}
```

## API Completa

### Signals Disponibles

| Signal                | Descripción             |
| --------------------- | ----------------------- |
| `canvas()`            | Instancia del canvas    |
| `isReady()`           | Canvas inicializado     |
| `selectedObject()`    | Objeto seleccionado     |
| `hasSelection()`      | Hay selección           |
| `canUndo()`           | ⭐ Puede deshacer       |
| `canRedo()`           | ⭐ Puede rehacer        |
| `currentStateIndex()` | ⭐ Índice del historial |
| `printArea()`         | ⭐ Área de impresión    |
| `printAreaVisible()`  | ⭐ Visibilidad del área |
| `autoSaveEnabled()`   | ⭐ Auto-guardado activo |

### Gestión de Objetos

```typescript
// Agregar texto
this.fabricService.addText("Mi Texto", {
  fontSize: 24,
  fill: "#333",
  fontFamily: "Inter",
});

// Agregar formas
this.fabricService.addRectangle({ fill: "#ff6b6b" });
this.fabricService.addCircle({ radius: 50 });

// ⭐ Agregar imagen
const fileInput = document.querySelector('input[type="file"]');
const file = fileInput.files[0];
await this.fabricService.addImage(file);
```

### Sistema de Historial

```typescript
// Navegación del historial
this.fabricService.undo();
this.fabricService.redo();

// Estados del historial
console.log("Puede deshacer:", this.fabricService.canUndo());
console.log("Índice actual:", this.fabricService.currentStateIndex());
```

### Área de Impresión

```typescript
// Configurar área
this.fabricService.setPrintArea({
  x: 50,
  y: 50,
  width: 700,
  height: 500,
});

// Validar contenido
const validation = this.fabricService.validatePrintArea();
if (!validation.isValid) {
  console.log("Advertencias:", validation.warnings);
}

// Control de visibilidad
this.fabricService.togglePrintAreaVisibility();
```

### Auto-guardado

```typescript
// Activar/desactivar
this.fabricService.setAutoSave(true);

// Cargar auto-guardado
const loaded = this.fabricService.loadAutoSave();
if (!loaded) {
  console.log("No hay datos guardados");
}

// Limpiar auto-guardado
this.fabricService.clearAutoSave();
```

### Export Mejorado

```typescript
// Export como JSON (excluye área de impresión)
const jsonData = this.fabricService.exportToJSON();

// Export como imagen
const imageUrl = this.fabricService.exportToImage("png");

// ⭐ Export como Blob (mayor calidad)
const blob = await this.fabricService.exportAsImageBlob("png", 1.0);
const url = URL.createObjectURL(blob);
```

## Ejemplo de Integración Completa

```typescript
@Component({
  selector: "app-design-studio",
  template: `
    <div class="design-studio">
      <!-- Toolbar -->
      <div class="toolbar">
        <button (click)="addText()">Texto</button>
        <button (click)="addShape('rect')">Rectángulo</button>
        <button (click)="imageInput.click()">Imagen</button>

        <div class="history-controls">
          <button (click)="undo()" [disabled]="!canUndo()">↶</button>
          <button (click)="redo()" [disabled]="!canRedo()">↷</button>
        </div>

        <label>
          <input type="checkbox" [checked]="autoSaveEnabled()" (change)="toggleAutoSave($event)" />
          Auto-save
        </label>
      </div>

      <!-- Canvas -->
      <div class="canvas-container">
        <canvas #canvasElement></canvas>
      </div>

      <!-- Validation Panel -->
      <div class="validation-panel" [class.error]="!validation().isValid">
        <h4>Validación del Diseño</h4>
        <p>{{ validation().isValid ? "✓ Válido" : "⚠ Revisar elementos" }}</p>
        @for (warning of validation().warnings; track warning) {
        <p class="warning">{{ warning }}</p>
        }
      </div>

      <!-- Hidden inputs -->
      <input #imageInput type="file" accept="image/*" (change)="onImageSelect($event)" hidden />
    </div>
  `,
})
export class DesignStudioComponent implements AfterViewInit, OnDestroy {
  private readonly canvasElement = viewChild<ElementRef<HTMLCanvasElement>>("canvasElement");

  private readonly fabricService = inject(FabricCanvasService);

  // Computed signals
  readonly canUndo = this.fabricService.canUndo;
  readonly canRedo = this.fabricService.canRedo;
  readonly autoSaveEnabled = this.fabricService.autoSaveEnabled;
  readonly validation = computed(() => this.fabricService.validatePrintArea());

  ngAfterViewInit(): void {
    const canvasEl = this.canvasElement();
    if (canvasEl) {
      this.fabricService.initializeCanvas(canvasEl.nativeElement, {
        width: 1000,
        height: 700,
        enableAutoSave: true,
        maxHistorySize: 30,
        printArea: {
          x: 150,
          y: 150,
          width: 700,
          height: 400,
        },
      });
    }
  }

  ngOnDestroy(): void {
    this.fabricService.dispose();
  }

  addText(): void {
    this.fabricService.addText("Nuevo Texto", {
      fontSize: 20,
      fill: "#333333",
    });
  }

  addShape(type: "rect" | "circle"): void {
    if (type === "rect") {
      this.fabricService.addRectangle();
    } else {
      this.fabricService.addCircle();
    }
  }

  async onImageSelect(event: Event): Promise<void> {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) {
      await this.fabricService.addImage(file);
    }
  }

  undo(): void {
    this.fabricService.undo();
  }

  redo(): void {
    this.fabricService.redo();
  }

  toggleAutoSave(event: Event): void {
    const enabled = (event.target as HTMLInputElement).checked;
    this.fabricService.setAutoSave(enabled);
  }
}
```

## Tipos y Interfaces

```typescript
interface PrintArea {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface ValidationResult {
  isValid: boolean;
  warnings: string[];
}

interface FabricCanvasConfig {
  width?: number;
  height?: number;
  backgroundColor?: string;
  selection?: boolean;
  preserveObjectStacking?: boolean;
  printArea?: PrintArea;
  enableAutoSave?: boolean;
  maxHistorySize?: number;
}
```

## Mejores Prácticas

### 1. Configuración Inicial

```typescript
// ✅ Buena configuración
this.fabricService.initializeCanvas(canvasElement, {
  enableAutoSave: true, // Para editores de diseño
  maxHistorySize: 20, // Limitar memoria
  printArea: {
    // Para productos físicos
    x: 100,
    y: 100,
    width: 600,
    height: 400,
  },
});
```

### 2. Manejo de Estados

```typescript
// ✅ Usar computed para validación reactiva
readonly isDesignValid = computed(() => {
  const validation = this.fabricService.validatePrintArea();
  return validation.isValid;
});

readonly canExport = computed(() =>
  this.fabricService.isReady() && this.isDesignValid()
);
```

### 3. Gestión de Archivos

```typescript
// ✅ Manejo seguro de imágenes
async handleImageUpload(file: File): Promise<void> {
  try {
    await this.fabricService.addImage(file, {
      // Opciones específicas
    });
  } catch (error) {
    this.showError('Error al cargar imagen');
  }
}
```

### 4. Export Optimizado

```typescript
// ✅ Export con validación
async exportDesign(): Promise<void> {
  const validation = this.fabricService.validatePrintArea();

  if (!validation.isValid) {
    const proceed = confirm('Hay elementos fuera del área. ¿Continuar?');
    if (!proceed) return;
  }

  const blob = await this.fabricService.exportAsImageBlob('png', 1.0);
  // Procesar blob...
}
```

## Migración desde Versión Anterior

Si tenías el servicio anterior, las nuevas funcionalidades son **retrocompatibles**:

```typescript
// ✅ El código anterior sigue funcionando
this.fabricService.addText("Hello");
this.fabricService.exportToJSON();

// ⭐ Nuevas funcionalidades disponibles inmediatamente
this.fabricService.undo();
this.fabricService.validatePrintArea();
```

## Testing

```bash
npm run test
```

**Cobertura completa:**

- ✅ Inicialización y configuración
- ✅ Gestión de objetos y selección
- ✅ Sistema de Undo/Redo
- ✅ Área de impresión y validación
- ✅ Auto-guardado y persistencia
- ✅ Import/Export (JSON e imágenes)
- ✅ Manejo de errores
- ✅ Limpieza de memoria

---

## 🎯 Resumen de Mejoras

| Funcionalidad | Estado      | Descripción                      |
| ------------- | ----------- | -------------------------------- |
| Undo/Redo     | ⭐ Nuevo    | Sistema completo de historial    |
| Print Area    | ⭐ Nuevo    | Área configurable con validación |
| Auto-save     | ⭐ Nuevo    | Persistencia automática          |
| Images        | ⭐ Nuevo    | Soporte completo con escalado    |
| Validation    | ⭐ Nuevo    | Validación en tiempo real        |
| Export Blob   | ⭐ Nuevo    | Mayor calidad de export          |
| Signals       | ✅ Mejorado | Más states reactivos             |
| Events        | ✅ Mejorado | Mejor gestión de eventos         |

Este servicio unifica lo mejor de ambas implementaciones, proporcionando una solución completa y moderna para editores de diseño con Fabric.js en Angular 20.
