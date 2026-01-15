import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('audit_log')
export class AuditLog {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'table_name', length: 50 })
  tableName: string;

  // [ALABAS FIX]: Thêm type: 'int' để TypeORM không hiểu nhầm là Object
  @Column({ name: 'record_id', type: 'int' })
  recordId: number;

  @Column({ length: 20 })
  action: string; 

  @Column({ name: 'old_value', type: 'jsonb', nullable: true })
  oldValue: any;

  @Column({ name: 'new_value', type: 'jsonb', nullable: true })
  newValue: any;

  // [ALABAS FIX]: QUAN TRỌNG - Thêm type: 'int' vào đây để sửa lỗi "Data type Object not supported"
  @Column({ name: 'changed_by', type: 'int', nullable: true })
  changedBy: number | null;

  @CreateDateColumn({ name: 'changed_at', type: 'timestamp' })
  changedAt: Date;
}