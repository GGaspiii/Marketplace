import { PrismaClient } from '@prisma/client';

async function testConnection() {
  const prisma = new PrismaClient();
  
  try {
    console.log('🔌 Intentando conectar a la base de datos...');
    await prisma.$connect();
    console.log('✅ Conexión exitosa a la base de datos!');
    
    // Probar una consulta simple
    const equiposCount = await prisma.equipos.count();
    console.log(`📊 Total de equipos en la base de datos: ${equiposCount}`);
    
    const productosCount = await prisma.producto.count();
    console.log(`📦 Total de productos en la base de datos: ${productosCount}`);
    
    const clientesCount = await prisma.clientes.count();
    console.log(`👥 Total de clientes en la base de datos: ${clientesCount}`);
    
    // Obtener algunos datos de ejemplo
    if (equiposCount > 0) {
      const equipos = await prisma.equipos.findMany({ take: 3 });
      console.log('\n📱 Primeros equipos:');
      equipos.forEach(equipo => {
        console.log(`   - ${equipo.Nombre} (ID: ${equipo.IdEquipo})`);
      });
    }
    
    if (productosCount > 0) {
      const productos = await prisma.producto.findMany({ 
        take: 3,
        include: {
          equipo: true,
          color: true,
          estado: true
        }
      });
      console.log('\n📦 Primeros productos:');
      productos.forEach(producto => {
        console.log(`   - IMEI: ${producto.IMEI}, Equipo: ${producto.equipo.Nombre}, Color: ${producto.color.Nombre}, Estado: ${producto.estado.Nombre}`);
      });
    }
    
    console.log('\n✅ Base de datos funcionando correctamente!');
  } catch (error) {
    console.error('❌ Error al conectar con la base de datos:');
    console.error(error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

testConnection();

