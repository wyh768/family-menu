import { callCloud, getDatabase, serverDate } from './cloud'
import type { User, LoginParams, UpdateUserParams } from '@/types'

const COLLECTION = 'Users'

export class UserService {
  /**
   * 用户登录/注册
   * 通过login_auth云函数在服务端获取真实openid，确保每个微信用户对应独立账号
   */
  static async login(params: LoginParams = {}): Promise<User | null> {
    // #ifdef MP-WEIXIN
    try {
      const result = await callCloud<User>({
        name: 'login_auth',
        data: {
          nickName: params.nickName,
          avatarUrl: params.avatarUrl
        }
      })

      if (result.success && result.data) {
        console.log('登录成功:', result.data.nickName)
        return result.data
      }

      console.error('登录失败:', result.error)
      return null
    } catch (error) {
      console.error('登录云函数调用失败:', error)
      return null
    }
    // #endif
    return null
  }

  /**
   * 获取用户信息
   */
  static async getUserById(userId: string): Promise<User | null> {
    // #ifdef MP-WEIXIN
    const db = getDatabase()
    const { data } = await db.collection(COLLECTION).doc(userId).get()
    return data as User
    // #endif
    return null
  }

  /**
   * 更新用户信息
   */
  static async updateUser(userId: string, params: UpdateUserParams): Promise<boolean> {
    // #ifdef MP-WEIXIN
    const db = getDatabase()
    try {
      await db.collection(COLLECTION).doc(userId).update({
        data: {
          ...params,
          updateTime: serverDate()
        }
      })
      return true
    } catch (error) {
      console.error('更新用户信息失败:', error)
      return false
    }
    // #endif
    return false
  }
}