import { Body, Controller, Delete, Get, Param, Patch, Post, Put, Query, UseGuards } from '@nestjs/common';
import { SessionsService, PriceRuleInput } from './sessions.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard, Roles } from '../auth/roles.guard';
import { SeatType, UserRole } from '@cinema/types';
import { IsArray, IsDateString, IsEnum, IsNumber, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

class CreateSessionDto {
  @IsString() movieId: string;
  @IsString() hallId: string;
  @IsDateString() startsAt: string;
}

class PriceRuleDto implements PriceRuleInput {
  @IsEnum(SeatType) seatType: SeatType;
  @IsNumber() amount: number;
}

class SetPricesDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PriceRuleDto)
  rules: PriceRuleDto[];
}

// Public
@Controller('sessions')
export class SessionsPublicController {
  constructor(private sessions: SessionsService) {}

  @Get(':id')
  findOne(@Param('id') id: string) { return this.sessions.findOne(id); }

  @Get(':id/seats')
  getSeatSnapshot(@Param('id') id: string) { return this.sessions.getSeatSnapshot(id); }

  @Get(':id/prices')
  getPrices(@Param('id') id: string) { return this.sessions.getPrices(id); }
}

@Controller('movies')
export class MovieSessionsController {
  constructor(private sessions: SessionsService) {}

  @Get(':movieId/sessions')
  byMovie(@Param('movieId') movieId: string) { return this.sessions.findByMovie(movieId); }
}

// Admin
@Controller('admin/sessions')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class SessionsAdminController {
  constructor(private sessions: SessionsService) {}

  @Get()
  findAll() { return this.sessions.findAll(); }

  @Get(':id')
  findOne(@Param('id') id: string) { return this.sessions.findOne(id); }

  @Post()
  create(@Body() dto: CreateSessionDto) {
    return this.sessions.create(dto.movieId, dto.hallId, new Date(dto.startsAt));
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: Partial<CreateSessionDto>) {
    return this.sessions.update(id, { status: (dto as any).status });
  }

  @Delete(':id')
  remove(@Param('id') id: string) { return this.sessions.remove(id); }

  @Get(':id/prices')
  getPrices(@Param('id') id: string) { return this.sessions.getPrices(id); }

  @Put(':id/prices')
  setPrices(@Param('id') id: string, @Body() dto: SetPricesDto) {
    return this.sessions.setPrices(id, dto.rules);
  }
}
