import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class WarrantyService {
  constructor(private prisma: PrismaService) {}

  /**
   * Verifica productos en garantía y los cambia a vendido después de 30 días
   * Este método se ejecuta periódicamente mediante una tarea programada
   */
  async checkWarrantyExpiration() {
    try {
      // Obtener disponibilidad "Garantía"
      const disponibilidadGarantia = await this.prisma.disponibilidades.findFirst({
        where: { Nombre: 'Garantía' }
      });

      if (!disponibilidadGarantia) {
        console.log('No se encontró disponibilidad "Garantía"');
        return;
      }

      // Obtener disponibilidad "Vendido"
      const disponibilidadVendido = await this.prisma.disponibilidades.upsert({
        where: { IdDisponibilidad: 2 },
        update: {},
        create: {
          IdDisponibilidad: 2,
          Nombre: 'Vendido'
        }
      });

      // Calcular la fecha límite (30 días atrás)
      const fechaLimite = new Date();
      fechaLimite.setDate(fechaLimite.getDate() - 30);

      // Buscar todos los productos que están en garantía
      const productosEnGarantia = await this.prisma.producto.findMany({
        where: {
          IdDisponibilidad: disponibilidadGarantia.IdDisponibilidad
        },
        include: {
          pedidosDetalle: {
            include: {
              pedido: {
                include: {
                  estado: true
                }
              }
            }
          }
        }
      });

      let productosActualizados = 0;

      for (const producto of productosEnGarantia) {
        // Buscar el pedido confirmado más reciente para este producto
        const pedidosConfirmados = producto.pedidosDetalle
          .map(d => d.pedido)
          .filter(p => p.estado.Nombre === 'Confirmado')
          .sort((a, b) => new Date(b.Fecha).getTime() - new Date(a.Fecha).getTime());

        if (pedidosConfirmados.length > 0) {
          const pedidoConfirmado = pedidosConfirmados[0];
          
          // Verificar si el pedido tiene más de 30 días
          const fechaPedido = new Date(pedidoConfirmado.Fecha);
          const diasTranscurridos = Math.floor(
            (new Date().getTime() - fechaPedido.getTime()) / (1000 * 60 * 60 * 24)
          );

          if (diasTranscurridos >= 30) {
            await this.prisma.producto.update({
              where: { IMEI: producto.IMEI },
              data: { IdDisponibilidad: disponibilidadVendido.IdDisponibilidad }
            });
            productosActualizados++;
            console.log(`  - Producto ${producto.IMEI}: ${diasTranscurridos} días en garantía → Vendido`);
          }
        }
      }

      if (productosActualizados > 0) {
        console.log(`✅ ${productosActualizados} producto(s) cambiado(s) de Garantía a Vendido`);
      }
    } catch (error) {
      console.error('❌ Error al verificar garantías:', error);
    }
  }
}

