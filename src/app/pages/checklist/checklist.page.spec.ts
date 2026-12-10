import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { UiService } from '../../services/ui.service';

import { ChecklistPage } from './checklist.page';

describe('ChecklistPage', () => {
  let pagina: ChecklistPage;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: UiService, useValue: { aviso: vi.fn() } }],
    });
    pagina = TestBed.runInInjectionContext(() => new ChecklistPage());
  });

  it('abre la guía sin marcar el punto y la cierra al tocar otra vez', () => {
    pagina.alternarGuia('llantas');
    expect(pagina.abiertos().has('llantas')).toBe(true);
    expect(pagina.resultados().llantas).toBeNull();
    expect(pagina.revisados()).toBe(0);

    pagina.alternarGuia('llantas');
    expect(pagina.abiertos().has('llantas')).toBe(false);
  });

  it('reiniciar borra las marcas y cierra todas las guías', () => {
    pagina.alternarGuia('llantas');
    pagina.alternarGuia('luces');
    pagina.marcar('cadena', 'no_aprobado');
    pagina.marcar('luces', 'aprobado');

    pagina.reiniciar();

    expect(pagina.abiertos().size).toBe(0);
    expect(pagina.revisados()).toBe(0);
  });

  it('cada punto trae su guía', () => {
    expect(pagina.puntos().every((p) => p.guia.pasos.length >= 2 && p.guia.bienSi.length > 0)).toBe(true);
  });
});
