import { Body, Controller, Get, Param, Post, Request, UseGuards } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard, Roles } from '../auth/roles.guard';
import { UserRole } from '@cinema/types';
import { IsArray, IsEmail, IsOptional, IsString } from 'class-validator';

class CreateOrderDto {
  @IsString() sessionId: string;
  @IsArray() seatIds: string[];
  @IsString() cartId: string;
  @IsOptional() @IsEmail() guestEmail?: string;
}

class PayOrderDto {
  @IsString() cartId: string;
  @IsArray() seatIds: string[];
  @IsOptional() @IsString() cardLastFour?: string;
}

@Controller('orders')
export class OrdersController {
  constructor(private orders: OrdersService) {}

  @Post()
  async create(@Body() dto: CreateOrderDto, @Request() req: any) {
    const userId = req.user?.id;
    return this.orders.createOrder(dto.sessionId, dto.seatIds, dto.cartId, userId, dto.guestEmail);
  }

  @Get('my')
  @UseGuards(JwtAuthGuard)
  myOrders(@Request() req: any) {
    return this.orders.findByUser(req.user.id);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.orders.findOne(id);
  }

  @Post(':id/pay')
  pay(@Param('id') id: string, @Body() dto: PayOrderDto) {
    return this.orders.completePurchaseWithSeats(id, dto.cartId, dto.seatIds);
  }
}

@Controller('admin/orders')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class OrdersAdminController {
  constructor(private orders: OrdersService) {}

  @Get()
  findAll() { return this.orders.findAll(); }

  @Get(':id')
  findOne(@Param('id') id: string) { return this.orders.findOne(id); }

  @Post(':id/refund')
  refund(@Param('id') id: string) { return this.orders.refund(id); }
}
