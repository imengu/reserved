import { Column, Entity, ManyToOne, PrimaryGeneratedColumn, Unique } from 'typeorm';
import { Order } from './order.entity';
import { Session } from './session.entity';
import { Seat } from './seat.entity';

@Entity('tickets')
@Unique(['session', 'seat'])
export class Ticket {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Order, (order) => order.tickets, { onDelete: 'CASCADE' })
  order: Order;

  @Column()
  orderId: string;

  @ManyToOne(() => Session, (session) => session.tickets, { onDelete: 'CASCADE' })
  session: Session;

  @Column()
  sessionId: string;

  @ManyToOne(() => Seat, (seat) => seat.tickets, { onDelete: 'CASCADE' })
  seat: Seat;

  @Column()
  seatId: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price: number;

  @Column({ unique: true })
  qrCode: string;
}
