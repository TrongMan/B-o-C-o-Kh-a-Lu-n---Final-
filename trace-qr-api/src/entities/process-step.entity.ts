import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, DeleteDateColumn } from 'typeorm';
// [SỬA ĐƯỜNG DẪN IMPORT QUAN TRỌNG]: Phải trỏ ra đúng chỗ chứa Batch
import { Batch } from '../entities/batch.entity';


// [ALABAS NOTE]: Định nghĩa loại công đoạn (Giữ nguyên)
export enum StageType {
  FARM = 'FARM',
  PROCESSING = 'PROCESSING',
  PACKING = 'PACKING',
  TRANSPORT = 'TRANSPORT',
  DISTRIBUTION = 'DISTRIBUTION',
  RETAIL = 'RETAIL',
  OTHER = 'OTHER'
}

@Entity({ name: 'process_step' })
export class ProcessStep {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  batchId: number;

  // [ALABAS FIX]: Thêm "(b: Batch)" để sửa lỗi "implicitly has an 'any' type"
  @ManyToOne(() => Batch, (b: Batch) => b.processSteps, { onDelete: 'CASCADE', nullable: false })
  @JoinColumn({ name: 'batchId' })
  batch: Batch;

  @Column({ length: 120 })
  stepName: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ type: 'int', default: 1 })
  stepOrder: number;

  // --- CÁC TRƯỜNG MỚI BỔ SUNG CHO TIMELINE ---
  
  @Column({ name: 'stage_type', type: 'varchar', length: 50, nullable: true })
  stageType?: StageType;

  @Column({ name: 'location_coordinates', type: 'varchar', length: 100, nullable: true })
  locationCoordinates?: string;

  @Column({ name: 'transport_info', type: 'varchar', length: 255, nullable: true })
  transportInfo?: string;

  @Column({ name: 'responsible_person', type: 'varchar', length: 100, nullable: true })
  responsiblePerson?: string;

  // ---------------------------------------------

  @Column({ type: 'timestamptz', nullable: true })
  startedAt?: Date;

  @Column({ type: 'timestamptz', nullable: true })
  finishedAt?: Date;

  @Column({ type: 'jsonb', nullable: true })
  meta?: Record<string, any>;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  deletedAt?: Date | null;
}