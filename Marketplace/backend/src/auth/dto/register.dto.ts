import { IsNotEmpty, IsString, MinLength, IsOptional, IsEmail, ValidateIf } from 'class-validator';

export class RegisterDto {
  @IsEmail({}, { message: 'El email debe ser una dirección de correo válida' })
  @IsNotEmpty({ message: 'El email es obligatorio' })
  email: string;

  @IsString({ message: 'La contraseña debe ser un texto' })
  @IsNotEmpty({ message: 'La contraseña es obligatoria' })
  @MinLength(5, { message: 'La contraseña debe tener al menos 5 caracteres' })
  password: string;

  @IsString({ message: 'El nombre debe ser un texto' })
  @IsNotEmpty({ message: 'El nombre es obligatorio' })
  nombre: string;

  @IsOptional()
  @ValidateIf((o) => o.nombreFantasia !== undefined && o.nombreFantasia !== null && o.nombreFantasia !== '')
  @IsString({ message: 'El nombre de fantasía debe ser un texto' })
  nombreFantasia?: string;

  @IsOptional()
  @ValidateIf((o) => o.telefono !== undefined && o.telefono !== null && o.telefono !== '')
  @IsString({ message: 'El teléfono debe ser un texto' })
  telefono?: string;

  @IsOptional()
  @ValidateIf((o) => o.cuit !== undefined && o.cuit !== null && o.cuit !== '')
  @IsString({ message: 'El CUIT debe ser un texto' })
  cuit?: string;
}

