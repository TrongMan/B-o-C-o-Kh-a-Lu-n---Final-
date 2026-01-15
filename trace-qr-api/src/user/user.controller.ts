// src/user/user.controller.ts

import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  ParseIntPipe,
  ValidationPipe,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiOkResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
} from '@nestjs/swagger';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from '../entities/user.entity';


@ApiTags('users')
@ApiBearerAuth('access-token')
@Controller('users')               // <<< ĐỔI SANG /users CHO KHỚP FE
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')                    // chỉ admin mới truy cập nhóm API này
export class UserController {
  constructor(private readonly userService: UserService) {}

  // GET /users  -> FE dùng cho UserList
  @Get()
  @ApiOperation({ summary: 'Danh sách người dùng' })
  @ApiOkResponse({ description: 'OK' })
  findAll() {
    return this.userService.findAll();
  }

  // POST /users  -> nếu cần tạo user từ admin
  @Post()
  @ApiOperation({ summary: 'Tạo user mới' })
  @ApiCreatedResponse({ description: 'Created' })
  create(@Body(new ValidationPipe()) createUserDto: CreateUserDto) {
    return this.userService.create(createUserDto);
  }

  // PATCH /users/:id  -> update role / isActive
  @Patch(':id')
  @ApiOperation({ summary: 'Cập nhật vai trò / trạng thái user' })
  @ApiOkResponse({ description: 'Updated' })
  updatePartial(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { role?: UserRole; isActive?: boolean },
  ) {
    return this.userService.updatePartial(id, body);
  }

  // DELETE /users/:id
  @Delete(':id')
  @ApiOperation({ summary: 'Xóa user' })
  @ApiNoContentResponse({ description: 'Deleted' })
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.userService.remove(id);
    return;
  }
}
