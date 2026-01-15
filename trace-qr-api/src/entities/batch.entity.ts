import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, Index, DeleteDateColumn } from 'typeorm';
import { Product } from '../entities/product.entity';
import { OneToMany } from 'typeorm';
import { ProcessStep } from './process-step.entity';
import { QRCode } from './qrcode.entity';



@Entity('batch')
export class Batch {
  @PrimaryGeneratedColumn() id: number;

  @Index({ unique: true }) @Column() batchCode: string;
  @Column({ type: 'date' }) productionDate: Date;
  @Column({ type: 'date' }) expiryDate: Date;

  @Column({ type: 'int', nullable: true, default: 0 })
  quantity?: number;

  @Column({ length: 50, nullable: true, default: 'sản phẩm' })
  unit?: string;
  

  @ManyToOne(() => Product, (p) => p.batches, {
  nullable: false,
  onDelete: 'CASCADE',
})
product: Product;


  @OneToMany(() => ProcessStep, s => s.batch, { cascade: false })
  processSteps: ProcessStep[];

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
deletedAt?: Date | null;

@OneToMany(() => QRCode, q => q.batch)
qrcodes: QRCode[];

}
