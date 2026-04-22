/** 用户角色 */
export type UserRole = 'chef' | 'member'

/** 用户信息 */
export interface User {
  _id: string
  openid: string
  nickName: string
  avatarUrl: string
  familyId: string | null
  role: UserRole
  createTime: Date
  updateTime?: Date
}

/** 用户登录参数 */
export interface LoginParams {
  nickName?: string
  avatarUrl?: string
}

/** 用户更新参数 */
export interface UpdateUserParams {
  nickName?: string
  avatarUrl?: string
  familyId?: string | null
  role?: UserRole
}
