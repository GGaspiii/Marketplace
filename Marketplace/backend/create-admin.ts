import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  try {
    const adminEmail = 'admin';
    
    // Verificar si el admin ya existe
    const existingAdmin = await prisma.clientes.findUnique({
      where: { Mail: adminEmail },
    });

    if (existingAdmin) {
      console.log('✅ Usuario admin ya existe');
      console.log(`   Email: ${existingAdmin.Mail}`);
      console.log(`   ID: ${existingAdmin.IdCliente}`);
      return;
    }

    // Crear el admin
    const hashedPassword = await bcrypt.hash('admin', 10);
    const admin = await prisma.clientes.create({
      data: {
        Nombre: 'Administrador',
        Mail: adminEmail,
        Password: hashedPassword,
        NombredeFantasia: 'Admin',
      },
    });

    console.log('✅ Usuario admin creado exitosamente:');
    console.log(`   Email: ${admin.Mail}`);
    console.log(`   Password: admin`);
    console.log(`   ID: ${admin.IdCliente}`);
  } catch (error) {
    console.error('❌ Error al crear usuario admin:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();

