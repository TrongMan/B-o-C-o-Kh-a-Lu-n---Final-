import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsBooleanString, IsInt, IsOptional, IsString } from 'class-validator';

export class QueryProcessStepDto {
  @ApiPropertyOptional({ example: 1 }) @Type(() => Number) @IsInt() @IsOptional()
  page?: number = 1;

  @ApiPropertyOptional({ example: 10 }) @Type(() => Number) @IsInt() @IsOptional()
  limit?: number = 10;

  @ApiPropertyOptional({ example: 12 }) @Type(() => Number) @IsInt() @IsOptional()
  batchId?: number;

  @ApiPropertyOptional({ example: 'đóng' }) @IsString() @IsOptional()
  q?: string;

  @ApiPropertyOptional({ example: 'stepOrder:ASC' }) @IsString() @IsOptional()
  sort?: string; 

  @ApiPropertyOptional({ example: 'true' }) @IsBooleanString() @IsOptional()
  includeDeleted?: string; 
}
