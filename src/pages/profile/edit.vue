<template>
  <view class="container">
    <view class="section">
      <text class="section-title">修改头像</text>
      <view class="avatar-area" @click="chooseAvatar">
        <image
          v-if="avatarUrl"
          class="avatar-image"
          :src="avatarUrl"
          mode="aspectFill"
        />
        <view v-else class="avatar-placeholder">
          <text class="placeholder-icon">📷</text>
          <text class="placeholder-text">点击更换头像</text>
        </view>
      </view>
    </view>

    <view class="section">
      <text class="section-title">修改昵称</text>
      <input
        class="name-input"
        type="text"
        v-model="nickName"
        placeholder="输入新昵称"
        maxlength="20"
      />
    </view>

    <button class="save-btn" @click="saveProfile" :disabled="!canSave">
      保存修改
    </button>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useUserStore } from '@/store/user'
import { UploadService } from '@/services/upload.service'
import { ContentCheckService } from '@/services/content_check.service'

const userStore = useUserStore()

const nickName = ref(userStore.userInfo?.nickName || '')
const avatarUrl = ref(userStore.userInfo?.avatarUrl || '')
const localAvatarPath = ref('')

const canSave = computed(() => {
  return nickName.value.trim().length > 0
})

async function chooseAvatar() {
  // #ifdef MP-WEIXIN
  try {
    const res = await uni.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera']
    })

    if (res.tempFilePaths && res.tempFilePaths.length > 0) {
      const path = res.tempFilePaths[0]

      const imageCheck = await ContentCheckService.checkImage(path)
      if (!imageCheck.pass) {
        uni.showToast({ title: '头像图片不合规', icon: 'none' })
        return
      }
      if (imageCheck.error) {
        uni.showToast({ title: imageCheck.error, icon: 'none' })
      }

      localAvatarPath.value = path
      avatarUrl.value = path
    }
  } catch (error) {
    console.error('选择头像失败:', error)
  }
  // #endif
}

async function saveProfile() {
  if (!canSave.value) return

  const textCheck = await ContentCheckService.checkText(nickName.value)
  if (!textCheck.pass) {
    uni.showToast({ title: '昵称包含不合规内容', icon: 'none' })
    return
  }

  uni.showLoading({ title: '保存中...' })

  let newAvatarUrl = avatarUrl.value

  if (localAvatarPath.value) {
    const fileID = await UploadService.uploadAvatar(localAvatarPath.value)
    if (fileID) {
      newAvatarUrl = fileID
    }
  }

  const success = await userStore.updateProfile({
    nickName: nickName.value.trim(),
    avatarUrl: newAvatarUrl
  })

  uni.hideLoading()

  if (success) {
    uni.showToast({ title: '保存成功', icon: 'success' })
    setTimeout(() => {
      uni.navigateBack()
    }, 1500)
  } else {
    uni.showToast({ title: '保存失败', icon: 'none' })
  }
}
</script>

<style lang="scss" scoped>
.container {
  padding: 16px;
  min-height: 100vh;
  background-color: #F7F8FA;
}

.section {
  margin-bottom: 24px;

  .section-title {
    display: block;
    font-size: 16px;
    font-weight: bold;
    color: #222;
    margin-bottom: 12px;
  }
}

.avatar-area {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  overflow: hidden;
  background-color: #FFF8F5;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.06);

  .avatar-image {
    width: 100%;
    height: 100%;
  }

  .avatar-placeholder {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;

    .placeholder-icon {
      font-size: 32px;
    }

    .placeholder-text {
      font-size: 13px;
      color: #999;
    }
  }
}

.name-input {
  width: 100%;
  height: 48px;
  background-color: #FFFFFF;
  border-radius: 24px;
  padding: 0 16px;
  font-size: 15px;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.06);
}

.save-btn {
  width: 100%;
  height: 52px;
  background: linear-gradient(135deg, #E8A0B0, #F5A87A);
  color: #FFFFFF;
  border-radius: 24px;
  font-size: 17px;
  font-weight: 500;
  margin-top: 40px;

  &[disabled] {
    background-color: #FFB84D;
    color: rgba(255, 255, 255, 0.6);
  }
}
</style>