import { Column, Entity, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { SessionStatus } from '@cinema/types';
import { Movie } from './movie.entity';
import { Hall } from './hall.entity';
import { PriceRule } from './price-rule.entity';
import { Order } from './order.entity';
import { Ticket } from './ticket.entity';

@Entity('sessions')
export class Session {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Movie, (movie) => movie.sessions, { onDelete: 'CASCADE' })
  movie: Movie;

  @Column()
  movieId: string;

  @ManyToOne(() => Hall, (hall) => hall.sessions, { onDelete: 'CASCADE' })
  hall: Hall;

  @Column()
  hallId: string;

  @Column()
  startsAt: Date;

  @Column({ type: 'enum', enum: SessionStatus, default: SessionStatus.ON_SALE })
  status: SessionStatus;

  @OneToMany(() => PriceRule, (pr) => pr.session, { cascade: true })
  priceRules: PriceRule[];

  @OneToMany(() => Order, (order) => order.session)
  orders: Order[];

  @OneToMany(() => Ticket, (ticket) => ticket.session)
  tickets: Ticket[];
}
