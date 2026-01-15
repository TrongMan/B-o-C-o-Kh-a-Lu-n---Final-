import { MigrationInterface, QueryRunner } from "typeorm";

export class AddDeletedAtToScanlog1762284820996 implements MigrationInterface {
  name = 'AddDeletedAtToScanlog1762284820996'
  public async up(qr: QueryRunner): Promise<void> {
    await qr.query(`ALTER TABLE "scan_log" ADD COLUMN IF NOT EXISTS "deleted_at" TIMESTAMPTZ`);
    // optional: index cho truy vấn mặc định IS NULL
    await qr.query(`CREATE INDEX IF NOT EXISTS "idx_scan_log_deleted_at" ON "scan_log" ("deleted_at")`);
  }
  public async down(qr: QueryRunner): Promise<void> {
    await qr.query(`DROP INDEX IF EXISTS "idx_scan_log_deleted_at"`);
    await qr.query(`ALTER TABLE "scan_log" DROP COLUMN IF EXISTS "deleted_at"`);
  }
}
