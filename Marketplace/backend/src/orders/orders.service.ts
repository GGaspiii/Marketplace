import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class OrdersService {
  constructor(private prisma: PrismaService) {}

  private async calculatePrice(product: any, tx?: any): Promise<number> {
    const prisma = tx || this.prisma;
    
    const rango = await prisma.rangos_de_Bateria.findFirst({
      where: {
        minimoPorcentaje: { lte: product.Bateria },
        MaximoPorcentaje: { gte: product.Bateria }
      }
    });

    let precioUnitario = product.Coste;
    if (rango) {
      const precio = await prisma.precios_Mayorista.findUnique({
        where: {
          IdEquipo_IdRango_IdGrado: {
            IdEquipo: product.IdEquipo,
            IdRango: rango.IdRango,
            IdGrado: product.IdGrado
          }
        }
      });
      
      if (precio) {
        precioUnitario = Number(precio.Precio);
      }
    }

    return precioUnitario;
  }

  private async currentOrder(userId: number) {
    // Buscar un pedido pendiente para el usuario
    let order = await this.prisma.pedidos_Mayoristas.findFirst({
      where: {
        IdCliente: userId,
        estado: {
          Nombre: 'Pendiente'
        }
      },
      include: {
        estado: true
      }
    });
    
    if (!order) {
      // Crear estado pendiente si no existe
      const estadoPendiente = await this.prisma.estados_Pedidos_Mayoristas.upsert({
        where: { IdEstadoMayorista: 1 },
        update: {},
        create: {
          IdEstadoMayorista: 1,
          Nombre: 'Pendiente'
        }
      });

      // Crear forma de pago por defecto si no existe
      const formaPago = await this.prisma.formas_de_Pago.upsert({
        where: { IdFormasdepago: 1 },
        update: {},
        create: {
          IdFormasdepago: 1,
          Nombre: 'Efectivo'
        }
      });

      order = await this.prisma.pedidos_Mayoristas.create({
        data: {
          IdCliente: userId,
          IdFormadepago: formaPago.IdFormasdepago,
          IdEstadoMayorista: estadoPendiente.IdEstadoMayorista,
          Total: 0,
          Fecha: new Date()
        }
      });
    }
    
    return order;
  }

  async summary(userId: number) {
    const order = await this.currentOrder(userId);
    const items = await this.prisma.pedidos_Mayoristas_Detalle.findMany({
      where: { NdePedido: order.NdPedido }
    });
    
    const totalItems = items.length;
    const subtotal = items.reduce((sum, item) => sum + Number(item.PrecioUnitario), 0);
    
    return { 
      totalItems,
      subtotal,
      extras: 0,
      total: subtotal
    };
  }

  async getItems(userId: number) {
    const order = await this.currentOrder(userId);
    const items = await this.prisma.pedidos_Mayoristas_Detalle.findMany({
      where: { NdePedido: order.NdPedido },
      include: {
        producto: {
          include: {
            equipo: true,
            color: true,
            estado: true
          }
        }
      }
    });

    const subtotal = items.reduce((sum, item) => sum + Number(item.PrecioUnitario), 0);
    
    return {
      items: items.map(item => {
        let image = null;
        if (item.producto.equipo.ImagenesURL) {
          try {
            const images = JSON.parse(item.producto.equipo.ImagenesURL);
            image = Array.isArray(images) && images.length > 0 ? images[0] : null;
          } catch (e) {
            // Si no es JSON válido, usar como string directo
            image = item.producto.equipo.ImagenesURL;
          }
        }
        
        return {
          imei: item.IMEI,
          model: item.producto.equipo.Nombre,
          capacity: item.producto.Capacidad || 0,
          color: item.producto.color.Nombre,
          condition: item.producto.estado.Nombre,
          price: Number(item.PrecioUnitario),
          quantity: 1,
          image
        };
      }),
      subtotal,
      extras: 0,
      total: subtotal
    };
  }

  async addItem(userId: number, productId: string, qty: number = 1) {
    return this.prisma.$transaction(async (tx) => {
      // Buscar el producto por IMEI
      const product = await tx.producto.findUnique({
        where: { IMEI: productId },
        include: {
          equipo: true,
          estado: true,
          grado: true,
          color: true,
          disponibilidad: true
        }
      });
      
      if (!product) {
        throw new BadRequestException('Producto inexistente');
      }
      
      // Verificar disponibilidad
      if (product.disponibilidad.Nombre === 'Vendido') {
        throw new BadRequestException('Producto ya vendido');
      }

      // Calcular precio mayorista
      const precioUnitario = await this.calculatePrice(product, tx);

      const order = await this.currentOrder(userId);
      
      // Verificar si el producto ya está en el pedido
      const existingItem = await tx.pedidos_Mayoristas_Detalle.findUnique({
        where: {
          NdePedido_IMEI: {
            NdePedido: order.NdPedido,
            IMEI: productId
          }
        }
      });

      if (existingItem) {
        throw new BadRequestException('Producto ya agregado al pedido');
      }

      // Agregar producto al pedido
      await tx.pedidos_Mayoristas_Detalle.create({
        data: {
          NdePedido: order.NdPedido,
          IMEI: productId,
          PrecioUnitario: precioUnitario
        }
      });

      // NO cambiar disponibilidad al agregar al carrito
      // El producto permanece disponible hasta que se confirme el pedido
      // Solo se marca como "Vendido" cuando se confirma el pedido

      // Recalcular total del pedido sumando todos los precios unitarios
      const allItems = await tx.pedidos_Mayoristas_Detalle.findMany({
        where: { NdePedido: order.NdPedido }
      });
      const newTotal = allItems.reduce((sum, item) => sum + Number(item.PrecioUnitario), 0);

      await tx.pedidos_Mayoristas.update({
        where: { NdPedido: order.NdPedido },
        data: { Total: newTotal }
      });

      return {
        ok: true,
        remainingStock: 0, // No aplica para productos únicos
        message: 'Producto añadido con éxito',
        precioUnitario
      };
    });
  }

  async removeItem(userId: number, imei: string) {
    return this.prisma.$transaction(async (tx) => {
      const order = await this.currentOrder(userId);
      
      // Verificar que el item existe
      const item = await tx.pedidos_Mayoristas_Detalle.findUnique({
        where: {
          NdePedido_IMEI: {
            NdePedido: order.NdPedido,
            IMEI: imei
          }
        },
        include: {
          producto: true
        }
      });

      if (!item) {
        throw new BadRequestException('Item no encontrado en el pedido');
      }

      // Eliminar el item
      await tx.pedidos_Mayoristas_Detalle.delete({
        where: {
          NdePedido_IMEI: {
            NdePedido: order.NdPedido,
            IMEI: imei
          }
        }
      });

      // No es necesario cambiar disponibilidad al eliminar del carrito
      // El producto ya está disponible (Deposito/Local) y solo se marca como Vendido al confirmar

      // Recalcular total del pedido
      const allItems = await tx.pedidos_Mayoristas_Detalle.findMany({
        where: { NdePedido: order.NdPedido }
      });
      const newTotal = allItems.reduce((sum, item) => sum + Number(item.PrecioUnitario), 0);

      await tx.pedidos_Mayoristas.update({
        where: { NdPedido: order.NdPedido },
        data: { Total: newTotal }
      });

      return {
        ok: true,
        message: 'Item eliminado con éxito'
      };
    });
  }

  async clearItems(userId: number) {
    return this.prisma.$transaction(async (tx) => {
      const order = await this.currentOrder(userId);
      
      // Obtener todos los items antes de eliminarlos
      const items = await tx.pedidos_Mayoristas_Detalle.findMany({
        where: { NdePedido: order.NdPedido },
        include: {
          producto: true
        }
      });

      // No es necesario cambiar disponibilidad al limpiar el carrito
      // Los productos ya están disponibles (Deposito/Local) y solo se marcan como Vendido al confirmar

      // Eliminar todos los items
      await tx.pedidos_Mayoristas_Detalle.deleteMany({
        where: { NdePedido: order.NdPedido }
      });

      // Actualizar total a 0
      await tx.pedidos_Mayoristas.update({
        where: { NdPedido: order.NdPedido },
        data: { Total: 0 }
      });

      return {
        ok: true,
        message: 'Carrito limpiado con éxito'
      };
    });
  }

  async confirm(userId: number) {
    return this.prisma.$transaction(async (tx) => {
      const order = await this.currentOrder(userId);
      
      const items = await tx.pedidos_Mayoristas_Detalle.findMany({
        where: { NdePedido: order.NdPedido }
      });

      if (items.length === 0) {
        throw new BadRequestException('No hay items en el pedido para confirmar');
      }

      // Cambiar estado del pedido a "Confirmado" o "Completado"
      const estadoConfirmado = await tx.estados_Pedidos_Mayoristas.upsert({
        where: { IdEstadoMayorista: 2 },
        update: {},
        create: {
          IdEstadoMayorista: 2,
          Nombre: 'Confirmado'
        }
      });

      // Actualizar fecha del pedido a la fecha actual cuando se confirma
      await tx.pedidos_Mayoristas.update({
        where: { NdPedido: order.NdPedido },
        data: { 
          IdEstadoMayorista: estadoConfirmado.IdEstadoMayorista,
          Fecha: new Date() // Actualizar fecha al confirmar
        }
      });

      // Cambiar disponibilidad de todos los productos a "Vendido" cuando se confirma el pedido
      const disponibilidadVendido = await tx.disponibilidades.findFirst({
        where: { Nombre: 'Vendido' }
      });

      if (!disponibilidadVendido) {
        throw new BadRequestException('No se encontró la disponibilidad "Vendido"');
      }

      for (const item of items) {
        await tx.producto.update({
          where: { IMEI: item.IMEI },
          data: { IdDisponibilidad: disponibilidadVendido.IdDisponibilidad }
        });
      }

      return {
        ok: true,
        message: 'Pedido confirmado con éxito',
        orderId: order.NdPedido
      };
    });
  }
}
