import { TestBed } from '@angular/core/testing';
import { ModalController, NavController } from '@ionic/angular';

import { MantenimientoDetalleComponent } from '../components/mantenimiento-detalle/mantenimiento-detalle.component';
import { ServicioFormComponent } from '../components/servicio-form/servicio-form.component';

import { ModalesService } from './modales.service';

function hoja(role: string) {
  let cerrar: (v: { role: string }) => void = () => undefined;
  const cerrada = new Promise<{ role: string }>((r) => (cerrar = r));
  return {
    present: vi.fn().mockResolvedValue(undefined),
    onDidDismiss: vi.fn(() => cerrada),
    onWillDismiss: vi.fn(() => cerrada),
    cerrar: () => cerrar({ role }),
  };
}

describe('ModalesService.detalleMantenimiento', () => {
  let creadas: ReturnType<typeof hoja>[];
  let roles: string[];
  let create: ReturnType<typeof vi.fn>;
  let navigateForward: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    creadas = [];
    roles = [];
    create = vi.fn(async () => {
      const h = hoja(roles.shift() ?? 'cancel');
      creadas.push(h);
      return h;
    });
    navigateForward = vi.fn().mockResolvedValue(true);
    TestBed.configureTestingModule({
      providers: [
        { provide: ModalController, useValue: { create } },
        { provide: NavController, useValue: { navigateForward } },
      ],
    });
  });

  it('abre el formulario con el mismo tipo después de cerrar la hoja', async () => {
    roles = ['registrar', 'cancel'];
    const servicio = TestBed.inject(ModalesService);
    const flujo = servicio.detalleMantenimiento('cadena');
    await vi.waitFor(() => expect(creadas).toHaveLength(1));
    creadas[0].cerrar();
    await vi.waitFor(() => expect(creadas).toHaveLength(2));
    expect(create.mock.calls[0][0].component).toBe(MantenimientoDetalleComponent);
    expect(create.mock.calls[1][0].component).toBe(ServicioFormComponent);
    expect(create.mock.calls[1][0].componentProps).toEqual({ tipoInicial: 'cadena' });
    creadas[1].cerrar();
    await flujo;
  });

  it('va a intervalos desde inicio con "Cambiar intervalo"', async () => {
    roles = ['intervalo'];
    const servicio = TestBed.inject(ModalesService);
    const flujo = servicio.detalleMantenimiento('aceite');
    await vi.waitFor(() => expect(creadas).toHaveLength(1));
    creadas[0].cerrar();
    await flujo;
    expect(navigateForward).toHaveBeenCalledWith('/intervalos', { queryParams: { desde: 'inicio' } });
  });

  it('no hace nada al cerrar y no abre dos hojas con doble toque', async () => {
    const servicio = TestBed.inject(ModalesService);
    const primero = servicio.detalleMantenimiento('aceite');
    const segundo = servicio.detalleMantenimiento('aceite');
    await vi.waitFor(() => expect(creadas).toHaveLength(1));
    expect(create).toHaveBeenCalledTimes(1);
    await segundo;
    creadas[0].cerrar();
    await primero;
    expect(create).toHaveBeenCalledTimes(1);
    expect(navigateForward).not.toHaveBeenCalled();
  });
});
