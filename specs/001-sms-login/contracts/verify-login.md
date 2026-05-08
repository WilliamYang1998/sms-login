# API Contract: 验证码登录

**Endpoint**: `POST /api/auth/login`

**Description**: 使用手机号和验证码进行登录，支持"记住我"选项

## Request

```json
{
  "phone": "13800138000",
  "code": "123456",
  "remember_me": true
}
```

| Field | Type | Required | Validation | Description |
|-------|------|----------|------------|-------------|
| phone | string | Yes | 11位数字 | 中国大陆手机号 |
| code | string | Yes | 6位数字 | 短信验证码 |
| remember_me | boolean | No | 默认 false | 是否记住登录状态（30天） |

## Response

### 200 OK — 登录成功

```json
{
  "code": 0,
  "message": "登录成功",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "token_type": "Bearer",
    "expires_in": 2592000,
    "user": {
      "id": 1,
      "phone": "138****8000",
      "nickname": "用户1",
      "status": 1
    }
  }
}
```

| Field | Type | Description |
|-------|------|-------------|
| code | number | 业务状态码，0=成功 |
| message | string | 提示信息 |
| data.token | string | JWT Token |
| data.token_type | string | Token 类型，固定 "Bearer" |
| data.expires_in | number | Token 有效时长（秒）：30天(2592000) 或 2小时(7200) |
| data.user.id | number | 用户ID |
| data.user.phone | string | 脱敏手机号（中间4位掩码） |
| data.user.nickname | string | 用户昵称 |
| data.user.status | number | 用户状态 |

### 400 Bad Request — 参数错误

```json
{
  "code": 40001,
  "message": "手机号格式不正确"
}
```

```json
{
  "code": 40002,
  "message": "验证码格式不正确"
}
```

### 401 Unauthorized — 验证码错误

```json
{
  "code": 40101,
  "message": "验证码错误，请重新输入",
  "data": {
    "attempts_remaining": 1
  }
}
```

```json
{
  "code": 40102,
  "message": "验证码已过期，请重新获取"
}
```

### 423 Locked — 账号锁定

```json
{
  "code": 42301,
  "message": "登录已锁定，请10分钟后重试",
  "data": {
    "locked_until": "2026-05-08T15:30:00Z",
    "retry_after": 540
  }
}
```

## Token Payload (JWT)

```json
{
  "sub": "1",
  "phone": "13800138000",
  "remember_me": true,
  "iat": 1746700800,
  "exp": 1749292800
}
```

| Field | Description |
|-------|-------------|
| sub | 用户ID |
| phone | 用户手机号 |
| remember_me | 是否记住登录 |
| iat | 签发时间 |
| exp | 过期时间（remember_me=true: 30天, false: 2小时） |

## Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| 40001 | 400 | 手机号格式不正确 |
| 40002 | 400 | 验证码格式不正确 |
| 40101 | 401 | 验证码错误 |
| 40102 | 401 | 验证码已过期 |
| 42301 | 423 | 手机号被锁定 |

## Security

- 请求必须通过 HTTPS 传输
- 验证码校验使用 bcrypt 比对，不查询明文
- 连续3次验证码错误触发10分钟锁定
- Token 使用 HMAC-SHA256 签名，密钥由服务端配置
- 响应中手机号脱敏处理（中间4位掩码）
