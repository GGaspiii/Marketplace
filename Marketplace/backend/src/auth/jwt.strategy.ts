import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private prisma: PrismaService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || 'your-secret-key-change-in-production',
    });
  }

  async validate(payload: any) {
    const cliente = await this.prisma.clientes.findUnique({
      where: { IdCliente: payload.sub },
      select: {
        IdCliente: true,
        Mail: true,
        Nombre: true,
        NombredeFantasia: true,
      },
    });

    if (!cliente) {
      throw new UnauthorizedException();
    }

    return cliente;
  }
}

