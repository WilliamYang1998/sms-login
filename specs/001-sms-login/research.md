# Research: 手机号+验证码登录

**Feature**: 001-sms-login | **Date**: 2026-05-08

## 1. 验证码生成与存储策略

**Decision**: 服务端生成6位随机数字验证码，存储到 MySQL 并设置5分钟过期时间

**Rationale**: 6位数字验证码（共100万种组合）在5分钟有效期+3次尝试限制下，暴力破解概率极低（3/1,000,000 = 0.0003%），安全性与易用性平衡合理

**Alternatives considered**:
- 4位验证码：组合数仅1万，3次尝试命中率0.03%，安全性不足
- 字母数字混合：用户输入体验差，易出错
- Redis 存储：性能更优但引入额外依赖，MySQL 足以满足初期1万日活规模

## 2. 验证码安全策略

**Decision**: 验证码不存储明文，使用 bcrypt 对验证码进行哈希后存储，校验时比对哈希值

**Rationale**: 即使数据库泄露，攻击者也无法直接获取验证码明文。bcrypt 自带盐值，防止彩虹表攻击

**Alternatives considered**:
- 明文存储：开发简便但严重违反安全原则
- SHA256 单次哈希：无盐值保护，易遭彩虹表攻击
- HMAC-SHA256：需管理额外密钥，bcrypt 更适合低频验证场景

## 3. 登录状态管理（记住我）

**Decision**: 使用 JWT（JSON Web Token）实现无状态认证。"记住我"通过 Token 过期时间区分：勾选30天，未勾选2小时

**Rationale**:
- 无状态：后端无需存储 Session，水平扩展友好
- JWT payload 包含用户标识和过期时间，前端存储于 localStorage（记住我）或 sessionStorage（不记住）
- 退出登录时前端删除 Token，后端可通过 Token 黑名单（如需强制失效）额外保障

**Alternatives considered**:
- Session + Cookie：传统方案，需服务端存储 Session，扩展性差
- Refresh Token 双 Token：安全性更高但复杂度显著增加，初期1万日活不需要
- 纯 Cookie：跨域配置复杂，前后端分离架构下不推荐

## 4. 错误锁定机制

**Decision**: 在 MySQL 中记录每个手机号的连续验证码错误次数和锁定截止时间，登录验证时先检查锁定状态

**Rationale**:
- 数据库记录持久化，服务重启不丢失锁定状态
- 锁定粒度为手机号级别，不影响其他用户
- 3次错误触发10分钟锁定，自动过期无需手动解锁

**Alternatives considered**:
- Redis 计数器：性能更优但引入额外依赖，初期规模不需要
- 内存存储：服务重启后锁定状态丢失，安全性不足
- IP 级锁定：NAT 环境下影响多用户，粒度过粗

## 5. 验证码发送频率限制

**Decision**: 同一手机号60秒内仅允许发送1次验证码，同一手机号每日最多发送10次

**Rationale**:
- 60秒限制防止接口被刷（与前端倒计时同步）
- 每日10次上限防止短信轰炸，保护运营成本
- 限制在服务端强制执行，不依赖前端

**Alternatives considered**:
- 仅前端倒计时：可绕过，不安全
- 无每日上限：短信轰炸风险高，成本不可控

## 6. HTTPS 与传输安全

**Decision**: 生产环境强制 HTTPS，验证码和 Token 全程加密传输，HSTS 头启用

**Rationale**: 验证码和 Token 为敏感凭证，HTTP 明文传输可被中间人截获，必须加密

**Alternatives considered**:
- 自签名证书：浏览器警告，用户信任度低
- 仅登录接口 HTTPS：混合内容问题，Cookie/Token 可能通过 HTTP 泄露

## 7. 前端 Token 存储策略

**Decision**:
- "记住我"勾选：JWT 存储于 localStorage，过期时间30天
- "记住我"未勾选：JWT 存储于 sessionStorage，过期时间2小时，关闭浏览器自动清除

**Rationale**: localStorage 持久化存储实现跨会话免登录；sessionStorage 会话级存储，关闭标签页即清除，符合 spec 中"关闭应用后失效"的需求

**Alternatives considered**:
- Cookie 存储：需处理 CSRF 防护，前后端分离架构下不推荐
- 全部 localStorage：未勾选"记住我"时无法实现关闭浏览器即失效
- Memory-only 存储：页面刷新后丢失，用户体验差

## 8. 短信服务商集成

**Decision**: 通过抽象 SMS Provider 接口对接第三方短信服务，初期采用阿里云短信服务

**Rationale**: 抽象接口便于后续切换服务商；阿里云短信服务国内到达率高、API 成熟、有发送回执

**Alternatives considered**:
- 腾讯云短信：同等可选，初期任选其一
- 自建短信网关：运维成本极高，不推荐
- 邮件验证码：用户体验差，国内手机号登录为主流
