import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './common/entities/user.entity';
import { Hall } from './common/entities/hall.entity';
import { Seat } from './common/entities/seat.entity';
import { Movie } from './common/entities/movie.entity';
import { Session } from './common/entities/session.entity';
import { PriceRule } from './common/entities/price-rule.entity';
import { Order } from './common/entities/order.entity';
import { Ticket } from './common/entities/ticket.entity';
import { Payment } from './common/entities/payment.entity';
import { RedisModule } from './common/redis.module';
import { AuthModule } from './auth/auth.module';
import { HallsModule } from './halls/halls.module';
import { MoviesModule } from './movies/movies.module';
import { SessionsModule } from './sessions/sessions.module';
import { SeatsModule } from './seats/seats.module';
import { OrdersModule } from './orders/orders.module';
import { PaymentsModule } from './payments/payments.module';
import { GatewayModule } from './gateway/gateway.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        url: config.get<string>('DATABASE_URL'),
        synchronize: config.get<string>('DB_SYNC', 'true') === 'true',
        logging: false,
        entities: [User, Hall, Seat, Movie, Session, PriceRule, Order, Ticket, Payment],
      }),
    }),
    RedisModule,
    AuthModule,
    HallsModule,
    MoviesModule,
    SessionsModule,
    SeatsModule,
    OrdersModule,
    PaymentsModule,
    GatewayModule,
  ],
})
export class AppModule {}
