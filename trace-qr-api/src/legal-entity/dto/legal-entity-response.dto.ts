import { Expose } from 'class-transformer';

export class LegalEntityResponseDto {
  @Expose()
  id: number;

  @Expose()
  name: string;

  @Expose()
  taxCode?: string;

  @Expose()
  address?: string;

  @Expose()
  logoUrl?: string;

  @Expose()
  createdAt?: Date;

  @Expose()
  updatedAt?: Date;
}
