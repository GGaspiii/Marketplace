import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed...\n');
  
  // Crear usuario admin si no existe
  const adminEmail = 'admin';
  const existingAdmin = await prisma.clientes.findFirst({
    where: { Mail: adminEmail },
  });

  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash('admin', 10);
    const admin = await prisma.clientes.create({
      data: {
        Nombre: 'Administrador',
        Mail: adminEmail,
        Password: hashedPassword,
        NombredeFantasia: 'Admin',
      },
    });
    console.log('✅ Usuario admin creado:');
    console.log(`   Email: ${admin.Mail}`);
    console.log(`   Password: admin`);
    console.log(`   ID: ${admin.IdCliente}\n`);
  } else {
    console.log('ℹ️  Usuario admin ya existe\n');
  }
  
  // Verificar datos existentes
  const [equipos, colores, productos, estados] = await Promise.all([
    prisma.equipos.findMany(),
    prisma.colores.findMany(),
    prisma.producto.findMany(),
    prisma.estados.findMany(),
  ]);
  
  console.log('📊 Resumen de datos en la base de datos:');
  console.log(`  📱 Equipos: ${equipos.length}`);
  equipos.forEach(e => console.log(`     - ${e.Nombre} (ID: ${e.IdEquipo})`));
  
  console.log(`\n  🎨 Colores: ${colores.length}`);
  colores.slice(0, 10).forEach(c => console.log(`     - ${c.Nombre} (ID: ${c.IdColor})`));
  if (colores.length > 10) console.log(`     ... y ${colores.length - 10} más`);
  
  console.log(`\n  📦 Productos: ${productos.length}`);
  console.log(`  📋 Estados: ${estados.length}`);
  estados.forEach(e => console.log(`     - ${e.Nombre} (ID: ${e.IdEstado})`));
  
  console.log('\n✅ Seed completado\n');
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
