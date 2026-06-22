import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { MoviesService } from './movies.service';
import { TmdbService } from './tmdb.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard, Roles } from '../auth/roles.guard';
import { MovieStatus, UserRole } from '@cinema/types';
import { IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';

class CreateMovieDto {
  @IsString() title: string;
  @IsNumber() durationMin: number;
  @IsOptional() @IsString() genre?: string;
  @IsOptional() @IsString() ageRating?: string;
  @IsOptional() @IsString() synopsis?: string;
  @IsOptional() @IsString() posterUrl?: string;
  @IsOptional() @IsString() trailerUrl?: string;
  @IsOptional() @IsEnum(MovieStatus) status?: MovieStatus;
}

// Public endpoint — GET /api/movies
@Controller('movies')
export class MoviesPublicController {
  constructor(private movies: MoviesService) {}

  @Get()
  findAll(@Query('status') status?: MovieStatus) {
    return this.movies.findAll(status);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.movies.findOne(id);
  }
}

// Admin CRUD
@Controller('admin/movies')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class MoviesAdminController {
  constructor(private movies: MoviesService, private tmdb: TmdbService) {}

  @Get()
  findAll() { return this.movies.findAll(); }

  @Get('search')
  tmdbSearch(@Query('q') q: string) { return this.tmdb.search(q ?? ''); }

  @Get('import/:tmdbId')
  tmdbImport(@Param('tmdbId') tmdbId: string) { return this.tmdb.importMovie(Number(tmdbId)); }

  @Get(':id')
  findOne(@Param('id') id: string) { return this.movies.findOne(id); }

  @Post()
  create(@Body() dto: CreateMovieDto) { return this.movies.create(dto); }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: Partial<CreateMovieDto>) { return this.movies.update(id, dto); }

  @Delete(':id')
  remove(@Param('id') id: string) { return this.movies.remove(id); }
}
