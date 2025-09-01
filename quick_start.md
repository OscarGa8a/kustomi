# 🚀 QUICK START - Desarrollo Frontend con Tailwind CSS 4

## ⚡ Inicio Rápido en 5 Minutos

### 📌 IMPORTANTE: Tailwind CSS 4

Estamos usando Tailwind CSS 4 que tiene una arquitectura completamente nueva:

- ✅ **Sin archivo de configuración** (no tailwind.config.js)
- ✅ **Motor Oxide** (10x más rápido)
- ✅ **CSS Variables nativas**
- ✅ **Import directo** con @import

### 1️⃣ Crear Proyecto Angular (2 min)

```bash
# Instalar Angular CLI más reciente
npm install -g @angular/cli@latest

# Crear proyecto con configuración óptima
ng new ecommerce-customizer --standalone --routing --style=scss --skip-git

# Entrar al proyecto
cd ecommerce-customizer
```

### 2️⃣ Instalar Dependencias (2 min)

```bash
# Core dependencies
npm install fabric@6.7.0 @types/fabric
npm install lodash @types/lodash
npm install uuid @types/uuid

# UI y utilidades
npm install ng-lazyload-image ngx-toastr
npm install @ng-icons/core @ng-icons/heroicons

# Tailwind CSS 4 (Nueva versión)
npm install -D tailwindcss@next @tailwindcss/vite@next

# PWA Support
ng add @angular/pwa --skip-confirmation
```

### 3️⃣ Configuración de Tailwind 4 (1 min)

#### A. Crear `src/styles.scss`:

```scss
/* Tailwind CSS 4 - Import directo, sin configuración */
@import "tailwindcss";

/* Customización con el nuevo sistema @theme */
@theme {
  /* Colores personalizados */
  --color-primary-50: #eff6ff;
  --color-primary-100: #dbeafe;
  --color-primary-200: #bfdbfe;
  --color-primary-300: #93c5fd;
  --color-primary-400: #60a5fa;
  --color-primary-500: #3b82f6;
  --color-primary-600: #2563eb;
  --color-primary-700: #1d4ed8;
  --color-primary-800: #1e40af;
  --color-primary-900: #1e3a8a;

  --color-secondary-500: #ec4899;
  --color-secondary-600: #db2777;

  --color-success-500: #22c55e;
  --color-warning-500: #eab308;
  --color-danger-500: #ef4444;

  /* Fuentes personalizadas */
  --font-sans: "Inter", system-ui, -apple-system, sans-serif;
  --font-display: "Poppins", system-ui, sans-serif;

  /* Espaciado personalizado */
  --spacing-18: 4.5rem;
  --spacing-88: 22rem;

  /* Radios personalizados */
  --radius-xl: 1rem;
  --radius-2xl: 1.5rem;
}

/* Capas personalizadas con Tailwind 4 */
@layer base {
  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  body {
    font-family: var(--font-sans);
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }
}

@layer components {
  /* Componentes reutilizables */
  .btn {
    @apply inline-flex items-center justify-center px-4 py-2 font-medium rounded-lg;
    @apply transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2;
  }

  .btn-primary {
    @apply bg-primary-600 text-white hover:bg-primary-700 focus:ring-primary-500;
  }

  .btn-secondary {
    @apply bg-secondary-600 text-white hover:bg-secondary-700 focus:ring-secondary-500;
  }

  .card {
    @apply bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow;
  }

  .input {
    @apply w-full px-3 py-2 border border-gray-300 rounded-lg;
    @apply focus:ring-2 focus:ring-primary-500 focus:border-primary-500;
  }

  /* Canvas styles */
  .canvas-container {
    @apply relative bg-gray-50 rounded-lg shadow-inner p-4;
  }

  .canvas-controls {
    @apply bg-white rounded-lg shadow-md p-4 space-y-4;
  }
}

@layer utilities {
  /* Utilidades personalizadas */
  .text-balance {
    text-wrap: balance;
  }

  .fade-in {
    animation: fadeIn 0.5s ease-in-out;
  }

  .slide-up {
    animation: slideUp 0.3s ease-out;
  }

  @keyframes fadeIn {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }

  @keyframes slideUp {
    from {
      transform: translateY(20px);
      opacity: 0;
    }
    to {
      transform: translateY(0);
      opacity: 1;
    }
  }
}
```

#### B. NO necesitas `tailwind.config.js` con Tailwind 4 ❌

### 4️⃣ Crear Estructura Base

```bash
# Ejecutar estos comandos para crear la estructura
mkdir -p src/app/core/services
mkdir -p src/app/core/guards
mkdir -p src/app/core/models
mkdir -p src/app/core/interceptors
mkdir -p src/app/features/product/components
mkdir -p src/app/features/catalog/components
mkdir -p src/app/features/cart/components
mkdir -p src/app/shared/components
mkdir -p src/app/shared/directives
```

### 5️⃣ Servicios Core Esenciales

#### A. `src/app/core/services/fabric-canvas.service.ts`

