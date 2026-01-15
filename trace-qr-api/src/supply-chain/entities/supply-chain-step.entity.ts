import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Batch } from '../../entities/batch.entity';

@Entity('supply_chain_step')
export class SupplyChainStep {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'step_name', length: 100 })
  stepName: string; // Vd: "Thu hoạch", "Nhập kho", "Vận chuyển"

  @Column({ length: 255, nullable: true })
  location: string; // Địa điểm

  @Column({ name: 'actor_name', length: 100, nullable: true })
  actorName: string; // Người thực hiện

  
  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'jsonb', nullable: true })
  metadata: any; // Lưu biển số xe, nhiệt độ...

  @Column({ type: 'timestamp', nullable: false })
  occurredAt: Date;


  @Column({ name: 'batch_id' })
  batchId: number;

  @ManyToOne(() => Batch, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'batch_id' })
  batch: Batch;
}