import { Controller, Post, Body, Get, UseGuards, Req } from '@nestjs/common';
import {
  ApiBearerAuth, ApiBody, ApiOperation, ApiResponse, ApiTags,
  ApiUnauthorizedResponse, ApiCreatedResponse
} from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';
import { LoginDto, LoginResDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { Public } from './public.decorator';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Public()
  @Post('login')
  @ApiOperation({ summary: 'Đăng nhập lấy JWT' })
  @ApiBody({ type: LoginDto })
  @ApiResponse({ status: 201, type: LoginResDto })
  @ApiUnauthorizedResponse({ description: 'Sai email hoặc mật khẩu' })
  async login(@Body() dto: LoginDto) {
    const user = await this.auth.validate(dto.email, dto.password);
    return this.auth.sign(user); 
  }

  @Public()
  @Post('register')
  @ApiOperation({ summary: 'Đăng ký' })
  @ApiBody({ type: RegisterDto })
  @ApiCreatedResponse({ description: 'Tạo tài khoản thành công' })
  async register(@Body() dto: RegisterDto) {
    return this.auth.register(dto.email, dto.password, dto.fullName, dto.role ?? 'user');
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Get('me')
  @ApiOperation({ summary: 'Thông tin người dùng từ JWT' })
  @ApiResponse({ status: 200, description: 'OK' })
  me(@Req() req: any) {
    return req.user; 
  }
}
