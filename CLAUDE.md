# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is an Angular 20 application called "Kustomi" built with standalone components and Server-Side Rendering (SSR) support. The project uses the latest Angular features including signals, the new control flow syntax, and standalone components.

## Development Commands

### Core Commands
```bash
# Start development server
ng serve
npm start

# Build for production
ng build

# Run unit tests with Karma
ng test

# Build and watch for changes (development)
ng build --watch --configuration development

# Serve SSR application
npm run serve:ssr:kustomi
```

### Code Generation
```bash
# Generate component
ng generate component component-name

# View all available generators
ng generate --help
```

## Architecture

### Project Structure
- **Source Root**: `src/`
- **Main App**: `src/app/` - Contains the main application component and routing
- **SSR Configuration**: Uses `src/main.server.ts` and `src/server.ts` for server-side rendering
- **Assets**: Static assets are placed in the `public/` directory
- **Styles**: Global styles in `src/styles.css`

### Key Files
- `src/main.ts` - Application bootstrap (browser)
- `src/main.server.ts` - Server-side bootstrap
- `src/server.ts` - Express server for SSR
- `src/app/app.config.ts` - Application configuration
- `src/app/app.routes.ts` - Client-side routing
- `src/app/app.routes.server.ts` - Server-side routing

### Angular Configuration
- Uses **standalone components** by default (no NgModules)
- **SSR enabled** with outputMode: "server"
- **Analytics disabled** in Angular CLI
- Custom assets include `llms.txt` and `llms-full.txt` for AI documentation

## Development Standards

### Angular Best Practices (from docs/ai/best-practices.md)
- Use standalone components (default, do NOT set `standalone: true`)
- Use signals for state management with `input()`, `output()`, and `computed()`
- Use native control flow (`@if`, `@for`, `@switch`) instead of structural directives
- Set `changeDetection: ChangeDetectionStrategy.OnPush`
- Use `inject()` function instead of constructor injection
- Use `host` object instead of `@HostBinding`/`@HostListener` decorators
- Prefer Reactive forms over Template-driven forms
- Use `class` and `style` bindings instead of `ngClass`/`ngStyle`

### TypeScript Standards
- Use strict type checking
- Avoid `any` type, prefer `unknown`
- Prefer type inference when obvious

## MCP Integration

The project includes MCP (Model Context Protocol) integration for Angular CLI:
- Configuration files for various IDEs in `MCP_SETUP.md`
- Run `ng mcp` to get MCP setup instructions
- Available MCP tools: `get_best_practices`, `list_projects`, `search_documentation`

## Testing

- **Unit Tests**: Karma + Jasmine (`ng test`)
- Test configuration in `tsconfig.spec.json`
- No e2e framework configured by default

## Build Configuration

- **Development**: Unoptimized builds with source maps
- **Production**: Optimized with bundle budgets (500kB initial warning, 1MB error)
- **SSR**: Full server-side rendering support with Express