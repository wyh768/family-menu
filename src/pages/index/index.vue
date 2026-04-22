<template>
  <view class="container">
    <!-- 顶部问候 -->
    <view class="header">
      <view class="user-info" v-if="userStore.userInfo">
        <image class="avatar" :src="userStore.userInfo.avatarUrl || defaultAvatar" mode="aspectFill" />
        <view class="user-text">
          <text class="greeting">{{ getGreeting() }}，{{ userStore.userInfo.nickName }}</text>
          <text class="family-name" v-if="userStore.familyInfo">{{ userStore.familyInfo.name }}</text>
        </view>
      </view>
      <text class="header-title" v-else>今天想给家人做点什么？🍳</text>
    </view>

    <!-- 未加入家庭提示 -->
    <view class="no-family-tip" v-if="!userStore.hasFamily">
      <text class="tip-text">您还没有加入家庭</text>
      <button class="create-btn" @click="goToCreateFamily">创建家庭</button>
      <button class="join-btn" @click="goToJoinFamily">加入家庭</button>
    </view>

    <!-- 三餐计划 -->
    <view class="section" v-if="userStore.hasFamily">
      <view class="section-header">
        <text class="section-title">今日三餐</text>
        <text class="date-text">{{ todayDate }}</text>
      </view>

      <view class="meal-list">
        <view class="meal-card" v-for="(meal, index) in todayMeals" :key="index" @click="startSelect(index)">
          <view class="meal-header">
            <text class="meal-icon">{{ getMealIcon(meal.name) }}</text>
            <text class="meal-title">{{ meal.displayName || meal.name }}</text>
          </view>

          <view class="meal-content">
            <view v-if="meal.selectedDish" class="selected-dish">
              <image v-if="meal.dishImage" class="dish-image" :src="meal.dishImage" mode="aspectFill" />
              <text class="dish-name">{{ meal.selectedDish }}</text>
            </view>
            <text v-else class="meal-desc">点击添加菜品</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 智能推荐入口 -->
    <view class="recommend-entry" v-if="userStore.hasFamily" @click="goToRecommend">
      <text class="recommend-icon">✨</text>
      <view class="recommend-text">
        <text class="recommend-title">帮我推荐今日三餐</text>
        <text class="recommend-desc">一键生成营养均衡的菜单</text>
      </view>
      <text class="arrow">›</text>
    </view>

    <!-- 周计划入口 -->
    <view class="week-entry" v-if="userStore.hasFamily" @click="goToWeekPlan">
      <text class="week-icon">📅</text>
      <view class="week-text">
        <text class="week-title">查看本周计划</text>
        <text class="week-desc">规划一周三餐安排</text>
      </view>
      <text class="arrow">›</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useMenuStore } from '@/store/menu'
import { useUserStore } from '@/store/user'
import { storeToRefs } from 'pinia'

const menuStore = useMenuStore()
const userStore = useUserStore()
const { todayMeals } = storeToRefs(menuStore)

// 默认头像
const defaultAvatar = 'https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42FI242Lcia07jQodd2FJGIYQfG0LAJGFxM4FbnQP6yfMxBgJ0F3YRqJCJ1aPAK2dQagdusBZg/0'

// 今日日期
const todayDate = computed(() => {
  const now = new Date()
  const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  return `${now.getMonth() + 1}月${now.getDate()}日 ${weekDays[now.getDay()]}`
})

// 问候语
function getGreeting(): string {
  const hour = new Date().getHours()
  if (hour < 6) return '夜深了'
  if (hour < 9) return '早上好'
  if (hour < 12) return '上午好'
  if (hour < 14) return '中午好'
  if (hour < 18) return '下午好'
  if (hour < 22) return '晚上好'
  return '夜深了'
}

// 餐次图标
function getMealIcon(name: string): string {
  const icons: Record<string, string> = {
    breakfast: '🌅',
    lunch: '☀️',
    dinner: '🌙',
    早餐: '🌅',
    午餐: '☀️',
    晚餐: '🌙'
  }
  return icons[name] || '🍽️'
}

// 每次显示页面时获取数据
onShow(() => {
  if (userStore.hasFamily) {
    menuStore.fetchTodayPlan()
  }
})

