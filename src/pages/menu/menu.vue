<template>
  <view class="container">
    <view class="header">
      <text class="title">家庭私房菜 📖</text>
      <text class="subtitle">记录家人爱吃的每一道菜</text>
    </view>

    <view class="add-dish-box">
      <input class="dish-input" type="text" v-model="newDishName" placeholder="输入新菜名，如：红烧肉" />
      <button class="add-btn" @click="handleAddDish">添加</button>
    </view>

    <view class="dish-list">
      <view class="dish-card" v-for="(dish, index) in dishes" :key="index" @click="handleDishClick(dish.name)">
        <text class="dish-name">{{ dish.name }}</text>
        <text class="dish-tag">{{ dish.tag }}</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useMenuStore } from '../../store/menu'

const menuStore = useMenuStore()
const dishes = menuStore.dishes

// 🌟 新增：用于绑定输入框里的内容
const newDishName = ref('')

// 🌟 新增：点击添加按钮时的执行逻辑
const handleAddDish = () => {
  if (!newDishName.value) {
    uni.showToast({ title: '菜名不能为空哦', icon: 'none' })
    return
  }
  // 1. 呼叫大脑，存入新菜
  menuStore.addNewDish(newDishName.value)
  // 2. 存完之后，把输入框清空，方便下次输入
  newDishName.value = ''
  // 3. 弹个小提示框庆祝一下
  uni.showToast({ title: '添加成功！', icon: 'success' })
}

// 原有的：点击菜品去首页上菜的逻辑
const handleDishClick = (dishName: string) => {
  if (menuStore.currentSelectingIndex !== -1) {
    menuStore.chooseDish(dishName)
    uni.switchTab({
      url: '/pages/index/index'
    })
  } else {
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

/* 🌟 新增：输入框和按钮的排版样式 */
.add-dish-box {
  display: flex;
  gap: 10px;
  margin-bottom: 24px;

  .dish-input {
    flex: 1;
    background-color: #FFFFFF;
    height: 44px;
    border-radius: 8px;
    padding: 0 15px;
    font-size: 15px;
    border: 1px solid #EEEEEE;
  }

  .add-btn {
    width: 80px;
    height: 44px;
    line-height: 44px;
    background-color: #FF8C00;
    color: #FFFFFF;
    font-size: 15px;
    border-radius: 8px;
    margin: 0;
    
    /* 清除微信小程序/H5按钮自带的边框 */
    &::after {
      border: none;
    }
  }
}

.dish-list {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 15px;
}

.dish-card {
  background-color: #FFFFFF;
  border-radius: 12px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);

  .dish-name {
    font-size: 16px;
    font-weight: bold;
    color: #333333;
  }

  .dish-tag {
    font-size: 12px;
    color: #FF8C00;
    background-color: #FFF9E6;
    padding: 4px 8px;
    border-radius: 4px;
    align-self: flex-start;
  }
}
</style>