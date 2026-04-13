<template>
  <view class="container">
    <view class="header">
      <text class="title">家庭私房菜 📖</text>
      <text class="subtitle">记录家人爱吃的每一道菜</text>
    </view>

    <view class="dish-grid">
      <view class="dish-card" v-for="(dish, index) in dishes" :key="index" @click="handleDishClick(dish.name)">
        <text class="dish-name">{{ dish.name }}</text>
        <text class="dish-tag">{{ dish.tag }}</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { useMenuStore } from '../../store/menu'

const menuStore = useMenuStore()
const dishes = menuStore.dishes

// 新增：点击菜品时触发的方法
const handleDishClick = (dishName: string) => {
  // 判断大脑里是不是正记着要选菜（不等于 -1 就是在选菜）
  if (menuStore.currentSelectingIndex !== -1) {
    // 1. 告诉大脑：我选好这道菜了！
    menuStore.chooseDish(dishName)
    
    // 2. 选好后，自动跳回首页查看结果
    uni.switchTab({
      url: '/pages/index/index'
    })
  } else {
    // 如果只是进来随便看看，点卡片就弹个提示
    uni.showToast({
      title: '这是一道美味的' + dishName,
      icon: 'none'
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
  margin-bottom: 24px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  
  .title {
    font-size: 22px;
    font-weight: bold;
    color: #333333;
  }
  
  .subtitle {
    font-size: 14px;
    color: #999999;
  }
}

/* 使用网格布局，让菜品两两并排显示 */
.dish-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr); /* 一行放两个卡片 */
  gap: 15px; /* 卡片之间的间距 */
}

.dish-card {
  background-color: #FFFFFF;
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;

  .dish-name {
    font-size: 16px;
    font-weight: 500;
    color: #333333;
  }

  .dish-tag {
    font-size: 12px;
    color: #FF8C00;
    background-color: #FFF9E6; /* 奶黄色背景配暖橘色字，很开胃 */
    padding: 4px 8px;
    border-radius: 4px;
  }
}
</style>