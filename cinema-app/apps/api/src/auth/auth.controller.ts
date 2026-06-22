import { Body, Controller, Get, Post, Request, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto, LoginDto } from './dto';
import { JwtAuthGuard } from './jwt-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(private auth: AuthService) {}

  @Get('setup-status')
  getSetupStatus() {
    return this.auth.getSetupStatus();
  }

  @Post('setup')
  setup(@Body() dto: RegisterDto) {
    return this.auth.setupAdmin(dto);
  }

  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.auth.register(dto);
  }

  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  me(@Request() req: any) {
    const u = req.user;
    return { id: u.id, name: u.name, email: u.email, role: u.role };
  }
}
