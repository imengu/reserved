import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { MovieStatus } from '@cinema/types';
import { Session } from './session.entity';

@Entity('movies')
export class Movie {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column({ nullable: true })
  posterUrl: string;

  @Column()
  durationMin: number;

  @Column({ nullable: true })
  genre: string;

  @Column({ nullable: true })
  ageRating: string;

  @Column({ nullable: true, type: 'text' })
  synopsis: string;

  @Column({ nullable: true })
  trailerUrl: string;

  @Column({ type: 'enum', enum: MovieStatus, default: MovieStatus.NOW_SHOWING })
  status: MovieStatus;

  @CreateDateColumn()
  createdAt: Date;

  @OneToMany(() => Session, (session) => session.movie)
  sessions: Session[];
}
