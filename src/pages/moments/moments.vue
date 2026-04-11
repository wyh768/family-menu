<template>
  <view class="container">
    <view class="header">
      <text class="title">家庭灵感圈 🌟</text>
      <text class="subtitle">看看大家今天都在吃什么</text>
    </view>

    <view class="post-list">
      <view class="post-card" v-for="(post, index) in posts" :key="index">
        <view class="post-header">
          <view class="avatar">{{ post.author[0] }}</view>
          <view class="user-info">
            <text class="author">{{ post.author }}</text>
            <text class="time">{{ post.time }}</text>
          </view>
        </view>
        
        <text class="content">{{ post.content }}</text>
        
        <view class="image-placeholder" v-if="post.hasImage">
          <text>📷 美食照片</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'

// 核心数据：模拟灵感圈的动态
const posts = ref([
  {
    author: '妈妈',
    time: '刚刚',
    content: '今天尝试了新学的糖醋排骨，味道很不错哦！大家晚上多吃点饭🍚',
    hasImage: true
  },
  {
    author: '爸爸',
    time: '昨天 19:30',
    content: '下班路上买了大家爱吃的水果，已经洗好放在冰箱啦~',
    hasImage: false
  }
])
</script>

<style lang="scss" scoped>
.container {
  padding: 20px;
  min-height: 100vh;
  background-color: #F8F8F8;
}

.header {
  margin-bottom: 20px;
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

/* 动态列表容器 */
.post-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* 单条动态卡片 */
.post-card {
  background-color: #FFFFFF;
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  display: flex;
  flex-direction: column;
  gap: 12px;

  .post-header {
    display: flex;
    align-items: center;
    gap: 12px;

    /* 简单的圆形文字头像 */
    .avatar {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background-color: #FF8C00;
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: bold;
      font-size: 16px;
    }

    .user-info {
      display: flex;
      flex-direction: column;

      .author {
        font-size: 15px;
        font-weight: 500;
        color: #333333;
      }

      .time {
        font-size: 12px;
        color: #999999;
      }
    }
  }

  .content {
    font-size: 15px;
    color: #444444;
    line-height: 1.5;
  }

  /* 图片的占位框，用奶黄色背景 */
  .image-placeholder {
    height: 150px;
    background-color: #FFF9E6;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #FF8C00;
    font-size: 14px;
  }
}
</style>