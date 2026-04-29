<template>
  <view class="container">
    <!-- 页面头部 -->
    <view class="header">
      <text class="title">家庭私房菜 📖</text>
      <text class="subtitle">记录家人爱吃的每一道菜</text>
    </view>

    <!-- 搜索栏 -->
    <view class="search-bar">
      <input
        class="search-input"
        v-model="searchQuery"
        placeholder="搜索菜品..."
        confirm-type="search"
      />
      <text class="search-clear" v-if="searchQuery" @click="searchQuery = ''">×</text>
    </view>

    <!-- 分类Tab -->
    <view class="tab-nav">
      <view
        class="tab-item"
        :class="{ active: currentCategory === 'all' }"
        @click="changeCategory('all')"
      >
        全部
      </view>
      <view
        class="tab-item"
        :class="{ active: currentCategory === 'specialty' }"
        @click="changeCategory('specialty')"
      >
        我的拿手菜
      </view>
      <view
        class="tab-item"
        :class="{ active: currentCategory === 'wantToTry' }"
        @click="changeCategory('wantToTry')"
      >
        想吃收藏
      </view>
    </view>

    <!-- 添加菜品入口 -->
    <view class="add-entry" @click="showAddModal = true">
      <text class="add-icon">+</text>
      <text class="add-text">添加新菜品</text>
    </view>

    <!-- 排序模式切换 -->
    <view class="sort-toggle" v-if="filteredDishes.length > 0">
      <text class="toggle-btn" @click="isEditMode = !isEditMode">
        {{ isEditMode ? '完成排序' : '排序菜品' }}
      </text>
    </view>

    <!-- 菜品列表 -->
    <view class="dish-list" v-if="filteredDishes.length > 0">
      <view
        class="dish-card"
        :class="{ editing: isEditMode }"
        v-for="dish in filteredDishes"
        :key="dish._id"
        @click="handleDishClick(dish)"
      >
        <!-- 排序箭头（编辑模式） -->
        <view class="sort-arrows" v-if="isEditMode">
          <text class="arrow-up" @click.stop="moveDish(dish._id, 'up')">↑</text>
          <text class="arrow-down" @click.stop="moveDish(dish._id, 'down')">↓</text>
        </view>

        <image
          v-if="dish.image"
          class="dish-image"
          :src="dish.image"
          mode="aspectFill"
        />
        <view v-else class="dish-image-placeholder">
          <text class="placeholder-icon">🍲</text>
        </view>

        <view class="dish-info">
          <text class="dish-name">{{ dish.name }}</text>
          <text class="dish-tag" v-if="dish.tag">{{ dish.tag }}</text>
        </view>

        <view class="dish-actions">
          <view class="action-btn delete-btn" @click.stop="confirmDelete(dish._id)">
            <text class="action-icon">×</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 空状态 -->
    <view class="empty-state" v-else>
      <text class="empty-icon">🍽️</text>
      <text class="empty-text">还没有菜品，快去添加吧~</text>
    </view>

    <!-- 添加菜品弹窗 -->
    <view class="modal-mask" v-if="showAddModal" @click="showAddModal = false">
      <view class="modal-content" @click.stop>
        <view class="modal-header">
          <text class="modal-title">添加新菜品</text>
          <text class="modal-close" @click="showAddModal = false">×</text>
        </view>

        <view class="modal-body">
          <!-- 图片上传 -->
          <view class="upload-area" @click="chooseImage">
            <image v-if="newDishImage" class="preview-image" :src="newDishImage" mode="aspectFill" />
            <view v-else class="upload-placeholder">
              <text class="upload-icon">📷</text>
              <text class="upload-text">点击上传菜品图片</text>
            </view>
          </view>

          <!-- 菜名输入 -->
          <input
            class="dish-input"
            type="text"
            v-model="newDishName"
            placeholder="输入菜名"
          />

          <!-- 分类选择 -->
          <view class="category-select">
            <text class="select-label">分类：</text>
            <view class="select-options">
              <view
                class="option"
                :class="{ active: newDishCategory === 'specialty' }"
                @click="newDishCategory = 'specialty'"
              >
                拿手菜
              </view>
              <view
                class="option"
                :class="{ active: newDishCategory === 'wantToTry' }"
                @click="newDishCategory = 'wantToTry'"
              >
                想吃
              </view>
            </view>
          </view>
        </view>

        <view class="modal-footer">
          <button class="cancel-btn" @click="showAddModal = false">取消</button>
          <button class="confirm-btn" @click="handleAddDish" :disabled="!newDishName">确定添加</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { storeToRefs } from 'pinia'
