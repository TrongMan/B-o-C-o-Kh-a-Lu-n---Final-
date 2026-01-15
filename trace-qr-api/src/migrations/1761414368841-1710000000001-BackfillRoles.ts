import { MigrationInterface, QueryRunner } from 'typeorm';

export class BackfillRoles1710000000001 implements MigrationInterface {
  name = 'BackfillRoles1710000000001';

  public async up(qr: QueryRunner): Promise<void> {
    // gán mặc định 'user' cho các user chưa có role
    await qr.query(`UPDATE "users" SET "role" = 'user' WHERE "role" IS NULL OR "role" = ''`);
    // (tuỳ chọn) set admin theo email nếu muốn
    // await qr.query(`UPDATE "users" SET "role"='admin' WHERE email='admin@yourdomain.com'`);
  }

  public async down(_qr: QueryRunner): Promise<void> {
    // không rollback: giữ nguyên role đã gán
  }
}
