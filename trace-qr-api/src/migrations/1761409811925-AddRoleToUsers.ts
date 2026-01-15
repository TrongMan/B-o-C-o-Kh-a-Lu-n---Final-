import { MigrationInterface, QueryRunner } from "typeorm";

export class AddRoleToUsers1710000000000 implements MigrationInterface {
  name = 'AddRoleToUsers1710000000000';

  public async up(qr: QueryRunner): Promise<void> {
    await qr.query(`ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "role" text NOT NULL DEFAULT 'user'`);
    await qr.query(`CREATE INDEX IF NOT EXISTS "idx_users_role" ON "users" ("role")`);
    await qr.query(`UPDATE "users" SET "role"='admin' WHERE email='admin@example.com'`);
  }

  public async down(qr: QueryRunner): Promise<void> {
    await qr.query(`DROP INDEX IF EXISTS "idx_users_role"`);
    await qr.query(`ALTER TABLE "users" DROP COLUMN IF EXISTS "role"`);
  }
}
