import { Injectable, inject } from '@angular/core';
import { ModalController, NavController } from '@ionic/angular';

import { KilometrajeModalComponent } from '../components/kilometraje-modal/kilometraje-modal.component';
import { MantenimientoDetalleComponent } from '../components/mantenimiento-detalle/mantenimiento-detalle.component';
import { ServicioFormComponent } from '../components/servicio-form/servicio-form.component';
import type { RegistroMantenimiento, TipoMantenimiento, TipoServicioPeriodico } from '../models/motocheck.models';

@Injectable({ providedIn: 'root' })
export class ModalesService {
  private modales = inject(ModalController);
  private nav = inject(NavController);
  private abierto = false;

  async nuevoServicio(tipoInicial: TipoMantenimiento = 'aceite'): Promise<RegistroMantenimiento | null> {
    return this.abrir(ServicioFormComponent, { tipoInicial });
  }

  async editarServicio(registro: RegistroMantenimiento): Promise<RegistroMantenimiento | null> {
    return this.abrir(ServicioFormComponent, { registro });
  }

  async actualizarKilometraje(): Promise<number | null> {
    return this.abrir(KilometrajeModalComponent, {});
  }

  async detalleMantenimiento(tipo: TipoServicioPeriodico): Promise<void> {
    const modal = await this.presentar(MantenimientoDetalleComponent, { tipo });
    if (!modal) return;
    const { role } = await modal.onDidDismiss();
    if (role === 'registrar') await this.nuevoServicio(tipo);
    else if (role === 'intervalo') await this.nav.navigateForward('/intervalos', { queryParams: { desde: 'inicio' } });
  }

  private async abrir<T>(component: unknown, componentProps: Record<string, unknown>): Promise<T | null> {
    const modal = await this.presentar(component, componentProps);
    if (!modal) return null;
    const { data, role } = await modal.onWillDismiss<T>();
    return role === 'saved' ? (data ?? null) : null;
  }

  private async presentar(
    component: unknown,
    componentProps: Record<string, unknown>,
  ): Promise<HTMLIonModalElement | null> {
    if (this.abierto) return null;
    this.abierto = true;
    try {
      const modal = await this.modales.create({
        component: component as never,
        componentProps,
        cssClass: 'mc-sheet',
        breakpoints: [0, 1],
        initialBreakpoint: 1,
      });
      void modal.onDidDismiss().then(() => (this.abierto = false));
      await modal.present();
      return modal;
    } catch {
      this.abierto = false;
      return null;
    }
  }
}
