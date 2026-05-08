# API Contract: 退出登录

**Endpoint**: `POST /api/auth/logout`

**Description**: 退出登录，清除服务端记录的登录状态

## Request

Headers:

```
Authorization: Bearer <token>
```

无请求体。

## Response

### 200 OK — 退出成功

```json
{
  "code": 0,
  "message": "退出成功"
}
```

### 401 Unauthorized — 未登录或 Token 无效

```json
{
  "code": 40100,
  "message": "未登录或登录已过期"
}
```

## Behavior

1. 前端收到200响应后，删除 localStorage / sessionStorage 中的 Token
2. 跳转到登录页面
3. 服务端验证 Token 有效性（不强制，即使 Token 已过期也返回200）

## Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| 40100 | 401 | 未登录或登录已过期 |

## Security

- 请求必须通过 HTTPS 传输
- 需要 Authorization Header 携带有效 Token
