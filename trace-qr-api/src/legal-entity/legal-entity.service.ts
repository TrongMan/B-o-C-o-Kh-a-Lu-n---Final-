import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LegalEntity } from './legal-entity.entity';
import { ApiResponse } from '../common/response/api-response';
import { plainToInstance } from 'class-transformer';
import { CreateLegalEntityDto } from './dto/create-legal-entity.dto';
import { LegalEntityResponseDto } from './dto/legal-entity-response.dto';

@Injectable()
export class LegalEntityService {
  constructor(
    @InjectRepository(LegalEntity)
    private readonly repo: Repository<LegalEntity>,
  ) {}

  async findAll() {
  const entities = await this.repo.find();
  const result = plainToInstance(LegalEntityResponseDto, entities, { excludeExtraneousValues: true });
  return new ApiResponse(result); // chỉ truyền data
}

async create(dto: CreateLegalEntityDto) {
  const entity = this.repo.create(dto);
  const saved = await this.repo.save(entity);
  const result = plainToInstance(LegalEntityResponseDto, saved, { excludeExtraneousValues: true });
  return new ApiResponse(result); // chỉ truyền data
}

}
