<template>
  <view class="container">
    <view class="header">
      <text class="title">加入家庭</text>
      <text class="subtitle">输入家人分享的邀请码，即可加入家庭</text>
    </view>

    <view class="form">
      <view class="form-item">
        <text class="label">邀请码</text>
        <input
          class="input code-input"
          type="text"
          v-model="inviteCode"
          placeholder="请输入6位邀请码"
          maxlength="6"
        />
      </view>

      <view class="form-item">
        <text class="label">您的昵称</text>
        <input
          class="input"
          type="text"
          v-model="nickName"
          placeholder="家人如何称呼您"
          maxlength="10"
        />
      </view>
    </view>

    <button class="join-btn" @click="handleJoin" :disabled="!canJoin">
      加入家庭
    </button>

    <view class="divider">
      <text class="divider-text">还没有家庭？</text>
    </view>

    <button class="create-btn" @click="goToCreate">
      创建新家庭
    </button>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useUserStore } from '@/store/user'

const userStore = useUserStore()

const inviteCode = ref('')
const nickName = ref(userStore.userInfo?.nickName || '')

const canJoin = computed(() => {
  return inviteCode.value.trim().length === 6
})

async function handleJoin() {
  if (!canJoin.value) return

  uni.showLoading({ title: '加入中...' })

  // 更新用户昵称
  if (nickName.value && nickName.value !== userStore.userInfo?.nickName) {
    await userStore.updateProfile({ nickName: nickName.value })
  }

  // 加入家庭
  const result = await userStore.joinFamily(inviteCode.value.trim().toUpperCase())

  uni.hideLoading()

  if (result.success) {
    uni.showToast({ title: '加入成功', icon: 'success' })
    setTimeout(() => {
      uni.switchTab({ url: '/pages/index/index' })
    }, 1500)
  } else {
    uni.showToast({ title: result.error || '加入失败', icon: 'none' })
  }
}

function goToCreate() {
  uni.navigateTo({ url: '/pages/family/create' })
}
</script>

<style lang="scss" scoped>
.container {
  padding: 16px;
  min-height: 100vh;
  background-color: #F7F8FA;
}

.header {
  margin-bottom: 30px;
  text-align: center;
  padding-top: 40px;

  .title {
    display: block;
    font-size: 24px;
    font-weight: bold;
    color: #222;
    margin-bottom: 8px;
  }

  .subtitle {
    font-size: 14px;
    color: #999;
  }
}

.form {
  background-color: #FFFFFF;
  border-radius: 16px;
  padding: 0 16px;
  margin-bottom: 30px;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.06);

  .form-item {
    padding: 16px 0;
    border-bottom: 1px solid #F0F0F0;

    &:last-child {
      border-bottom: none;
    }

    .label {
      display: block;
      font-size: 14px;
      color: #555;
      margin-bottom: 10px;
    }

    .input {
      width: 100%;
      height: 48px;
      background-color: #F7F8FA;
      border-radius: 24px;
      padding: 0 16px;
      font-size: 16px;
    }

    .code-input {
      text-align: center;
      letter-spacing: 8px;
      font-size: 20px;
      font-weight: bold;
    }
  }
}

.join-btn {
  width: 100%;
  height: 52px;
  background: linear-gradient(135deg, #D4627A, #F08C55);
  color: #FFFFFF;
  border-radius: 24px;
  font-size: 17px;
  font-weight: 500;

  &[disabled] {
    background-color: #FFB84D;
    color: rgba(255, 255, 255, 0.6);
  }
}

.divider {
  margin: 30px 0;
  text-align: center;

  .divider-text {
    font-size: 14px;
    color: #999;
  }
}

.create-btn {
  width: 100%;
  height: 52px;
  background-color: #FFFFFF;
  color: #F08C55;
  border: 1.5px solid #F08C55;
  border-radius: 24px;
  font-size: 17px;
  font-weight: 500;
}
</style>
