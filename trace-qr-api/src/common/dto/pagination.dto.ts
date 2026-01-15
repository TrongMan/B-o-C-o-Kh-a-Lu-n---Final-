import { IsInt, IsOptional, IsString } from 'class-validator';
import { Type } from 'class-transformer';

export class PaginationDto {
  @IsOptional() @Type(() => Number) @IsInt() page?: number;     
  @IsOptional() @Type(() => Number) @IsInt() limit?: number = 20;
  @IsOptional() @Type(() => Number) @IsInt() offset?: number = 0; 
  @IsOptional() @IsString() q?: string;                           
  @IsOptional() @IsString() search?: string;
  @IsOptional() @IsString() sort?: string; 
}
