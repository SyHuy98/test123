# NT Beauty Spa - Quản lý khách hàng & đặt lịch

Ứng dụng web quản lý khách hàng và đặt lịch cho Spa/Clinic với giao diện tối giản, chuyên nghiệp kiểu Claude.

## 🚀 Tính năng

- ✅ Quản lý khách hàng (CRUD)
- ✅ Quản lý dịch vụ (CRUD)
- ✅ Đặt lịch hẹn với nhiều dịch vụ
- ✅ Kiểm tra trùng khung giờ tự động
- ✅ Quản lý trạng thái lịch hẹn (6 trạng thái)
- ✅ Tìm kiếm và lọc theo nhiều tiêu chí
- ✅ Xuất CSV theo khoảng thời gian
- ✅ Authentication với JWT
- ✅ UI/UX tối giản, chuyên nghiệp

## 🛠️ Công nghệ

### Backend
- **Node.js** + **Express 4.18**
- **JWT** (jsonwebtoken) cho authentication
- **bcryptjs** để hash mật khẩu
- **JSON file** (database.json) làm storage
- **CORS** middleware

### Frontend
- **React 18.2**
- **React Router v6**
- **Axios** cho HTTP client
- **Vite** build tool
- **CSS thuần** (Claude-like minimal design)

## 📦 Cài đặt

### Yêu cầu
- Node.js 18+
- npm hoặc yarn

### 1. Clone repository

```bash
git clone <repository-url>
cd test123
```

### 2. Cài đặt Server

```bash
cd server
npm install
```

Tạo file `.env` (hoặc sử dụng file có sẵn):

```env
JWT_SECRET=devsecret_ntbeautyspa_2025
CORS_ORIGIN=http://localhost:5173
PORT=8080
```

Seed admin user (đã có sẵn):

```bash
node scripts/seed-admin.js
```

### 3. Cài đặt Client

```bash
cd ../client
npm install
```

Tạo file `.env` (hoặc sử dụng file có sẵn):

```env
VITE_API_URL=http://localhost:8080/api
```

## 🏃 Chạy ứng dụng

### Chạy Server

```bash
cd server
npm start
```

Server sẽ chạy tại: `http://localhost:8080`

### Chạy Client

Mở terminal mới:

```bash
cd client
npm run dev
```

Client sẽ chạy tại: `http://localhost:5173`

## 🔐 Đăng nhập

Sử dụng tài khoản admin có sẵn:

- **Email**: `admin@spa.local`
- **Password**: `admin123`

## 📊 Cấu trúc dự án

```
test123/
├── server/
│   ├── data/
│   │   └── database.json       # JSON database
│   ├── lib/
│   │   ├── db.js              # Database operations
│   │   └── id.js              # UUID generator
│   ├── middleware/
│   │   ├── auth.js            # JWT authentication
│   │   └── validate.js        # Request validation
│   ├── routes/
│   │   ├── auth.js            # Auth routes
│   │   ├── customers.js       # Customer routes
│   │   ├── services.js        # Service routes
│   │   └── appointments.js    # Appointment routes
│   ├── scripts/
│   │   └── seed-admin.js      # Admin seeder
│   ├── server.js              # Main server file
│   ├── .env                   # Environment variables
│   └── package.json
│
├── client/
│   ├── src/
│   │   ├── api/               # API clients
│   │   ├── components/        # React components
│   │   ├── hooks/             # Custom hooks
│   │   ├── pages/             # Page components
│   │   ├── router/            # Router config
│   │   ├── ui/                # CSS design system
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   ├── .env
│   └── package.json
│
└── README.md
```

## 🎯 API Endpoints

### Authentication
- `POST /api/auth/login` - Đăng nhập
- `GET /api/auth/me` - Lấy thông tin user hiện tại

### Customers
- `GET /api/customers` - Lấy danh sách khách hàng
- `GET /api/customers/:id` - Lấy thông tin khách hàng
- `POST /api/customers` - Tạo khách hàng mới
- `PATCH /api/customers/:id` - Cập nhật khách hàng
- `DELETE /api/customers/:id` - Xoá khách hàng

### Services
- `GET /api/services` - Lấy danh sách dịch vụ
- `POST /api/services` - Tạo dịch vụ mới (admin)
- `PATCH /api/services/:id` - Cập nhật dịch vụ (admin)
- `DELETE /api/services/:id` - Xoá dịch vụ (admin)

### Appointments
- `GET /api/appointments` - Lấy danh sách lịch hẹn
- `POST /api/appointments` - Tạo lịch hẹn mới
- `PATCH /api/appointments/:id` - Cập nhật lịch hẹn
- `DELETE /api/appointments/:id` - Xoá lịch hẹn
- `GET /api/appointments/export.csv` - Xuất CSV

Chi tiết API xem file: `server/openapi.yaml`

## 📝 Dữ liệu mẫu

Database đã có sẵn:
- 1 admin user
- 7 dịch vụ (Nách, Bikini, Hậu, Toàn thân, Mặt, Tay, Chân)
- 3 khách hàng mẫu
- 3 lịch hẹn mẫu

## 🎨 Design System

Ứng dụng sử dụng design system tối giản giống Claude:

- **Colors**: Neutral palette với accent primary (#6366f1)
- **Typography**: Base 15px, system font
- **Spacing**: 4px scale
- **Border Radius**: 8-16px
- **Shadows**: Soft shadows 8-16px blur

## 🧪 Testing

### Test cơ bản:

1. ✅ Đăng nhập với admin account
2. ✅ Xem danh sách lịch hẹn
3. ✅ Tạo khách hàng mới
4. ✅ Đặt lịch mới với nhiều dịch vụ
5. ✅ Kiểm tra cảnh báo trùng khung giờ
6. ✅ Đổi trạng thái lịch hẹn
7. ✅ Lọc theo ngày, loại khách, trạng thái
8. ✅ Xuất CSV
9. ✅ Xoá lịch hẹn

## 🔮 Mở rộng trong tương lai

- [ ] Nhiều chi nhánh/phòng
- [ ] Phân quyền (admin, lễ tân, kỹ thuật viên)
- [ ] Báo cáo doanh thu
- [ ] Gửi SMS/Email nhắc lịch
- [ ] Đa ngôn ngữ (vi/en)
- [ ] PWA support
- [ ] Dark mode

## 📄 License

MIT

## 👥 Author

NT Beauty Spa Team
