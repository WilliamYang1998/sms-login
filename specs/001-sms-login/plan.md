# Implementation Plan: 手机号+验证码登录

**Branch**: `001-sms-login` | **Date**: 2026-05-08 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-sms-login/spec.md`

## Summary

实现手机号+短信验证码登录功能，支持"记住我"30天免登录，以及连续3次验证码错误后锁定10分钟的安全策略。前端使用 Vue3 构建登录页面与状态管理，后端 Node.js 提供 RESTful API，MySQL 存储用户与登录状态数据。

## Technical Context

**Language/Version**: JavaScript (ES2022+) / Node.js 18+ / Vue 3.3+
**Primary Dependencies**: Vue3 + Vite (前端), Express.js (后端), mysql2 (数据库驱动), jsonwebtoken (JWT), axios (HTTP 客户端)
**Storage**: MySQL 8.0
**Testing**: Vitest (前端单元测试), Jest (后端单元测试), Supertest (API 集成测试)
**Target Platform**: Web 浏览器 (现代浏览器, Chrome/Firefox/Safari 最新2个主版本)
**Project Type**: Web application (前后端分离)
**Performance Goals**: 登录接口响应 < 500ms (p95), 验证码发送 < 3s
**Constraints**: HTTPS 强制传输加密, 验证码不落库明文, JWT 签名防篡改
**Scale/Scope**: 初期支持 1万 日活用户, 单机部署

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Constitution 尚未配置实际原则，此检查标记为 **PASS**。待 Constitution 配置后需重新验证。

## Project Structure

### Documentation (this feature)

```text
specs/001-sms-login/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
│   ├── send-code.md     # 发送验证码接口
│   ├── verify-login.md  # 验证码登录接口
│   └── logout.md        # 退出登录接口
└── tasks.md             # Phase 2 output (NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
backend/
├── src/
│   ├── config/           # 配置（数据库、JWT密钥、短信服务商等）
│   ├── models/           # MySQL 数据模型（Sequelize/原始SQL）
│   ├── services/         # 业务逻辑（验证码、登录、锁定）
│   ├── routes/           # Express 路由定义
│   ├── middleware/        # 认证中间件、限流中间件
│   └── utils/            # 工具函数（验证码生成、加密等）
├── tests/
│   ├── unit/             # 单元测试
│   └── integration/      # API 集成测试
└── package.json

frontend/
├── src/
│   ├── views/
│   │   └── Login.vue     # 登录页面
│   ├── components/
│   │   ├── PhoneInput.vue # 手机号输入组件
│   │   ├── CodeInput.vue  # 验证码输入组件
│   │   └── RememberMe.vue # 记住我组件
│   ├── services/          # API 调用封装
│   │   └── auth.js        # 登录相关 API
│   ├── stores/            # Pinia 状态管理
│   │   └── auth.js        # 认证状态
│   ├── router/            # Vue Router
│   │   └── index.js       # 路由守卫
│   └── utils/
│       └── validators.js  # 手机号校验
└── tests/
    └── unit/

specs/                     # Speckit 规格文档
```

**Structure Decision**: 采用前后端分离的 Web 应用结构（Option 2）。前端 Vue3 SPA，后端 Node.js RESTful API，通过 JSON 通信。

## Complexity Tracking

> Constitution 未配置，无违规需记录。
