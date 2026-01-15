# Trace-QR API Backend

Hệ thống truy xuất nguồn gốc nông sản bằng mã QR  
Xây dựng bằng NestJS, TypeORM, PostgreSQL, Redis và MinIO.

---

## 1. Mục tiêu
Cung cấp API quản lý và truy xuất nguồn gốc sản phẩm nông sản qua mã QR, bao gồm:
- Quản lý sản phẩm, lô hàng, quy trình sản xuất.
- Sinh mã QR và ghi nhận lịch sử quét.
- Truy xuất công khai thông tin sản phẩm qua mã QR.

---

## 2. Công nghệ chính
- **NestJS** – Framework backend TypeScript.
- **PostgreSQL** – CSDL quan hệ.
- **TypeORM** – ORM cho NestJS.
- **Redis** – Cache và lưu truy cập nhanh.
- **MinIO** – Lưu trữ file tương thích S3.
- **Docker Compose** – Tạo môi trường dịch vụ nhanh.

---

## 3. Cấu trúc dự án

src/
├── app.module.ts
├── main.ts
├── auth/
├── product/
├── batch/
├── process-step/
├── qrcode/
├── scanlog/
├── public/
├── reports/
├── common/
└── seeds/



---

## 4. Cấu hình môi trường (.env)

```bash
DATABASE_URL=postgresql://postgres:123456@localhost:5500/traceqr
REDIS_URL=redis://localhost:6379
S3_ENDPOINT=http://localhost:9000
S3_BUCKET=trace-files
S3_ACCESS_KEY=minio
S3_SECRET_KEY=minio123
JWT_SECRET=supersecret
PUBLIC_BASE_URL=http://localhost:4200/trace


## 5. Cấu hình Docker Compose 
services:
  db:
    image: postgres:16
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: 123456
      POSTGRES_DB: traceqr
    ports:
      - "5500:5432"
    volumes:
      - pg:/var/lib/postgresql/data

  redis:
    image: redis:7
    ports:
      - "6379:6379"

  minio:
    image: minio/minio
    command: server /data --console-address ":9001"
    environment:
      MINIO_ROOT_USER: minio
      MINIO_ROOT_PASSWORD: minio123
    ports:
      - "9000:9000"
      - "9001:9001"
    volumes:
      - minio:/data

volumes:
  pg:
  minio:


  ## 6. Cài đặt và khởi chạy 
  # Clone project
git clone https://github.com/TrongMan/Trace-QR-API-Backend-.git
cd trace-qr-api

# Cài đặt package
npm install

# Khởi chạy Docker
docker compose up -d

# Chạy server
npm run start:dev


| Module      | Endpoint                            | Mô tả                         |
| ----------- | ----------------------------------- | ----------------------------- |
| Auth        | /api/auth/login, /api/auth/register | Đăng nhập / đăng ký           |
| Product     | /api/product                        | Quản lý sản phẩm              |
| Batch       | /api/batch                          | Quản lý lô hàng               |
| ProcessStep | /api/process-step                   | Quản lý quy trình sản xuất    |
| QRCode      | /api/qrcode                         | Tạo và quản lý mã QR          |
| ScanLog     | /api/scanlog                        | Ghi nhận lượt quét QR         |
| Public      | /api/public/trace/:code             | Truy xuất công khai qua mã QR |
| Reports     | /api/reports/summary                | Thống kê tổng hợp             |
| Health      | /api/healthz                        | Kiểm tra trạng thái hệ thống  |

  | Email                                         | Mật khẩu | Vai trò       |
| --------------------------------------------- | -------- | ------------- |
| [admin@example.com](mailto:admin@example.com) | admin123 | Quản trị viên |

## 9. kiểm thử nhanh 


# Health check
curl http://localhost:3000/api/healthz

# Truy xuất công khai
curl http://localhost:3000/api/public/trace/TST-001-000001



10. Trạng thái hoàn thiện

Hoàn thành 100% backend:

CRUD đầy đủ cho các module chính.

JWT Auth + RoleGuard.

Public Trace hoạt động ổn định.

Redis cache, MinIO hoạt động.

Swagger tài liệu đầy đủ.

Docker Compose chạy ổn định.

E2E test và performance test đạt yêu cầu.




11. Tác giả & bản quyền

Tác giả: Phan Trọng Mẫn

Đề tài: Thiết kế và xây dựng hệ thống quản lý truy xuất nguồn gốc nông sản bằng QR Code

Giảng viên hướng dẫn: ThS. Đỗ Hoàng Nam

Giấy phép: MIT License © 2025




