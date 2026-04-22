import { getDatabase, serverDate } from './cloud'
import type { Post, CreatePostParams, Comment, AddCommentParams } from '@/types'

const COLLECTION = 'Posts'

export class PostService {
  /**
   * 获取家庭动态列表
   */
  static async getPosts(familyId: string, limit: number = 20): Promise<Post[]> {
    // #ifdef MP-WEIXIN
    const db = getDatabase()
    const { data } = await db.collection(COLLECTION)
      .where({ familyId, isPublic: true })
      .orderBy('createTime', 'desc')
      .limit(limit)
      .get()
    return data as Post[]
    // #endif
    return []
  }

  /**
   * 获取单条动态详情
   */
  static async getPostById(postId: string): Promise<Post | null> {
    // #ifdef MP-WEIXIN
    const db = getDatabase()
    const { data } = await db.collection(COLLECTION).doc(postId).get()
    return data as Post
    // #endif
    return null
  }

  /**
   * 创建动态
   */
  static async createPost(params: CreatePostParams & {
    authorId: string
    authorName: string
    authorAvatar: string
    familyId: string
  }): Promise<string | null> {
    // #ifdef MP-WEIXIN
    const db = getDatabase()
    const now = serverDate()

    const { _id } = await db.collection(COLLECTION).add({
      data: {
        authorId: params.authorId,
        authorName: params.authorName,
        authorAvatar: params.authorAvatar,
        familyId: params.familyId,
        content: params.content,
        images: params.images || [],
        dishId: params.dishId || '',
        dishName: params.dishName || '',
        likes: [],
        comments: [],
        isPublic: params.isPublic !== false,
        createTime: now,
        updateTime: now
      }
    })

    return _id
    // #endif
    return null
  }

  /**
   * 删除动态
   */
  static async deletePost(postId: string): Promise<boolean> {
    // #ifdef MP-WEIXIN
    const db = getDatabase()
    try {
      await db.collection(COLLECTION).doc(postId).remove()
      return true
    } catch (error) {
      console.error('删除动态失败:', error)
      return false
    }
    // #endif
    return false
  }

  /**
   * 点赞/取消点赞
   */
  static async toggleLike(postId: string, userId: string): Promise<boolean> {
    // #ifdef MP-WEIXIN
    const db = getDatabase()
    try {
      const post = await this.getPostById(postId)
      if (!post) return false

      const likes = [...post.likes]
      const index = likes.indexOf(userId)

      if (index > -1) {
        // 取消点赞
        likes.splice(index, 1)
      } else {
        // 点赞
        likes.push(userId)
      }

      await db.collection(COLLECTION).doc(postId).update({
        data: {
          likes,
          updateTime: serverDate()
        }
      })

      return true
    } catch (error) {
      console.error('点赞操作失败:', error)
      return false
    }
    // #endif
    return false
  }

  /**
   * 添加评论
   */
  static async addComment(params: AddCommentParams & {
    userId: string
    userName: string
    userAvatar?: string
  }): Promise<boolean> {
    // #ifdef MP-WEIXIN
    const db = getDatabase()
    try {
      const post = await this.getPostById(params.postId)
      if (!post) return false

      const comment: Comment = {
        userId: params.userId,
        userName: params.userName,
        userAvatar: params.userAvatar,
        content: params.content,
        createTime: serverDate()
      }

      const comments = [...post.comments, comment]

      await db.collection(COLLECTION).doc(params.postId).update({
        data: {
          comments,
          updateTime: serverDate()
        }
      })

      return true
    } catch (error) {
      console.error('添加评论失败:', error)
      return false
    }
    // #endif
    return false
  }
}
