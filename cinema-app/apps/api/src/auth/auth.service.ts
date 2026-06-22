import { ConflictException, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { User } from '../common/entities/user.entity';
import { RegisterDto, LoginDto } from './dto';
import { UserRole } from '@cinema/types';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private users: Repository<User>,
    private jwt: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const exists = await this.users.findOne({ where: { email: dto.email } });
    if (exists) throw new ConflictException('Email already in use');
    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = this.users.create({ name: dto.name, email: dto.email, passwordHash });
    await this.users.save(user);
    return this.sign(user);
  }

  async getSetupStatus(): Promise<{ setupRequired: boolean }> {
    const count = await this.users.count();
    return { setupRequired: count === 0 };
  }

  async setupAdmin(dto: RegisterDto): Promise<{ token: string; user: any }> {
    const count = await this.users.count();
    if (count > 0) throw new ForbiddenException('Setup already completed');
    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = this.users.create({ name: dto.name, email: dto.email, passwordHash, role: UserRole.ADMIN });
    await this.users.save(user);
    return this.sign(user);
  }

  async login(dto: LoginDto) {
    const user = await this.users.findOne({ where: { email: dto.email } });
    if (!user) throw new UnauthorizedException('Invalid credentials');
    const ok = await bcrypt.compare(dto.password, user.passwordHash);
    if (!ok) throw new UnauthorizedException('Invalid credentials');
    return this.sign(user);
  }

  private sign(user: User) {
    const token = this.jwt.sign({ sub: user.id, email: user.email, role: user.role });
    return { token, user: { id: user.id, name: user.name, email: user.email, role: user.role } };
  }
}
