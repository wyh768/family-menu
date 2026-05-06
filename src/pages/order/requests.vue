<template>
  <view class="container">
    <view class="header">
      <text class="title">点单管理</text>
    </view>

    <!-- Tab切换 -->
    <view class="tab-nav">
      <view
        class="tab-item"
        :class="{ active: currentTab === 'received' }"
        @click="currentTab = 'received'"
      >
        收到的点单
      </view>
      <view
        class="tab-item"
        :class="{ active: currentTab === 'sent' }"
        @click="currentTab = 'sent'"
      >
        我发起的
      </view>
    </view>

    <!-- 收到的点单 -->
    <view class="order-list" v-if="currentTab === 'received'">
      <view class="order-card" v-for="order in receivedOrders" :key="order._id">
        <view class="order-header">
          <view class="requester-info">
            <image
              v-if="order.requesterAvatar"
              class="requester-avatar"
              :src="order.requesterAvatar"
              mode="aspectFill"
            />
            <text class="requester-name">{{ order.requesterName }}</text>
          </view>
          <view class="status-badge" :class="order.status">
            {{ getStatusText(order.status) }}
          </view>
        </view>

        <view class="order-content">
          <image
            v-if="order.dishImage"
            class="dish-image"
            :src="order.dishImage"
            mode="aspectFill"
          />
          <view class="dish-info">
            <text class="dish-name">{{ order.dishName }}</text>
            <text class="order-date">希望日期：{{ order.requestedDate }}</text>
            <text class="order-message" v-if="order.message">留言：{{ order.message }}</text>
          </view>
        </view>

        <view class="order-actions" v-if="order.status === 'pending'">
          <button class="reject-btn" @click="handleReject(order._id)">拒绝</button>
          <button class="accept-btn" @click="handleAccept(order._id)">接受</button>
        </view>

        <view class="order-completed" v-else-if="order.status === 'completed'">
          <button class="complete-btn" @click="markCompleted(order._id)">标记完成</button>
        </view>
      </view>

      <view class="empty-state" v-if="receivedOrders.length === 0">
        <text class="empty-icon">📭</text>
        <text class="empty-text">暂无收到的点单</text>
      </view>
    </view>

    <!-- 发起的点单 -->
    <view class="order-list" v-if="currentTab === 'sent'">
      <view class="order-card" v-for="order in sentOrders" :key="order._id">
        <view class="order-header">
          <text class="dish-name-main">{{ order.dishName }}</text>
          <view class="status-badge" :class="order.status">
            {{ getStatusText(order.status) }}
          </view>
        </view>

        <view class="order-content">
          <image
            v-if="order.dishImage"
            class="dish-image"
            :src="order.dishImage"
            mode="aspectFill"
          />
          <view class="dish-info">
            <text class="chef-name">大厨：{{ order.chefName }}</text>
            <text class="order-date">希望日期：{{ order.requestedDate }}</text>
            <text class="order-message" v-if="order.responseMessage">回复：{{ order.responseMessage }}</text>
          </view>
        </view>
      </view>

      <view class="empty-state" v-if="sentOrders.length === 0">
        <text class="empty-icon">📝</text>
        <text class="empty-text">还没有点过单</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/user'
import { OrderService } from '@/services/order.service'
import { resolveCloudUrls } from '@/services/cloud'
import type { Order, OrderStatus } from '@/types'

const userStore = useUserStore()

const currentTab = ref<'received' | 'sent'>('received')
const receivedOrders = ref<Order[]>([])
const sentOrders = ref<Order[]>([])

onShow(() => {
  loadOrders()
})

async function loadOrders() {
  if (!userStore.userInfo) return

  const userId = userStore.userInfo._id
  const rawReceived = await OrderService.getMyOrders(userId)
  const rawSent = await OrderService.getMyRequests(userId)
  const allUrls = [...rawReceived, ...rawSent].flatMap(o => [
    o.dishImage, o.requesterAvatar
  ]).filter(Boolean) as string[]
  const urlMap = await resolveCloudUrls(allUrls)
  receivedOrders.value = rawReceived.map(o => ({
    ...o,
    dishImage: o.dishImage ? (urlMap.get(o.dishImage) || o.dishImage) : o.dishImage,
    requesterAvatar: o.requesterAvatar ? (urlMap.get(o.requesterAvatar) || o.requesterAvatar) : o.requesterAvatar
  }))
  sentOrders.value = rawSent.map(o => ({
    ...o,
    dishImage: o.dishImage ? (urlMap.get(o.dishImage) || o.dishImage) : o.dishImage,
    requesterAvatar: o.requesterAvatar ? (urlMap.get(o.requesterAvatar) || o.requesterAvatar) : o.requesterAvatar
  }))
}

