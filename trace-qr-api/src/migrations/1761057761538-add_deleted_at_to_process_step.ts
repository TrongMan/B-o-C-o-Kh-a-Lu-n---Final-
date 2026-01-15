import { MigrationInterface, QueryRunner } from "typeorm";

export class AddDeletedAtToProcessStep1761057761538 implements MigrationInterface {
    name = 'AddDeletedAtToProcessStep1761057761538'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."uq_product_sku"`);
        await queryRunner.query(`ALTER TABLE "process_step" ADD "deletedAt" TIMESTAMP`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "process_step" DROP COLUMN "deletedAt"`);
        await queryRunner.query(`CREATE UNIQUE INDEX "uq_product_sku" ON "product" ("sku") WHERE ((sku IS NOT NULL) AND ("deletedAt" IS NULL))`);
    }

}
