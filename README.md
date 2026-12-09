# School Hub Frontend

Cổng web quản lý dành cho **Admin** và **Giảng viên** của hệ thống **School Hub**, xây dựng bằng React 19, TypeScript và Vite.

## Cấu trúc thư mục

```text
src/
├── app/                 # Root App, lazy router và route guards
├── shared/              # HTTP client, error parser, shared types, Vietnam date utils, shared UI
├── features/            # Tách độc lập theo domain nghiệp vụ (api/, hooks/, components/, pages/)
│   ├── auth/            # Đăng nhập, quên mật khẩu, đặt lại mật khẩu, AuthProvider
│   ├── account/         # Hồ sơ cá nhân và đổi mật khẩu
│   ├── dashboard/       # Tổng quan số liệu theo vai trò
│   ├── semesters/       # Quản lý học kỳ và khoảng tuần
│   ├── users/           # Quản lý tài khoản Admin / Giảng viên / Sinh viên
│   ├── classes/         # Quản lý lớp học và thành viên
│   ├── class-details/   # Chi tiết lớp: Điểm danh, Thành viên, Xin nghỉ học, Bảng tin
│   ├── schedule/        # Lịch giảng dạy theo tháng và tạo lớp từ môn học
│   └── admin-schedule/  # Quản lý môn/lịch học và nhập CSV/TSV hàng loạt
├── styles/              # global.css và teacher.css
└── main.tsx             # Entry point
```

## Phát triển local

1. Sao chép `.env.example` thành `.env.local` và chỉnh `VITE_API_PROXY_TARGET` nếu cần.
2. Cài đặt và chạy:

```bash
npm install
npm run dev
```

## Kiểm tra & Build

```bash
npm test       # Unit test logic nghiệp vụ (Vietnam date, CSV import, lịch giảng, điểm danh)
npm run lint   # Kiểm tra ESLint
npm run build  # Type-check TypeScript + production build
```
