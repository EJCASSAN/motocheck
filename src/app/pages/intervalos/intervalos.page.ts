import type { OnInit } from '@angular/core';
import { Component, Input, computed, inject } from '@angular/core';
import { IonContent, IonIcon, NavController } from '@ionic/angular';
import { TranslocoPipe } from '@jsverse/transloco';

import { t } from '../../i18n/idioma';
import {
  INTERVALOS_DEFAULT,
  INTERVALO_MINIMO_KM,
  nombreServicio,
  PASO_INTERVALO,
  TIPOS_PERIODICOS,
} from '../../models/catalogo';
import type { ConfiguracionIntervalos, TipoServicioPeriodico, UmbralAviso } from '../../models/motocheck.models';
import { StorageService } from '../../services/storage.service';
import { UiService } from '../../services/ui.service';
import { miles } from '../../utils/formato';

const INTERVALO_MAXIMO_KM = 100_000;

@Component({
  selector: 'app-intervalos',
  templateUrl: './intervalos.page.html',
  styleUrls: ['./intervalos.page.scss'],
  imports: [IonContent, IonIcon, TranslocoPipe],
})
export class IntervalosPage implements OnInit {
  private storage = inject(StorageService);
  private ui = inject(UiService);
  private nav = inject(NavController);

  readonly tipos = TIPOS_PERIODICOS;
  readonly nombreServicio = nombreServicio;
  readonly umbrales: UmbralAviso[] = [70, 80, 90];
  readonly minimo = INTERVALO_MINIMO_KM;
  readonly miles = miles;

  @Input() desde?: string;

  config: ConfiguracionIntervalos = structuredClone(INTERVALOS_DEFAULT);
  readonly kmBase = computed(
    () =>
      Object.fromEntries(this.storage.alertas().map((a) => [a.tipo, a.kmBase])) as Record<
        TipoServicioPeriodico,
        number
      >,
  );

  ngOnInit(): void {
    this.config = structuredClone(this.storage.intervalos());
  }

  proximo(tipo: TipoServicioPeriodico): { km: string; base: string; intervalo: string } {
    const base = this.kmBase()[tipo];
    const intervalo = this.config.intervalosKm[tipo];
    return { km: miles(base + intervalo), base: miles(base), intervalo: miles(intervalo) };
  }

  cambiar(tipo: TipoServicioPeriodico, direccion: 1 | -1): void {
    const nuevo = this.config.intervalosKm[tipo] + direccion * PASO_INTERVALO[tipo];
    this.config.intervalosKm[tipo] = Math.min(INTERVALO_MAXIMO_KM, Math.max(INTERVALO_MINIMO_KM, nuevo));
  }

  restaurar(): void {
    this.config = structuredClone(INTERVALOS_DEFAULT);
  }

  volver(): void {
    this.nav.back();
  }

  async guardar(): Promise<void> {
    await this.storage.guardarIntervalos(structuredClone(this.config));
    await this.ui.aviso(t('intervalos.guardados'));
    this.nav.back();
  }
}
