import { defineStore } from 'pinia'
import { ref } from 'vue'
import { FamilyService } from '@/services/family.service'
import { resolveCloudUrls } from '@/services/cloud'
import { useUserStore } from './user'
import type { Family } from '@/types'

export const useFamilyStore = defineStore('family', () => {
  const familyInfo = ref<Family | null>(null)
  const isLoading = ref(false)

  /**
   * 获取家庭信息
   */
  async function fetchFamilyInfo(familyId: string) {
    isLoading.value = true
    try {
      const rawFamily = await FamilyService.getFamilyById(familyId)
      if (rawFamily) {
        const avatarUrls = rawFamily.members.map(m => m.userAvatar).filter(Boolean) as string[]
        const urlMap = await resolveCloudUrls(avatarUrls)
        familyInfo.value = {
          ...rawFamily,
          members: rawFamily.members.map(m => ({
            ...m,
            userAvatar: m.userAvatar ? (urlMap.get(m.userAvatar) || m.userAvatar) : m.userAvatar
          }))
        }
      }
    } catch (error) {
      console.error('获取家庭信息失败:', error)
    } finally {
      isLoading.value = false
    }
  }

  /**
   * 创建家庭
   */
  async function createFamily(name: string): Promise<string | null> {
    const userStore = useUserStore()
    const userInfo = userStore.userInfo

    if (!userInfo) {
      console.warn('用户未登录')
      return null
    }

    isLoading.value = true
    try {
      const familyId = await FamilyService.createFamily({
        name,
        creatorId: userInfo._id,
        creatorName: userInfo.nickName,
        creatorAvatar: userInfo.avatarUrl
      })

      if (familyId) {
        // 更新用户的familyId
        await userStore.updateProfile({ familyId })

        // 获取家庭信息
        await fetchFamilyInfo(familyId)
      }

      return familyId
    } catch (error) {
      console.error('创建家庭失败:', error)
      return null
    } finally {
      isLoading.value = false
    }
  }

  /**
   * 加入家庭
   */
  async function joinFamily(inviteCode: string): Promise<{ success: boolean; error?: string }> {
    const userStore = useUserStore()
    const userInfo = userStore.userInfo

    if (!userInfo) {
      return { success: false, error: '请先登录' }
    }

    isLoading.value = true
    try {
      const result = await FamilyService.joinFamily({
        inviteCode,
        userId: userInfo._id,
        userName: userInfo.nickName,
        userAvatar: userInfo.avatarUrl
      })

      if (result.success && result.familyId) {
        // 更新用户的familyId
        await userStore.updateProfile({ familyId: result.familyId })

        // 获取家庭信息
        await fetchFamilyInfo(result.familyId)
      }

      return result
    } catch (error) {
      console.error('加入家庭失败:', error)
      return { success: false, error: '加入家庭失败' }
    } finally {
      isLoading.value = false
    }
  }

  /**
   * 获取邀请码
   */
  function getInviteCode(): string {
    return familyInfo.value?.inviteCode || ''
  }

  /**
   * 获取成员列表
   */
  function getMembers() {
    return familyInfo.value?.members || []
  }

  /**
   * 检查是否是大厨
   */
  function isChef(userId: string): boolean {
    const member = familyInfo.value?.members.find(m => m.userId === userId)
    return member?.role === 'chef'
  }

  /**
   * 移除成员（仅大厨可操作）
   */
  async function removeMember(targetUserId: string): Promise<boolean> {
    const userStore = useUserStore()
    const userInfo = userStore.userInfo
    const familyId = userInfo?.familyId

    if (!userInfo || !familyId) return false

    const success = await FamilyService.removeMember(familyId, targetUserId, userInfo._id)
    if (success) {
      await fetchFamilyInfo(familyId)
    }
    return success
  }

  /**
   * 升级成员为大厨
   */
  async function promoteMember(targetUserId: string): Promise<boolean> {
    const userStore = useUserStore()
    const userInfo = userStore.userInfo
    const familyId = userInfo?.familyId

    if (!userInfo || !familyId) return false

    const success = await FamilyService.updateMemberRole({
      familyId,
      userId: targetUserId,
      role: 'chef'
    })
    if (success) {
      await fetchFamilyInfo(familyId)
    }
    return success
  }

  return {
    familyInfo,
    isLoading,
    fetchFamilyInfo,
    createFamily,
    joinFamily,
    getInviteCode,
    getMembers,
    isChef,
    removeMember,
    promoteMember
  }
})
