import { Component, Input, computed, inject, signal } from '@angular/core';
import { IonContent, IonIcon, ModalController } from '@ionic/angular';
import { TranslocoPipe } from '@jsverse/transloco';

import { t } from '../../i18n/idioma';
import { ICONOS_SERVICIO, consejosServicio, nombreServicio } from '../../models/catalogo';
import type { TipoServicioPeriodico } from '../../models/motocheck.models';
import { StorageService } from '../../services/storage.service';
import { fechaCorta, miles } from '../../utils/formato';

@Component({
  selector: 'app-mantenimiento-detalle',
  templateUrl: './mantenimiento-detalle.component.html',
  styleUrls: ['./mantenimiento-detalle.component.scss'],
  imports: [IonContent, IonIcon, TranslocoPipe],
})
export class MantenimientoDetalleComponent {
  private storage = inject(StorageService);
  private modalCtrl = inject(ModalController);

  private readonly tipoActual = signal<TipoServicioPeriodico>('aceite');

  @Input() set tipo(valor: TipoServicioPeriodico) {
    this.tipoActual.set(valor);
  }

  readonly miles = miles;
  readonly perfil = this.storage.perfil;

  readonly alerta = computed(() => this.storage.alertas().find((a) => a.tipo === this.tipoActual()));
  readonly nombre = computed(() => nombreServicio(this.tipoActual()));
  readonly icono = computed(() => ICONOS_SERVICIO[this.tipoActual()]);
  readonly consejos = computed(() => consejosServicio(this.tipoActual()));

  readonly barra = computed(() => Math.min(100, this.alerta()?.porcentajeUso ?? 0));

  readonly llevas = computed(() => {
    const a = this.alerta();
    if (!a) return '';
    const clave = a.fechaUltimoServicio ? 'detalleMant.llevasDesdeUltimo' : 'detalleMant.llevasDesdeRegistro';
    return t(clave, { recorridos: miles(a.kmRecorridos), intervalo: miles(a.intervaloKm) });
  });

  readonly origen = computed(() => {
    const fecha = this.alerta()?.fechaUltimoServicio;
    return fecha ? t('detalleMant.origenUltimo', { fecha: fechaCorta(fecha) }) : t('detalleMant.origenRegistro');
  });

  cerrar(): Promise<boolean> {
    return this.modalCtrl.dismiss(null, 'cancel');
  }

  registrar(): Promise<boolean> {
    return this.modalCtrl.dismiss(null, 'registrar');
  }

  cambiarIntervalo(): Promise<boolean> {
    return this.modalCtrl.dismiss(null, 'intervalo');
  }
}
