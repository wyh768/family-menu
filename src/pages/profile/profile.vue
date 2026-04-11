<template>
  <view class="container">
    <view class="user-card">
      <view class="avatar-wrap">
        <text class="avatar-text">家</text>
      </view>
      <view class="user-info">
        <text class="user-name">幸福一家人</text>
        <text class="user-role">当前角色：家庭大厨 🧑‍🍳</text>
      </view>
    </view>

    <view class="menu-list">
      <view class="menu-item" v-for="(item, index) in menuItems" :key="index">
        <text class="item-text">{{ item.name }}</text>
        <text class="item-arrow">></text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'

// 核心数据：设置列表
const menuItems = ref([
  { name: '👨‍👩‍👧‍👦 家庭成员管理' },
  { name: '⭐ 我的收藏菜谱' },
  { name: '⚙️ 偏好设置' },
  { name: '💡 关于家庭菜单' }
])
</script>

<style lang="scss" scoped>
.container {
  padding: 20px;
  min-height: 100vh;
  background-color: #F8F8F8;
}

/* 用户信息卡片：使用暖橘色作为大背景，非常亮眼 */
.user-card {
  background-color: #FF8C00; 
  border-radius: 16px;
  padding: 30px 20px;
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 24px;
  box-shadow: 0 4px 12px rgba(255, 140, 0, 0.2);

  .avatar-wrap {
    width: 64px;
    height: 64px;
    background-color: #FFFFFF;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;

    .avatar-text {
      font-size: 24px;
      font-weight: bold;
      color: #FF8C00;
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

/* 菜单列表容器 */
.menu-list {
  background-color: #FFFFFF;
  border-radius: 12px;
  padding: 0 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);

  .menu-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16px 0;
    border-bottom: 1px solid #F0F0F0; /* 列表项之间的分割线 */

    /* 最后一项不需要分割线 */
    &:last-child {
      border-bottom: none;
    }

    .item-text {
      font-size: 16px;
      color: #333333;
    }

    .item-arrow {
      font-size: 16px;
      color: #CCCCCC;
      font-weight: bold;
    }
  }
}
</style>