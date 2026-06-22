import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Movie } from '../common/entities/movie.entity';
import { Session } from '../common/entities/session.entity';
import { MovieStatus } from '@cinema/types';

@Injectable()
export class MoviesService {
  constructor(
    @InjectRepository(Movie) private movies: Repository<Movie>,
    @InjectRepository(Session) private sessions: Repository<Session>,
  ) {}

  findAll(status?: MovieStatus) {
    const where = status ? { status } : {};
    return this.movies.find({ where, order: { createdAt: 'DESC' } });
  }

  async findOne(id: string) {
    const movie = await this.movies.findOne({ where: { id } });
    if (!movie) throw new NotFoundException('Movie not found');
    return movie;
  }

  async create(data: Partial<Movie>) {
    const movie = this.movies.create(data);
    return this.movies.save(movie);
  }

  async update(id: string, data: Partial<Movie>) {
    await this.findOne(id);
    await this.movies.update(id, data);
    return this.findOne(id);
  }

  async remove(id: string) {
    const movie = await this.findOne(id);
    const sessionCount = await this.sessions.count({ where: { movieId: id } });
    if (sessionCount > 0)
      throw new BadRequestException(`Cannot delete movie: ${sessionCount} session(s) are scheduled. Remove those sessions first.`);
    await this.movies.remove(movie);
  }
}
