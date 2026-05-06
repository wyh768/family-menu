import { defineStore } from 'pinia'
import { ref } from 'vue'
import { OrderService } from '@/services/order.service'
import { resolveCloudUrls } from '@/services/cloud'
import { useUserStore } from './user'
import type { Order, OrderStatus } from '@/types'

export const useOrderStore = defineStore('order', () => {
  const receivedOrders = ref<Order[]>([])
  const sentOrders = ref<Order[]>([])
  const isLoading = ref(false)

  async function resolveOrderUrls(orders: Order[]): Promise<Order[]> {
    const urls = orders.flatMap(o => [
      o.dishImage,
      o.requesterAvatar
    ]).filter(Boolean) as string[]
    const urlMap = await resolveCloudUrls(urls)
    return orders.map(o => ({
      ...o,
      dishImage: o.dishImage ? (urlMap.get(o.dishImage) || o.dishImage) : o.dishImage,
      requesterAvatar: o.requesterAvatar ? (urlMap.get(o.requesterAvatar) || o.requesterAvatar) : o.requesterAvatar
    }))
  }

  /**
   * 获取收到的点单
   */
  async function fetchReceivedOrders() {
    const userStore = useUserStore()
    const userId = userStore.userInfo?._id

    if (!userId) {
      receivedOrders.value = []
      return
    }

    isLoading.value = true
    try {
      receivedOrders.value = await resolveOrderUrls(await OrderService.getMyOrders(userId))
    } catch (error) {
      console.error('获取收到的点单失败:', error)
    } finally {
      isLoading.value = false
    }
  }

  /**
   * 获取发起的点单
   */
  async function fetchSentOrders() {
    const userStore = useUserStore()
    const userId = userStore.userInfo?._id

    if (!userId) {
      sentOrders.value = []
      return
    }

    isLoading.value = true
    try {
      sentOrders.value = await resolveOrderUrls(await OrderService.getMyRequests(userId))
    } catch (error) {
      console.error('获取发起的点单失败:', error)
    } finally {
      isLoading.value = false
    }
  }

  /**
   * 获取所有点单
   */
  async function fetchAllOrders() {
    await Promise.all([fetchReceivedOrders(), fetchSentOrders()])
  }

  /**
   * 更新订单状态
   */
  async function updateOrderStatus(orderId: string, status: OrderStatus, responseMessage?: string): Promise<boolean> {
    try {
      const success = await OrderService.updateOrderStatus({
        orderId,
        status,
        responseMessage
      })

      if (success) {
        await fetchAllOrders()
      }

      return success
    } catch (error) {
      console.error('更新订单状态失败:', error)
      return false
    }
  }

  /**
   * 取消订单
   */
  async function cancelOrder(orderId: string): Promise<boolean> {
    try {
      const success = await OrderService.cancelOrder(orderId)
      if (success) {
        await fetchAllOrders()
      }
      return success
    } catch (error) {
      console.error('取消订单失败:', error)
      return false
    }
  }

  return {
    receivedOrders,
    sentOrders,
    isLoading,
    fetchReceivedOrders,
    fetchSentOrders,
    fetchAllOrders,
    updateOrderStatus,
    cancelOrder
  }
})
