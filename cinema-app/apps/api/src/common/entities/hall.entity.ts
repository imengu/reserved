import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Seat } from './seat.entity';
import { Session } from './session.entity';

@Entity('halls')
export class Hall {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column()
  rows: number;

  @Column()
  cols: number;

  @CreateDateColumn()
  createdAt: Date;

  @OneToMany(() => Seat, (seat) => seat.hall, { cascade: true })
  seats: Seat[];

  @OneToMany(() => Session, (session) => session.hall)
  sessions: Session[];
}
