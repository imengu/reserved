import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Hall } from '../common/entities/hall.entity';
import { Seat } from '../common/entities/seat.entity';
import { Session } from '../common/entities/session.entity';
import { SeatType, SeatStatus } from '@cinema/types';

export interface SeatInput {
  rowLabel: string;
  colNumber: number;
  type: SeatType;
  status: SeatStatus;
}

@Injectable()
export class HallsService {
  constructor(
    @InjectRepository(Hall) private halls: Repository<Hall>,
    @InjectRepository(Seat) private seats: Repository<Seat>,
    @InjectRepository(Session) private sessions: Repository<Session>,
    private dataSource: DataSource,
  ) {}

  findAll() {
    return this.halls.find({ order: { createdAt: 'ASC' } });
  }

  async findOne(id: string) {
    const hall = await this.halls.findOne({ where: { id }, relations: ['seats'] });
    if (!hall) throw new NotFoundException('Hall not found');
    return hall;
  }

  async create(name: string, rows: number, cols: number) {
    const hall = this.halls.create({ name, rows, cols });
    return this.halls.save(hall);
  }

  async update(id: string, name: string) {
    await this.halls.update(id, { name });
    return this.findOne(id);
  }

  async remove(id: string) {
    const hall = await this.findOne(id);
    const sessionCount = await this.sessions.count({ where: { hallId: id } });
    if (sessionCount > 0)
      throw new BadRequestException(`Cannot delete hall: ${sessionCount} session(s) are scheduled in this hall. Remove those sessions first.`);
    await this.halls.remove(hall);
  }

  async updateSeats(hallId: string, seatInputs: SeatInput[], rows?: number, cols?: number) {
    await this.findOne(hallId);

    await this.dataSource.transaction(async (em) => {
      await em.delete(Seat, { hallId });

      const newSeats = seatInputs.map((s) =>
        em.create(Seat, { hallId, rowLabel: s.rowLabel, colNumber: s.colNumber, type: s.type, status: s.status }),
      );
      if (newSeats.length > 0) await em.save(Seat, newSeats);

      if (rows != null && cols != null) {
        await em.update(Hall, hallId, { rows, cols });
      }
    });

    return this.findOne(hallId);
  }

  async getSeats(hallId: string) {
    await this.findOne(hallId); // ensure exists
    return this.seats.find({ where: { hallId }, order: { rowLabel: 'ASC', colNumber: 'ASC' } });
  }
}
