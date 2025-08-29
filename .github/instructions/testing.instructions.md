---
description: Estrategia de testing para Angular (unit) y Cypress (E2E)
applyTo: "**/*.spec.ts,**/*.test.ts,cypress/**"
---
# Testing — Unit (Jasmine/Karma) y E2E (Cypress)

> Aplícate a flujos críticos: **personalizar → carrito → checkout → orden**.

## Unit tests (Angular)
- `TestBed` con `provideHttpClientTesting()`, `RouterTestingModule` cuando aplique.
- Prueba **comportamiento observable**, no implementación interna.
- Usa `data-testid` para seleccionar elementos en templates.
- Cobertura meta orientativa: **70%+** en componentes clave.
- Evita pruebas frágiles de estilos; valida clases utilitarias significativas.
- Fakes para tiempo (rxjs `fakeAsync`/`tick`) solo si es indispensable.

**Ejemplo**
```ts
import { TestBed } from '@angular/core/testing';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { PriceBadgeComponent } from './price-badge.component';

describe('PriceBadgeComponent', () => {
  beforeEach(() => TestBed.configureTestingModule({
    imports: [PriceBadgeComponent],
    providers: [provideHttpClientTesting()],
  }));

  it('calcula total = price * qty', () => {
    const fixture = TestBed.createComponent(PriceBadgeComponent);
    const cmp = fixture.componentInstance;
    cmp.price.set(10000);
    cmp.qty.set(3);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('30.000'); // formato COP
  });
});
```

## Cypress (E2E)
- Usa `data-testid` para selectores estables.
- `cy.intercept()` para aislar backend cuando sea necesario.
- Prueba el **happy path** completo y errores comunes (imagen inválida, sin stock).
- Tiempos: evita `cy.wait()` fijos; espera elementos/requests.
- Genera screenshots solo en fallos o checkpoints relevantes.

**Ejemplo (pseudo)**
```ts
it('flujo completo', () => {
  cy.visit('/catalog');
  cy.get('[data-testid="product-card"]').first().click();
  cy.contains('Personalizar').click();
  cy.get('[data-testid="add-text"]').click();
  cy.contains('Añadido').should('exist');
  cy.get('[data-testid="export-preview"]').click();
  cy.contains('Agregar al carrito').click();
  cy.visit('/checkout');
  cy.get('[data-testid="confirm-order"]').click();
  cy.contains('Gracias por tu compra').should('exist');
});
```

---
**Señal de verificación**: `TEST-OK`
