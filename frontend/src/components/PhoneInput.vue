<template>
  <div class="phone-input">
    <input
      v-model="phone"
      type="tel"
      maxlength="11"
      placeholder="请输入手机号"
      @input="onInput"
    />
    <span v-if="error" class="error">{{ error }}</span>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { isValidPhone } from '../utils/validators'

const emit = defineEmits(['update:phone', 'valid'])
const phone = ref('')
const error = ref('')

function onInput() {
  phone.value = phone.value.replace(/\D/g, '').slice(0, 11)
  error.value = ''

  if (phone.value.length === 11) {
    if (!isValidPhone(phone.value)) {
      error.value = '请输入正确的手机号'
      emit('valid', false)
    } else {
      emit('valid', true)
    }
  } else {
    emit('valid', false)
  }

  emit('update:phone', phone.value)
}
</script>

<style scoped>
.phone-input input {
  width: 100%;
  padding: 10px;
  font-size: 16px;
  border: 1px solid #ddd;
  border-radius: 4px;
}
.error {
  color: #e74c3c;
  font-size: 12px;
  margin-top: 4px;
}
</style>
