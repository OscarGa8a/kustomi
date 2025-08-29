# MCP: Integración con Angular 20 (Angular CLI MCP Server)

Esta guía deja **archivos listos** para que pegues en tu proyecto y actives el servidor MCP del Angular CLI en tu IDE/entorno de IA.

---

## 1) Paso cero
En tu proyecto Angular 20, abre una terminal y ejecuta:

```bash
ng mcp
```
Esto imprime instrucciones específicas del host (IDE/CLI) y confirma que tienes el comando disponible.

> Si tu IDE soporta MCP, bastará con apuntarlo a `npx -y @angular/cli mcp` (no requiere instalación global).

---

## 2) Archivos de configuración por entorno

### VS Code (`.vscode/mcp.json`)
```json
{
  "servers": {
    "angular-cli": {
      "command": "npx",
      "args": ["-y", "@angular/cli", "mcp"]
    }
  }
}
```

### Cursor (`.cursor/mcp.json`)
```json
{
  "mcpServers": {
    "angular-cli": {
      "command": "npx",
      "args": ["-y", "@angular/cli", "mcp"]
    }
  }
}
```

### JetBrains AI Assistant (pegar como “As JSON”)
```json
{
  "name": "Angular CLI",
  "command": "npx",
  "args": ["-y", "@angular/cli", "mcp"]
}
```

### Gemini CLI (`.gemini/settings.json`)
```json
{
  "mcpServers": {
    "angular-cli": {
      "command": "npx",
      "args": ["-y", "@angular/cli", "mcp"]
    }
  }
}
```

### Firebase Studio / IDX (`.idx/mcp.json`)
```json
{
  "mcpServers": {
    "angular-cli": {
      "command": "npx",
      "args": ["-y", "@angular/cli", "mcp"]
    }
  }
}
```

---

## 3) Modos opcionales (seguridad)
- **Solo lectura** (evita herramientas que modifiquen archivos):
  - VS Code
    ```json
    {
      "servers": {
        "angular-cli": {
          "command": "npx",
          "args": ["-y", "@angular/cli", "mcp", "--read-only"]
        }
      }
    }
    ```
- **Solo local** (sin herramientas que requieran internet):
  Cambia a `--local-only` en el array `args`.

---

## 4) Herramientas que expone hoy el MCP de Angular CLI
- `get_best_practices`: devuelve la guía de buenas prácticas de Angular.
- `list_projects`: lista apps y libs del workspace (lee `angular.json`).
- `search_documentation`: busca en la documentación oficial de Angular.

> La oferta puede ampliarse con futuras versiones. Mantén el CLI al día.

---

## 5) Buenas prácticas para IA (archivos de reglas)
- **best-practices.md** de Angular (útil como *system prompt* de tu IDE).
- Reglas por editor (Copilot, Cursor, JetBrains, etc.).
- **llms.txt** y **llms-full.txt** para publicar en tu sitio si expones docs.

Coloca estos archivos en `docs/ai/` del repo y configúralos en tu IDE.

---

## 6) Sugerencias de uso (prompts rápidos)
- “Usa el **servidor MCP de Angular CLI** para listar proyectos del workspace.”
- “Trae **best practices** y aplícalas a este componente que te paso.”
- “Busca en la **documentación de Angular** cómo usar signals con `computed()` y genera un ejemplo mínimo.”

---

## 7) Solución de problemas
- **El IDE no detecta MCP**: verifica la ruta del archivo `mcp.json` propia del IDE y que el comando sea exactamente `npx -y @angular/cli mcp`.
- **Permisos**: algunos IDE piden aprobar la ejecución del server la primera vez.
- **Conectividad**: si estás offline, activa `--local-only` para evitar herramientas que dependan de internet.

---

## 8) Scripts útiles en `package.json` (opcional)
```json
{
  "scripts": {
    "mcp": "npx -y @angular/cli mcp",
    "mcp:ro": "npx -y @angular/cli mcp --read-only"
  }
}
```

