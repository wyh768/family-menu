import { defineStore } from 'pinia'
import { ref } from 'vue'
import { PostService } from '@/services/post.service'
import { ContentCheckService } from '@/services/content_check.service'
import { resolveCloudUrls } from '@/services/cloud'
import { useUserStore } from './user'
import type { Post, CreatePostParams } from '@/types'

export const usePostStore = defineStore('post', () => {
  const posts = ref<Post[]>([])
  const currentPost = ref<Post | null>(null)
  const isLoading = ref(false)

  /**
   * 获取家庭动态列表
   */
  async function fetchPosts() {
    const userStore = useUserStore()
    const familyId = userStore.userInfo?.familyId

    if (!familyId) {
      posts.value = []
      return
    }

    isLoading.value = true
    try {
      const rawPosts = await PostService.getPosts(familyId)
      const allUrls = rawPosts.flatMap(p => [
        ...p.images,
        p.authorAvatar,
        ...(p.comments?.map(c => c.userAvatar) || [])
      ]).filter(Boolean) as string[]
      const urlMap = await resolveCloudUrls(allUrls)
      posts.value = rawPosts.map(p => ({
        ...p,
        images: p.images.map(img => urlMap.get(img) || img),
        authorAvatar: p.authorAvatar ? (urlMap.get(p.authorAvatar) || p.authorAvatar) : p.authorAvatar,
        comments: p.comments?.map(c => ({
          ...c,
          userAvatar: c.userAvatar ? (urlMap.get(c.userAvatar) || c.userAvatar) : c.userAvatar
        }))
      }))
    } catch (error) {
      console.error('获取动态失败:', error)
    } finally {
      isLoading.value = false
    }
  }

  /**
   * 创建动态
   */
  async function createPost(params: CreatePostParams): Promise<string | null> {
    const userStore = useUserStore()
    const userInfo = userStore.userInfo

    if (!userInfo || !userInfo.familyId) {
      console.warn('未登录或未加入家庭')
      return null
    }

    if (params.content) {
      const textCheck = await ContentCheckService.checkText(params.content)
      if (!textCheck.pass) {
        uni.showToast({ title: '内容包含不合规文字', icon: 'none' })
        return null
      }
    }

    try {
      const postId = await PostService.createPost({
        ...params,
        authorId: userInfo._id,
        authorName: userInfo.nickName,
        authorAvatar: userInfo.avatarUrl,
        familyId: userInfo.familyId
      })

      if (postId) {
        await fetchPosts()
      }

      return postId
    } catch (error) {
      console.error('创建动态失败:', error)
      return null
    }
  }

  /**
   * 点赞/取消点赞
   */
  async function toggleLike(postId: string): Promise<boolean> {
    const userStore = useUserStore()
    const userId = userStore.userInfo?._id

    if (!userId) return false

    try {
      const success = await PostService.toggleLike(postId, userId)
      if (success) {
        await fetchPosts()
      }
      return success
    } catch (error) {
      console.error('点赞操作失败:', error)
      return false
    }
  }

  /**
   * 添加评论
   */
  async function addComment(postId: string, content: string): Promise<boolean> {
    const userStore = useUserStore()
    const userInfo = userStore.userInfo

    if (!userInfo) return false

    try {
      const success = await PostService.addComment({
        postId,
        content,
        userId: userInfo._id,
        userName: userInfo.nickName,
        userAvatar: userInfo.avatarUrl
      })

      if (success) {
        await fetchPosts()
      }

      return success
    } catch (error) {
      console.error('添加评论失败:', error)
      return false
    }
  }

  /**
   * 删除动态
   */
  async function deletePost(postId: string): Promise<boolean> {
    try {
      const success = await PostService.deletePost(postId)
      if (success) {
        await fetchPosts()
      }
      return success
    } catch (error) {
      console.error('删除动态失败:', error)
      return false
    }
  }

  return {
    posts,
    currentPost,
    isLoading,
    fetchPosts,
    createPost,
    toggleLike,
    addComment,
    deletePost
  }
})