function getStatusText(status: OrderStatus): string {
  const map: Record<OrderStatus, string> = {
    pending: '待处理',
    accepted: '已接受',
    completed: '已完成',
    rejected: '已拒绝'
  }
  return map[status] || status
}

async function handleAccept(orderId: string) {
  uni.showModal({
    title: '确认接受',
    content: '确定要接受这个点单吗？',
    success: async (res) => {
      if (res.confirm) {
        const success = await OrderService.updateOrderStatus({
          orderId,
          status: 'accepted'
        })
        if (success) {
          uni.showToast({ title: '已接受', icon: 'success' })
          loadOrders()
        }
      }
    }
  })
}

async function handleReject(orderId: string) {
  uni.showModal({
    title: '确认拒绝',
    content: '确定要拒绝这个点单吗？',
    success: async (res) => {
      if (res.confirm) {
        const success = await OrderService.updateOrderStatus({
          orderId,
          status: 'rejected',
          responseMessage: '大厨暂时无法制作'
        })
        if (success) {
          uni.showToast({ title: '已拒绝', icon: 'none' })
          loadOrders()
        }
      }
    }
  })
}

async function markCompleted(orderId: string) {
  const success = await OrderService.updateOrderStatus({
    orderId,
    status: 'completed'
  })
  if (success) {
    uni.showToast({ title: '已完成', icon: 'success' })
    loadOrders()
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

  .title {
    font-size: 22px;
    font-weight: bold;
    color: #222;
  }
}

.tab-nav {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;

  .tab-item {
    flex: 1;
    text-align: center;
    padding: 12px;
    background-color: #FFFFFF;
    border-radius: 24px;
    font-size: 15px;
    color: #555;

    &.active {
      background: linear-gradient(135deg, #E8A0B0, #F5A87A);
      color: #FFFFFF;
    }
  }
}

.order-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.order-card {
  background-color: #FFFFFF;
  border-radius: 16px;
  padding: 16px;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.06);

  .order-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;

    .requester-info {
      display: flex;
      align-items: center;
      gap: 8px;

      .requester-avatar {
        width: 36px;
        height: 36px;
        border-radius: 50%;
        background-color: #F0F0F0;
      }

      .requester-name {
        font-size: 15px;
        font-weight: 600;
        color: #222;
      }
    }

    .dish-name-main {
      font-size: 16px;
      font-weight: bold;
      color: #222;
    }

    .status-badge {
      font-size: 12px;
      padding: 4px 12px;
      border-radius: 12px;

      &.pending {
        background-color: #FFF8F5;
        color: #F5A87A;
      }

      &.accepted {
        background-color: #E6F7FF;
        color: #1890FF;
      }

      &.completed {
        background-color: #F6FFED;
        color: #52C41A;
      }

      &.rejected {
        background-color: #FFF1F0;
        color: #FF4D4F;
      }
    }
  }

  .order-content {
    display: flex;
    gap: 12px;
    margin-bottom: 12px;

    .dish-image {
      width: 88px;
      height: 88px;
      border-radius: 12px;
      background-color: #F0F0F0;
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

      .chef-name, .order-date, .order-message {
        font-size: 13px;
        color: #999;
      }

      .order-message {
        color: #555;
      }
    }
  }

  .order-actions {
    display: flex;
    gap: 12px;
    padding-top: 12px;
    border-top: 1px solid #F0F0F0;

    button {
      flex: 1;
      height: 44px;
      border-radius: 24px;
      font-size: 15px;
    }

    .reject-btn {
      background-color: #FFFFFF;
      color: #FF4D4F;
      border: 1.5px solid #FF4D4F;
    }

    .accept-btn {
      background: linear-gradient(135deg, #E8A0B0, #F5A87A);
      color: #FFFFFF;
    }
  }

  .order-completed {
    padding-top: 12px;
    border-top: 1px solid #F0F0F0;

    .complete-btn {
      width: 100%;
      height: 44px;
      background-color: #52C41A;
      color: #FFFFFF;
      border-radius: 24px;
      font-size: 15px;
    }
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
</style>
