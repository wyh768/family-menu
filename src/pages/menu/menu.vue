<template>
  <view class="container">
    <view class="header">
      <text class="title">家庭私房菜 📖</text>
      <text class="subtitle">记录家人爱吃的每一道菜</text>
    </view>

    <view class="dish-grid">
      <view class="dish-card" v-for="(dish, index) in dishes" :key="index">
        <text class="dish-name">{{ dish.name }}</text>
        <text class="dish-tag">{{ dish.tag }}</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'

// 核心数据：模拟咱们的家庭菜谱
const dishes = ref([
  { name: '西红柿炒鸡蛋', tag: '家常素菜' },
  { name: '土豆炖牛腩', tag: '招牌硬菜' },
  { name: '紫菜蛋花汤', tag: '快手汤羹' },
  { name: '清炒时蔬', tag: '健康轻食' }
])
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