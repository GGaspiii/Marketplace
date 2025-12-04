import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { AuthService } from '../src/auth/auth.service';
import { PrismaService } from '../src/prisma/prisma.service';
import * as bcrypt from 'bcryptjs';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const prisma = app.get(PrismaService);
  
  try {
    const adminEmail = 'admin';
    const existingAdmin = await prisma.clientes.findFirst({
      where: { Mail: adminEmail },
    });

    if (existingAdmin) {
      console.log('✅ Usuario admin ya existe');
      console.log(`   Email: ${existingAdmin.Mail}`);
      console.log(`   ID: ${existingAdmin.IdCliente}`);
    } else {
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
    }
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await app.close();
  }
}

bootstrap();

