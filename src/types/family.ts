import type { UserRole } from './user'

/** 家庭成员 */
export interface FamilyMember {
  userId: string
  userName: string
  userAvatar: string
  role: UserRole
  joinedAt: Date
}

/** 家庭信息 */
export interface Family {
  _id: string
  name: string
  inviteCode: string     // 6位邀请码
  members: FamilyMember[]
  creatorId: string      // 创建者ID
  createTime: Date
  updateTime?: Date
}

/** 创建家庭参数 */
export interface CreateFamilyParams {
  name: string
  creatorName: string
  creatorAvatar: string
}

/** 加入家庭参数 */
export interface JoinFamilyParams {
  inviteCode: string
  userName: string
  userAvatar: string
}

/** 家庭成员角色更新参数 */
export interface UpdateMemberRoleParams {
  familyId: string
  userId: string
  role: UserRole
}
