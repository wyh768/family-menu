<template>
  <view class="container">
    <!-- 日期选择条 -->
    <scroll-view class="date-strip" scroll-x>
      <view
        class="date-item"
        :class="{ active: selectedDate === date }"
        v-for="date in weekDates"
        :key="date"
        @click="selectDate(date)"
      >
        <text class="date-weekday">{{ getWeekday(date) }}</text>
        <text class="date-day">{{ getDayDisplay(date) }}</text>
      </view>
    </scroll-view>

    <!-- 加载状态 -->
    <view v-if="isLoading">
      <LoadingSpinner :visible="true" text="加载中..." />
    </view>

    <!-- 三餐卡片 -->
    <view class="meal-list" v-else-if="currentPlan">
      <view class="meal-card" v-for="(meal, index) in currentPlan.meals" :key="index">
        <view class="meal-header">
          <text class="meal-icon">{{ getMealIcon(meal.name) }}</text>
          <text class="meal-title">{{ meal.displayName }}</text>
        </view>

        <view class="meal-content" v-if="meal.selectedDish">
          <image v-if="meal.dishImage" class="dish-image" :src="meal.dishImage" mode="aspectFill" />
          <view v-else class="dish-placeholder">
            <text class="placeholder-icon">🍲</text>
          </view>
          <text class="dish-name">{{ meal.selectedDish }}</text>
        </view>

        <view class="meal-empty" v-else>
          <text class="empty-text">未安排菜品</text>
        </view>
      </view>
    </view>

    <!-- 无计划 -->
    <view class="no-plan" v-else>
      <text class="no-plan-icon">📋</text>
      <text class="no-plan-text">该日暂无计划</text>
    </view>

    <!-- 底部操作 -->
    <view class="footer-actions" v-if="currentPlan">
      <button class="go-today-btn" @click="goToToday">回到今日</button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { useMenuStore } from '@/store/menu'
import { useUserStore } from '@/store/user'
import { storeToRefs } from 'pinia'
import { getWeekDates, formatDate } from '@/utils'
import LoadingSpinner from '@/components/LoadingSpinner.vue'

const menuStore = useMenuStore()
const userStore = useUserStore()
const { weeklyPlans, isLoading } = storeToRefs(menuStore)

const selectedDate = ref(formatDate(new Date()))
const weekDates = computed(() => getWeekDates())

const currentPlan = computed(() => {
  return weeklyPlans.value.find(p => p.date === selectedDate.value)
})

onLoad(() => {
  loadWeekPlans()
})

async function loadWeekPlans() {
  if (!userStore.hasFamily) return
  const dates = weekDates.value
  await menuStore.fetchWeeklyPlans(dates[0], dates[dates.length - 1])
}

function selectDate(date: string) {
  selectedDate.value = date
}

function getWeekday(date: string): string {
  const d = new Date(date)
  const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  const today = formatDate(new Date())
  return date === today ? '今天' : weekDays[d.getDay()]
}

function getDayDisplay(date: string): string {
  const d = new Date(date)
  return `${d.getDate()}`
}

function getMealIcon(name: string): string {
  const icons: Record<string, string> = {
    breakfast: '🌅',
    lunch: '☀️',
    dinner: '🌙'
  }
  return icons[name] || '🍽️'
}

function goToToday() {
  uni.switchTab({ url: '/pages/index/index' })
}
</script>

<style lang="scss" scoped>
.container {
  min-height: 100vh;
  background-color: #F8F8F8;
  padding-bottom: 100px;
}

.date-strip {
  background-color: #FFFFFF;
  padding: 12px 16px;
  white-space: nowrap;

  .date-item {
    display: inline-flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    width: 50px;
    height: 64px;
    border-radius: 8px;
    margin-right: 8px;

    .date-weekday {
      font-size: 12px;
      color: #999999;
    }

    .date-day {
      font-size: 18px;
      font-weight: bold;
      color: #333333;
    }

    &.active {
      background-color: #FF8C00;

      .date-weekday {
        color: rgba(255, 255, 255, 0.8);
      }

      .date-day {
        color: #FFFFFF;
      }
    }
  }
}

.loading-container {
  padding: 60px 20px;
  text-align: center;

  .loading-text {
    font-size: 14px;
    color: #999999;
  }
}

.meal-list {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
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
    }

    .dish-placeholder {
      width: 48px;
      height: 48px;
      border-radius: 8px;
      background-color: #FFE4B5;
      display: flex;
      align-items: center;
      justify-content: center;

      .placeholder-icon {
        font-size: 24px;
      }
    }

    .dish-name {
      font-size: 15px;
      color: #333333;
      font-weight: 500;
    }
  }

  .meal-empty {
    text-align: center;
    padding: 8px;

    .empty-text {
      font-size: 14px;
      color: #999999;
    }
  }
}

.no-plan {
  padding: 60px 20px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;

  .no-plan-icon {
    font-size: 64px;
    margin-bottom: 16px;
  }

  .no-plan-text {
    font-size: 14px;
    color: #999999;
  }
}

.footer-actions {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 16px 20px;
  background-color: #FFFFFF;
  box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.04);

  .go-today-btn {
    width: 100%;
    height: 50px;
    background-color: #FF8C00;
    color: #FFFFFF;
    border-radius: 12px;
    font-size: 17px;
  }
}
</style>