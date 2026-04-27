<template>
  <view class="container">
    <view class="header">
      <text class="title">智能推荐</text>
      <text class="subtitle">根据您的菜品库，为您推荐今日三餐</text>
    </view>

    <!-- 加载状态 -->
    <view v-if="isLoading">
      <LoadingSpinner :visible="true" text="正在为您生成推荐..." />
    </view>

    <!-- 推荐结果 -->
    <view class="recommend-list" v-else-if="recommendations.length > 0">
      <view class="meal-section" v-for="(meal, index) in recommendations" :key="index">
        <view class="meal-header">
          <text class="meal-icon">{{ getMealIcon(meal.name) }}</text>
          <text class="meal-title">{{ meal.displayName }}</text>
        </view>

        <view class="dish-recommend">
          <view class="dish-card">
            <image
              v-if="meal.dishImage"
              class="dish-image"
              :src="meal.dishImage"
              mode="aspectFill"
            />
            <view v-else class="dish-image-placeholder">
              <text class="placeholder-icon">🍲</text>
            </view>
            <text class="dish-name">{{ meal.selectedDish }}</text>
          </view>

          <view class="dish-actions">
            <button class="accept-btn" @click="acceptMeal(index)" v-if="!meal.accepted">
              <text class="btn-icon">✓</text>
              采纳
            </button>
            <button class="accepted-btn" v-else>
              <text class="btn-icon">✓</text>
              已采纳
            </button>
            <button class="change-btn" @click="changeMeal(index)" v-if="!meal.accepted">
              <text class="btn-icon">↻</text>
              换一道
            </button>
          </view>
        </view>
      </view>
    </view>

    <!-- 空状态 -->
    <view class="empty-state" v-else>
      <text class="empty-icon">🍽️</text>
      <text class="empty-text">菜品库中没有菜品，快去添加吧~</text>
    </view>

    <!-- 底部操作 -->
    <view class="footer-actions" v-if="recommendations.length > 0">
      <button class="accept-all-btn" @click="acceptAll" v-if="!allAccepted">
        一键采纳全部
      </button>
      <button class="regenerate-btn" @click="generateRecommendations" v-if="allAccepted">
        重新生成
      </button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { useMenuStore } from '@/store/menu'
import { useUserStore } from '@/store/user'
import { MealService, getTodayString } from '@/services/meal.service'
import { SmartRecommendService } from '@/services/smart_recommend.service'
import type { RecommendMeal } from '@/types'
import LoadingSpinner from '@/components/LoadingSpinner.vue'

const menuStore = useMenuStore()
const userStore = useUserStore()

const isLoading = ref(false)
const recommendations = ref<RecommendMeal[]>([])

const allAccepted = computed(() => {
  return recommendations.value.every(m => m.accepted)
})

onLoad(() => {
  generateRecommendations()
})

function getMealIcon(name: string): string {
  const icons: Record<string, string> = {
    breakfast: '🌅',
    lunch: '☀️',
    dinner: '🌙'
  }
  return icons[name] || '🍽️'
}

async function generateRecommendations() {
  isLoading.value = true

  const familyId = userStore.userInfo?.familyId
  if (!familyId) {
    isLoading.value = false
    return
  }

  try {
    const today = getTodayString()
    const results = await SmartRecommendService.getRecommendations(familyId, today)

    recommendations.value = results.map(r => ({
      name: r.name,
      displayName: r.displayName,
      selectedDish: r.dishName,
      dishId: r.dishId,
      dishImage: r.dishImage,
      accepted: false
    }))
  } catch (error) {
    console.error('获取推荐失败:', error)
    uni.showToast({ title: '推荐生成失败，请稍后重试', icon: 'none' })
  } finally {
    isLoading.value = false
  }
}

function changeMeal(index: number) {
  const currentDishId = recommendations.value[index].dishId
  const availableDishes = menuStore.dishes.filter(d => d._id !== currentDishId)

  if (availableDishes.length === 0) {
    uni.showToast({ title: '没有更多菜品了', icon: 'none' })
    return
  }

  const randomDish = availableDishes[Math.floor(Math.random() * availableDishes.length)]

  recommendations.value[index] = {
    ...recommendations.value[index],
    selectedDish: randomDish.name,
    dishId: randomDish._id,
    dishImage: randomDish.image
  }
}

async function acceptMeal(index: number) {
  recommendations.value[index].accepted = true
}

async function acceptAll() {
  const familyId = userStore.userInfo?.familyId
  if (!familyId) return

  const meals = recommendations.value.map(m => ({
    name: m.name,
    displayName: m.displayName,
    selectedDish: m.selectedDish,
    dishId: m.dishId,
    dishImage: m.dishImage
  }))

  if (menuStore.planId) {
    await MealService.updateMealPlan(menuStore.planId, meals)
  }

  recommendations.value.forEach(m => m.accepted = true)

  uni.showToast({ title: '已添加到今日计划', icon: 'success' })
}
</script>

<style lang="scss" scoped>
.container {
  min-height: 100vh;
  background-color: #F8F8F8;
  padding-bottom: 100px;
}

.header {
  background: linear-gradient(135deg, #FF8C00 0%, #FFB347 100%);
  padding: 30px 20px;
  text-align: center;

  .title {
    display: block;
    font-size: 24px;
    font-weight: bold;
    color: #FFFFFF;
    margin-bottom: 8px;
  }

  .subtitle {
    font-size: 14px;
    color: rgba(255, 255, 255, 0.8);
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

.recommend-list {
  padding: 20px;
}

.meal-section {
  background-color: #FFFFFF;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 16px;

  .meal-header {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 16px;

    .meal-icon {
      font-size: 24px;
    }

    .meal-title {
      font-size: 18px;
      font-weight: bold;
      color: #333333;
    }
  }
}

.dish-recommend {
  .dish-card {
    display: flex;
    align-items: center;
    gap: 12px;
    background-color: #FFF9E6;
    padding: 12px;
    border-radius: 8px;
    margin-bottom: 12px;

    .dish-image {
      width: 64px;
      height: 64px;
      border-radius: 8px;
      background-color: #EEEEEE;
    }

    .dish-image-placeholder {
      width: 64px;
      height: 64px;
      border-radius: 8px;
      background-color: #FFE4B5;
      display: flex;
      align-items: center;
      justify-content: center;

      .placeholder-icon {
        font-size: 32px;
      }
    }

    .dish-name {
      font-size: 16px;
      font-weight: 500;
      color: #333333;
      flex: 1;
    }
  }

  .dish-actions {
    display: flex;
    gap: 12px;

    button {
      flex: 1;
      height: 40px;
      border-radius: 8px;
      font-size: 14px;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 4px;
    }

    .accept-btn, .accepted-btn {
      background-color: #FF8C00;
      color: #FFFFFF;
    }

    .accepted-btn {
      background-color: #52C41A;
    }

    .change-btn {
      background-color: #FFFFFF;
      color: #FF8C00;
      border: 1px solid #FF8C00;
    }
  }
}

.empty-state {
  padding: 60px 20px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;

  .empty-icon {
    font-size: 64px;
    margin-bottom: 16px;
  }

  .empty-text {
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

  button {
    width: 100%;
    height: 50px;
    border-radius: 12px;
    font-size: 17px;
    font-weight: 500;
  }

  .accept-all-btn {
    background-color: #FF8C00;
    color: #FFFFFF;
  }

  .regenerate-btn {
    background-color: #FFFFFF;
    color: #FF8C00;
    border: 1px solid #FF8C00;
  }
}
</style>
