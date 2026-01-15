import { MigrationInterface, QueryRunner } from "typeorm";

export class AddIsActiveToUser1764617238654 implements MigrationInterface {
    name = 'AddIsActiveToUser1764617238654'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "qrcode" DROP CONSTRAINT "FK_db4555ce9a631eec4a518202d72"`);
        await queryRunner.query(`ALTER TABLE "qrcode" DROP CONSTRAINT "FK_qrcode_product"`);
        await queryRunner.query(`DROP INDEX "public"."uniq_batch_product_code_not_deleted"`);
        await queryRunner.query(`DROP INDEX "public"."idx_scan_log_deleted_at"`);
        await queryRunner.query(`DROP INDEX "public"."idx_qrcode_deleted_at"`);
        await queryRunner.query(`DROP INDEX "public"."idx_users_role"`);
        await queryRunner.query(`ALTER TABLE "process_step" DROP COLUMN "deleted_at"`);
        await queryRunner.query(`ALTER TABLE "batch" DROP COLUMN "deleted_at"`);
        await queryRunner.query(`ALTER TABLE "qrcode" DROP COLUMN "deletedAt"`);
        await queryRunner.query(`ALTER TABLE "product" DROP COLUMN "deleted_at"`);
        await queryRunner.query(`ALTER TABLE "product" DROP COLUMN "imageUrl"`);
        await queryRunner.query(`ALTER TABLE "users" ADD "isActive" boolean NOT NULL DEFAULT true`);
        await queryRunner.query(`ALTER TABLE "qrcode" DROP CONSTRAINT "UQ_80cdedb15af2715410bb48bec55"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "role"`);
        await queryRunner.query(`ALTER TABLE "users" ADD "role" text NOT NULL DEFAULT 'user'`);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_c22cc6a2ed278459ed55a311da" ON "batch" ("batchCode") `);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_80cdedb15af2715410bb48bec5" ON "qrcode" ("code") `);
        await queryRunner.query(`ALTER TABLE "qrcode" ADD CONSTRAINT "FK_db4555ce9a631eec4a518202d72" FOREIGN KEY ("productId") REFERENCES "product"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "qrcode" DROP CONSTRAINT "FK_db4555ce9a631eec4a518202d72"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_80cdedb15af2715410bb48bec5"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_c22cc6a2ed278459ed55a311da"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "role"`);
        await queryRunner.query(`ALTER TABLE "users" ADD "role" character varying NOT NULL DEFAULT 'user'`);
        await queryRunner.query(`ALTER TABLE "qrcode" ADD CONSTRAINT "UQ_80cdedb15af2715410bb48bec55" UNIQUE ("code")`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "isActive"`);
        await queryRunner.query(`ALTER TABLE "product" ADD "imageUrl" character varying`);
        await queryRunner.query(`ALTER TABLE "product" ADD "deleted_at" TIMESTAMP WITH TIME ZONE`);
        await queryRunner.query(`ALTER TABLE "qrcode" ADD "deletedAt" TIMESTAMP`);
        await queryRunner.query(`ALTER TABLE "batch" ADD "deleted_at" TIMESTAMP WITH TIME ZONE`);
        await queryRunner.query(`ALTER TABLE "process_step" ADD "deleted_at" TIMESTAMP WITH TIME ZONE`);
        await queryRunner.query(`CREATE INDEX "idx_users_role" ON "users" ("role") `);
        await queryRunner.query(`CREATE INDEX "idx_qrcode_deleted_at" ON "qrcode" ("deleted_at") `);
        await queryRunner.query(`CREATE INDEX "idx_scan_log_deleted_at" ON "scan_log" ("deleted_at") `);
        await queryRunner.query(`CREATE UNIQUE INDEX "uniq_batch_product_code_not_deleted" ON "batch" ("batchCode", "productId") WHERE (deleted_at IS NULL)`);
        await queryRunner.query(`ALTER TABLE "qrcode" ADD CONSTRAINT "FK_qrcode_product" FOREIGN KEY ("productId") REFERENCES "product"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "qrcode" ADD CONSTRAINT "FK_db4555ce9a631eec4a518202d72" FOREIGN KEY ("productId") REFERENCES "product"("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
    }

}
