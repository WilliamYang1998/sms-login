# API Contract: 发送验证码

**Endpoint**: `POST /api/auth/send-code`

**Description**: 向指定手机号发送6位数字短信验证码

## Request

```json
{
  "phone": "13800138000"
}
```

| Field | Type | Required | Validation | Description |
|-------|------|----------|------------|-------------|
| phone | string | Yes | 11位数字 | 中国大陆手机号 |

## Response

### 200 OK — 发送成功

```json
{
  "code": 0,
  "message": "验证码发送成功",
  "data": {
    "expires_in": 300,
    "cooldown": 60
  }
}
```

| Field | Type | Description |
|-------|------|-------------|
| code | number | 业务状态码，0=成功 |
| message | string | 提示信息 |
| data.expires_in | number | 验证码有效时长（秒） |
| data.cooldown | number | 下次可发送倒计时（秒） |

### 400 Bad Request — 参数错误

```json
{
  "code": 40001,
  "message": "手机号格式不正确"
}
```

### 429 Too Many Requests — 频率限制

```json
{
  "code": 42901,
  "message": "请求过于频繁，请60秒后重试",
  "data": {
    "retry_after": 45
  }
}
```

```json
{
  "code": 42902,
  "message": "今日发送次数已达上限",
  "data": {
    "daily_limit": 10
  }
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

## Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| 40001 | 400 | 手机号格式不正确 |
| 42901 | 429 | 60秒内重复发送 |
| 42902 | 429 | 每日发送次数达上限 |
| 42301 | 423 | 手机号被锁定 |
| 50001 | 500 | 短信发送失败 |

## Security

- 请求必须通过 HTTPS 传输
- 服务端校验60秒冷却期和每日10次上限
- 验证码以 bcrypt 哈希存储，不落库明文
