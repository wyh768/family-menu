import { getDatabase, serverDate } from './cloud'
import type { User, LoginParams, UpdateUserParams } from '@/types'

const COLLECTION = 'Users'

export class UserService {
  /**
   * 用户登录/注册
   * 微信云开发在小程序端查询时会自动根据_openid过滤
   */
  static async login(params: LoginParams = {}): Promise<User | null> {
    // #ifdef MP-WEIXIN
    const db = getDatabase()

    try {
      // 先查询是否已有用户记录（微信云开发会自动根据_openid过滤）
      const { data } = await db.collection(COLLECTION).limit(1).get()

      if (data && data.length > 0) {
        // 用户已存在，更新信息
        const user = data[0]
        if (params.nickName || params.avatarUrl) {
          await db.collection(COLLECTION).doc(user._id).update({
            data: {
              nickName: params.nickName || user.nickName,
              avatarUrl: params.avatarUrl || user.avatarUrl,
              updateTime: serverDate()
            }
          })
          user.nickName = params.nickName || user.nickName
          user.avatarUrl = params.avatarUrl || user.avatarUrl
        }
        console.log('登录成功，用户已存在:', user.nickName)
        return user as User
      }

      // 用户不存在，创建新用户
      const now = serverDate()
      const userData = {
        nickName: params.nickName || '新用户',
        avatarUrl: params.avatarUrl || '',
        familyId: null,
        role: 'chef',
        createTime: now,
        updateTime: now
      }

      const addResult = await db.collection(COLLECTION).add({
        data: userData
      })

      if (addResult._id) {
        console.log('登录成功，创建新用户:', userData.nickName)
        return {
          _id: addResult._id,
          openid: '',
          ...userData,
          createTime: new Date()
        } as User
      }
    } catch (error) {
      console.error('登录失败:', error)
    }

    return null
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
