import { MigrationInterface, QueryRunner } from "typeorm";
export class Constraints1711000000000 implements MigrationInterface {
  name = 'Constraints1711000000000';

  public async up(q: QueryRunner): Promise<void> {
    await q.query(`
      WITH d AS (
        SELECT id, ROW_NUMBER() OVER (PARTITION BY sku ORDER BY id) rn
        FROM product WHERE sku IS NOT NULL
      )
      DELETE FROM product p USING d
      WHERE p.id = d.id AND d.rn > 1;
    `);
    await q.query(`CREATE UNIQUE INDEX IF NOT EXISTS uq_product_sku ON "product"("sku") WHERE sku IS NOT NULL`);
  }

  public async down(q: QueryRunner): Promise<void> {
    await q.query(`DROP INDEX IF EXISTS uq_product_sku`);
  }
}

