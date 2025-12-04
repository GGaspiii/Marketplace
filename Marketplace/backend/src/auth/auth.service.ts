import { Injectable, UnauthorizedException, ConflictException, NotFoundException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async register(registerDto: RegisterDto) {
    try {
      const { email, password, nombre, nombreFantasia, telefono, cuit } = registerDto;

      if (!email || !password || !nombre) {
        throw new BadRequestException('Email, contraseña y nombre son obligatorios');
      }

      const existingUser = await this.prisma.clientes.findUnique({
        where: { Mail: email.trim() },
      });

      if (existingUser) {
        throw new ConflictException('Este email ya está registrado. Si es tu cuenta, inicia sesión en su lugar.');
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      const clienteData: any = {
        Nombre: nombre.trim(),
        Mail: email.trim(),
        Password: hashedPassword,
      };

      if (nombreFantasia && nombreFantasia.trim() !== '') {
        clienteData.NombredeFantasia = nombreFantasia.trim();
      }

      if (telefono && telefono.trim() !== '') {
        clienteData.Telefono = telefono.trim();
      }

      if (cuit && cuit.trim() !== '') {
        clienteData.Cuit = cuit.trim().substring(0, 500);
      }

      if (clienteData.Nombre && clienteData.Nombre.length > 500) {
        throw new BadRequestException('El nombre es demasiado largo (máximo 500 caracteres)');
      }
      if (clienteData.Mail && clienteData.Mail.length > 500) {
        throw new BadRequestException('El email es demasiado largo (máximo 500 caracteres)');
      }
      if (clienteData.NombredeFantasia && clienteData.NombredeFantasia.length > 500) {
        throw new BadRequestException('El nombre de fantasía es demasiado largo (máximo 500 caracteres)');
      }
      if (clienteData.Telefono && clienteData.Telefono.length > 500) {
        throw new BadRequestException('El teléfono es demasiado largo (máximo 500 caracteres)');
      }

      const cliente = await this.prisma.clientes.create({
        data: clienteData,
      });

      const payload = { sub: cliente.IdCliente, email: cliente.Mail };
      const token = this.jwtService.sign(payload);

      return {
        access_token: token,
        user: {
          id: cliente.IdCliente,
          email: cliente.Mail,
          nombre: cliente.Nombre,
          nombreFantasia: cliente.NombredeFantasia,
        },
      };
    } catch (error: any) {
      if (error instanceof ConflictException || error instanceof BadRequestException) {
        throw error;
      }
      
      if (error?.code) {
        if (error.code === 'P2002') {
          throw new ConflictException('Ya existe un usuario con este email');
        }
        if (error.code === 'P2003') {
          throw new BadRequestException('Error de referencia en la base de datos');
        }
      }
      
      const errorMessage = error?.message || 'Error desconocido';
      const errorCode = error?.code || 'NO_CODE';
      
      let detailedMessage = `Error al crear la cuenta: ${errorMessage}`;
      if (errorCode && errorCode !== 'NO_CODE') {
        detailedMessage += ` (Código: ${errorCode})`;
      }
      detailedMessage += '. Por favor, verifica los datos e intenta nuevamente.';
      
      throw new BadRequestException(detailedMessage);
    }
  }

  async login(loginDto: LoginDto) {
    const { email, password } = loginDto;

    // Buscar usuario
    const cliente = await this.prisma.clientes.findUnique({
      where: { Mail: email },
    });

    if (!cliente) {
      throw new UnauthorizedException('Email o contraseña incorrectos. Intente nuevamente.');
    }

    if (!cliente.Password) {
      throw new UnauthorizedException('La cuenta no tiene una contraseña configurada. Contacte a soporte.');
    }

    // Verificar contraseña
    const isPasswordValid = await bcrypt.compare(password, cliente.Password);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Contraseña incorrecta. Intente nuevamente.');
    }

    // Generar token JWT
    const payload = { sub: cliente.IdCliente, email: cliente.Mail };
    const token = this.jwtService.sign(payload);

    return {
      access_token: token,
      user: {
        id: cliente.IdCliente,
        email: cliente.Mail,
        nombre: cliente.Nombre,
        nombreFantasia: cliente.NombredeFantasia,
      },
    };
  }

  async validateUser(userId: number) {
    const cliente = await this.prisma.clientes.findUnique({
      where: { IdCliente: userId },
      select: {
        IdCliente: true,
        Mail: true,
        Nombre: true,
        NombredeFantasia: true,
      },
    });

    return cliente;
  }

  async createAdmin() {
    const adminEmail = 'admin';
    
    // Verificar si el admin ya existe
    const existingAdmin = await this.prisma.clientes.findUnique({
      where: { Mail: adminEmail },
    });

    if (existingAdmin) {
      return {
        message: 'Usuario admin ya existe',
        user: {
          id: existingAdmin.IdCliente,
          email: existingAdmin.Mail,
          nombre: existingAdmin.Nombre,
          nombreFantasia: existingAdmin.NombredeFantasia,
        },
      };
    }

    // Hash de la contraseña
    const hashedPassword = await bcrypt.hash('admin', 10);

    // Crear admin
    const admin = await this.prisma.clientes.create({
      data: {
        Nombre: 'Administrador',
        Mail: adminEmail,
        Password: hashedPassword,
        NombredeFantasia: 'Admin',
      },
    });

    return {
      message: 'Usuario admin creado exitosamente',
      user: {
        id: admin.IdCliente,
        email: admin.Mail,
        nombre: admin.Nombre,
        nombreFantasia: admin.NombredeFantasia,
      },
    };
  }

  async forgotPassword(forgotPasswordDto: ForgotPasswordDto) {
    const { email } = forgotPasswordDto;

    // Buscar usuario
    const cliente = await this.prisma.clientes.findUnique({
      where: { Mail: email },
    });

    if (!cliente) {
      // Por seguridad, no revelamos si el email existe o no
      return {
        message: 'Si el email existe, se enviará un código de recuperación',
      };
    }

    // Generar código de 5 dígitos
    const resetCode = Math.floor(10000 + Math.random() * 90000).toString();
    
    // Guardar código en la base de datos (en un campo temporal o en memoria)
    // Por ahora, lo retornamos directamente. En producción, deberías:
    // 1. Guardar el código en la base de datos con expiración
    // 2. Enviar el código por email
    // 3. Usar un servicio de email como SendGrid, Nodemailer, etc.

    // Por simplicidad, retornamos el código (en producción NO hacer esto)
    return {
      message: 'Código de recuperación generado',
      code: resetCode, // En producción, esto NO debe enviarse al cliente
      email: email, // Solo para desarrollo
    };
  }

  async resetPassword(resetPasswordDto: ResetPasswordDto) {
    const { code, newPassword, confirmPassword } = resetPasswordDto;

    if (newPassword !== confirmPassword) {
      throw new BadRequestException('Las contraseñas no coinciden');
    }

    throw new BadRequestException('Funcionalidad de recuperación de contraseña en desarrollo. Por favor, contacta al administrador.');
  }
}

