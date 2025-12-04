import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { WarrantyService } from './warranty.service';

@Injectable()
export class WarrantyScheduler {
  constructor(private warrantyService: WarrantyService) {}

  /**
   * Ejecuta la verificación de garantías cada día a las 2:00 AM
   * Puedes cambiar el cron a CronExpression.EVERY_HOUR para pruebas
   */
  @Cron(CronExpression.EVERY_DAY_AT_2AM)
  async handleWarrantyCheck() {
    console.log('🔄 Iniciando verificación de garantías...');
    await this.warrantyService.checkWarrantyExpiration();
  }

  /**
   * Método para ejecutar manualmente (útil para pruebas)
   * Se ejecuta cada hora para pruebas más rápidas
   */
  @Cron(CronExpression.EVERY_HOUR)
  async handleWarrantyCheckHourly() {
    // Comentado para producción - descomentar solo para pruebas
    // console.log('🔄 Verificación de garantías (cada hora - modo prueba)...');
    // await this.warrantyService.checkWarrantyExpiration();
  }
}

