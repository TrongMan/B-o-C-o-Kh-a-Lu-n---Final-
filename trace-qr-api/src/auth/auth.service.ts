import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UserService } from '../user/user.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UserService,
    private readonly jwt: JwtService,
  ) {}

  async validate(email: string, pwd: string) {
    const user = await this.users.findByEmailWithPassword(email);
    if (!user) throw new UnauthorizedException();
    const ok = await bcrypt.compare(pwd, (user as any).password);
    if (!ok) throw new UnauthorizedException();
    const { password, ...safe } = user as any;
    return safe; 
  }

  async register(
    email: string,
    password: string,
    fullName?: string,
    role: 'admin' | 'user' = 'user',
  ) {
    return this.users.createUser({ email, password, fullName, role });
  }

  
  sign(user: any) {
    const payload = { sub: user.id, email: user.email, role: user.role };
    return { access_token: this.jwt.sign(payload) };
  }
}