import { useMenuStore } from '@/store/menu'
import { useUserStore } from '@/store/user'
import { UploadService } from '@/services/upload.service'
import { ContentCheckService } from '@/services/content_check.service'
import type { Dish, DishCategory } from '@/types'

const menuStore = useMenuStore()
const userStore = useUserStore()
const { filteredDishes, currentCategory, searchQuery } = storeToRefs(menuStore)

// 添加菜品弹窗状态
const showAddModal = ref(false)
const isEditMode = ref(false)
const newDishName = ref('')
const newDishImage = ref('')
const newDishImageFile = ref('') // 云存储fileID
const newDishCategory = ref<DishCategory>('specialty')

// 每次进入页面获取菜品
onShow(() => {
  if (userStore.hasFamily) {
    menuStore.fetchDishes()
  }
})

// 切换分类
function changeCategory(category: DishCategory | 'all') {
  menuStore.setCategory(category)
}

// 选择图片
async function chooseImage() {
  // #ifdef MP-WEIXIN
  try {
    const res = await uni.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera']
    })

    if (res.tempFilePaths && res.tempFilePaths.length > 0) {
      const localPath = res.tempFilePaths[0]

      const imageCheck = await ContentCheckService.checkImage(localPath)
      if (!imageCheck.pass) {
        uni.showToast({ title: '图片内容不合规', icon: 'none' })
        return
      }
      if (imageCheck.error) {
        uni.showToast({ title: imageCheck.error, icon: 'none' })
      }

      newDishImage.value = localPath

      // 上传到云存储
      const fileID = await UploadService.uploadDishImage(localPath)
      if (fileID) {
        newDishImageFile.value = fileID
      }
    }
  } catch (error) {
    console.error('选择图片失败:', error)
  }
  // #endif
}

// 添加菜品
async function handleAddDish() {
  if (!newDishName.value.trim()) {
    uni.showToast({ title: '请输入菜名', icon: 'none' })
    return
  }

  const success = await menuStore.addNewDish({
    name: newDishName.value.trim(),
    image: newDishImageFile.value,
    tag: '🌟 新品',
    category: newDishCategory.value
  })

  if (success) {
    uni.showToast({ title: '添加成功', icon: 'success' })
    // 重置表单
    showAddModal.value = false
    newDishName.value = ''
    newDishImage.value = ''
    newDishImageFile.value = ''
    newDishCategory.value = 'specialty'
  } else {
    uni.showToast({ title: '添加失败', icon: 'none' })
  }
}

// 确认删除
function confirmDelete(dishId: string) {
  uni.showModal({
    title: '提示',
    content: '确定要删除这道菜吗？',
    success: async (res) => {
      if (res.confirm) {
        const success = await menuStore.deleteDish(dishId)
        if (success) {
          uni.showToast({ title: '删除成功', icon: 'success' })
        }
      }
    }
  })
}

// 点击菜品
function handleDishClick(dish: Dish) {
  if (isEditMode.value) return
  // 如果是从首页选择菜品来的
  if (menuStore.currentSelectingIndex !== -1) {
    menuStore.chooseDish(dish)
    uni.switchTab({ url: '/pages/index/index' })
  } else {
    // 否则跳转到菜品详情页
    uni.navigateTo({ url: `/pages/dish/detail?id=${dish._id}` })
  }
}

// 移动菜品排序
async function moveDish(dishId: string, direction: 'up' | 'down') {
  const success = await menuStore.moveDish(dishId, direction)
  if (!success) {
    uni.showToast({ title: '排序失败', icon: 'none' })
  }
}
</script>

<style lang="scss" scoped>
.container {
  padding: 16px;
  min-height: 100vh;
  background-color: #F7F8FA;
}

.header {
  margin-bottom: 16px;
  display: flex;
  flex-direction: column;
  gap: 4px;

  .title {
    font-size: 22px;
    font-weight: bold;
    color: #222;
  }

  .subtitle {
    font-size: 14px;
    color: #999;
  }
}

.search-bar {
  display: flex;
  align-items: center;
  background-color: #FFFFFF;
  border-radius: 24px;
  padding: 0 16px;
  margin-bottom: 16px;
  height: 44px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);

  .search-input {
    flex: 1;
    height: 44px;
    font-size: 14px;
  }

  .search-clear {
    font-size: 18px;
    color: #999;
    padding: 0 4px;
  }
}

