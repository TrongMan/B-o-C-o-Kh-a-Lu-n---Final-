import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  Index,
} from 'typeorm';
import { QRCode } from './qrcode.entity';

@Entity('scan_log')
@Index(['qrcode'])
@Index(['createdAt'])
export class ScanLog {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => QRCode, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'qrcode_id' })
  qrcode: QRCode;

  @CreateDateColumn({
    name: 'created_at',
    type: 'timestamp with time zone',
  })
  createdAt: Date;

  @Column({ type: 'varchar', length: 64, nullable: true })
  ip?: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  device?: string;

  @Column({ type: 'text', nullable: true })
  userAgent?: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  location?: string;
}
