import { Body, Controller, Delete, Get, Param, Post, UseGuards } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('orders/current')
@UseGuards(JwtAuthGuard)
export class OrdersController {
  constructor(private svc: OrdersService) {}

  @Get('summary')
  summary(@CurrentUser() user: any) {
    return this.svc.summary(user.IdCliente);
  }

  @Get('items')
  getItems(@CurrentUser() user: any) {
    return this.svc.getItems(user.IdCliente);
  }

  @Post('items')
  add(@CurrentUser() user: any, @Body() body: { productId: string; qty?: number }) {
    return this.svc.addItem(user.IdCliente, body.productId, body.qty ?? 1);
  }

  @Delete('items/:imei')
  removeItem(@CurrentUser() user: any, @Param('imei') imei: string) {
    return this.svc.removeItem(user.IdCliente, imei);
  }

  @Delete('items')
  clearItems(@CurrentUser() user: any) {
    return this.svc.clearItems(user.IdCliente);
  }

  @Post('confirm')
  confirm(@CurrentUser() user: any) {
    return this.svc.confirm(user.IdCliente);
  }
}
