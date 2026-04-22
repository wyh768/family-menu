<template>
  <view class="spinner-container" v-if="visible">
    <view class="spinner"></view>
    <text class="spinner-text" v-if="text">{{ text }}</text>
  </view>
</template>

<script setup lang="ts">
defineProps<{
  visible?: boolean
  text?: string
}>()
</script>

<style lang="scss" scoped>
.spinner-container {
  padding: 40px 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
}

.spinner {
  width: 32px;
  height: 32px;
  border: 3px solid #F0F0F0;
  border-top-color: #FF8C00;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

.spinner-text {
  font-size: 14px;
  color: #999999;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}
</style>