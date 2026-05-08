<template>
  <div class="code-input">
    <input
      v-model="code"
      type="tel"
      maxlength="6"
      placeholder="请输入验证码"
      @input="onInput"
    />
  </div>
</template>

<script setup>
import { ref } from 'vue'

const emit = defineEmits(['update:code', 'valid'])
const code = ref('')

function onInput() {
  code.value = code.value.replace(/\D/g, '').slice(0, 6)
  emit('update:code', code.value)
  emit('valid', code.value.length === 6)
}
</script>

<style scoped>
.code-input input {
  width: 100%;
  padding: 10px;
  font-size: 16px;
  letter-spacing: 4px;
  border: 1px solid #ddd;
  border-radius: 4px;
}
</style>
