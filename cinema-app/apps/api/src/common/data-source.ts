import { DataSource } from 'typeorm';
// eslint-disable-next-line @typescript-eslint/no-var-requires
require('dotenv').config();
import { User } from './entities/user.entity';
import { Hall } from './entities/hall.entity';
import { Seat } from './entities/seat.entity';
import { Movie } from './entities/movie.entity';
import { Session } from './entities/session.entity';
import { PriceRule } from './entities/price-rule.entity';
import { Order } from './entities/order.entity';
import { Ticket } from './entities/ticket.entity';
import { Payment } from './entities/payment.entity';


export const AppDataSource = new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL,
  synchronize: false,
  logging: false,
  entities: [User, Hall, Seat, Movie, Session, PriceRule, Order, Ticket, Payment],
  migrations: ['src/common/migrations/*.ts'],
});
