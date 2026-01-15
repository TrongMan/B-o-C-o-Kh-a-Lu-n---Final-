// src/user/user.service.ts
import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, UserRole } from '../entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';



@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly repo: Repository<User>,
  ) {}

  // Tạo user nội bộ cho auth/register hoặc seed
  createUser(data: Partial<User>) {
    if (data.email) data.email = data.email.toLowerCase();
    return this.repo.save(this.repo.create(data));
  }

  // API tạo user
  async create(dto: CreateUserDto): Promise<Omit<User, 'password'>> {
    const email = dto.email.toLowerCase();
    const existed = await this.repo.findOne({ where: { email } });
    if (existed) throw new ConflictException('Email đã tồn tại');

    const saved = await this.repo.save(this.repo.create({ ...dto, email }));
    const { password, ...safe } = saved as any;
    return safe;
  }

  // ====== MỚI: LIST / UPDATE / DELETE DÙNG CHO DASHBOARD USERS ======

  // FE UserService.list() -> GET /users
  async findAll() {
    const users = await this.repo.find({
      order: { id: 'ASC' },
    });

    // map đúng với interface UserItem bên FE
    return users.map((u) => ({
      id: u.id,
      fullName: u.fullName,
      email: u.email,
      role: u.role,
      isActive: u.isActive,
      createdAt: u.createdAt,
    }));
  }

  // FE updateRole / toggleActive -> PATCH /users/:id
  async updatePartial(
    id: number,
    payload: { role?: UserRole; isActive?: boolean },
  ) {
    const user = await this.repo.findOne({ where: { id } });
    if (!user) throw new NotFoundException('User not found');

    if (payload.role !== undefined) {
      user.role = payload.role;        // ✅ giờ payload.role là UserRole
    }

    if (payload.isActive !== undefined) {
      user.isActive = payload.isActive;
    }

    const saved = await this.repo.save(user);

    return {
      id: saved.id,
      fullName: saved.fullName,
      email: saved.email,
      role: saved.role,
      isActive: saved.isActive,
      createdAt: saved.createdAt,
    };
  }


  // FE deleteUser -> DELETE /users/:id
  async remove(id: number) {
    const user = await this.repo.findOne({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    await this.repo.remove(user);
  }

  // ====== HÀM CŨ CHO AUTH ======

  async findByEmail(email: string): Promise<User | null> {
    return this.repo.findOne({ where: { email: email.toLowerCase() } });
  }

  async findByEmailWithPassword(email: string): Promise<User | null> {
    return this.repo
      .createQueryBuilder('u')
      .where('u.email = :email', { email: email.toLowerCase() })
      .addSelect('u.password')
      .getOne();
  }
}
