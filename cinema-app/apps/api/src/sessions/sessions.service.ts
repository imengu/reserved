import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan, MoreThan } from 'typeorm';
import { Session } from '../common/entities/session.entity';
import { PriceRule } from '../common/entities/price-rule.entity';
import { Seat } from '../common/entities/seat.entity';
import { Ticket } from '../common/entities/ticket.entity';
import { SeatType, SessionStatus, SeatMapStatus, SeatStatus } from '@cinema/types';
import { RedisService } from '../common/redis.service';
import { MoviesService } from '../movies/movies.service';

export interface PriceRuleInput {
  seatType: SeatType;
  amount: number;
}

export interface SeatSnapshot {
  seatId: string;
  rowLabel: string;
  colNumber: number;
  type: SeatType;
  status: SeatMapStatus;
}

@Injectable()
export class SessionsService {
  constructor(
    @InjectRepository(Session) private sessions: Repository<Session>,
    @InjectRepository(PriceRule) private priceRules: Repository<PriceRule>,
    @InjectRepository(Seat) private seats: Repository<Seat>,
    @InjectRepository(Ticket) private tickets: Repository<Ticket>,
    private redis: RedisService,
    private movies: MoviesService,
  ) {}

  findAll() {
    return this.sessions.find({
      relations: ['movie', 'hall', 'priceRules'],
      order: { startsAt: 'ASC' },
    });
  }

  async findByMovie(movieId: string) {
    return this.sessions.find({
      where: { movieId, status: SessionStatus.ON_SALE },
      relations: ['hall', 'priceRules'],
      order: { startsAt: 'ASC' },
    });
  }

  async findOne(id: string) {
    const session = await this.sessions.findOne({
      where: { id },
      relations: ['movie', 'hall', 'priceRules'],
    });
    if (!session) throw new NotFoundException('Session not found');
    return session;
  }

  async create(movieId: string, hallId: string, startsAt: Date) {
    const movie = await this.movies.findOne(movieId);

    // Clash detection: check against existing sessions in same hall
    const newEndsAt = new Date(startsAt.getTime() + movie.durationMin * 60 * 1000);
    const hallSessions = await this.sessions.find({ where: { hallId }, relations: ['movie'] });
    for (const existing of hallSessions) {
      const existingEnds = new Date(new Date(existing.startsAt).getTime() + existing.movie.durationMin * 60 * 1000);
      const overlaps = startsAt < existingEnds && newEndsAt > new Date(existing.startsAt);
      if (overlaps) throw new BadRequestException('Session overlaps with an existing session in this hall');
    }

    const session = this.sessions.create({ movieId, hallId, startsAt });
    return this.sessions.save(session);
  }

  async update(id: string, data: Partial<Session>) {
    await this.findOne(id);
    await this.sessions.update(id, data);
    return this.findOne(id);
  }

  async remove(id: string) {
    const session = await this.findOne(id);
    const ticketCount = await this.tickets.count({ where: { sessionId: id } });
    if (ticketCount > 0)
      throw new BadRequestException(`Cannot delete session: ${ticketCount} ticket(s) already sold. Refund those orders first.`);
    await this.sessions.remove(session);
  }

  async getPrices(sessionId: string) {
    await this.findOne(sessionId);
    return this.priceRules.find({ where: { sessionId } });
  }

  async setPrices(sessionId: string, rules: PriceRuleInput[]) {
    await this.findOne(sessionId);
    await this.priceRules.delete({ sessionId });
    const newRules = rules.map((r) => this.priceRules.create({ sessionId, seatType: r.seatType, amount: r.amount }));
    return this.priceRules.save(newRules);
  }

  async getSeatSnapshot(sessionId: string): Promise<SeatSnapshot[]> {
    const session = await this.findOne(sessionId);
    const seats = await this.seats.find({
      where: { hallId: session.hallId, status: SeatStatus.ACTIVE },
      order: { rowLabel: 'ASC', colNumber: 'ASC' },
    });

    const soldTickets = await this.tickets.find({ where: { sessionId }, select: ['seatId'] });
    const soldSeatIds = new Set(soldTickets.map((t) => t.seatId));

    const snapshots: SeatSnapshot[] = [];
    for (const seat of seats) {
      let status: SeatMapStatus;
      if (soldSeatIds.has(seat.id)) {
        status = SeatMapStatus.SOLD;
      } else if (seat.status === SeatStatus.DISABLED) {
        status = SeatMapStatus.BLOCKED;
      } else {
        const holdKey = `hold:session:${sessionId}:seat:${seat.id}`;
        const held = await this.redis.get(holdKey);
        status = held ? SeatMapStatus.HELD : SeatMapStatus.AVAILABLE;
      }
      snapshots.push({ seatId: seat.id, rowLabel: seat.rowLabel, colNumber: seat.colNumber, type: seat.type, status });
    }

    return snapshots;
  }
}
