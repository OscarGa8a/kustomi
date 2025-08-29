---
description: Estilo y estructura para documentación Markdown y prompts
applyTo: "docs/**/*.md,.github/prompts/**/*.md,README.md"
---
# Documentación y Prompts — Estilo

## General
- Español claro y conciso; frases cortas; voz activa.
- Estructura: H1 único, subsecciones con H2/H3; listas con viñetas.
- Coloca ejemplos **antes** de las explicaciones largas.
- Enlaza a `docs/ai/best-practices.md` cuando hables de Angular/IA.

## Markdown
- Código con fence y lenguaje: `ts`, `html`, `bash`, `json`.
- Tablas solo si añaden claridad; evita overflow.
- No incluyas imágenes externas sin alternativa textual.

## Prompts (`.prompt.md`)
- Comienza con un bloque de contexto: qué debe respetar (p. ej. best-practices).
- Declara herramientas a usar (p. ej. `mcp.angular-cli`, `codebase`).
- Incluye criterios de éxito medibles y una **señal** (“OWL-OK”).

**Plantilla mínima**
```md
---
mode: 'agent'
description: 'Tarea X con reglas del proyecto'
tools: ['mcp.angular-cli','codebase']
---
> Lee primero `docs/ai/best-practices.md` y aplica sus reglas.

**Objetivo**: …
**Pasos**: 1) … 2) …
**Salida**: … (incluye métricas de verificación)
Termina con **OWL-OK**.
```

---
**Señal de verificación**: `DOCS-OK`
