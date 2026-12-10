import { usarIdioma } from '../i18n/testing';

import { CHECKLIST, TIPOS_PERIODICOS, consejosServicio, guiaPunto } from './catalogo';

describe('consejosServicio', () => {
  it('da tres consejos por mantenimiento en cada idioma', () => {
    for (const idioma of ['es', 'en'] as const) {
      usarIdioma(idioma);
      for (const tipo of TIPOS_PERIODICOS) {
        const consejos = consejosServicio(tipo);
        expect(consejos).toHaveLength(3);
        consejos.forEach((c) => expect(c).not.toContain('servicio.'));
      }
    }
  });

  it('usa el idioma activo', () => {
    usarIdioma('en');
    expect(consejosServicio('frenos')[0]).toBe('Replace the pads when less than 2 mm of material is left.');
  });
});

describe('guiaPunto', () => {
  it('da pasos y criterio para cada punto en cada idioma', () => {
    for (const idioma of ['es', 'en'] as const) {
      usarIdioma(idioma);
      for (const { id } of CHECKLIST) {
        const guia = guiaPunto(id);
        expect(guia.pasos.length).toBeGreaterThanOrEqual(2);
        expect(guia.pasos.length).toBeLessThanOrEqual(3);
        [...guia.pasos, guia.bienSi].forEach((texto) => expect(texto).not.toContain('checklist.'));
      }
    }
  });
});
