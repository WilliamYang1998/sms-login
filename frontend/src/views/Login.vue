<template>
  <div class="login-page">
    <h1>登录</h1>

    <div class="form">
      <PhoneInput v-model:phone="phone" @valid="phoneValid = $event" />

      <div class="code-row">
        <CodeInput v-model:code="code" @valid="codeValid = $event" />
        <button
          :disabled="!phoneValid || cooldown > 0 || sending || lockCountdown > 0"
          @click="handleSendCode"
        >
          {{ sendButtonText }}
        </button>
      </div>

      <RememberMe v-model="rememberMe" />

      <p v-if="lockCountdown > 0" class="lock-warning">
        账号锁定中，剩余 {{ Math.ceil(lockCountdown / 60) }} 分 {{ lockCountdown % 60 }} 秒
      </p>

      <button
        class="login-btn"
        :disabled="!phoneValid || !codeValid || loading || lockCountdown > 0"
        @click="handleLogin"
      >
        {{ loading ? '登录中...' : '登录' }}
      </button>

      <p v-if="errorMsg" class="error">{{ errorMsg }}</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import PhoneInput from '../components/PhoneInput.vue'
import CodeInput from '../components/CodeInput.vue'
import RememberMe from '../components/RememberMe.vue'
import { useAuthStore } from '../stores/auth'
import { sendCode } from '../services/auth'

const router = useRouter()
const authStore = useAuthStore()

const phone = ref('')
const code = ref('')
const rememberMe = ref(false)
const phoneValid = ref(false)
const codeValid = ref(false)
const loading = ref(false)
const sending = ref(false)
const cooldown = ref(0)
const lockCountdown = ref(0)
const errorMsg = ref('')

let timer = null
let lockTimer = null

const sendButtonText = computed(() => {
  if (sending.value) return '发送中...'
  if (cooldown.value > 0) return `${cooldown.value}s`
  return '获取验证码'
})

async function handleSendCode() {
  errorMsg.value = ''
  sending.value = true

  try {
    const res = await sendCode(phone.value)
    if (res.data.code === 0) {
      startCooldown(60)
    }
  } catch (err) {
    const data = err.response?.data
    if (data) {
      switch (data.code) {
        case 40001:
          errorMsg.value = '手机号格式不正确'
          break
        case 42901:
          errorMsg.value = `请求过于频繁，请${data.data?.retry_after || 60}秒后重试`
          break
        case 42902:
          errorMsg.value = '今日发送次数已达上限'
          break
        case 42301:
          errorMsg.value = `登录已锁定，请${Math.ceil((data.data?.retry_after || 600) / 60)}分钟后重试`
          startLockCountdown(data.data?.retry_after || 600)
          break
        case 50001:
          errorMsg.value = '验证码发送失败，请稍后重试'
          break
        default:
          errorMsg.value = data.message || '发送失败'
      }
    } else {
      errorMsg.value = '网络异常，请稍后重试'
    }
  } finally {
    sending.value = false
  }
}

function startCooldown(seconds) {
  cooldown.value = seconds
  timer = setInterval(() => {
    cooldown.value--
    if (cooldown.value <= 0) {
      clearInterval(timer)
      timer = null
    }
  }, 1000)
}

function startLockCountdown(retryAfter) {
  if (lockTimer) clearInterval(lockTimer)
  lockCountdown.value = retryAfter
  lockTimer = setInterval(() => {
    lockCountdown.value--
    if (lockCountdown.value <= 0) {
      clearInterval(lockTimer)
      lockTimer = null
      lockCountdown.value = 0
    }
  }, 1000)
}

onUnmounted(() => {
  if (timer) clearInterval(timer)
  if (lockTimer) clearInterval(lockTimer)
})

async function handleLogin() {
  errorMsg.value = ''
  loading.value = true

  try {
    const result = await authStore.login(phone.value, code.value, rememberMe.value)
    if (result.code === 0) {
      router.push('/')
    }
  } catch (err) {
    const data = err.response?.data
    if (data) {
      switch (data.code) {
        case 40001:
          errorMsg.value = '手机号格式不正确'
          break
        case 40002:
          errorMsg.value = '验证码格式不正确'
          break
        case 40101:
          errorMsg.value = `验证码错误，请重新输入（剩余${data.data?.attempts_remaining || '?'}次）`
          break
        case 40102:
          errorMsg.value = '验证码已过期，请重新获取'
          break
        case 42301:
          errorMsg.value = `登录已锁定，请${Math.ceil((data.data?.retry_after || 600) / 60)}分钟后重试`
          startLockCountdown(data.data?.retry_after || 600)
          break
        default:
          errorMsg.value = data.message || '登录失败'
      }
    } else {
      errorMsg.value = '网络异常，请稍后重试'
    }
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page {
  max-width: 400px;
  margin: 80px auto;
  padding: 20px;
}
h1 {
  text-align: center;
  margin-bottom: 30px;
}
.code-row {
  display: flex;
  gap: 10px;
  margin: 10px 0;
}
.code-row > div {
  flex: 1;
}
button {
  padding: 10px 16px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  background: #1890ff;
  color: white;
  white-space: nowrap;
}
button:disabled {
  background: #ccc;
  cursor: not-allowed;
}
.login-btn {
  width: 100%;
  margin-top: 16px;
  padding: 12px;
  font-size: 16px;
}
.error {
  color: #e74c3c;
  text-align: center;
  margin-top: 12px;
  font-size: 14px;
}
.lock-warning {
  color: #e67e22;
  text-align: center;
  font-size: 14px;
  margin: 8px 0;
  font-weight: 500;
}
</style>
