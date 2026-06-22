import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Session } from '../common/entities/session.entity';
import { PriceRule } from '../common/entities/price-rule.entity';
import { Seat } from '../common/entities/seat.entity';
import { Ticket } from '../common/entities/ticket.entity';
import { SessionsService } from './sessions.service';
import { SessionsAdminController, SessionsPublicController, MovieSessionsController } from './sessions.controller';
import { MoviesModule } from '../movies/movies.module';

@Module({
  imports: [TypeOrmModule.forFeature([Session, PriceRule, Seat, Ticket]), MoviesModule],
  providers: [SessionsService],
  controllers: [SessionsPublicController, SessionsAdminController, MovieSessionsController],
  exports: [SessionsService],
})
export class SessionsModule {}
