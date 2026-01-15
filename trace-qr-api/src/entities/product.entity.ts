import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  ManyToOne,
  JoinColumn,
  DeleteDateColumn,
} from 'typeorm';
import { Batch } from './batch.entity';
import { User } from './user.entity';
import { LegalEntity } from '../legal-entity/legal-entity.entity';

@Entity('product')
export class Product {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ nullable: true })
  sku?: string;

  @Column({ name: 'image_url', nullable: true })
  imageUrl?: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ nullable: true })
  certification?: string;

  // ================== PHÁP LÝ / UX ==================

  @Column({ name: 'certification_issuer', length: 255, nullable: true })
  certificationIssuer?: string;

  @Column({ name: 'certificate_images', type: 'text', nullable: true })
  certificateImages?: string;

  @Column({ name: 'tax_code', length: 50, nullable: true })
  taxCode?: string;

  @Column({ name: 'fake_real_guide', type: 'text', nullable: true })
  fakeRealGuide?: string;

  // ==================================================

  @Column({ type: 'text', nullable: true })
  usage?: string;

  @Column({ type: 'text', nullable: true })
  ingredients?: string;

  @Column({ nullable: true })
  producer?: string;

  @Column({ nullable: true })
  category?: string;

  @Column({ nullable: true })
  productStatus?: string;

  @ManyToOne(() => User, (u) => u.products, { nullable: true })
  @JoinColumn({ name: 'ownerId' })
  owner?: User;

  // ❌ KHÔNG CÒN qrcodes Ở ĐÂY

  @OneToMany(() => Batch, (b) => b.product)
  batches: Batch[];

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  deletedAt?: Date | null;

  @ManyToOne(() => LegalEntity, { nullable: true })
  @JoinColumn({ name: 'legal_entity_id' })
  legalEntity?: LegalEntity;
}
