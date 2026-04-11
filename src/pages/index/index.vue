<template>
  <view class="container">
    <view class="header">
      <text class="greeting">今天想给家人做点什么？🍳</text>
    </view>

    <view class="meal-list">
      <view class="meal-card" v-for="(meal, index) in meals" :key="index">
        <text class="meal-title">{{ meal.name }}</text>
        <text class="meal-desc">点击添加菜品</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'

// 核心数据：定义三餐的名称
const meals = ref([
  { name: '早餐' },
  { name: '午餐' },
  { name: '晚餐' }
])
</script>

<style lang="scss" scoped>
/* 页面的整体背景 */
.container {
  padding: 20px;
  min-height: 100vh;
  background-color: #F8F8F8; 
}

/* 欢迎语的样式 */
.header {
  margin-bottom: 20px;
  .greeting {
    font-size: 20px;
    font-weight: bold;
    color: #333333;
  }
}

/* 列表的排版 */
.meal-list {
  display: flex;
  flex-direction: column;
  gap: 15px; /* 卡片之间的上下间距 */
}

/* 单个三餐卡片的样式 */
.meal-card {
  background-color: #FFFFFF;
  border-radius: 12px; /* 圆角让卡片看起来更柔和 */
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04); /* 添加一点淡淡的阴影，增加立体感 */
  display: flex;
  flex-direction: column;
  gap: 8px;

  .meal-title {
    font-size: 18px;
    font-weight: bold;
    color: #FF8C00; /* 使用我们的暖橘色主题色 */
  }

  .meal-desc {
    font-size: 14px;
    color: #999999;
  }
}
</style>