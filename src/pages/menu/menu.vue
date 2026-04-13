<template>
  <view class="container">
    <view class="header">
      <text class="title">家庭私房菜 📖</text>
      <text class="subtitle">记录家人爱吃的每一道菜</text>
    </view>

    <view class="add-dish-box">
      <input class="dish-input" type="text" v-model="newDishName" placeholder="输入新菜名" />
      <button class="add-btn" @click="handleAddDish">添加</button>
    </view>

    <view class="dish-list">
      <view class="dish-card" v-for="(dish, index) in dishes" :key="index" @click="handleDishClick(dish.name)">
        <text class="dish-name">{{ dish.name }}</text>
        <text class="dish-tag">{{ dish.tag }}</text>
        
        <view class="delete-icon" @click.stop="confirmDelete(index)">×</view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useMenuStore } from '../../store/menu'

const menuStore = useMenuStore()
const dishes = menuStore.dishes
const newDishName = ref('')

const handleAddDish = () => {
  if (!newDishName.value) return
  menuStore.addNewDish(newDishName.value)
  newDishName.value = ''
}

// 🌟 新增：删除确认
const confirmDelete = (index: number) => {
  uni.showModal({
    title: '提示',
    content: '确定要删掉这道菜吗？',
    success: (res) => {
      if (res.confirm) {
        menuStore.deleteDish(index)
      }
    }
  })
}

const handleDishClick = (dishName: string) => {
  if (menuStore.currentSelectingIndex !== -1) {
    menuStore.chooseDish(dishName)
    uni.switchTab({ url: '/pages/index/index' })
  }
}
</script>

<style lang="scss" scoped>
/* 此处保留之前的样式，并在末尾添加 delete-icon 样式 */
.container { padding: 20px; min-height: 100vh; background-color: #F8F8F8; }
.header { margin-bottom: 20px; display: flex; flex-direction: column; gap: 8px; 
  .title { font-size: 22px; font-weight: bold; }
  .subtitle { font-size: 14px; color: #999999; }
}
.add-dish-box { display: flex; gap: 10px; margin-bottom: 24px;
  .dish-input { flex: 1; background: #fff; height: 44px; border-radius: 8px; padding: 0 15px; border: 1px solid #eee; }
  .add-btn { width: 80px; background: #FF8C00; color: #fff; border-radius: 8px; font-size: 15px; line-height: 44px; }
}
.dish-list { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; }
.dish-card { 
  background: #fff; border-radius: 12px; padding: 16px; position: relative; /* 必须加相对定位 */
  display: flex; flex-direction: column; gap: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.04);
  .dish-name { font-size: 16px; font-weight: bold; }
  .dish-tag { font-size: 12px; color: #FF8C00; background: #FFF9E6; padding: 4px 8px; border-radius: 4px; align-self: flex-start; }
  
  /* 🌟 删除按钮样式 */
  .delete-icon {
    position: absolute; top: 8px; right: 8px;
    width: 20px; height: 20px; line-height: 18px; text-align: center;
    background: #FF4D4F; color: #fff; border-radius: 50%; font-size: 16px;
  }
}
</style>