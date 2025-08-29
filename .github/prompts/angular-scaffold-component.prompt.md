> **Referencia:** Usa y respeta `docs/ai/best-practices.md` (archivo oficial y actualizado de Angular). Aplícalo a TODO el código generado.

---

mode: 'agent'
description: 'Crear un componente Angular 20 con señales, OnPush y Tailwind'
tools: ['codebase']

---

**Tarea**: Genera un componente Angular 20 llamado `${input:name:NombreDelComponente}`.

**Requisitos**:

- Standalone component (`export class …`), `changeDetection: ChangeDetectionStrategy.OnPush`.
- Usa `input()`/`output()` y `computed()` si hay estado derivado.
- Estilos con Tailwind (clases utilitarias, sin CSS adicional si no es necesario).
- Añade un ejemplo mínimo en el template.
- Crea también un **spec** básico y **storybook** opcional si ya existe.
- Termina con **OWL-OK**.
