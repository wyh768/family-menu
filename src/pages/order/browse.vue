<template>
  <view class="container">
    <view class="header">
      <text class="title">选择要点的菜</text>
      <text class="subtitle">选择一道菜，让家人为你做</text>
    </view>

    <!-- 菜品列表 -->
    <view class="dish-list" v-if="dishes.length > 0">
      <view class="dish-card" v-for="dish in dishes" :key="dish._id">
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

        <button class="order-btn" @click="showOrderModal(dish)">
          点单
        </button>
      </view>
    </view>

    <!-- 空状态 -->
    <view class="empty-state" v-else>
      <text class="empty-icon">🍽️</text>
      <text class="empty-text">菜品库是空的，快去添加吧~</text>
    </view>

    <!-- 点单弹窗 -->
    <view class="modal-mask" v-if="showModal" @click="showModal = false">
      <view class="modal-content" @click.stop>
        <view class="modal-header">
          <text class="modal-title">确认点单</text>
          <text class="modal-close" @click="showModal = false">×</text>
        </view>

        <view class="modal-body">
          <view class="selected-dish">
            <image
              v-if="selectedDish?.image"
              class="selected-image"
              :src="selectedDish.image"
              mode="aspectFill"
            />
            <text class="selected-name">{{ selectedDish?.name }}</text>
          </view>

          <view class="form-item">
            <text class="label">希望什么时候做？</text>
            <picker mode="date" :value="selectedDate" @change="onDateChange">
              <view class="picker">{{ selectedDate }}</view>
            </picker>
          </view>

          <view class="form-item">
            <text class="label">留言（可选）</text>
            <textarea
              class="message-input"
              v-model="orderMessage"
              placeholder="说点什么..."
              maxlength="100"
            />
          </view>
        </view>

        <view class="modal-footer">
          <button class="cancel-btn" @click="showModal = false">取消</button>
          <button class="confirm-btn" @click="submitOrder">确认点单</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { useMenuStore } from '@/store/menu'
import { useUserStore } from '@/store/user'
import { OrderService } from '@/services/order.service'
import { DishService } from '@/services/dish.service'
import { resolveCloudUrls } from '@/services/cloud'
import { getTodayString } from '@/services/meal.service'
import type { Dish } from '@/types'

const menuStore = useMenuStore()
const userStore = useUserStore()

const dishes = ref<Dish[]>([])
const showModal = ref(false)
const selectedDish = ref<Dish | null>(null)
const selectedDate = ref(getTodayString())
const orderMessage = ref('')

onLoad(async () => {
  const familyId = userStore.userInfo?.familyId
  if (familyId) {
    const rawDishes = await DishService.getDishes(familyId)
    const images = rawDishes.map(d => d.image).filter(Boolean) as string[]
    const urlMap = await resolveCloudUrls(images)
    dishes.value = rawDishes.map(d => ({
      ...d,
      image: urlMap.get(d.image) || d.image
    }))
  }
})

function showOrderModal(dish: Dish) {
  selectedDish.value = dish
  selectedDate.value = getTodayString()
  orderMessage.value = ''
  showModal.value = true
}

function onDateChange(e: any) {
  selectedDate.value = e.detail.value
}

async function submitOrder() {
  if (!selectedDish.value || !userStore.userInfo || !userStore.familyInfo) return

  // 找到大厨（家庭创建者）
  const chef = userStore.familyInfo.members.find(m => m.role === 'chef')
  if (!chef) {
    uni.showToast({ title: '没有找到大厨', icon: 'none' })
    return
  }

  uni.showLoading({ title: '提交中...' })

  const orderId = await OrderService.createOrder({
    familyId: userStore.userInfo.familyId,
    requesterId: userStore.userInfo._id,
    requesterName: userStore.userInfo.nickName,
    requesterAvatar: userStore.userInfo.avatarUrl,
    chefId: chef.userId,
    chefName: chef.userName,
    dishId: selectedDish.value._id,
    dishName: selectedDish.value.name,
    dishImage: selectedDish.value.image || '',
    requestedDate: selectedDate.value,
    message: orderMessage.value
  })

  uni.hideLoading()

  if (orderId) {
    uni.showToast({ title: '点单成功', icon: 'success' })
    showModal.value = false
  } else {
    uni.showToast({ title: '点单失败', icon: 'none' })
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
  margin-bottom: 20px;

  .title {
    display: block;
    font-size: 22px;
    font-weight: bold;
    color: #222;
    margin-bottom: 4px;
  }

  .subtitle {
    font-size: 14px;
    color: #999;
  }
}

.dish-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.dish-card {
  background-color: #FFFFFF;
  border-radius: 16px;
  padding: 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.06);

  .dish-image {
    width: 72px;
    height: 72px;
    border-radius: 12px;
    background-color: #F0F0F0;
  }

  .dish-image-placeholder {
    width: 72px;
    height: 72px;
    border-radius: 12px;
    background-color: #FFF8F5;
    display: flex;
    align-items: center;
    justify-content: center;

    .placeholder-icon {
      font-size: 32px;
    }
  }

  .dish-info {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 6px;

    .dish-name {
      font-size: 16px;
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

  .order-btn {
    width: 70px;
    height: 40px;
    background: linear-gradient(135deg, #E8A0B0, #F5A87A);
    color: #FFFFFF;
    border-radius: 24px;
    font-size: 14px;
  }
}

.empty-state {
  padding: 60px 20px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;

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
  }
}

.modal-body {
  padding: 20px;

  .selected-dish {
    display: flex;
    align-items: center;
    gap: 12px;
    background-color: #FFF8F5;
    padding: 12px;
    border-radius: 12px;
    margin-bottom: 20px;

    .selected-image {
      width: 60px;
      height: 60px;
      border-radius: 10px;
    }

    .selected-name {
      font-size: 16px;
      font-weight: bold;
      color: #222;
    }
  }

  .form-item {
    margin-bottom: 16px;

    .label {
      display: block;
      font-size: 14px;
      color: #555;
      margin-bottom: 8px;
    }

    .picker {
      background-color: #F7F8FA;
      border-radius: 12px;
      padding: 12px 16px;
      font-size: 15px;
      color: #222;
    }

    .message-input {
      width: 100%;
      height: 80px;
      background-color: #F7F8FA;
      border-radius: 12px;
      padding: 12px 16px;
      font-size: 14px;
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
  }

  .cancel-btn {
    background-color: #F7F8FA;
    color: #555;
  }

  .confirm-btn {
    background: linear-gradient(135deg, #E8A0B0, #F5A87A);
    color: #FFFFFF;
  }
}
</style>
