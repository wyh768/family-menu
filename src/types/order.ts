/** 订单状态 */
export type OrderStatus = 'pending' | 'accepted' | 'completed' | 'rejected'

/** 订单状态显示名称 */
export const OrderStatusMap: Record<OrderStatus, string> = {
  pending: '待处理',
  accepted: '已接单',
  completed: '已完成',
  rejected: '已拒绝'
}

/** 订单信息 */
export interface Order {
  _id: string
  familyId: string
  requesterId: string    // 点单人ID
  requesterName: string
  requesterAvatar: string
  chefId: string         // 接单人ID (大厨)
  chefName: string
  dishId: string
  dishName: string
  dishImage: string
  status: OrderStatus
  requestedDate: string  // 希望做菜的日期 YYYY-MM-DD
  message?: string       // 点单留言
  responseMessage?: string // 接单/拒绝留言
  createTime: Date
  updateTime?: Date
}

/** 创建订单参数 */
export interface CreateOrderParams {
  dishId: string
  dishName: string
  dishImage: string
  requestedDate: string
  message?: string
}

/** 更新订单状态参数 */
export interface UpdateOrderStatusParams {
  orderId: string
  status: OrderStatus
  responseMessage?: string
}
