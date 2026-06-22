import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Hall } from '../common/entities/hall.entity';
import { Seat } from '../common/entities/seat.entity';
import { Session } from '../common/entities/session.entity';
import { HallsService } from './halls.service';
import { HallsController } from './halls.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Hall, Seat, Session])],
  providers: [HallsService],
  controllers: [HallsController],
  exports: [HallsService],
})
export class HallsModule {}
