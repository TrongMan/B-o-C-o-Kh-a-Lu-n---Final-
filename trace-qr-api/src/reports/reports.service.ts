import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

@Injectable()
export class ReportsService {
  constructor(private ds: DataSource) {}

  async summary() {
    const q = this.ds.createQueryRunner();
    await q.connect();
    try {
      const [{ count: products }] = await q.query('SELECT COUNT(*)::int AS count FROM "product"');
      const [{ count: batches  }] = await q.query('SELECT COUNT(*)::int AS count FROM "batch"');
      const [{ count: qrcodes  }] = await q.query('SELECT COUNT(*)::int AS count FROM "qrcode"');
      const [{ count: scans    }] = await q.query('SELECT COUNT(*)::int AS count FROM "scan_log"');

      const scansLast7Days = await q.query(`
        SELECT to_char(date_trunc('day',"createdAt"), 'YYYY-MM-DD') AS day,
               COUNT(*)::int AS count
        FROM "scan_log"
        WHERE "createdAt" >= now() - interval '7 day'
        GROUP BY 1 ORDER BY 1 ASC
      `);

      const topProducts = await q.query(`
        SELECT p.id, p.name, COUNT(s.id)::int AS scans
        FROM "product" p
        LEFT JOIN "qrcode" q ON q."productId" = p.id
        LEFT JOIN "scan_log" s ON s."qrcodeId" = q.id
        GROUP BY p.id
        ORDER BY scans DESC NULLS LAST
        LIMIT 5
      `);

      return { totals: { products, batches, qrcodes, scans }, scansLast7Days, topProducts, generatedAt: new Date().toISOString() };
    } finally { await q.release(); }
  }
}
