import { MigrationInterface, QueryRunner } from 'typeorm';

export class FixQrProductRelation1732112345678 implements MigrationInterface {
  name = 'FixQrProductRelation1732112345678';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "qrcode"
      DROP CONSTRAINT IF EXISTS "FK_qrcode_product";
    `);

    await queryRunner.query(`
      ALTER TABLE "qrcode"
      ALTER COLUMN "productId" SET NOT NULL;
    `);

    await queryRunner.query(`
      ALTER TABLE "qrcode"
      ADD CONSTRAINT "FK_qrcode_product"
      FOREIGN KEY ("productId") REFERENCES "product"("id")
      ON DELETE CASCADE;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "qrcode"
      DROP CONSTRAINT IF EXISTS "FK_qrcode_product";
    `);

    await queryRunner.query(`
      ALTER TABLE "qrcode"
      ALTER COLUMN "productId" DROP NOT NULL;
    `);

    await queryRunner.query(`
      ALTER TABLE "qrcode"
      ADD CONSTRAINT "FK_qrcode_product"
      FOREIGN KEY ("productId") REFERENCES "product"("id")
      ON DELETE SET NULL;
    `);
  }
}
