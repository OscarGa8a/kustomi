# ViewChild en Angular Moderno

## ❌ Sintaxis Antigua (Deprecated)

```typescript
import { Component, ViewChild, ElementRef } from "@angular/core";

@Component({
  selector: "app-example",
  template: `<canvas #canvasElement></canvas>`,
})
export class ExampleComponent {
  @ViewChild("canvasElement") canvasElement!: ElementRef<HTMLCanvasElement>;

  ngAfterViewInit() {
    // Acceso directo al elemento
    this.canvasElement.nativeElement.width = 800;
  }
}
```

## ✅ Sintaxis Moderna (Angular 20+)

```typescript
import { Component, viewChild, ElementRef } from "@angular/core";

@Component({
  selector: "app-example",
  template: `<canvas #canvasElement></canvas>`,
})
export class ExampleComponent {
  private readonly canvasElement = viewChild<ElementRef<HTMLCanvasElement>>("canvasElement");

  ngAfterViewInit() {
    // Acceso reactivo al elemento con verificación de null
    const canvasEl = this.canvasElement();
    if (canvasEl) {
      canvasEl.nativeElement.width = 800;
    }
  }
}
```

## Beneficios de la Sintaxis Moderna

### 🎯 **Signals por Defecto**

- `viewChild()` retorna un signal que se actualiza automáticamente
- Integración perfecta con el sistema de signals de Angular

### 🛡️ **Type Safety Mejorada**

- Mejor inferencia de tipos
- Verificación de null más explícita
- Menos errores en tiempo de ejecución

### 🔄 **Reactividad**

- Se puede usar en `computed()` y `effect()`
- Actualización automática cuando el elemento cambia

### 🧹 **Código Más Limpio**

- No necesita decoradores
- Sintaxis más funcional y moderna
- Mejor compatibilidad con standalone components

## Patrones Comunes

### Múltiples Referencias

```typescript
// ❌ Antiguo
@ViewChild('canvas1') canvas1!: ElementRef;
@ViewChild('canvas2') canvas2!: ElementRef;

// ✅ Moderno
private readonly canvas1 = viewChild<ElementRef>('canvas1');
private readonly canvas2 = viewChild<ElementRef>('canvas2');
```

### Con Componentes

```typescript
// ❌ Antiguo
@ViewChild(MyComponent) myComponent!: MyComponent;

// ✅ Moderno
private readonly myComponent = viewChild(MyComponent);
```

### En Effects

```typescript
export class ExampleComponent {
  private readonly canvasElement = viewChild<ElementRef<HTMLCanvasElement>>("canvasElement");

  constructor() {
    // Reaccionar a cambios en el elemento
    effect(() => {
      const canvas = this.canvasElement();
      if (canvas) {
        // Configurar canvas cuando esté disponible
        this.setupCanvas(canvas.nativeElement);
      }
    });
  }
}
```

## Migración Gradual

1. **Cambiar imports**: `ViewChild` → `viewChild`
2. **Cambiar sintaxis**: `@ViewChild('ref')` → `viewChild('ref')`
3. **Añadir verificación**: `this.element()` con check de null
4. **Aprovechar signals**: Usar en `computed()` y `effect()`

## Notas Importantes

- ⚠️ `viewChild()` retorna `undefined` hasta que el elemento esté disponible
- ✅ Siempre verificar que el signal no sea `undefined` antes de usar
- 🎯 Funciona perfectamente con standalone components
- 🔄 Se integra automáticamente con el ciclo de vida de Angular
