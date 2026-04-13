<template>
  <view class="container">
    <view class="header">
      <text class="greeting">今天想给家人做点什么？🍳</text>
    </view>

    <view class="meal-list">
      <view class="meal-card" v-for="(meal, index) in meals" :key="index" @click="goToSelectDish(index)">
        <text class="meal-title">{{ meal.name }}</text>
        
        <view class="meal-content">
          <text v-if="meal.selectedDish" class="selected-dish">🍲 {{ meal.selectedDish }}</text>
          <text v-else class="meal-desc">点击添加菜品</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { useMenuStore } from '../../store/menu'

const menuStore = useMenuStore()
const meals = menuStore.todayMeals

// 新增：点击卡片时触发的方法
const goToSelectDish = (index: number) => {
  // 1. 告诉大脑：我现在要为这顿饭（index）选菜了！
  menuStore.currentSelectingIndex = index
  
  // 2. 自动跳转到“菜品库”页面（因为是底部导航栏页面，必须用 uni.switchTab）
  uni.switchTab({
    url: '/pages/menu/menu'
  })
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
  .greeting {
    font-size: 20px;
    font-weight: bold;
    color: #333333;
  }
}

.meal-list {
  display: flex;
  flex-direction: column;
  gap: 15px; 
}

.meal-card {
  background-color: #FFFFFF;
  border-radius: 12px; 
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04); 
  display: flex;
  flex-direction: column;
  gap: 8px;

  .meal-title {
    font-size: 18px;
    font-weight: bold;
    color: #FF8C00; 
  }

  .meal-content {
    margin-top: 4px;
    
    .meal-desc {
      font-size: 14px;
      color: #999999;
    }

    /* 新增：选中菜品后的漂亮样式 */
    .selected-dish {
      font-size: 16px;
      color: #333333;
      font-weight: 500;
      background-color: #FFF9E6;
      padding: 6px 12px;
      border-radius: 6px;
      display: inline-block;
    }
  }
}
</style>