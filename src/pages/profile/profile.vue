<template>
  <view class="container">
    <!-- 用户信息卡片 -->
    <view class="user-card">
      <view class="avatar-wrap">
        <image
          v-if="userStore.userInfo?.avatarUrl"
          class="avatar-image"
          :src="userStore.userInfo.avatarUrl"
          mode="aspectFill"
        />
        <text v-else class="avatar-text">{{ avatarText }}</text>
      </view>
      <view class="user-info">
        <text class="user-name">{{ userStore.userInfo?.nickName || '新用户' }}</text>
        <text class="user-role" v-if="userStore.familyInfo">
          {{ userStore.familyInfo.name }} · {{ getRoleText() }}
        </text>
        <text class="user-role" v-else>未加入家庭</text>
      </view>
    </view>

    <!-- 未加入家庭提示 -->
    <view class="no-family-section" v-if="!userStore.hasFamily">
      <text class="section-title">加入家庭</text>
      <view class="action-cards">
        <view class="action-card" @click="goToCreate">
          <text class="action-icon">🏠</text>
          <text class="action-title">创建家庭</text>
          <text class="action-desc">成为家庭管理员</text>
        </view>
        <view class="action-card" @click="goToJoin">
          <text class="action-icon">🔗</text>
          <text class="action-title">加入家庭</text>
          <text class="action-desc">输入邀请码加入</text>
        </view>
      </view>
    </view>

    <!-- 家庭管理 -->
    <view class="section" v-if="userStore.hasFamily">
      <text class="section-title">家庭管理</text>

      <view class="menu-list">
        <view class="menu-item" @click="goToOrderBrowse">
          <text class="item-icon">🛒</text>
          <text class="item-text">我要点单</text>
          <text class="item-arrow">›</text>
        </view>

        <view class="menu-item" @click="showInviteCode">
          <text class="item-icon">📨</text>
          <text class="item-text">邀请家人</text>
          <text class="item-arrow">›</text>
        </view>

        <view class="menu-item" @click="goToMembers">
          <text class="item-icon">👨‍👩‍👧‍👦</text>
          <text class="item-text">家庭成员</text>
          <text class="item-extra">{{ memberCount }}人</text>
          <text class="item-arrow">›</text>
        </view>

        <view class="menu-item" @click="goToOrders">
          <text class="item-icon">📋</text>
          <text class="item-text">点单管理</text>
          <text class="item-arrow">›</text>
        </view>
      </view>
    </view>

    <!-- 其他设置 -->
    <view class="section">
      <text class="section-title">设置</text>

      <view class="menu-list">
        <view class="menu-item" @click="editProfile">
          <text class="item-icon">✏️</text>
          <text class="item-text">编辑资料</text>
          <text class="item-arrow">›</text>
        </view>

        <view class="menu-item" @click="showAbout">
          <text class="item-icon">💡</text>
          <text class="item-text">关于家庭菜单</text>
          <text class="item-arrow">›</text>
        </view>
      </view>
    </view>
  </view>

  <!-- 邀请码弹窗 -->
  <view class="modal-mask" v-if="showInviteModal" @click="showInviteModal = false">
    <view class="modal-content" @click.stop>
      <view class="modal-header">
        <text class="modal-title">邀请家人</text>
        <text class="modal-close" @click="showInviteModal = false">×</text>
      </view>
      <view class="modal-body">
        <text class="invite-label">分享以下邀请码给家人</text>
        <view class="invite-code-box">
          <text class="invite-code">{{ inviteCode }}</text>
        </view>
        <button class="copy-btn" @click="copyInviteCode">复制邀请码</button>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/user'

const userStore = useUserStore()

const showInviteModal = ref(false)

const avatarText = computed(() => {
  const name = userStore.userInfo?.nickName || '新'
  return name.charAt(0)
})

const memberCount = computed(() => {
  return userStore.familyInfo?.members?.length || 0
})

const inviteCode = computed(() => {
  return userStore.familyInfo?.inviteCode || ''
})

onShow(() => {
  if (userStore.userInfo?.familyId) {
    userStore.fetchFamilyInfo(userStore.userInfo.familyId)
  }
})

function getRoleText(): string {
  return userStore.isChef() ? '大厨 🧑‍🍳' : '家庭成员'
}

function goToCreate() {
  uni.navigateTo({ url: '/pages/family/create' })
}

function goToJoin() {
  uni.navigateTo({ url: '/pages/family/join' })
}

function goToOrderBrowse() {
  uni.navigateTo({ url: '/pages/order/browse' })
}

function showInviteCode() {
  showInviteModal.value = true
}

