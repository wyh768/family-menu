import { defineStore } from 'pinia'
import { ref } from 'vue'
import { FamilyService } from '@/services/family.service'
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
      familyInfo.value = await FamilyService.getFamilyById(familyId)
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
    return familyInfo.value?.creatorId === userId
  }

  return {
    familyInfo,
    isLoading,
    fetchFamilyInfo,
    createFamily,
    joinFamily,
    getInviteCode,
    getMembers,
    isChef
  }
})
