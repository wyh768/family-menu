import { getDatabase, serverDate, callCloud } from './cloud'
import type { Family, FamilyMember, CreateFamilyParams, JoinFamilyParams, UpdateMemberRoleParams } from '@/types'

const COLLECTION = 'Families'

/**
 * 生成6位邀请码
 */
function generateInviteCode(): string {
  return Math.random().toString(36).substr(2, 6).toUpperCase()
}

export class FamilyService {
  /**
   * 创建家庭
   */
  static async createFamily(params: CreateFamilyParams & { creatorId: string }): Promise<string | null> {
    // #ifdef MP-WEIXIN
    const db = getDatabase()
    const now = serverDate()

    const member: FamilyMember = {
      userId: params.creatorId,
      userName: params.creatorName,
      userAvatar: params.creatorAvatar,
      role: 'chef',
      joinedAt: now
    }

    const { _id } = await db.collection(COLLECTION).add({
      data: {
        name: params.name,
        inviteCode: generateInviteCode(),
        members: [member],
        creatorId: params.creatorId,
        createTime: now,
        updateTime: now
      }
    })

    return _id
    // #endif
    return null
  }

  /**
   * 通过ID获取家庭
   */
  static async getFamilyById(familyId: string): Promise<Family | null> {
    // #ifdef MP-WEIXIN
    const db = getDatabase()
    const { data } = await db.collection(COLLECTION).doc(familyId).get()
    return data as Family
    // #endif
    return null
  }

  /**
   * 通过邀请码获取家庭
   */
  static async getFamilyByInviteCode(inviteCode: string): Promise<Family | null> {
    // #ifdef MP-WEIXIN
    const db = getDatabase()
    const { data } = await db.collection(COLLECTION)
      .where({ inviteCode: inviteCode.toUpperCase() })
      .get()

    return data.length > 0 ? (data[0] as Family) : null
    // #endif
    return null
  }

  /**
   * 加入家庭
   */
  static async joinFamily(params: JoinFamilyParams & { userId: string }): Promise<{ success: boolean; familyId?: string; error?: string }> {
    // #ifdef MP-WEIXIN
    const db = getDatabase()

    const family = await this.getFamilyByInviteCode(params.inviteCode)
    if (!family) {
      return { success: false, error: '邀请码无效' }
    }

    // 检查是否已是成员
    const isMember = family.members.some(m => m.userId === params.userId)
    if (isMember) {
      return { success: false, error: '您已是该家庭成员' }
    }

    // 添加新成员
    const now = serverDate()
    const newMember: FamilyMember = {
      userId: params.userId,
      userName: params.userName,
      userAvatar: params.userAvatar,
      role: 'member',
      joinedAt: now
    }

    const members = [...family.members, newMember]

    await db.collection(COLLECTION).doc(family._id).update({
      data: {
        members,
        updateTime: now
      }
    })

    return { success: true, familyId: family._id }
    // #endif
    return { success: false, error: '非微信小程序环境' }
  }

  /**
   * 更新成员角色
   */
  static async updateMemberRole(params: UpdateMemberRoleParams): Promise<boolean> {
    // #ifdef MP-WEIXIN
    const db = getDatabase()
    try {
      const family = await this.getFamilyById(params.familyId)
      if (!family) return false

      const members = family.members.map(m =>
        m.userId === params.userId ? { ...m, role: params.role } : m
      )

      await db.collection(COLLECTION).doc(params.familyId).update({
        data: {
          members,
          updateTime: serverDate()
        }
      })

      // 同步更新 User 文档的 role（通过云函数）
      await callCloud({
        name: 'update_user',
        data: { role: params.role }
      })

      return true
    } catch (error) {
      console.error('更新成员角色失败:', error)
      return false
    }
    // #endif
    return false
  }

  /**
   * 成员退出家庭
   */
  static async leaveFamily(familyId: string, userId: string): Promise<boolean> {
    // #ifdef MP-WEIXIN
    const db = getDatabase()
    try {
      const family = await this.getFamilyById(familyId)
      if (!family) return false

      // 创建者不能退出
      if (family.creatorId === userId) {
        return false
      }

      const members = family.members.filter(m => m.userId !== userId)

      await db.collection(COLLECTION).doc(familyId).update({
        data: {
          members,
          updateTime: serverDate()
        }
      })

      return true
    } catch (error) {
      console.error('退出家庭失败:', error)
      return false
    }
    // #endif
    return false
  }

  /**
   * 大厨移除成员
   */
  static async removeMember(familyId: string, targetUserId: string, operatorId: string): Promise<boolean> {
    // #ifdef MP-WEIXIN
    const db = getDatabase()
    try {
      const family = await this.getFamilyById(familyId)
      if (!family) return false

      // 只有chef可以移除成员，且不能移除自己
      const operator = family.members.find(m => m.userId === operatorId)
      if (!operator || operator.role !== 'chef' || targetUserId === operatorId) {
        return false
      }

      const members = family.members.filter(m => m.userId !== targetUserId)

      await db.collection(COLLECTION).doc(familyId).update({
        data: {
          members,
          updateTime: serverDate()
        }
      })

      // 同时清除被移除用户的familyId和role（通过云函数）
      await callCloud({
        name: 'update_user',
        data: { familyId: null, role: 'member' }
      })

      return true
    } catch (error) {
      console.error('移除成员失败:', error)
      return false
    }
    // #endif
    return false
  }

  /**
   * 解散家庭
   */
  static async dissolveFamily(familyId: string, creatorId: string): Promise<boolean> {
    // #ifdef MP-WEIXIN
    const db = getDatabase()
    try {
      const family = await this.getFamilyById(familyId)
      if (!family || family.creatorId !== creatorId) {
        return false
      }

      await db.collection(COLLECTION).doc(familyId).remove()
      return true
    } catch (error) {
      console.error('解散家庭失败:', error)
      return false
    }
    // #endif
    return false
  }
}