function copyInviteCode() {
  // #ifdef MP-WEIXIN
  wx.setClipboardData({
    data: inviteCode.value,
    success: () => {
      uni.showToast({ title: '已复制', icon: 'success' })
    }
  })
  // #endif
}

function goToMembers() {
  uni.navigateTo({ url: '/pages/family/members' })
}

function goToOrders() {
  uni.navigateTo({ url: '/pages/order/requests' })
}

function editProfile() {
  uni.navigateTo({ url: '/pages/profile/edit' })
}

function showAbout() {
  uni.showModal({
    title: '关于家庭菜单',
    content: '家庭菜单 v1.0.0\n\n一款专为家庭设计的菜单管理小程序，帮助家人共同规划每日三餐。',
    showCancel: false
  })
}
</script>

<style lang="scss" scoped>
.container {
  padding: 16px;
  min-height: 100vh;
  background-color: #F7F8FA;
}

.user-card {
  background: linear-gradient(135deg, #E8A0B0 0%, #F5A87A 50%, #FFE4A0 100%);
  border-radius: 16px;
  padding: 24px 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 20px;
  box-shadow: 0 6px 20px rgba(232, 160, 176, 0.12);

  .avatar-wrap {
    width: 64px;
    height: 64px;
    background-color: #FFFFFF;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;

    .avatar-image {
      width: 100%;
      height: 100%;
    }

    .avatar-text {
      font-size: 24px;
      font-weight: bold;
      color: #F5A87A;
    }
  }

  .user-info {
    display: flex;
    flex-direction: column;
    gap: 6px;

    .user-name {
      font-size: 20px;
      font-weight: bold;
      color: #FFFFFF;
    }

    .user-role {
      font-size: 14px;
      color: rgba(255, 255, 255, 0.8);
    }
  }
}

.no-family-section {
  margin-bottom: 20px;

  .action-cards {
    display: flex;
    gap: 12px;
    margin-top: 12px;

    .action-card {
      flex: 1;
      background-color: #FFFFFF;
      border-radius: 16px;
      padding: 24px 16px;
      text-align: center;
      box-shadow: 0 6px 20px rgba(0, 0, 0, 0.06);

      .action-icon {
        display: block;
        font-size: 32px;
        margin-bottom: 8px;
      }

      .action-title {
        display: block;
        font-size: 15px;
        font-weight: bold;
        color: #222;
        margin-bottom: 4px;
      }

      .action-desc {
        font-size: 12px;
        color: #999;
      }
    }
  }
}

.section {
  margin-bottom: 20px;

  .section-title {
    display: block;
    font-size: 16px;
    font-weight: bold;
    color: #222;
    margin-bottom: 12px;
    padding-left: 4px;
  }
}

.menu-list {
  background-color: #FFFFFF;
  border-radius: 16px;
  padding: 0 16px;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.06);

  .menu-item {
    display: flex;
    align-items: center;
    padding: 16px 0;
    border-bottom: 1px solid #F0F0F0;

    &:last-child {
      border-bottom: none;
    }

    .item-icon {
      font-size: 20px;
      margin-right: 12px;
    }

    .item-text {
      flex: 1;
      font-size: 15px;
      color: #222;
    }

    .item-extra {
      font-size: 13px;
      color: #999;
      margin-right: 8px;
    }

    .item-arrow {
      font-size: 18px;
      color: #CCCCCC;
    }
  }
}

// 弹窗样式
.modal-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999;
}

.modal-content {
  width: 80%;
  max-width: 300px;
  background-color: #FFFFFF;
  border-radius: 16px;
  overflow: hidden;
}

.modal-header {
  padding: 16px 20px;
  border-bottom: 1px solid #F0F0F0;
  display: flex;
  justify-content: space-between;
  align-items: center;

  .modal-title {
    font-size: 17px;
    font-weight: bold;
    color: #222;
  }

  .modal-close {
    font-size: 24px;
    color: #999;
  }
}

.modal-body {
  padding: 24px 20px;
  text-align: center;

  .invite-label {
    font-size: 14px;
    color: #555;
    margin-bottom: 16px;
    display: block;
  }

  .invite-code-box {
    background-color: #FFF8F5;
    border-radius: 12px;
    padding: 20px;
    margin-bottom: 16px;

    .invite-code {
      font-size: 32px;
      font-weight: bold;
      color: #F5A87A;
      letter-spacing: 8px;
    }
  }

  .copy-btn {
    width: 100%;
    height: 48px;
    background: linear-gradient(135deg, #E8A0B0, #F5A87A);
    color: #FFFFFF;
    border-radius: 24px;
    font-size: 15px;
  }
}
</style>