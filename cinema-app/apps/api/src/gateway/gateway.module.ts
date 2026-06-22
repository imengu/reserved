import { Module } from '@nestjs/common';
import { SessionsGateway } from './sessions.gateway';
import { SeatsModule } from '../seats/seats.module';
import { SessionsModule } from '../sessions/sessions.module';

@Module({
  imports: [SeatsModule, SessionsModule],
  providers: [SessionsGateway],
  exports: [SessionsGateway],
})
export class GatewayModule {}
