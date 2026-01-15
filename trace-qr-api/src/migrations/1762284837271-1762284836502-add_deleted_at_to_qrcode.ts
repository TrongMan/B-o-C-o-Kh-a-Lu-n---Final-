import { MigrationInterface, QueryRunner } from "typeorm";

export class AddDeletedAtToQrcode1762284836502 implements MigrationInterface {
  name = 'AddDeletedAtToQrcode1762284836502'
  public async up(qr: QueryRunner): Promise<void> {
    await qr.query(`ALTER TABLE "qrcode" ADD COLUMN IF NOT EXISTS "deleted_at" TIMESTAMPTZ`);
    await qr.query(`CREATE INDEX IF NOT EXISTS "idx_qrcode_deleted_at" ON "qrcode" ("deleted_at")`);
  }
  public async down(qr: QueryRunner): Promise<void> {
    await qr.query(`DROP INDEX IF EXISTS "idx_qrcode_deleted_at"`);
    await qr.query(`ALTER TABLE "qrcode" DROP COLUMN IF EXISTS "deleted_at"`);
  }
}
