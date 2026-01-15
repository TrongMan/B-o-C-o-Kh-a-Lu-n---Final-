import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddProductImageUrl1763659866405 implements MigrationInterface {
  name = 'AddProductImageUrl1763659866405';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "product"
      ADD COLUMN IF NOT EXISTS "imageUrl" character varying
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "product"
      DROP COLUMN IF EXISTS "imageUrl"
    `);
  }
}
