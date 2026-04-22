<template>
  <view class="container">
    <view class="header">
      <text class="title">创建您的家庭</text>
      <text class="subtitle">创建家庭后，可以邀请家人一起管理菜单</text>
    </view>

    <view class="form">
      <view class="form-item">
        <text class="label">家庭名称</text>
        <input
          class="input"
          type="text"
          v-model="familyName"
          placeholder="例如：幸福之家"
          maxlength="20"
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

    <button class="create-btn" @click="handleCreate" :disabled="!canCreate">
      创建家庭
    </button>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useUserStore } from '@/store/user'

const userStore = useUserStore()

const familyName = ref('')
const nickName = ref(userStore.userInfo?.nickName || '')

const canCreate = computed(() => {
  return familyName.value.trim().length >= 2
})

async function handleCreate() {
  if (!canCreate.value) return

  // 检查是否已登录
  if (!userStore.userInfo) {
    uni.showToast({ title: '请先登录', icon: 'none' })
    return
  }

  uni.showLoading({ title: '创建中...' })

  try {
    // 更新用户昵称
    if (nickName.value && nickName.value !== userStore.userInfo?.nickName) {
      await userStore.updateProfile({ nickName: nickName.value })
    }

    // 创建家庭
    const familyId = await userStore.createFamily(familyName.value.trim())

    uni.hideLoading()

    if (familyId) {
      uni.showToast({ title: '创建成功', icon: 'success' })
      setTimeout(() => {
        uni.switchTab({ url: '/pages/index/index' })
      }, 1500)
    } else {
      uni.showModal({
        title: '创建失败',
        content: '请确保已创建 Families 数据库集合并设置权限为"所有用户可读可写"',
        showCancel: false
      })
    }
  } catch (error: any) {
    uni.hideLoading()
    console.error('创建家庭错误:', error)
    uni.showModal({
      title: '创建失败',
      content: error.errMsg || error.message || '未知错误',
      showCancel: false
    })
  }
}
</script>

<style lang="scss" scoped>
.container {
  padding: 20px;
  min-height: 100vh;
  background-color: #F8F8F8;
}

.header {
  margin-bottom: 30px;
  text-align: center;
  padding-top: 40px;

  .title {
    display: block;
    font-size: 24px;
    font-weight: bold;
    color: #333333;
    margin-bottom: 8px;
  }

  .subtitle {
    font-size: 14px;
    color: #999999;
  }
}

.form {
  background-color: #FFFFFF;
  border-radius: 12px;
  padding: 0 16px;
  margin-bottom: 30px;

  .form-item {
    padding: 16px 0;
    border-bottom: 1px solid #F0F0F0;

    &:last-child {
      border-bottom: none;
    }

    .label {
      display: block;
      font-size: 14px;
      color: #666666;
      margin-bottom: 10px;
    }

    .input {
      width: 100%;
      height: 44px;
      background-color: #F5F5F5;
      border-radius: 8px;
      padding: 0 16px;
      font-size: 16px;
    }
  }
}

.create-btn {
  width: 100%;
  height: 50px;
  background-color: #FF8C00;
  color: #FFFFFF;
  border-radius: 12px;
  font-size: 17px;
  font-weight: 500;

  &[disabled] {
    background-color: #FFB84D;
    color: rgba(255, 255, 255, 0.6);
  }
}
</style>
