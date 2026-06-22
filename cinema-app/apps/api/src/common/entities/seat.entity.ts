import { Column, Entity, ManyToOne, OneToMany, PrimaryGeneratedColumn, Unique } from 'typeorm';
import { SeatType, SeatStatus } from '@cinema/types';
import { Hall } from './hall.entity';
import { Ticket } from './ticket.entity';

@Entity('seats')
@Unique(['hall', 'rowLabel', 'colNumber'])
export class Seat {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Hall, (hall) => hall.seats, { onDelete: 'CASCADE' })
  hall: Hall;

  @Column()
  hallId: string;

  @Column()
  rowLabel: string;

  @Column()
  colNumber: number;

  @Column({ type: 'enum', enum: SeatType, default: SeatType.STANDARD })
  type: SeatType;

  @Column({ type: 'enum', enum: SeatStatus, default: SeatStatus.ACTIVE })
  status: SeatStatus;

  @OneToMany(() => Ticket, (ticket) => ticket.seat)
  tickets: Ticket[];
}
