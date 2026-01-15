import { MigrationInterface, QueryRunner } from 'typeorm';

export class UniqConstraints1761049413818 implements MigrationInterface {
  public async up(q: QueryRunner): Promise<void> {
    await q.query(`
      WITH d AS (
        SELECT id, sku, ROW_NUMBER() OVER (PARTITION BY sku ORDER BY id) rn
        FROM "product" WHERE sku IS NOT NULL
      )
      UPDATE "product" p
      SET sku = p.sku || '-dup-' || p.id
      FROM d
      WHERE p.id = d.id AND d.rn > 1
    `);

    await q.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "uq_product_sku"
      ON "product" ("sku")
      WHERE "sku" IS NOT NULL AND "deletedAt" IS NULL
    `);
  }

  public async down(q: QueryRunner): Promise<void> {
    await q.query(`DROP INDEX IF EXISTS "uq_product_sku"`);
  }
}
