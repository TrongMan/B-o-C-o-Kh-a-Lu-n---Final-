import { IsString, IsOptional } from 'class-validator';

export class CreateLegalEntityDto {
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  taxCode?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsString()
  logoUrl?: string;
}
