import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { UserService } from '@/services/user.service'
import { FamilyService } from '@/services/family.service'
import type { User, Family } from '@/types'

export const useUserStore = defineStore('user', () => {
  // 状态
  const userInfo = ref<User | null>(null)
  const familyInfo = ref<Family | null>(null)
  const isLoggedIn = computed(() => !!userInfo.value)
  const hasFamily = computed(() => !!userInfo.value?.familyId)
  const isLoading = ref(false)

  /**
   * 用户登录
   */
  async function login(nickName?: string, avatarUrl?: string): Promise<boolean> {
    isLoading.value = true
    try {
      const user = await UserService.login({ nickName, avatarUrl })
      if (user) {
        userInfo.value = user
        // 如果用户有家庭，获取家庭信息
        if (user.familyId) {
          await fetchFamilyInfo(user.familyId)
        }
        return true
      }
      return false
    } catch (error) {
      console.error('登录失败:', error)
      return false
    } finally {
      isLoading.value = false
    }
  }

  /**
   * 获取家庭信息
   */
  async function fetchFamilyInfo(familyId: string): Promise<void> {
    try {
      const family = await FamilyService.getFamilyById(familyId)
      familyInfo.value = family
    } catch (error) {
      console.error('获取家庭信息失败:', error)
    }
  }

  /**
   * 创建家庭
   */
  async function createFamily(name: string): Promise<string | null> {
    if (!userInfo.value) return null

    try {
      const familyId = await FamilyService.createFamily({
        name,
        creatorId: userInfo.value._id,
        creatorName: userInfo.value.nickName,
        creatorAvatar: userInfo.value.avatarUrl
      })

      if (familyId) {
        // 更新用户的familyId
        await UserService.updateUser(userInfo.value._id, { familyId })
        userInfo.value.familyId = familyId

        // 获取家庭信息
        await fetchFamilyInfo(familyId)

        return familyId
      }
      return null
    } catch (error) {
      console.error('创建家庭失败:', error)
      return null
    }
  }

  /**
   * 加入家庭
   */
  async function joinFamily(inviteCode: string): Promise<{ success: boolean; error?: string }> {
    if (!userInfo.value) {
      return { success: false, error: '请先登录' }
    }

    try {
      const result = await FamilyService.joinFamily({
        inviteCode,
        userId: userInfo.value._id,
        userName: userInfo.value.nickName,
        userAvatar: userInfo.value.avatarUrl
      })

      if (result.success && result.familyId) {
        // 更新用户的familyId
        await UserService.updateUser(userInfo.value._id, { familyId: result.familyId })
        userInfo.value.familyId = result.familyId

        // 获取家庭信息
        await fetchFamilyInfo(result.familyId)
      }

      return result
    } catch (error) {
      console.error('加入家庭失败:', error)
      return { success: false, error: '加入家庭失败' }
    }
  }

  /**
   * 更新用户信息
   */
  async function updateProfile(params: { nickName?: string; avatarUrl?: string }): Promise<boolean> {
    if (!userInfo.value) return false

    try {
      const success = await UserService.updateUser(userInfo.value._id, params)
      if (success) {
        userInfo.value = { ...userInfo.value, ...params }
      }
      return success
    } catch (error) {
      console.error('更新用户信息失败:', error)
      return false
    }
  }

  /**
   * 获取家庭邀请码
   */
  function getInviteCode(): string {
    return familyInfo.value?.inviteCode || ''
  }

  /**
   * 检查是否是大厨
   */
  function isChef(): boolean {
    return userInfo.value?.role === 'chef'
  }

  /**
   * 退出登录
   */
  function logout() {
    userInfo.value = null
    familyInfo.value = null
  }

  return {
    // 状态
    userInfo,
    familyInfo,
    isLoggedIn,
    hasFamily,
    isLoading,
    // 方法
    login,
    fetchFamilyInfo,
    createFamily,
    joinFamily,
    updateProfile,
    getInviteCode,
    isChef,
    logout
  }
})
