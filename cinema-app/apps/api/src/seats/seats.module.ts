import { Module } from '@nestjs/common';
import { SeatHoldService } from './seat-hold.service';

@Module({
  providers: [SeatHoldService],
  exports: [SeatHoldService],
})
export class SeatsModule {}
