import {
  Component,
  ChangeDetectionStrategy,
  ElementRef,
  ViewChild,
  AfterViewInit,
  OnDestroy,
  inject,
  signal,
  computed,
} from '@angular/core';
import { FabricCanvas } from '@core/services/fabric-canvas';

@Component({
  selector: 'app-fabric-canvas-example',
  template: `
    <div class="flex flex-col gap-4 p-4">
      <div class="flex gap-2 flex-wrap">
        <button
          class="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          (click)="addText()"
          [disabled]="!fabricService.isReady()"
        >
          Add Text
        </button>

        <button
          class="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
          (click)="addRectangle()"
          [disabled]="!fabricService.isReady()"
        >
          Add Rectangle
        </button>

        <button
          class="px-4 py-2 bg-purple-500 text-white rounded hover:bg-purple-600"
          (click)="addCircle()"
          [disabled]="!fabricService.isReady()"
        >
          Add Circle
        </button>

        <button
          class="px-4 py-2 bg-orange-500 text-white rounded hover:bg-orange-600"
          (click)="imageInput.click()"
          [disabled]="!fabricService.isReady()"
        >
          Add Image
        </button>

        <button
          class="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
          (click)="deleteSelected()"
          [disabled]="!fabricService.hasSelection()"
        >
          Delete Selected
        </button>

        <button
          class="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
          (click)="clearCanvas()"
          [disabled]="!fabricService.isReady()"
        >
          Clear All
        </button>
      </div>

      <!-- Undo/Redo Controls -->
      <div class="flex gap-2 items-center">
        <button
          class="px-4 py-2 bg-slate-600 text-white rounded hover:bg-slate-700"
          (click)="undo()"
          [disabled]="!fabricService.canUndo()"
        >
          ↶ Undo
        </button>

        <button
          class="px-4 py-2 bg-slate-600 text-white rounded hover:bg-slate-700"
          (click)="redo()"
          [disabled]="!fabricService.canRedo()"
        >
          ↷ Redo
        </button>

        <div class="flex items-center gap-2 ml-4">
          <label class="text-sm font-medium">Auto-save:</label>
          <input
            type="checkbox"
            [checked]="fabricService.autoSaveEnabled()"
            (change)="toggleAutoSave($event)"
            class="rounded"
          />
        </div>

        <button
          class="px-4 py-2 bg-cyan-500 text-white rounded hover:bg-cyan-600"
          (click)="togglePrintArea()"
          [disabled]="!fabricService.isReady()"
        >
          {{ fabricService.printAreaVisible() ? 'Hide' : 'Show' }} Print Area
        </button>
      </div>

      <div class="flex gap-4">
        <div class="flex flex-col gap-2">
          <label class="text-sm font-medium">Background Color:</label>
          <input
            type="color"
            [value]="fabricService.canvasState().backgroundColor"
            (change)="onBackgroundColorChange($event)"
            class="w-16 h-8 rounded border"
          />
        </div>

        <div class="flex flex-col gap-2">
          <label class="text-sm font-medium">Zoom:</label>
          <input
            type="range"
            min="0.1"
            max="3"
            step="0.1"
            [value]="fabricService.canvasState().zoom"
            (input)="onZoomChange($event)"
            class="w-32"
          />
          <span class="text-xs text-gray-600">
            {{ (fabricService.canvasState().zoom * 100).toFixed(0) }}%
          </span>
        </div>
      </div>

      <div class="border border-gray-300 rounded-lg p-4 bg-gray-50">
        <canvas #canvasElement class="border border-gray-400 bg-white">
        </canvas>
      </div>

      <!-- Print Area Validation -->
      @if (fabricService.isReady()) {
      <div
        class="p-3 border rounded-lg"
        [class]="
          validationResult().isValid
            ? 'border-green-300 bg-green-50'
            : 'border-red-300 bg-red-50'
        "
      >
        <h4 class="font-medium text-sm mb-2">Print Area Validation</h4>
        <p
          class="text-sm"
          [class]="
            validationResult().isValid ? 'text-green-700' : 'text-red-700'
          "
        >
          {{
            validationResult().isValid
              ? '✓ All elements within print area'
              : '⚠ Elements outside print area'
          }}
        </p>
        @if (validationResult().warnings.length > 0) {
        <ul class="text-sm text-red-600 mt-1">
          @for (warning of validationResult().warnings; track warning) {
          <li>• {{ warning }}</li>
          }
        </ul>
        }
      </div>
      }

      <div class="flex gap-4">
        <button
          class="px-4 py-2 bg-indigo-500 text-white rounded hover:bg-indigo-600"
          (click)="exportToJSON()"
          [disabled]="!fabricService.isReady()"
        >
          Export JSON
        </button>

        <button
          class="px-4 py-2 bg-yellow-500 text-white rounded hover:bg-yellow-600"
          (click)="exportToImage()"
          [disabled]="!fabricService.isReady()"
        >
          Export PNG
        </button>

        <button
          class="px-4 py-2 bg-pink-500 text-white rounded hover:bg-pink-600"
          (click)="exportAsBlob()"
          [disabled]="!fabricService.isReady()"
        >
          Export Blob
        </button>

        <button
          class="px-4 py-2 bg-teal-500 text-white rounded hover:bg-teal-600"
          (click)="jsonFileInput.click()"
          [disabled]="!fabricService.isReady()"
        >
          Import JSON
        </button>

        <button
          class="px-4 py-2 bg-emerald-500 text-white rounded hover:bg-emerald-600"
          (click)="loadAutoSave()"
          [disabled]="!fabricService.isReady()"
        >
          Load Auto-save
        </button>
      </div>

      @if (fabricService.isReady()) {
      <div class="text-sm text-gray-600 space-y-1">
        <p>
          Canvas: {{ fabricService.canvasState().width }}x{{
            fabricService.canvasState().height
          }}
        </p>
        <p>Selected: {{ fabricService.hasSelection() ? 'Yes' : 'No' }}</p>
        <p>
          History: {{ fabricService.currentStateIndex() }}/{{
            fabricService.canUndo() || fabricService.canRedo()
              ? 'Available'
              : 'Empty'
          }}
        </p>
        <p>
          Print Area: {{ fabricService.printArea().x }},
          {{ fabricService.printArea().y }} ({{
            fabricService.printArea().width
          }}x{{ fabricService.printArea().height }})
        </p>
      </div>
      }

      <!-- Hidden file inputs -->
      <input
        type="file"
        accept=".json"
        (change)="onJsonFileSelected($event)"
        #jsonFileInput
        class="hidden"
      />

      <input
        type="file"
        accept="image/*"
        (change)="onImageSelected($event)"
        #imageInput
        class="hidden"
      />
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FabricCanvasExampleComponent implements AfterViewInit, OnDestroy {
  @ViewChild('canvasElement', { static: true })
  canvasElement!: ElementRef<HTMLCanvasElement>;

  protected readonly fabricService = inject(FabricCanvas);
  protected readonly validationResult = computed(() =>
    this.fabricService.validatePrintArea()
  );

  ngAfterViewInit(): void {
    this.fabricService.initializeCanvas(this.canvasElement.nativeElement, {
      width: 800,
      height: 600,
      backgroundColor: '#ffffff',
      enableAutoSave: true,
      printArea: {
        x: 100,
        y: 100,
        width: 600,
        height: 400,
      },
    });
  }

  ngOnDestroy(): void {
    this.fabricService.dispose();
  }

  addText(): void {
    this.fabricService.addText('Hello Fabric!', {
      fontSize: 24,
      fill: '#333333',
    });
  }

  addRectangle(): void {
    this.fabricService.addRectangle({
      width: 120,
      height: 80,
      fill: '#ff6b6b',
    });
  }

  addCircle(): void {
    this.fabricService.addCircle({
      radius: 60,
      fill: '#4ecdc4',
    });
  }

  deleteSelected(): void {
    this.fabricService.deleteSelectedObject();
  }

  clearCanvas(): void {
    this.fabricService.clearCanvas();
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

  togglePrintArea(): void {
    this.fabricService.togglePrintAreaVisibility();
  }

  onBackgroundColorChange(event: Event): void {
    const color = (event.target as HTMLInputElement).value;
    this.fabricService.setBackgroundColor(color);
  }

  onZoomChange(event: Event): void {
    const zoom = parseFloat((event.target as HTMLInputElement).value);
    this.fabricService.setZoom(zoom);
  }

  exportToJSON(): void {
    const jsonData = this.fabricService.exportToJSON();
    if (jsonData) {
      const blob = new Blob([jsonData], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'canvas-export.json';
      link.click();
      URL.revokeObjectURL(url);
    }
  }

  exportToImage(): void {
    const imageData = this.fabricService.exportToImage('png');
    if (imageData) {
      const link = document.createElement('a');
      link.href = imageData;
      link.download = 'canvas-export.png';
      link.click();
    }
  }

  async exportAsBlob(): Promise<void> {
    const blob = await this.fabricService.exportAsImageBlob('png');
    if (blob) {
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'canvas-export-blob.png';
      link.click();
      URL.revokeObjectURL(url);
    }
  }

  onJsonFileSelected(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const jsonData = e.target?.result as string;
        this.fabricService.importFromJSON(jsonData).catch(console.error);
      };
      reader.readAsText(file);
    }
  }

  async onImageSelected(event: Event): Promise<void> {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) {
      try {
        await this.fabricService.addImage(file);
      } catch (error) {
        console.error('Error adding image:', error);
      }
    }
  }

  loadAutoSave(): void {
    const loaded = this.fabricService.loadAutoSave();
    if (!loaded) {
      alert('No auto-save data found');
    }
  }
}
