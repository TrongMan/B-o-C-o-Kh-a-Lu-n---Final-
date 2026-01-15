// src/seeds/seed.ts
import 'dotenv/config';
import appDataSource from '../data-source';
import * as bcrypt from 'bcrypt';

import { User } from '../entities/user.entity';
import { Product } from '../entities/product.entity';
import { Batch } from '../entities/batch.entity';
import { QRCode } from '../entities/qrcode.entity';
import { ScanLog } from '../entities/scanlog.entity';

// optional
let ProcessStep: any;
try { ProcessStep = require('../entities/process-step.entity').ProcessStep; }
catch { ProcessStep = null; }

async function seed() {
  const ds = await appDataSource.initialize();

  try {
    // --------- truncate tất cả bảng đã map ----------
    const tableNames = ds.entityMetadatas.map(m =>
      m.schema ? `"${m.schema}"."${m.tableName}"` : `"${m.tableName}"`,
    );
    if (tableNames.length) {
      await ds.query(`TRUNCATE TABLE ${tableNames.join(', ')} RESTART IDENTITY CASCADE;`);
    }

    // --------- repos ----------
    const userRepo    = ds.getRepository(User);
    const productRepo = ds.getRepository(Product);
    const batchRepo   = ds.getRepository(Batch);
    const qrcodeRepo  = ds.getRepository(QRCode);
    const scanRepo    = ds.getRepository(ScanLog);
    const stepRepo    = ProcessStep ? ds.getRepository<any>(ProcessStep) : null;

    // field tùy biến
    const hasRole         = !!userRepo.metadata.findColumnWithPropertyName('role');
    const hasPasswordHash = !!userRepo.metadata.findColumnWithPropertyName('passwordHash');
    const pwdField: 'password' | 'passwordHash' = hasPasswordHash ? 'passwordHash' : 'password';

    // --------- users ----------
    const admin = userRepo.create({
      email: 'admin@example.com',
      fullName: 'Administrator',
      ...(hasRole ? { role: 'admin' } : {}),
      ...(pwdField === 'passwordHash'
        ? { passwordHash: await bcrypt.hash('admin123', 10) }
        : { password: 'admin123' }),
    } as Partial<User>);

    const normal = userRepo.create({
      email: 'user@example.com',
      fullName: 'Normal User',
      ...(hasRole ? { role: 'user' } : {}),
      ...(pwdField === 'passwordHash'
        ? { passwordHash: await bcrypt.hash('user123', 10) }
        : { password: 'user123' }),
    } as Partial<User>);

    const [adminSaved, normalSaved] = await userRepo.save([admin, normal]);

    // --------- products ----------
    const p1 = productRepo.create({ name: 'Táo',  sku: 'TST-001', ...(productRepo.metadata.findRelationWithPropertyPath('owner') ? { owner: adminSaved } : {}) });
    const p2 = productRepo.create({ name: 'Cam',  sku: 'TSC-002', ...(productRepo.metadata.findRelationWithPropertyPath('owner') ? { owner: adminSaved } : {}) });
    const p3 = productRepo.create({ name: 'Xoài', sku: 'TSM-003', ...(productRepo.metadata.findRelationWithPropertyPath('owner') ? { owner: normalSaved } : {}) });
    await productRepo.save([p1, p2, p3]);

    // --------- batches ----------
    const pd = new Date('2025-01-01');
    const ed = new Date('2026-01-01');
    const mkBatch = (product: Product, code: string) =>
      batchRepo.create({ product, batchCode: code, productionDate: pd, expiryDate: ed } as Partial<Batch>);

    const b11 = await batchRepo.save(mkBatch(p1, 'BATCH-001'));
    const b12 = await batchRepo.save(mkBatch(p1, 'BATCH-002'));
    const b21 = await batchRepo.save(mkBatch(p2, 'BATCH-101'));
    const b22 = await batchRepo.save(mkBatch(p2, 'BATCH-102'));
    const b31 = await batchRepo.save(mkBatch(p3, 'BATCH-201'));
    const b32 = await batchRepo.save(mkBatch(p3, 'BATCH-202'));

    // --------- qrcodes ----------
    const qrs = await qrcodeRepo.save([
      qrcodeRepo.create({ product: p1, batch: b11, code: 'TST-001-000001' } as Partial<QRCode>),
      qrcodeRepo.create({ product: p1, batch: b12, code: 'TST-001-000002' } as Partial<QRCode>),
      qrcodeRepo.create({ product: p2, batch: b21, code: 'TSC-002-000001' } as Partial<QRCode>),
      qrcodeRepo.create({ product: p2, batch: b22, code: 'TSC-002-000002' } as Partial<QRCode>),
      qrcodeRepo.create({ product: p3, batch: b31, code: 'TSM-003-000001' } as Partial<QRCode>),
      qrcodeRepo.create({ product: p3, batch: b32, code: 'TSM-003-000002' } as Partial<QRCode>),
    ]);

    // --------- scan logs ----------
    await scanRepo.save([
      scanRepo.create({ qrcode: qrs[0], ip: '203.113.0.1', device: 'iPhone',  userAgent: 'UA', location: 'Hanoi'  } as Partial<ScanLog>),
      scanRepo.create({ qrcode: qrs[2], ip: '203.113.0.2', device: 'Android', userAgent: 'UA', location: 'HCM'    } as Partial<ScanLog>),
      scanRepo.create({ qrcode: qrs[4], ip: '203.113.0.3', device: 'Chrome',  userAgent: 'UA', location: 'DaNang' } as Partial<ScanLog>),
    ]);

    // --------- process steps (optional) ----------
    if (stepRepo) {
      const hasName = !!stepRepo.metadata.findColumnWithPropertyName('name');
      const mkStep = (b: Batch, idx: number, name: string, note: string) => {
        const s: any = { batch: b };
        if (hasName) { s.name = name; s.order = idx; s.note = note; }
        else { s.stepName = name; s.stepOrder = idx; s.description = note; }
        return s;
      };
      await stepRepo.save([
        mkStep(b11, 1, 'Harvest',   'Field A'),
        mkStep(b11, 2, 'Packaging', 'Warehouse'),
        mkStep(b21, 1, 'Harvest',   'Field B'),
        mkStep(b21, 2, 'Packaging', 'Warehouse'),
      ]);
    }

    console.log('✅ Seed completed.');
  } catch (e) {
    console.error('❌ Seed failed:', e);
    process.exitCode = 1;
  } finally {
    await appDataSource.destroy();
    console.log('--- Connection closed ---');
  }
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
