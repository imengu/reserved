import { Column, Entity, ManyToOne, PrimaryGeneratedColumn, Unique } from 'typeorm';
import { SeatType } from '@cinema/types';
import { Session } from './session.entity';

@Entity('price_rules')
@Unique(['session', 'seatType'])
export class PriceRule {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Session, (session) => session.priceRules, { onDelete: 'CASCADE' })
  session: Session;

  @Column()
  sessionId: string;

  @Column({ type: 'enum', enum: SeatType })
  seatType: SeatType;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  amount: number;
}