// 开始选择菜品
function startSelect(index: number) {
  menuStore.setSelectingIndex(index)
  uni.switchTab({ url: '/pages/menu/menu' })
}

// 跳转到创建家庭页面
function goToCreateFamily() {
  uni.navigateTo({ url: '/pages/family/create' })
}

// 跳转到加入家庭页面
function goToJoinFamily() {
  uni.navigateTo({ url: '/pages/family/join' })
}

// 跳转到智能推荐页面
function goToRecommend() {
  uni.navigateTo({ url: '/pages/recommend/daily' })
}

// 跳转到周计划页面
function goToWeekPlan() {
  uni.navigateTo({ url: '/pages/menu/week' })
}
</script>

<style lang="scss" scoped>
.container {
  padding: 20px;
  min-height: 100vh;
  background-color: #F8F8F8;
}

.header {
  margin-bottom: 20px;

  .user-info {
    display: flex;
    align-items: center;
    gap: 12px;

    .avatar {
      width: 48px;
      height: 48px;
      border-radius: 50%;
      background-color: #FFF9E6;
    }

    .user-text {
      display: flex;
      flex-direction: column;
      gap: 4px;

      .greeting {
        font-size: 18px;
        font-weight: bold;
        color: #333333;
      }

      .family-name {
        font-size: 12px;
        color: #FF8C00;
        background: #FFF9E6;
        padding: 2px 8px;
        border-radius: 4px;
        align-self: flex-start;
      }
    }
  }

  .header-title {
    font-size: 20px;
    font-weight: bold;
    color: #333333;
  }
}

.no-family-tip {
  background-color: #FFFFFF;
  border-radius: 12px;
  padding: 30px 20px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;

  .tip-text {
    font-size: 16px;
    color: #666666;
  }

  .create-btn, .join-btn {
    width: 200px;
    height: 44px;
    line-height: 44px;
    border-radius: 8px;
    font-size: 15px;
  }

  .create-btn {
    background-color: #FF8C00;
    color: #FFFFFF;
  }

  .join-btn {
    background-color: #FFFFFF;
    color: #FF8C00;
    border: 1px solid #FF8C00;
  }
}

.section {
  margin-bottom: 20px;

  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;

    .section-title {
      font-size: 18px;
      font-weight: bold;
      color: #333333;
    }

    .date-text {
      font-size: 14px;
      color: #999999;
    }
  }
}

.meal-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.meal-card {
  background-color: #FFFFFF;
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);

  .meal-header {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 12px;

    .meal-icon {
      font-size: 20px;
    }

    .meal-title {
      font-size: 16px;
      font-weight: bold;
      color: #FF8C00;
    }
  }

  .meal-content {
    .meal-desc {
      font-size: 14px;
      color: #999999;
    }

    .selected-dish {
      display: flex;
      align-items: center;
      gap: 12px;
      background-color: #FFF9E6;
      padding: 10px 12px;
      border-radius: 8px;

      .dish-image {
        width: 48px;
        height: 48px;
        border-radius: 8px;
        background-color: #EEEEEE;
      }

      .dish-name {
        font-size: 15px;
        color: #333333;
        font-weight: 500;
      }
    }
  }
}

.recommend-entry {
  background: linear-gradient(135deg, #FF8C00 0%, #FFB347 100%);
  border-radius: 12px;
  padding: 16px 20px;
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 20px;

  .recommend-icon {
    font-size: 28px;
  }

  .recommend-text {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 4px;

    .recommend-title {
      font-size: 16px;
      font-weight: bold;
      color: #FFFFFF;
    }

    .recommend-desc {
      font-size: 12px;
      color: rgba(255, 255, 255, 0.8);
    }
  }

  .arrow {
    font-size: 24px;
    color: #FFFFFF;
  }
}

.week-entry {
  background-color: #FFFFFF;
  border-radius: 12px;
  padding: 16px 20px;
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);

  .week-icon {
    font-size: 28px;
  }

  .week-text {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 4px;

    .week-title {
      font-size: 16px;
      font-weight: bold;
      color: #333333;
    }

    .week-desc {
      font-size: 12px;
      color: #999999;
    }
  }

  .arrow {
    font-size: 24px;
    color: #CCCCCC;
  }
}
</style>
