# Quickstart: 手机号+验证码登录

**Feature**: 001-sms-login | **Date**: 2026-05-08

## Prerequisites

- Node.js 18+
- MySQL 8.0+
- npm 或 yarn

## Backend Setup

```bash
cd backend
npm install

# 配置环境变量
cp .env.example .env
# 编辑 .env 填入：
#   DB_HOST=localhost
#   DB_PORT=3306
#   DB_USER=root
#   DB_PASSWORD=your_password
#   DB_NAME=sms_login
#   JWT_SECRET=your_jwt_secret_key
#   JWT_EXPIRE_REMEMBER=30d
#   JWT_EXPIRE_SESSION=2h
#   SMS_PROVIDER=aliyun
#   SMS_ACCESS_KEY=your_access_key
#   SMS_ACCESS_SECRET=your_access_secret
#   SMS_SIGN_NAME=your_sign_name
#   SMS_TEMPLATE_CODE=SMS_123456

# 初始化数据库
npm run db:migrate

# 启动开发服务器
npm run dev
```

## Frontend Setup

```bash
cd frontend
npm install

# 配置后端地址
# 编辑 .env.development：
#   VITE_API_BASE_URL=http://localhost:3000

# 启动开发服务器
npm run dev
```

## Running Tests

```bash
# 后端测试
cd backend
npm test                # 单元测试
npm run test:integration # 集成测试

# 前端测试
cd frontend
npm test
```

## API Base URL

- Development: `http://localhost:3000/api`
- Production: 配置于 `VITE_API_BASE_URL`

## Key Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | /api/auth/send-code | 发送验证码 |
| POST | /api/auth/login | 验证码登录 |
| POST | /api/auth/logout | 退出登录 |
