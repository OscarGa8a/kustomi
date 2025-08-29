> **Referencia:** Usa y respeta `docs/ai/best-practices.md` (archivo oficial y actualizado de Angular). Aplícalo a TODO el código generado.

---

mode: "agent"
description: "Verificación MCP Angular — listar proyectos y validar no vacío"
tools: ["mcp.angular-cli", "codebase"]

---

**Objetivo**: Usar el MCP `angular-cli` para ejecutar `list_projects` y comprobar que devuelve al menos 1 proyecto.

**Pasos**:

1. Invoca la herramienta **angular-cli/list_projects**.
2. Muestra el resultado en JSON.
3. Si el arreglo de proyectos tiene longitud > 0, responde: `✅ MCP OK`.
4. En caso contrario, responde: `❌ MCP SIN PROYECTOS`.

Termina con **OWL-OK**.
