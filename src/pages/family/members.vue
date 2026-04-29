<template>
  <view class="container">
    <view class="header-card">
      <text class="family-name">{{ userStore.familyInfo?.name }}</text>
      <text class="member-count">共 {{ members.length }} 位成员</text>
    </view>

    <view class="member-list">
      <view class="member-card" v-for="member in members" :key="member.userId">
        <view class="member-avatar-wrap">
          <image
            v-if="member.userAvatar"
            class="member-avatar"
            :src="member.userAvatar"
            mode="aspectFill"
          />
          <text v-else class="member-avatar-text">{{ member.userName.charAt(0) }}</text>
        </view>
        <view class="member-info">
          <text class="member-name">{{ member.userName }}</text>
          <view class="role-badge" :class="member.role">
            {{ member.role === 'chef' ? '大厨' : '家庭成员' }}
          </view>
        </view>
        <view class="member-actions" v-if="isCurrentUserChef && member.role !== 'chef'">
          <button class="promote-btn" @click="confirmPromote(member)">升级大厨</button>
          <button class="remove-btn" @click="confirmRemove(member)">移除</button>
        </view>
      </view>
    </view>

    <view class="invite-section">
      <button class="invite-btn" @click="goToInvite">邀请更多家人</button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/user'
import { useFamilyStore } from '@/store/family'
import type { FamilyMember } from '@/types'

const userStore = useUserStore()
const familyStore = useFamilyStore()

const members = computed(() => {
  return userStore.familyInfo?.members || []
})

const isCurrentUserChef = computed(() => {
  return userStore.isChef()
})

onShow(() => {
  if (userStore.userInfo?.familyId) {
    userStore.fetchFamilyInfo(userStore.userInfo.familyId)
  }
})

function goToInvite() {
  uni.navigateBack()
}

function confirmRemove(member: FamilyMember) {
  uni.showModal({
    title: '确认移除',
    content: `确定要将 ${member.userName} 移出家庭吗？`,
    success: async (res) => {
      if (res.confirm) {
        const success = await familyStore.removeMember(member.userId)
        if (success) {
          uni.showToast({ title: '已移除', icon: 'success' })
        } else {
          uni.showToast({ title: '移除失败', icon: 'none' })
        }
      }
    }
  })
}

function confirmPromote(member: FamilyMember) {
  uni.showModal({
    title: '升级为大厨',
    content: `确定要将 ${member.userName} 升级为大厨吗？升级后该成员将拥有管理权限。`,
    success: async (res) => {
      if (res.confirm) {
        const success = await familyStore.promoteMember(member.userId)
        if (success) {
          uni.showToast({ title: '已升级为大厨', icon: 'success' })
        } else {
          uni.showToast({ title: '升级失败', icon: 'none' })
        }
      }
    }
  })
}
</script>

<style lang="scss" scoped>
.container {
  padding: 16px;
  min-height: 100vh;
  background-color: #F7F8FA;
}

.header-card {
  background: linear-gradient(135deg, #E8A0B0 0%, #F5A87A 50%, #FFE4A0 100%);
  border-radius: 16px;
  padding: 24px 20px;
  margin-bottom: 20px;
  box-shadow: 0 6px 20px rgba(232, 160, 176, 0.12);

  .family-name {
    display: block;
    font-size: 22px;
    font-weight: bold;
    color: #FFFFFF;
    margin-bottom: 6px;
  }

  .member-count {
    font-size: 14px;
    color: rgba(255, 255, 255, 0.8);
  }
}

.member-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.member-card {
  background-color: #FFFFFF;
  border-radius: 16px;
  padding: 16px;
  display: flex;
  align-items: center;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.06);

  .member-avatar-wrap {
    width: 48px;
    height: 48px;
    background-color: #FFF8F5;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    margin-right: 12px;

    .member-avatar {
      width: 100%;
      height: 100%;
    }

    .member-avatar-text {
      font-size: 20px;
      font-weight: bold;
      color: #F5A87A;
    }
  }

  .member-info {
    flex: 1;
    display: flex;
    align-items: center;
    gap: 8px;

    .member-name {
      font-size: 16px;
      font-weight: 600;
      color: #222;
    }

    .role-badge {
      font-size: 12px;
      padding: 2px 10px;
      border-radius: 12px;

      &.chef {
        background-color: #FFF8F5;
        color: #F5A87A;
      }

      &.member {
        background-color: #F0F0F0;
        color: #999;
      }
    }
  }

  .member-actions {
    display: flex;
    gap: 8px;

    .promote-btn {
      height: 32px;
      padding: 0 14px;
      background-color: #FFFFFF;
      color: #F5A87A;
      border: 1.5px solid #F5A87A;
      border-radius: 16px;
      font-size: 13px;
    }

    .remove-btn {
      height: 32px;
      padding: 0 14px;
      background-color: #FFFFFF;
      color: #FF4D4F;
      border: 1.5px solid #FF4D4F;
      border-radius: 16px;
      font-size: 13px;
    }
  }
}

.invite-section {
  margin-top: 24px;

  .invite-btn {
    width: 100%;
    height: 52px;
    background: linear-gradient(135deg, #E8A0B0, #F5A87A);
    color: #FFFFFF;
    border-radius: 24px;
    font-size: 17px;
    font-weight: 500;
  }
}
</style>