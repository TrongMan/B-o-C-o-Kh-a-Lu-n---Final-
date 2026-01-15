import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddProductDescription1764107674568 implements MigrationInterface {
  name = 'AddProductDescription1764107674568';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "product"
      ADD COLUMN "description" text
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "product"
      DROP COLUMN "description"
    `);
  }
}
