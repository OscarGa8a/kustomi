---
description: Reglas de estilo y arquitectura para TypeScript/Angular 20 en este workspace
applyTo: "**/*.ts,**/*.tsx"
---
# Guía TS / Angular 20 (Workspace)

> Usa y respeta `docs/ai/best-practices.md` antes de generar/modificar código.

## Principios
- **Angular 20** con standalone components; evita NgModules salvo casos heredados.
- **ChangeDetectionStrategy.OnPush** por defecto.
- **Signals** para estado de UI: `input()`, `output()`, `signal()`, `computed()`. Evita `BehaviorSubject` para estado puramente de presentación.
- **inject()** para DI; evita constructores largos.
- Tipado estricto: **no** uses `any`. Prefiere `unknown` + refinado.
- Nombres: archivos `kebab-case`, clases `PascalCase`, señales `camelCaseSignal`.
- Import order: std libs → Angular → terceros → internos. Evita “barrels” circulares.

## Componentes
- Standalone + OnPush + `imports: [...]` explícitos.
- Inputs/Outputs tipados (`input.required<T>()` cuando aplique).
- **Template**: control flow nativo (`@if`, `@for`), `trackBy` en listas.
- Accesibilidad: roles/aria, foco visible, etiquetas en formularios.
- Estilos: **Tailwind** (sin CSS extra salvo que sea necesario).

## Estado y datos
- Estado local con **signals**; datos remotos con servicios y HttpClient.
- Derivados con `computed()`; efectos con prudencia.
- **No** mutar directamente objetos señalados; usa `set`/`update`.
- Serializa/rehidrata en servicios, no en componentes.

## Utilidades
- Reutiliza funciones puras. Exporta tipos/constantes en `*.model.ts`/`*.token.ts`.
- Evita helpers anónimos dentro del template; muévelos a TS.

## Ejemplo mínimo
```ts
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-price-badge',
  standalone: true,
  template: \`
    <span class="inline-flex items-center rounded-2xl px-3 py-1 text-sm bg-zinc-900 text-amber-400">
      {{ total() | currency:'COP':'symbol-narrow' }}
    </span>
  \`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PriceBadgeComponent {
  readonly price = input.required<number>();
  readonly qty = input(1);
  readonly total = computed(() => this.price() * this.qty());
}
```

---
**Señal de verificación**: `TS-OK`
