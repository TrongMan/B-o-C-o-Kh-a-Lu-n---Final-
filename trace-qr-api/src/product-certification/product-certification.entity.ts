import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import { Product } from '../entities/product.entity';

@Entity('product_certification')
export class ProductCertification {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Product, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @Column()
  name: string;

  @Column({ nullable: true })
  issuer: string;

  @Column({ type: 'text' })
  fileUrl: string;

  @CreateDateColumn()
  createdAt: Date;
}
