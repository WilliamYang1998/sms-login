# Data Model: 手机号+验证码登录

**Feature**: 001-sms-login | **Date**: 2026-05-08

## Entity Relationship

```text
┌──────────────┐       ┌──────────────────┐       ┌──────────────────┐
│    users      │       │  verification_codes│      │  login_attempts   │
│──────────────│       │──────────────────│       │──────────────────│
│ id (PK)      │◄──┐   │ id (PK)          │       │ id (PK)          │
│ phone        │   └───│ phone (FK)       │       │ phone            │
│ nickname     │       │ code_hash        │       │ error_count      │
│ status       │       │ expires_at       │       │ locked_until     │
│ created_at   │       │ used_at          │       │ last_attempt_at  │
│ updated_at   │       │ created_at       │       │ created_at       │
└──────────────┘       └──────────────────┘       │ updated_at       │
                                                  └──────────────────┘
```

## Tables

### users — 用户表

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | BIGINT UNSIGNED | PK, AUTO_INCREMENT | 用户ID |
| phone | VARCHAR(20) | UNIQUE, NOT NULL, INDEX | 手机号（含国际区号，如 +8613800138000） |
| nickname | VARCHAR(50) | NULL | 用户昵称（可选，首次登录后设置） |
| status | TINYINT | NOT NULL, DEFAULT 1 | 状态：1=正常, 0=禁用 |
| created_at | DATETIME | NOT NULL, DEFAULT CURRENT_TIMESTAMP | 创建时间 |
| updated_at | DATETIME | NOT NULL, DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP | 更新时间 |

**Notes**:
- `phone` 字段存储含国际区号的完整号码，支持未来扩展其他国家手机号
- 用户首次验证码登录时自动创建记录（自动注册机制）

### verification_codes — 验证码表

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | BIGINT UNSIGNED | PK, AUTO_INCREMENT | 记录ID |
| phone | VARCHAR(20) | NOT NULL, INDEX | 关联手机号 |
| code_hash | VARCHAR(255) | NOT NULL | bcrypt 哈希后的验证码 |
| expires_at | DATETIME | NOT NULL, INDEX | 过期时间（创建时间+5分钟） |
| used_at | DATETIME | NULL | 使用时间，NULL 表示未使用 |
| created_at | DATETIME | NOT NULL, DEFAULT CURRENT_TIMESTAMP | 创建时间 |

**Notes**:
- `code_hash` 存储 bcrypt 哈希值，不存储验证码明文
- 每次发送新验证码时，旧验证码通过 `used_at` 标记或让其自然过期（校验时取最新未过期且未使用的记录）
- `expires_at` 索引用于清理过期记录

### login_attempts — 登录尝试记录表

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | BIGINT UNSIGNED | PK, AUTO_INCREMENT | 记录ID |
| phone | VARCHAR(20) | UNIQUE, NOT NULL | 关联手机号 |
| error_count | TINYINT UNSIGNED | NOT NULL, DEFAULT 0 | 连续错误次数 |
| locked_until | DATETIME | NULL | 锁定截止时间，NULL 表示未锁定 |
| last_attempt_at | DATETIME | NOT NULL | 最后一次尝试时间 |
| created_at | DATETIME | NOT NULL, DEFAULT CURRENT_TIMESTAMP | 创建时间 |
| updated_at | DATETIME | NOT NULL, DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP | 更新时间 |

**Notes**:
- `phone` 为 UNIQUE，每个手机号只有一条记录
- `error_count` 在成功登录后清零
- `locked_until` 由 `error_count >= 3` 触发，设为当前时间+10分钟
- 锁定期满后，`error_count` 清零、`locked_until` 置 NULL

## Validation Rules

| Entity | Field | Rule | Source |
|--------|-------|------|--------|
| users | phone | 11位数字（中国区号 +86 前缀可选） | FR-001 |
| verification_codes | code_hash | bcrypt 哈希，6位原始数字验证码 | FR-002 |
| verification_codes | expires_at | created_at + 5分钟 | FR-003 |
| login_attempts | error_count | 范围 0-3，达到3时触发锁定 | FR-009 |
| login_attempts | locked_until | error_count=3 时设为当前时间+10分钟 | FR-009 |

## State Transitions

### 验证码状态

```text
[创建] → 未使用(used_at=NULL, 未过期) → 已使用(used_at=now) 
                                    → 已过期(expires_at < now)
```

### 登录锁定状态

```text
[新用户] → error_count=0, locked_until=NULL
    │
    ├─ 验证码错误 → error_count++ (1→2→3)
    │                                    │
    │                                    └─ error_count=3 → locked_until=now+10min
    │                                                          │
    │                                                          └─ 锁定期满 → error_count=0, locked_until=NULL
    │
    └─ 验证码正确 → error_count=0, locked_until=NULL (登录成功)
```
