import { MigrationInterface, QueryRunner } from "typeorm";


export class AddDeletedAtToProduct1761041570779 implements MigrationInterface {
    name = 'AddDeletedAtToProduct1761041570779'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."uq_product_sku"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "role"`);
        await queryRunner.query(`ALTER TABLE "users" ADD "role" character varying NOT NULL DEFAULT 'user'`);
       await queryRunner.query(`ALTER TABLE "product" ADD "deletedAt" TIMESTAMP`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "role"`);
        await queryRunner.query(`ALTER TABLE "users" ADD "role" character varying(10) NOT NULL DEFAULT 'user'`);
        await queryRunner.query(`CREATE UNIQUE INDEX "uq_product_sku" ON "product" ("sku") WHERE (sku IS NOT NULL)`);
        await queryRunner.query(`ALTER TABLE "product" DROP COLUMN "deletedAt"`);
    }
     


}
