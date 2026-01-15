import { MigrationInterface, QueryRunner } from 'typeorm';

export class ViSearchFix1716061538894 implements MigrationInterface {
  name = 'ViSearchFix1716061538894';

  public async up(q: QueryRunner): Promise<void> {
    // extensions
    await q.query(`CREATE EXTENSION IF NOT EXISTS unaccent`);
    await q.query(`CREATE EXTENSION IF NOT EXISTS pg_trgm`);

    // immutable wrapper for unaccent (collation-safe)
    await q.query(`
      CREATE OR REPLACE FUNCTION public.f_unaccent(text)
      RETURNS text
      LANGUAGE sql
      IMMUTABLE
      PARALLEL SAFE
      AS $$ SELECT unaccent('public.unaccent', $1) $$;
    `);

    // product: name, sku
    await q.query(`
      CREATE INDEX IF NOT EXISTS idx_product_name_vi
      ON "product"
      USING GIN ( (public.f_unaccent(lower(name)) COLLATE "C") gin_trgm_ops )
    `);
    await q.query(`
      CREATE INDEX IF NOT EXISTS idx_product_sku_vi
      ON "product"
      USING GIN ( (public.f_unaccent(lower(sku)) COLLATE "C") gin_trgm_ops )
    `);

    // batch: batchCode
    await q.query(`
      CREATE INDEX IF NOT EXISTS idx_batch_code_vi
      ON "batch"
      USING GIN ( (public.f_unaccent(lower("batchCode")) COLLATE "C") gin_trgm_ops )
    `);

    // process_step: stepName
    await q.query(`
      CREATE INDEX IF NOT EXISTS idx_process_step_name_vi
      ON "process_step"
      USING GIN ( (public.f_unaccent(lower("stepName")) COLLATE "C") gin_trgm_ops )
    `);
  }

  public async down(q: QueryRunner): Promise<void> {
    await q.query(`DROP INDEX IF EXISTS idx_process_step_name_vi`);
    await q.query(`DROP INDEX IF EXISTS idx_batch_code_vi`);
    await q.query(`DROP INDEX IF EXISTS idx_product_sku_vi`);
    await q.query(`DROP INDEX IF EXISTS idx_product_name_vi`);
    await q.query(`DROP FUNCTION IF EXISTS public.f_unaccent(text)`);
    // (giữ extensions vì có thể nơi khác dùng)
  }
}
