// src/user/dto/create-user.dto.ts

import { IsEmail, IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';


export class CreateUserDto {
  @ApiProperty({ example: 'admin@gmail.com', description: 'Địa chỉ email của người dùng' })
  @IsEmail({}, { message: 'Email không đúng định dạng.' })
  email: string;

  @ApiProperty({ example: 'admin', description: 'Mật khẩu của người dùng' })
  @IsString({ message: 'Mật khẩu phải là một chuỗi.' })
  @MinLength(6, { message: 'Mật khẩu phải có ít nhất 6 ký tự.' })
  password: string;


  @ApiProperty({ example: 'admin123', description: 'Họ và tên của người dùng' })
  @IsString()
  fullName: string;
}