import { getDatabase, serverDate } from './cloud'
import type { Order, CreateOrderParams, UpdateOrderStatusParams, OrderStatus } from '@/types'

const COLLECTION = 'Orders'

export class OrderService {
  /**
   * 获取家庭的订单列表
   */
  static async getOrders(familyId: string, status?: OrderStatus): Promise<Order[]> {
    // #ifdef MP-WEIXIN
    const db = getDatabase()
    const query: any = { familyId }
    if (status) {
      query.status = status
    }

    const { data } = await db.collection(COLLECTION)
      .where(query)
      .orderBy('createTime', 'desc')
      .limit(50)
      .get()

    return data as Order[]
    // #endif
    return []
  }

  /**
   * 获取我发起的点单
   */
  static async getMyRequests(requesterId: string): Promise<Order[]> {
    // #ifdef MP-WEIXIN
    const db = getDatabase()
    const { data } = await db.collection(COLLECTION)
      .where({ requesterId })
      .orderBy('createTime', 'desc')
      .get()

    return data as Order[]
    // #endif
    return []
  }

  /**
   * 获取我收到的点单（作为大厨）
   */
  static async getMyOrders(chefId: string): Promise<Order[]> {
    // #ifdef MP-WEIXIN
    const db = getDatabase()
    const { data } = await db.collection(COLLECTION)
      .where({ chefId })
      .orderBy('createTime', 'desc')
      .get()

    return data as Order[]
    // #endif
    return []
  }

  /**
   * 获取订单详情
   */
  static async getOrderById(orderId: string): Promise<Order | null> {
    // #ifdef MP-WEIXIN
    const db = getDatabase()
    const { data } = await db.collection(COLLECTION).doc(orderId).get()
    return data as Order
    // #endif
    return null
  }

  /**
   * 创建点单
   */
  static async createOrder(params: CreateOrderParams & {
    familyId: string
    requesterId: string
    requesterName: string
    requesterAvatar: string
    chefId: string
    chefName: string
  }): Promise<string | null> {
    // #ifdef MP-WEIXIN
    const db = getDatabase()
    const now = serverDate()

    const { _id } = await db.collection(COLLECTION).add({
      data: {
        familyId: params.familyId,
        requesterId: params.requesterId,
        requesterName: params.requesterName,
        requesterAvatar: params.requesterAvatar,
        chefId: params.chefId,
        chefName: params.chefName,
        dishId: params.dishId,
        dishName: params.dishName,
        dishImage: params.dishImage,
        status: 'pending',
        requestedDate: params.requestedDate,
        message: params.message || '',
        responseMessage: '',
        createTime: now,
        updateTime: now
      }
    })

    return _id
    // #endif
    return null
  }

  /**
   * 更新订单状态
   */
  static async updateOrderStatus(params: UpdateOrderStatusParams): Promise<boolean> {
    // #ifdef MP-WEIXIN
    const db = getDatabase()
    try {
      await db.collection(COLLECTION).doc(params.orderId).update({
        data: {
          status: params.status,
          responseMessage: params.responseMessage || '',
          updateTime: serverDate()
        }
      })
      return true
    } catch (error) {
      console.error('更新订单状态失败:', error)
      return false
    }
    // #endif
    return false
  }

  /**
   * 取消订单
   */
  static async cancelOrder(orderId: string): Promise<boolean> {
    // #ifdef MP-WEIXIN
    const db = getDatabase()
    try {
      const order = await this.getOrderById(orderId)
      if (!order || order.status !== 'pending') {
        return false
      }

      await db.collection(COLLECTION).doc(orderId).update({
        data: {
          status: 'rejected',
          responseMessage: '点单人取消',
          updateTime: serverDate()
        }
      })
      return true
    } catch (error) {
      console.error('取消订单失败:', error)
      return false
    }
    // #endif
    return false
  }
}
