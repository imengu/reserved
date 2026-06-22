import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Movie } from '../common/entities/movie.entity';
import { Session } from '../common/entities/session.entity';
import { MoviesService } from './movies.service';
import { TmdbService } from './tmdb.service';
import { MoviesAdminController, MoviesPublicController } from './movies.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Movie, Session])],
  providers: [MoviesService, TmdbService],
  controllers: [MoviesPublicController, MoviesAdminController],
  exports: [MoviesService],
})
export class MoviesModule {}
