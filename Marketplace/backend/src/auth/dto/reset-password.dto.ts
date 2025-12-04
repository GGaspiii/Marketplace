import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class ResetPasswordDto {
  @IsString()
  @IsNotEmpty()
  code: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  newPassword: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  confirmPassword: string;
}