```typescript
import { Injectable, signal, computed } from "@angular/core";
import { fabric } from "fabric";

@Injectable({
  providedIn: "root",
})
export class FabricCanvasService {
  private canvas: fabric.Canvas | null = null;
  private history: any[] = [];
  private currentStateIndex = signal(0);

  // Signals para estado reactivo
  canUndo = computed(() => this.currentStateIndex() > 0);
  canRedo = computed(() => this.currentStateIndex() < this.history.length - 1);

  // Configuración del área de impresión
  private printArea = {
    x: 100,
    y: 100,
    width: 400,
    height: 400,
  };

  initializeCanvas(canvasId: string, width: number, height: number): void {
    this.canvas = new fabric.Canvas(canvasId, {
      width,
      height,
      backgroundColor: "#ffffff",
      preserveObjectStacking: true,
    });

    this.setupPrintArea();
    this.setupEventHandlers();
    this.saveState();
  }

  private setupPrintArea(): void {
    if (!this.canvas) return;

    const printAreaRect = new fabric.Rect({
      left: this.printArea.x,
      top: this.printArea.y,
      width: this.printArea.width,
      height: this.printArea.height,
      fill: "transparent",
      stroke: "#3b82f6", // primary-500
      strokeWidth: 2,
      strokeDashArray: [5, 5],
      selectable: false,
      evented: false,
      excludeFromExport: true,
    });

    this.canvas.add(printAreaRect);
    printAreaRect.sendToBack();
  }

  private setupEventHandlers(): void {
    if (!this.canvas) return;

    this.canvas.on("object:modified", () => {
      this.saveState();
    });
  }

  addText(text: string, options?: any): void {
    if (!this.canvas) return;

    const textObj = new fabric.IText(text, {
      left: this.printArea.x + 50,
      top: this.printArea.y + 50,
      fontSize: 24,
      fontFamily: "Inter",
      fill: "#000000",
      ...options,
    });

    this.canvas.add(textObj);
    this.canvas.setActiveObject(textObj);
    this.canvas.renderAll();
    this.saveState();
  }

  async addImage(file: File): Promise<void> {
    if (!this.canvas) return;

    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = (e) => {
        const imgUrl = e.target?.result as string;

        fabric.Image.fromURL(
          imgUrl,
          (img) => {
            // Escalar si es muy grande
            const maxSize = 200;
            if (img.width! > maxSize || img.height! > maxSize) {
              const scale = maxSize / Math.max(img.width!, img.height!);
              img.scale(scale);
            }

            img.set({
              left: this.printArea.x + 50,
              top: this.printArea.y + 50,
            });

            this.canvas!.add(img);
            this.canvas!.setActiveObject(img);
            this.canvas!.renderAll();
            this.saveState();
            resolve();
          },
          { crossOrigin: "anonymous" }
        );
      };

      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  deleteSelected(): void {
    const activeObject = this.canvas?.getActiveObject();
    if (activeObject && !activeObject.excludeFromExport) {
      this.canvas!.remove(activeObject);
      this.saveState();
    }
  }

  undo(): void {
    if (!this.canUndo()) return;
    this.currentStateIndex.update((v) => v - 1);
    this.loadState(this.history[this.currentStateIndex()]);
  }

  redo(): void {
    if (!this.canRedo()) return;
    this.currentStateIndex.update((v) => v + 1);
    this.loadState(this.history[this.currentStateIndex()]);
  }

  private saveState(): void {
    if (!this.canvas) return;

    const state = this.canvas.toJSON(["excludeFromExport"]);

    // Limitar historial
    if (this.currentStateIndex() < this.history.length - 1) {
      this.history = this.history.slice(0, this.currentStateIndex() + 1);
    }

    this.history.push(state);
    this.currentStateIndex.update((v) => v + 1);

    // Auto-save
    this.autoSave();
  }

  private loadState(state: any): void {
    if (!this.canvas) return;

    this.canvas.loadFromJSON(state, () => {
      this.canvas!.renderAll();
    });
  }

  private autoSave(): void {
    const json = this.exportToJSON();
    localStorage.setItem("autosave_design", json);
    console.log("Auto-saved");
  }

  exportToJSON(): string {
    if (!this.canvas) return "{}";

    const json = this.canvas.toJSON(["excludeFromExport"]);
    json.objects = json.objects.filter((obj: any) => !obj.excludeFromExport);
    return JSON.stringify(json);
  }

  async exportAsImage(): Promise<Blob> {
    return new Promise((resolve, reject) => {
      if (!this.canvas) {
        reject(new Error("Canvas not initialized"));
        return;
      }

      const dataURL = this.canvas.toDataURL({
        format: "png",
        quality: 1,
        multiplier: 2,
      });

      fetch(dataURL)
        .then((res) => res.blob())
        .then(resolve)
        .catch(reject);
    });
  }

  validatePrintArea(): { isValid: boolean; warnings: string[] } {
    if (!this.canvas) return { isValid: false, warnings: ["Canvas no inicializado"] };

    const warnings: string[] = [];
    let isValid = true;

    this.canvas.getObjects().forEach((obj) => {
      if (obj.excludeFromExport) return;

      const bounds = obj.getBoundingRect();

      if (bounds.left < this.printArea.x || bounds.top < this.printArea.y || bounds.left + bounds.width > this.printArea.x + this.printArea.width || bounds.top + bounds.height > this.printArea.y + this.printArea.height) {
        warnings.push(`Elemento fuera del área de impresión`);
        isValid = false;
      }
    });

    return { isValid, warnings };
  }

  destroy(): void {
    if (this.canvas) {
      this.canvas.dispose();
      this.canvas = null;
    }
  }
}
```
