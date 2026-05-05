#!/usr/bin/env bash
set -e

echo ""
echo "╔══════════════════════════════════════════════════╗"
echo "║   🧠 心理咨询师预约系统 - Railway 一键部署      ║"
echo "╚══════════════════════════════════════════════════╝"
echo ""

# Check prerequisites
if ! command -v railway &> /dev/null; then
  echo "📦 安装 Railway CLI..."
  npm install -g @railway/cli
fi

# Login
echo ""
echo "🔑 登录 Railway..."
echo "   浏览器会自动打开登录页面，请完成登录"
railway login

# Init project
echo ""
echo "🚀 创建 Railway 项目..."
railway init --name "counselor-booking"

# Deploy
echo ""
echo "📦 部署中... (首次部署约需 2-3 分钟)"
railway up

# Wait for deployment
echo ""
echo "⏳ 等待部署完成..."
sleep 10

# Get public URL
echo ""
echo "🌐 获取公网地址..."
DOMAIN=$(railway domain 2>/dev/null || echo "")
if [ -z "$DOMAIN" ]; then
  echo ""
  echo "✅ 部署成功！"
  echo ""
  echo "📌 获取公网地址："
  echo "   1. 打开 https://railway.app/dashboard"
  echo "   2. 进入 counselor-booking 项目"
  echo "   3. 点击 Settings → Networking → Generate Domain"
  echo ""
else
  echo ""
  echo "✅ 部署成功！"
  echo ""
  echo "🌐 公网地址: https://$DOMAIN"
  echo "🏠 顾客首页: https://$DOMAIN/"
  echo "⚙️ 管理后台: https://$DOMAIN/admin"
  echo ""
fi

echo "💡 提示: 首次访问可能需要等待 30 秒冷启动"
echo ""
