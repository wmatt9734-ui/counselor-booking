# 🚀 部署指南

## 方式一：命令行一键部署（最快）

在你的本地电脑上执行：

```bash
# 1. 进入项目目录
cd counselor-booking

# 2. 执行一键部署脚本
bash deploy-railway.sh
```

脚本会自动完成：安装 CLI → 登录 → 创建项目 → 部署 → 输出公网地址。

> **前提**：本地已安装 Node.js（>= 18）和 Git。

---

## 方式二：Railway 网页控制台部署

### 第 1 步：推送代码到 GitHub

```bash
cd counselor-booking
git init
git add .
git commit -m "init: counselor booking system"
git remote add origin https://github.com/你的用户名/counselor-booking.git
git push -u origin main
```

### 第 2 步：在 Railway 创建项目

1. 打开 [railway.app](https://railway.app)，用 GitHub 登录
2. 点击 **New Project** → **Deploy from GitHub repo**
3. 选择 `counselor-booking` 仓库
4. Railway 会自动检测到 `railway.json` 和 `Dockerfile`，无需手动配置

### 第 3 步：配置环境变量（可选）

在 Service → Variables 中添加：

| Key | Value | 说明 |
|-----|-------|------|
| `NODE_ENV` | `production` | 生产模式（默认已设置） |

### 第 4 步：获取公网地址

部署完成后（约 2-3 分钟）：

1. 进入项目 → Settings → Networking
2. 点击 **Generate Domain**
3. Railway 会分配一个 `xxx.up.railway.app` 域名

> 💡 也可以绑定自定义域名（Settings → Networking → Custom Domain）

---

## 方式三：Render 部署（免费备选）

1. 打开 [render.com](https://render.com)，用 GitHub 登录
2. 点击 **New** → **Web Service**
3. 连接 GitHub 仓库
4. 配置：
   - **Build Command**: `npm install && cd client && npm install && npm run build && cd ..`
   - **Start Command**: `npm start`
5. 点击 **Create Web Service**

---

## 本地开发

```bash
cd counselor-booking
npm install
cd client && npm install && cd ..
npm run dev
```

| 页面 | 地址 |
|------|------|
| 顾客首页 | http://localhost:5173 |
| 管理后台 | http://localhost:5173/admin |
| API | http://localhost:3001 |

---

## 部署后的使用流程

### 咨询师（管理端）

1. 访问 `https://你的域名/admin`
2. **编辑简介**：填写姓名、职称、个人介绍、擅长领域，上传头像
3. **管理内容**：添加自媒体文章、图片、视频、外部链接
4. **设置支付**：上传微信/支付宝收款二维码
5. **开放时段**：创建可预约的时间段（支持批量）

### 顾客（客户端）

1. 访问 `https://你的域名/`
2. 浏览咨询师简介和自媒体内容
3. 在「预约」板块选择可用时段
4. 填写姓名、电话、邮箱等信息
5. 提交预约 → 弹出支付二维码 → 扫码付款

---

## 注意事项

- Railway 免费额度：每月 $5，足够个人使用
- 文件上传（头像、二维码、内容媒体）存储在服务器本地，Railway 重启后**不会丢失**（Docker 镜像内）
- 如需持久化存储，可在 Railway 中挂载 Volume 到 `/app/server/uploads`
- 生产环境建议绑定自定义域名并启用 HTTPS（Railway 自动提供）
