import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Order } from '../common/entities/order.entity';
import { Ticket } from '../common/entities/ticket.entity';
import { Seat } from '../common/entities/seat.entity';
import { PriceRule } from '../common/entities/price-rule.entity';
import { Payment } from '../common/entities/payment.entity';
import { OrdersService } from './orders.service';
import { OrdersController, OrdersAdminController } from './orders.controller';
import { SeatsModule } from '../seats/seats.module';
import { GatewayModule } from '../gateway/gateway.module';

@Module({
  imports: [TypeOrmModule.forFeature([Order, Ticket, Seat, PriceRule, Payment]), SeatsModule, GatewayModule],
  providers: [OrdersService],
  controllers: [OrdersController, OrdersAdminController],
})
export class OrdersModule {}