.tab-nav {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
  overflow-x: auto;
  white-space: nowrap;

  .tab-item {
    flex-shrink: 0;
    padding: 8px 16px;
    border-radius: 24px;
    font-size: 14px;
    color: #555;
    background-color: #FFFFFF;

    &.active {
      background: linear-gradient(135deg, #E8A0B0, #F5A87A);
      color: #FFFFFF;
    }
  }
}

.add-entry {
  background-color: #FFFFFF;
  border: 2px dashed #F5A87A;
  border-radius: 16px;
  padding: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-bottom: 16px;

  .add-icon {
    font-size: 24px;
    color: #F5A87A;
  }

  .add-text {
    font-size: 15px;
    color: #F5A87A;
  }
}

.sort-toggle {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 8px;

  .toggle-btn {
    font-size: 14px;
    color: #F5A87A;
    padding: 6px 12px;
    border-radius: 12px;
  }
}

.dish-list {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.dish-card {
  background-color: #FFFFFF;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.06);
  position: relative;

  &.editing {
    border: 2px solid #F5A87A;
  }

  .sort-arrows {
    position: absolute;
    top: 8px;
    left: 8px;
    display: flex;
    flex-direction: column;
    gap: 4px;

    .arrow-up, .arrow-down {
      width: 24px;
      height: 24px;
      background: linear-gradient(135deg, #E8A0B0, #F5A87A);
      color: #FFFFFF;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 14px;
    }
  }

  .dish-image {
    width: 100%;
    height: 140px;
    background-color: #F0F0F0;
  }

  .dish-image-placeholder {
    width: 100%;
    height: 140px;
    background-color: #FFF8F5;
    display: flex;
    align-items: center;
    justify-content: center;

    .placeholder-icon {
      font-size: 48px;
    }
  }

  .dish-info {
    padding: 12px;
    display: flex;
    flex-direction: column;
    gap: 6px;

    .dish-name {
      font-size: 15px;
      font-weight: bold;
      color: #222;
    }

    .dish-tag {
      font-size: 12px;
      color: #F5A87A;
      background: #FFF8F5;
      padding: 2px 10px;
      border-radius: 12px;
      align-self: flex-start;
    }
  }

  .dish-actions {
    position: absolute;
    top: 8px;
    right: 8px;

    .action-btn {
      width: 24px;
      height: 24px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;

      &.delete-btn {
        background-color: rgba(255, 77, 79, 0.9);

        .action-icon {
          color: #FFFFFF;
          font-size: 16px;
        }
      }
    }
  }
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;

  .empty-icon {
    font-size: 64px;
    margin-bottom: 16px;
  }

  .empty-text {
    font-size: 14px;
    color: #999;
  }
}

// 弹窗样式
.modal-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999;
}

.modal-content {
  width: 85%;
  max-width: 350px;
  background-color: #FFFFFF;
  border-radius: 16px;
  overflow: hidden;
}

.modal-header {
  padding: 16px 20px;
  border-bottom: 1px solid #F0F0F0;
  display: flex;
  justify-content: space-between;
  align-items: center;

  .modal-title {
    font-size: 17px;
    font-weight: bold;
    color: #222;
  }

  .modal-close {
    font-size: 24px;
    color: #999;
    padding: 0 8px;
  }
}

.modal-body {
  padding: 20px;

  .upload-area {
    width: 100%;
    height: 150px;
    border-radius: 12px;
    overflow: hidden;
    margin-bottom: 16px;

    .preview-image {
      width: 100%;
      height: 100%;
    }

    .upload-placeholder {
      width: 100%;
      height: 100%;
      background-color: #F7F8FA;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 8px;

      .upload-icon {
        font-size: 32px;
      }

      .upload-text {
        font-size: 14px;
        color: #999;
      }
    }
  }

  .dish-input {
    width: 100%;
    height: 48px;
    background-color: #F7F8FA;
    border-radius: 24px;
    padding: 0 16px;
    font-size: 15px;
    margin-bottom: 16px;
  }

  .category-select {
    display: flex;
    align-items: center;
    gap: 12px;

    .select-label {
      font-size: 14px;
      color: #555;
    }

    .select-options {
      display: flex;
      gap: 8px;

      .option {
        padding: 6px 16px;
        border-radius: 24px;
        font-size: 13px;
        background-color: #F7F8FA;
        color: #555;

        &.active {
          background: linear-gradient(135deg, #E8A0B0, #F5A87A);
          color: #FFFFFF;
        }
      }
    }
  }
}

.modal-footer {
  padding: 16px 20px;
  display: flex;
  gap: 12px;

  button {
    flex: 1;
    height: 48px;
    border-radius: 24px;
    font-size: 15px;

    &.cancel-btn {
      background-color: #F7F8FA;
      color: #555;
    }

    &.confirm-btn {
      background: linear-gradient(135deg, #E8A0B0, #F5A87A);
      color: #FFFFFF;

      &[disabled] {
        background-color: #FFB84D;
        color: rgba(255, 255, 255, 0.6);
      }
    }
  }
}
</style>
