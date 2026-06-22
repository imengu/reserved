import { Body, Controller, Delete, Get, Param, Patch, Post, Put, UseGuards } from '@nestjs/common';
import { HallsService, SeatInput } from './halls.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard, Roles } from '../auth/roles.guard';
import { UserRole } from '@cinema/types';
import { IsArray, IsEnum, IsNumber, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { SeatType, SeatStatus } from '@cinema/types';

class CreateHallDto {
  @IsString() name: string;
  @IsNumber() rows: number;
  @IsNumber() cols: number;
}

class UpdateHallDto {
  @IsString() name: string;
}

class SeatInputDto implements SeatInput {
  @IsString() rowLabel: string;
  @IsNumber() colNumber: number;
  @IsEnum(SeatType) type: SeatType;
  @IsEnum(SeatStatus) status: SeatStatus;
}

class UpdateSeatsDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SeatInputDto)
  seats: SeatInputDto[];

  @IsOptional()
  @IsNumber()
  rows?: number;

  @IsOptional()
  @IsNumber()
  cols?: number;
}

@Controller('admin/halls')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class HallsController {
  constructor(private halls: HallsService) {}

  @Get()
  findAll() { return this.halls.findAll(); }

  @Get(':id')
  findOne(@Param('id') id: string) { return this.halls.findOne(id); }

  @Post()
  create(@Body() dto: CreateHallDto) { return this.halls.create(dto.name, dto.rows, dto.cols); }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateHallDto) { return this.halls.update(id, dto.name); }

  @Delete(':id')
  remove(@Param('id') id: string) { return this.halls.remove(id); }

  @Get(':id/seats')
  getSeats(@Param('id') id: string) { return this.halls.getSeats(id); }

  @Put(':id/seats')
  updateSeats(@Param('id') id: string, @Body() dto: UpdateSeatsDto) {
    return this.halls.updateSeats(id, dto.seats, dto.rows, dto.cols);
  }
}
