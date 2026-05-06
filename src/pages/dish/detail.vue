<template>
  <view class="container" v-if="dish">
    <!-- 菜品图片 -->
    <view class="dish-image-section">
      <image
        v-if="dish.image"
        class="dish-image"
        :src="dish.image"
        mode="aspectFill"
      />
      <view v-else class="dish-image-placeholder">
        <text class="placeholder-icon">🍲</text>
      </view>
    </view>

    <!-- 菜品信息 -->
    <view class="dish-info-section">
      <view class="dish-header">
        <text class="dish-name">{{ dish.name }}</text>
        <text class="dish-tag" v-if="dish.tag">{{ dish.tag }}</text>
      </view>

      <view class="dish-meta">
        <text class="creator" v-if="dish.creatorName">{{ dish.creatorName }} 创建</text>
        <text class="category">{{ getCategoryText(dish.category) }}</text>
      </view>

      <!-- 操作按钮 -->
      <view class="action-buttons">
        <button class="order-btn" @click="handleOrder">
          <text class="btn-icon">🍽️</text>
          <text class="btn-text">点单</text>
        </button>
        <button class="share-btn" @click="handleShare">
          <text class="btn-icon">📤</text>
          <text class="btn-text">分享到灵感圈</text>
        </button>
      </view>
    </view>

    <!-- 食材列表 -->
    <view class="section" v-if="dish.ingredients && dish.ingredients.length > 0">
      <text class="section-title">所需食材</text>
      <view class="ingredient-list">
        <view class="ingredient-item" v-for="(item, index) in dish.ingredients" :key="index">
          <text class="ingredient-dot">•</text>
          <text class="ingredient-text">{{ item }}</text>
        </view>
      </view>
    </view>

    <!-- 烹饪步骤 -->
    <view class="section" v-if="dish.steps && dish.steps.length > 0">
      <text class="section-title">烹饪步骤</text>
      <view class="step-list">
        <view class="step-item" v-for="(step, index) in dish.steps" :key="index">
          <view class="step-number">{{ index + 1 }}</view>
          <text class="step-text">{{ step }}</text>
        </view>
      </view>
    </view>

    <!-- 暂无食谱提示 -->
    <view class="no-recipe" v-if="!dish.ingredients?.length && !dish.steps?.length">
      <text class="no-recipe-icon">📝</text>
      <text class="no-recipe-text">暂无食谱信息</text>
    </view>
  </view>

  <!-- 加载状态 -->
  <view class="loading-container" v-else>
    <text class="loading-text">加载中...</text>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { DishService } from '@/services/dish.service'
import { resolveCloudUrls } from '@/services/cloud'
import { useUserStore } from '@/store/user'
import type { Dish, DishCategory } from '@/types'

const userStore = useUserStore()
const dish = ref<Dish | null>(null)
const dishId = ref('')

onLoad((options: any) => {
  if (options.id) {
    dishId.value = options.id
    fetchDish()
  }
})

async function fetchDish() {
  if (!dishId.value) return

  const data = await DishService.getDishById(dishId.value)
  if (data) {
    if (data.image) {
      const urlMap = await resolveCloudUrls([data.image])
      data.image = urlMap.get(data.image) || data.image
    }
    dish.value = data
  }
}

function getCategoryText(category: DishCategory): string {
  const map: Record<DishCategory, string> = {
    specialty: '拿手菜',
    wantToTry: '想吃',
    regular: '普通'
  }
  return map[category] || '普通'
}

function handleOrder() {
  // 跳转到点单页面
  uni.navigateTo({ url: `/pages/order/browse?dishId=${dishId.value}` })
}

function handleShare() {
  // 跳转到发布动态页面，带上菜品信息
  uni.navigateTo({ url: `/pages/moments/moments?dishId=${dishId.value}&dishName=${dish.value?.name}` })
}
</script>

<style lang="scss" scoped>
.container {
  min-height: 100vh;
  background-color: #F7F8FA;
}

.dish-image-section {
  width: 100%;
  height: 320px;

  .dish-image {
    width: 100%;
    height: 100%;
  }

  .dish-image-placeholder {
    width: 100%;
    height: 100%;
    background-color: #FFF8F5;
    display: flex;
    align-items: center;
    justify-content: center;

    .placeholder-icon {
      font-size: 80px;
    }
  }
}

.dish-info-section {
  background-color: #FFFFFF;
  padding: 20px 16px;
  margin-bottom: 12px;

  .dish-header {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 12px;

    .dish-name {
      font-size: 22px;
      font-weight: bold;
      color: #222;
    }

    .dish-tag {
      font-size: 12px;
      color: #F5A87A;
      background: #FFF8F5;
      padding: 4px 10px;
      border-radius: 12px;
    }
  }

  .dish-meta {
    display: flex;
    gap: 16px;
    margin-bottom: 20px;

    .creator, .category {
      font-size: 13px;
      color: #999;
    }
  }

  .action-buttons {
    display: flex;
    gap: 12px;

    button {
      flex: 1;
      height: 48px;
      border-radius: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;

      .btn-icon {
        font-size: 18px;
      }

      .btn-text {
        font-size: 15px;
      }
    }

    .order-btn {
      background: linear-gradient(135deg, #E8A0B0, #F5A87A);
      color: #FFFFFF;
    }

    .share-btn {
      background-color: #FFFFFF;
      color: #F5A87A;
      border: 1.5px solid #F5A87A;
    }
  }
}

.section {
  background-color: #FFFFFF;
  padding: 20px 16px;
  margin-bottom: 12px;

  .section-title {
    display: block;
    font-size: 17px;
    font-weight: bold;
    color: #222;
    margin-bottom: 16px;
  }
}

.ingredient-list {
  .ingredient-item {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    padding: 8px 0;

    .ingredient-dot {
      color: #F5A87A;
      font-size: 16px;
    }

    .ingredient-text {
      font-size: 15px;
      color: #555;
      flex: 1;
    }
  }
}

.step-list {
  .step-item {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    padding: 12px 0;
    border-bottom: 1px solid #F0F0F0;

    &:last-child {
      border-bottom: none;
    }

    .step-number {
      width: 24px;
      height: 24px;
      background: linear-gradient(135deg, #E8A0B0, #F5A87A);
      color: #FFFFFF;
      border-radius: 50%;
      font-size: 14px;
      font-weight: bold;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .step-text {
      font-size: 15px;
      color: #555;
      flex: 1;
      line-height: 24px;
    }
  }
}

.no-recipe {
  background-color: #FFFFFF;
  padding: 40px 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;

  .no-recipe-icon {
    font-size: 48px;
  }

  .no-recipe-text {
    font-size: 14px;
    color: #999;
  }
}

.loading-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;

  .loading-text {
    font-size: 14px;
    color: #999;
  }
}
</style>
