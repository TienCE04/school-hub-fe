# React + TypeScript + Vite

## Mở web trên thiết bị cùng Wi-Fi

Chạy `npm run dev` trong thư mục frontend. Vite lắng nghe trên mọi giao diện mạng ở cổng `5173` và chuyển tiếp `/api` tới `VITE_API_PROXY_TARGET` trong `.env.local`. Khi không cấu hình biến này, đích mặc định là backend local tại `http://127.0.0.1:3000`.

Trên máy tính, dùng `ipconfig` để lấy IPv4 của adapter đang kết nối mạng. Mở `http://<IPv4>:5173` trên điện thoại cùng mạng LAN; máy tính có thể dùng Ethernet còn điện thoại dùng Wi-Fi. Nếu backend chạy ở nơi khác, đặt biến môi trường `VITE_API_PROXY_TARGET` thành URL backend trước khi chạy Vite.

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

## Chạy frontend với backend Render

Cấu hình cố định: sao chép `.env.example` thành `.env.local` nếu chưa có. File này được Git bỏ qua:

```dotenv
VITE_API_PROXY_TARGET=https://school-hub-be.onrender.com
VITE_API_BASE_URL=/api
```

Sau đó chỉ cần `npm run dev`. Khi đổi file env, dừng Vite bằng `Ctrl+C` rồi chạy lại. Biến đã đặt trong terminal được ưu tiên hơn giá trị trong file.

Trong PowerShell tại `D:\project3\school-hub-fe`:

```powershell
$env:VITE_API_PROXY_TARGET = 'https://school-hub-be.onrender.com'
npm run dev
```

Mở `http://localhost:5173`. Frontend gửi `/api` qua proxy Vite tới backend Render. Nếu chuyển lại backend local, xóa biến bằng `Remove-Item Env:VITE_API_PROXY_TARGET` rồi khởi động lại Vite.

Khi build để triển khai, dùng reverse proxy `/api` trên máy chủ web, hoặc đặt `VITE_API_BASE_URL=https://school-hub-be.onrender.com/api` trước `npm run build`. Nếu frontend và API khác origin, backend cần cho phép origin frontend qua CORS. Proxy Vite chỉ hoạt động trong môi trường dev.

## Các luồng quản lý

- Admin: tổng quan số liệu thật; tìm/lọc/phân trang tài khoản; tạo/sửa/xóa, đặt lại mật khẩu; quản lý học kỳ, số tuần và khoảng tuần học (ngày kết thúc tự tính vào Chủ nhật sau tuần cuối); tạo/sửa/xóa lịch, gán giảng viên/sinh viên và nhập CSV; quản lý lớp và thành viên.
- Giảng viên: tổng quan lớp/môn được phân công; xem lịch theo học kỳ; tạo lớp từ môn học đã phân công; sửa thông tin lớp mình phụ trách; xem/tìm thành viên và xử lý yêu cầu tham gia trong tab Thành viên của lớp.
- Cả hai: hồ sơ cá nhân và đổi mật khẩu. Ngày giờ học tính theo Việt Nam. Đổi mật khẩu sẽ yêu cầu đăng nhập lại.

Email admin trên Render là `admin@schoolhub.local`; mật khẩu riêng nằm ở `D:\project3\school-hub-be\.admin-credentials.local.json`, không phải mật khẩu demo trong seed. Admin trong database dựng từ seed dùng `SCHOOL_HUB_ADMIN_PASSWORD` hoặc mật khẩu demo chung nếu biến chưa đặt.

Các thay đổi lần này tập trung phần quản lý trên. Bài đăng, bình luận và các nghiệp vụ bên dưới chưa được rà lại trong phạm vi này.

## Kiểm tra

```powershell
npm run lint
npm test
npm run build
```

## Lịch giảng dạy và điểm danh của giảng viên

Giao diện giảng viên dùng tông xanh trầm, điều hướng riêng và bố cục phù hợp màn hình nhỏ. Lịch giảng hiển thị theo tháng như trong app: ngày có buổi giảng được đánh dấu bằng chấm, chọn ngày để xem các buổi học. Phía trên chỉ hiển thị số môn và số tuần có lịch. Ngày học được tính từ `startDate` và khoảng tuần riêng của môn, hoặc `weekRanges` của học kỳ nếu môn không đặt riêng, theo giờ Việt Nam. Không có cấu hình tuần thì lịch không tự tạo buổi học liên tục.

Admin có thể nhập **Các tuần học riêng của môn** dạng `1-4, 7-10` khi tạo hoặc sửa lịch. Để trống thì môn dùng tuần học của học kỳ. Khoảng riêng có thể khác tuần chung nhưng không vượt tổng số tuần của học kỳ; ngày học đầu tiên phải thuộc tuần đầu đã chọn. Lịch tháng của giảng viên hiển thị các buổi theo khoảng riêng. Cần áp dụng migration `20261129120000_subject_week_ranges` trước khi triển khai backend mới.

Trong **Lớp của tôi → chọn lớp → Điểm danh**:

- Theo phiên học: chọn phiên, lọc sinh viên/trạng thái, xem bảng điểm danh và ghi chú chỉnh sửa. Phiên đang mở được làm mới mỗi 15 giây khi trang đang hiển thị.
- Theo sinh viên: xem Có mặt / Tổng buổi điểm danh, Có phép, Đi muộn và lịch sử từng buổi.
- Bấm **Sửa**, chọn Có mặt / Đi muộn / Vắng / Có phép, nhập lý do rồi lưu. Quyền sửa theo giảng viên phụ trách phiên hoặc admin; phiên phải đã bắt đầu/kết thúc và cho phép xử lý thủ công. Bản ghi thay đổi đồng thời sẽ yêu cầu tải lại, tránh ghi đè.

Số liệu toàn lớp áp dụng cho sinh viên hiện còn trong lớp và phiên đã mở/kết thúc. Tab Classwork đã được bỏ khỏi màn hình lớp.

Cần deploy backend mới trước khi dùng thao tác sửa trạng thái trên Render, vì màn hình sử dụng API `PATCH /api/attendance/records/:recordId/status` và metadata phiên bản bản ghi mới. Thay đổi này không yêu cầu migration schema.
