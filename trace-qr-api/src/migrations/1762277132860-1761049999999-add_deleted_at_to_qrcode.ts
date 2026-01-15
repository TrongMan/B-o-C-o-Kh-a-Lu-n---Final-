import { MigrationInterface, QueryRunner } from "typeorm";

export class AddDeletedAtToQrcode1761049999999 implements MigrationInterface {
  name = 'AddDeletedAtToQrcode1761049999999';

  public async up(qr: QueryRunner): Promise<void> {
    await qr.query(`ALTER TABLE "qrcode" ADD COLUMN IF NOT EXISTS "deletedAt" TIMESTAMP NULL`);
  }

  public async down(qr: QueryRunner): Promise<void> {
    await qr.query(`ALTER TABLE "qrcode" DROP COLUMN IF EXISTS "deletedAt"`);
  }
}
