import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import { UserService } from '@/services/user.service'
import { FamilyService } from '@/services/family.service'
import { resolveCloudUrls } from '@/services/cloud'
import type { User, Family } from '@/types'

const STORAGE_KEY_USER = 'family_menu_user'
const STORAGE_KEY_FAMILY = 'family_menu_family'

export const useUserStore = defineStore('user', () => {
  const userInfo = ref<User | null>(null)
  const familyInfo = ref<Family | null>(null)
  const isLoggedIn = computed(() => !!userInfo.value)
  const hasFamily = computed(() => !!userInfo.value?.familyId)
  const isLoading = ref(false)

  // 登录成功或家庭信息变更时自动缓存到本地
  watch(userInfo, (val) => {
    if (val) {
      uni.setStorageSync(STORAGE_KEY_USER, val)
    } else {
      uni.removeStorageSync(STORAGE_KEY_USER)
    }
  }, { deep: true })

  watch(familyInfo, (val) => {
    if (val) {
      uni.setStorageSync(STORAGE_KEY_FAMILY, val)
    } else {
      uni.removeStorageSync(STORAGE_KEY_FAMILY)
    }
  }, { deep: true })

  /**
   * 从本地缓存恢复用户状态
   */
  function restoreFromCache(): boolean {
    try {
      const cachedUser = uni.getStorageSync(STORAGE_KEY_USER)
      const cachedFamily = uni.getStorageSync(STORAGE_KEY_FAMILY)
      if (cachedUser) {
        userInfo.value = cachedUser
        familyInfo.value = cachedFamily || null
        return true
      }
    } catch (error) {
      console.error('恢复缓存失败:', error)
    }
    return false
  }

  /**
   * 用户登录
   */
  async function login(nickName?: string, avatarUrl?: string): Promise<boolean> {
    isLoading.value = true
    try {
      const user = await UserService.login({ nickName, avatarUrl })
      if (user) {
        if (user.avatarUrl) {
          const urlMap = await resolveCloudUrls([user.avatarUrl])
          user.avatarUrl = urlMap.get(user.avatarUrl) || user.avatarUrl
        }
        userInfo.value = user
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
        const success = await UserService.updateUser(userInfo.value._id, { familyId })
        if (success) {
          userInfo.value.familyId = familyId
        }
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
        const success = await UserService.updateUser(userInfo.value._id, { familyId: result.familyId })
        if (success) {
          userInfo.value.familyId = result.familyId
        }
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
        let resolvedParams = { ...params }
        if (params.avatarUrl) {
          const urlMap = await resolveCloudUrls([params.avatarUrl])
          resolvedParams.avatarUrl = urlMap.get(params.avatarUrl) || params.avatarUrl
        }
        userInfo.value = { ...userInfo.value, ...resolvedParams }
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
    userInfo,
    familyInfo,
    isLoggedIn,
    hasFamily,
    isLoading,
    login,
    restoreFromCache,
    fetchFamilyInfo,
    createFamily,
    joinFamily,
    updateProfile,
    getInviteCode,
    isChef,
    logout
  }
})