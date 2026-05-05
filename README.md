# 🧠 心理咨询师线上预约系统

一个轻量级的心理咨询师线上预约原型工具，包含三大核心模块。

## 功能模块

### 1. 咨询师个人简介
- 编辑姓名、职称、个人简介
- 上传头像
- 填写擅长领域、教育背景、从业经验

### 2. 自媒体内容展示
- 支持多种内容类型：文字、图片、视频、链接
- 可自由添加、编辑、删除内容
- 支持上传图片/视频文件
- 可放置网页链接

### 3. 预约系统
- **咨询师端**：开放可预约时间段（支持批量创建）
- **顾客端**：选择时段 → 填写联系方式 → 提交预约
- 预约成功后弹出咨询师支付二维码
- 管理预约状态（确认/取消）

## 技术栈

- **前端**: React + Vite + Tailwind CSS
- **后端**: Node.js + Express
- **存储**: JSON 文件（原型轻量方案）
- **文件上传**: Multer

## 快速启动

```bash
# 安装依赖
npm install
cd client && npm install && cd ..

# 启动开发服务
npm run dev
```

- 顾客页面: http://localhost:5173
- 管理后台: http://localhost:5173/admin

## 生产部署

```bash
# 构建前端
npm run build

# 启动生产服务
npm start
```

## 项目结构

```
counselor-booking/
├── server/
│   ├── index.js          # Express 服务入口
│   ├── db.js             # JSON 文件数据库
│   ├── routes/
│   │   ├── profile.js    # 咨询师简介 API
│   │   ├── content.js    # 自媒体内容 API
│   │   ├── slots.js      # 预约时段 API
│   │   ├── bookings.js   # 预约管理 API
│   │   └── settings.js   # 系统设置 API
│   └── uploads/          # 上传文件目录
├── client/
│   └── src/
│       ├── pages/
│       │   ├── PublicPage.jsx   # 顾客端页面
│       │   └── AdminPage.jsx    # 管理后台页面
│       ├── services/
│       │   └── api.js           # API 请求封装
│       └── ...
├── package.json
└── start.sh
```

## API 接口

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/profile | 获取咨询师简介 |
| PUT | /api/profile | 更新咨询师简介 |
| POST | /api/profile/avatar | 上传头像 |
| GET | /api/content | 获取内容列表 |
| POST | /api/content | 创建内容 |
| PUT | /api/content/:id | 更新内容 |
| DELETE | /api/content/:id | 删除内容 |
| GET | /api/slots | 获取时段列表 |
| POST | /api/slots | 创建时段 |
| POST | /api/slots/batch | 批量创建时段 |
| DELETE | /api/slots/:id | 删除时段 |
| GET | /api/bookings | 获取预约列表 |
| POST | /api/bookings | 创建预约 |
| PATCH | /api/bookings/:id | 更新预约状态 |
| GET | /api/settings | 获取系统设置 |
| POST | /api/settings/payment-qr | 上传支付二维码 |
