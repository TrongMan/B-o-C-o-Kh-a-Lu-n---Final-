import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('legal_entity')
export class LegalEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ name: 'tax_code', nullable: true })
  taxCode: string;

  @Column({ type: 'text', nullable: true })
  address: string;

  @Column({ name: 'logo_url', type: 'text', nullable: true })
  logoUrl: string;

  // [ALABAS UPDATE]: Bổ sung thông tin minh bạch & liên hệ
  @Column({ name: 'business_license_url', type: 'text', nullable: true })
  businessLicenseUrl: string; // Link ảnh giấy phép kinh doanh

  @Column({ name: 'website', length: 255, nullable: true })
  website: string;

  @Column({ name: 'email', length: 100, nullable: true })
  email: string;

  @Column({ name: 'phone_number', length: 20, nullable: true })
  phoneNumber: string;

  @Column({ name: 'representative', length: 100, nullable: true })
  representative: string; // Người đại diện pháp luật
}