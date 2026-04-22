/**
 * 日期格式化工具
 */

/**
 * 格式化日期为 YYYY-MM-DD 格式
 */
export function formatDate(date: Date | string): string {
  const d = new Date(date)
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/**
 * 格式化时间为相对时间
 */
export function formatRelativeTime(time: Date | string): string {
  if (!time) return ''
  const date = new Date(time)
  const now = new Date()
  const diff = now.getTime() - date.getTime()

  if (diff < 60000) return '刚刚'
  if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`
  if (diff < 604800000) return `${Math.floor(diff / 86400000)}天前`

  return `${date.getMonth() + 1}月${date.getDate()}日`
}

/**
 * 获取今天的日期字符串
 */
export function getToday(): string {
  return formatDate(new Date())
}

/**
 * 获取本周的日期列表
 */
export function getWeekDates(): string[] {
  const today = new Date()
  const dates: string[] = []

  for (let i = 0; i < 7; i++) {
    const date = new Date(today.getTime() + i * 24 * 60 * 60 * 1000)
    dates.push(formatDate(date))
  }

  return dates
}

/**
 * 验证工具
 */

/**
 * 验证是否为空
 */
export function isEmpty(value: any): boolean {
  if (value === null || value === undefined) return true
  if (typeof value === 'string') return value.trim() === ''
  if (Array.isArray(value)) return value.length === 0
  if (typeof value === 'object') return Object.keys(value).length === 0
  return false
}

/**
 * 验证邀请码格式
 */
export function isValidInviteCode(code: string): boolean {
  return /^[A-Z0-9]{6}$/.test(code.toUpperCase())
}

/**
 * 常量定义
 */
export const APP_NAME = '家庭菜单'
export const DEFAULT_AVATAR = 'https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42FI242Lcia07jQodd2FJGIYQfG0LAJGFxM4FbnQP6yfMxBgJ0F3YRqJCJ1aPAK2dQagdusBZg/0'

// 菜品分类
export const DISH_CATEGORIES = {
  all: '全部',
  specialty: '我的拿手菜',
  wantToTry: '想吃收藏'
}

// 订单状态
export const ORDER_STATUS = {
  pending: '待处理',
  accepted: '已接受',
  completed: '已完成',
  rejected: '已拒绝'
}

// 用户角色
export const USER_ROLES = {
  chef: '大厨',
  member: '家庭成员'
}

/**
 * 将技术错误转为友好中文提示
 */
export function getErrorMessage(error: any): string {
  if (!error) return '操作失败，请稍后重试'
  const msg = error.errMsg || error.message || String(error)
  if (msg.includes('network') || msg.includes('timeout')) return '网络连接失败，请检查网络设置'
  if (msg.includes('permission') || msg.includes('auth')) return '权限不足，请联系家庭管理员'
  if (msg.includes('not found') || msg.includes('不存在')) return '数据不存在，可能已被删除'
  if (msg.includes('duplicate') || msg.includes('已存在')) return '该数据已存在，请勿重复操作'
  return '操作失败，请稍后重试'
}
