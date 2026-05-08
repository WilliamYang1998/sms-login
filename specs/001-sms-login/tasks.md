# Tasks: 手机号+验证码登录

**Input**: Design documents from `/specs/001-sms-login/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: 项目初始化和基础结构搭建

- [x] T001 Create backend project structure with Express.js in backend/package.json, backend/src/config/, backend/src/models/, backend/src/services/, backend/src/routes/, backend/src/middleware/, backend/src/utils/
- [x] T002 [P] Create frontend project structure with Vue3 + Vite in frontend/package.json, frontend/src/views/, frontend/src/components/, frontend/src/services/, frontend/src/stores/, frontend/src/router/, frontend/src/utils/
- [x] T003 [P] Configure backend ESLint + Prettier in backend/.eslintrc.js and backend/.prettierrc
- [x] T004 [P] Configure frontend ESLint + Prettier in frontend/.eslintrc.js and frontend/.prettierrc

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: 所有用户故事依赖的核心基础设施，必须在任何用户故事开始前完成

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T005 Create MySQL database schema with migration framework in backend/src/config/database.js, configure mysql2 connection pool with environment variables (DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME)
- [x] T006 Create users table migration in backend/src/migrations/001_create_users.js per data-model.md (id, phone UNIQUE, nickname, status, created_at, updated_at)
- [x] T007 [P] Create verification_codes table migration in backend/src/migrations/002_create_verification_codes.js per data-model.md (id, phone, code_hash, expires_at, used_at, created_at)
- [x] T008 [P] Create login_attempts table migration in backend/src/migrations/003_create_login_attempts.js per data-model.md (id, phone UNIQUE, error_count, locked_until, last_attempt_at, created_at, updated_at)
- [x] T009 [P] Create environment configuration module in backend/src/config/index.js, load from .env: JWT_SECRET, JWT_EXPIRE_REMEMBER, JWT_EXPIRE_SESSION, SMS_PROVIDER, SMS_ACCESS_KEY, SMS_ACCESS_SECRET, SMS_SIGN_NAME, SMS_TEMPLATE_CODE
- [x] T010 [P] Create Express app entry point in backend/src/app.js with JSON body parser, CORS, error handling middleware, and route mounting
- [x] T011 [P] Create Vue3 app entry point in frontend/src/main.js with Pinia store, Vue Router, and axios instance
- [x] T012 [P] Create axios instance with base URL and interceptors in frontend/src/services/http.js, configure Authorization header injection and 401 response handling
- [x] T013 [P] Create phone validator utility in frontend/src/utils/validators.js, validate 11-digit Chinese mobile number format

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - 手机号验证码登录 (Priority: P1) 🎯 MVP

**Goal**: 用户可以通过输入手机号、接收短信验证码、输入验证码完成登录

**Independent Test**: 输入有效手机号 → 获取验证码 → 输入正确验证码 → 成功进入系统

### Implementation for User Story 1

- [x] T014 [P] [US1] Create User model in backend/src/models/user.js with fields per data-model.md, include auto-create on first login logic
- [x] T015 [P] [US1] Create VerificationCode model in backend/src/models/verification-code.js with fields per data-model.md, include bcrypt hash for code_hash
- [x] T016 [P] [US1] Create LoginAttempt model in backend/src/models/login-attempt.js with fields per data-model.md, include lock check and increment methods
- [x] T017 [P] [US1] Create SMS provider abstraction in backend/src/services/sms-provider.js, define send() interface, implement Aliyun provider in backend/src/services/sms-aliyun-provider.js
- [x] T018 [US1] Implement VerificationCodeService in backend/src/services/verification-code.js: generate 6-digit code, bcrypt hash before storage, save to verification_codes table, invalidate previous unused codes, enforce 60s cooldown and daily 10-request limit (depends on T015, T017)
- [x] T019 [US1] Implement AuthService in backend/src/services/auth.js: verify code via bcrypt compare, check/record login attempts (including lock status check for send-code), lock account after 3 failures, generate JWT with remember_me expiry, auto-create user on first login (depends on T014, T015, T016, T018)
- [x] T020 [US1] Implement POST /api/auth/send-code route in backend/src/routes/auth.js per contracts/send-code.md, call VerificationCodeService, check login_attempts lock status and return 423 if locked, handle 400/429/423 error codes (depends on T018, T016)
- [x] T021 [US1] Implement POST /api/auth/login route in backend/src/routes/auth.js per contracts/verify-login.md, call AuthService, return JWT token and user info with masked phone (depends on T019)
- [x] T022 [US1] Create auth route module in backend/src/routes/auth.js, mount send-code and login routes on Express app (depends on T020, T021)
- [x] T023 [P] [US1] Create PhoneInput component in frontend/src/components/PhoneInput.vue: 11-digit input with format validation, emit phone value
- [x] T024 [P] [US1] Create CodeInput component in frontend/src/components/CodeInput.vue: 6-digit input with auto-focus, emit code value
- [x] T025 [US1] Create auth API service in frontend/src/services/auth.js: sendCode(phone), login(phone, code, remember_me), logout() using http.js instance (depends on T012)
- [x] T026 [US1] Create auth Pinia store in frontend/src/stores/auth.js: token state, user state, login/logout actions, isAuthenticated getter, persist token to localStorage/sessionStorage (depends on T025)
- [x] T027 [US1] Create Login view in frontend/src/views/Login.vue: integrate PhoneInput, CodeInput, send-code button with 60s countdown (disable button during countdown), login button, differentiate 40101 (验证码错误) and 40102 (验证码过期) error messages, display error messages per contracts/ error codes (depends on T023, T024, T025, T026)
- [x] T028 [US1] Create Vue Router config in frontend/src/router/index.js: login route, route guard checking isAuthenticated from auth store, redirect to login on 401 (depends on T026)

**Checkpoint**: At this point, User Story 1 should be fully functional - user can login with phone + SMS code

---

## Phase 4: User Story 2 - 记住登录状态 (Priority: P2)

**Goal**: 用户勾选"记住我"后30天内免登录，未勾选则关闭浏览器后需重新登录

**Independent Test**: 勾选"记住我"登录 → 关闭浏览器 → 重新打开无需登录；未勾选 → 需重新登录

### Implementation for User Story 2

- [x] T029 [P] [US2] Create RememberMe component in frontend/src/components/RememberMe.vue: checkbox with label, emit remember_me boolean value
- [x] T030 [US2] Update auth Pinia store in frontend/src/stores/auth.js: on login, store token in localStorage if remember_me=true, sessionStorage if false; on logout, clear both; on app init, check localStorage first then sessionStorage (depends on T026)
- [x] T031 [US2] Update Login view in frontend/src/views/Login.vue: integrate RememberMe component, pass remember_me to login API call (depends on T027, T029)
- [x] T032 [US2] Implement POST /api/auth/logout route in backend/src/routes/auth.js per contracts/logout.md: validate JWT from Authorization header, return 200 (depends on T022)
- [x] T033 [US2] Create JWT auth middleware in backend/src/middleware/auth.js: extract Bearer token from Authorization header, verify JWT signature and expiry, attach decoded payload to request object (depends on T009)
- [x] T034 [US2] Implement logout action in frontend/src/services/auth.js: call POST /api/auth/logout with Authorization header, trigger store logout (depends on T025, T032)

**Checkpoint**: At this point, User Stories 1 AND 2 should both work - remember me and logout function correctly

---

## Phase 5: User Story 3 - 登录错误锁定 (Priority: P2)

**Goal**: 连续3次验证码错误后锁定该手机号10分钟，防止暴力破解

**Independent Test**: 连续3次输入错误验证码 → 系统锁定10分钟 → 锁定期间无法操作 → 10分钟后自动解锁

### Implementation for User Story 3

- [x] T035 [US3] Update AuthService in backend/src/services/auth.js: add lock checking before verification (locked_until > now → reject with 423), on code error increment error_count (reset to 0 on success), when error_count >= 3 set locked_until = now + 10min, auto-clear on lock expiry (depends on T019)
- [x] T036 [US3] Update send-code route handler in backend/src/routes/auth.js: add integration test for lock check on send-code (lock check already implemented in T020), verify 423 response with locked_until and retry_after when locked (depends on T020, T035)
- [x] T037 [US3] Update Login view in frontend/src/views/Login.vue: handle 423 response, display lock countdown timer, disable send-code and login buttons during lock period (depends on T027)
- [x] T038 [US3] Add remaining attempts display in frontend/src/views/Login.vue: on 40101 response show "剩余尝试次数: X", on 42301 response show lock timer with auto-refresh (depends on T037)

**Checkpoint**: All user stories should now be independently functional - lock mechanism works correctly

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: 跨用户故事的改进和安全加固

- [x] T039 [P] Add HTTPS enforcement middleware in backend/src/middleware/https-redirect.js for production environment
- [x] T040 [P] Add request rate limiting middleware in backend/src/middleware/rate-limiter.js using express-rate-limit, apply per-IP limits on auth routes
- [x] T041 [P] Add structured error response handler in backend/src/middleware/error-handler.js, ensure all errors follow {code, message, data} format per contracts
- [x] T042 [P] Add input sanitization to all auth routes in backend/src/routes/auth.js: trim phone whitespace, validate code is exactly 6 digits
- [x] T043 Create database migration runner script in backend/package.json: "db:migrate" command to run migrations sequentially
- [x] T044 [P] Create .env.example files in backend/.env.example and frontend/.env.example documenting all required environment variables per quickstart.md
- [x] T045 Run quickstart.md validation: verify backend and frontend can start, verify database migration runs, verify send-code and login endpoints respond correctly

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3-5)**: All depend on Foundational phase completion
  - US1 (Phase 3) can start after Foundational
  - US2 (Phase 4) can start after Foundational, but updates files from US1 (T026, T027) — recommend US1 first
  - US3 (Phase 5) can start after US1, as it updates AuthService and Login view from US1
- **Polish (Phase 6)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P2)**: Extends US1 components (auth store, Login view) - recommend completing US1 first
- **User Story 3 (P2)**: Extends US1 components (AuthService, Login view) - recommend completing US1 first

### Within Each User Story

- Models before services
- Services before routes
- Core implementation before UI integration
- Story complete before moving to next priority

### Parallel Opportunities

- T003 + T004: Backend and frontend linting config (different files)
- T007 + T008: Both migration files (different files)
- T009 + T010 + T011 + T012 + T013: Config, app entry, axios, validators (different files)
- T014 + T015 + T016: All three models (different files)
- T017: SMS provider (independent of models)
- T023 + T024: PhoneInput and CodeInput components (different files)
- T029: RememberMe component (independent)
- T039 + T040 + T041 + T042 + T044: All Polish tasks (different files)

---

## Parallel Example: User Story 1

```bash
# Phase 2 - Launch all independent foundational tasks together:
Task T005: "Create MySQL database config"
Task T007: "Create verification_codes migration"  # [P]
Task T008: "Create login_attempts migration"       # [P]
Task T009: "Create environment config module"      # [P]
Task T010: "Create Express app entry point"        # [P]
Task T011: "Create Vue3 app entry point"           # [P]
Task T012: "Create axios instance"                 # [P]
Task T013: "Create phone validator utility"        # [P]

# Phase 3 - Launch models together, then services:
Task T014: "Create User model"          # [P]
Task T015: "Create VerificationCode model"  # [P]
Task T016: "Create LoginAttempt model"  # [P]
Task T017: "Create SMS provider"        # [P]
# Then sequentially: T018 → T019 → T020/T021 → T022

# Phase 3 - Launch frontend components together:
Task T023: "Create PhoneInput component"  # [P]
Task T024: "Create CodeInput component"   # [P]
# Then: T025 → T026 → T027 → T028
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL - blocks all stories)
3. Complete Phase 3: User Story 1
4. **STOP and VALIDATE**: Test User Story 1 independently (send code → login → enter system)
5. Deploy/demo if ready

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 → Test independently → Deploy/Demo (MVP!)
3. Add User Story 2 → Test remember me and logout → Deploy/Demo
4. Add User Story 3 → Test lock mechanism → Deploy/Demo
5. Each story adds value without breaking previous stories

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together
2. Once Foundational is done:
   - Developer A: Backend US1 (T014-T022)
   - Developer B: Frontend US1 (T023-T028)
3. US1 complete → Developer A continues US3 (backend), Developer B continues US2 (frontend)

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Avoid: vague tasks, same file conflicts, cross-story dependencies that break independence
