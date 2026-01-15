import { MigrationInterface, QueryRunner } from "typeorm";

export class AddDeletedAtToBatch1761044469944 implements MigrationInterface {
    name = 'AddDeletedAtToBatch1761044469944'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "batch" ADD "deletedAt" TIMESTAMP`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "batch" DROP COLUMN "deletedAt"`);
    }

}
