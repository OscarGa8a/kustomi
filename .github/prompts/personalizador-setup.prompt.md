> **Referencia:** Usa y respeta `docs/ai/best-practices.md` (archivo oficial y actualizado de Angular). Aplícalo a TODO el código generado.

---

mode: 'agent'
description: 'Configurar un canvas Fabric.js con área segura y export PNG x3'
tools: ['codebase']

---

**Tarea**: Crea/actualiza un módulo de **personalizador** con Fabric.js.

**Checklist**:

1. Inicializar canvas y dibujar **área segura** (rectángulo) a partir de config.
2. Herramientas: añadir texto, subir imagen (validar tipo/tamaño), mover/rotar/escalar.
3. Atajos: Supr (borrar), Ctrl/Cmd+Z/Y (undo/redo).
4. Exportar **preview** PNG con `multiplier: 3`.
5. Evitar que los objetos salgan del área segura al **guardar**.
6. Añadir tests unitarios mínimos sobre utilidades de validación.

**Salida**: commits propuestos, archivos a crear/modificar y breve justificación. Termina con **OWL-OK**.
