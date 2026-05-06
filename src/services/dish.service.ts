import { getDatabase, serverDate, uploadFile, deleteFile } from './cloud'
import type { Dish, CreateDishParams, UpdateDishParams } from '@/types'

const COLLECTION = 'Dishes'

export class DishService {
  /**
   * 获取家庭菜品列表
   */
  static async getDishes(familyId: string): Promise<Dish[]> {
    // #ifdef MP-WEIXIN
    const db = getDatabase()
    const { data } = await db.collection(COLLECTION)
      .where({ familyId })
      .orderBy('createTime', 'desc')
      .get()
    return data as Dish[]
    // #endif
    return []
  }

  /**
   * 按分类获取菜品
   */
  static async getDishesByCategory(familyId: string, category: string): Promise<Dish[]> {
    // #ifdef MP-WEIXIN
    const db = getDatabase()
    const { data } = await db.collection(COLLECTION)
      .where({ familyId, category })
      .orderBy('createTime', 'desc')
      .get()
    return data as Dish[]
    // #endif
    return []
  }

  /**
   * 获取单个菜品详情
   */
  static async getDishById(dishId: string): Promise<Dish | null> {
    // #ifdef MP-WEIXIN
    const db = getDatabase()
    const { data } = await db.collection(COLLECTION).doc(dishId).get()
    return data as Dish
    // #endif
    return null
  }

  /**
   * 创建菜品
   */
  static async createDish(params: CreateDishParams & { familyId: string; creatorId: string; creatorName?: string }): Promise<string | null> {
    // #ifdef MP-WEIXIN
    const db = getDatabase()
    const now = serverDate()

    try {
      const { _id } = await db.collection(COLLECTION).add({
        data: {
          name: params.name,
          image: params.image || '',
          tag: params.tag || '',
          category: params.category || 'regular',
          ingredients: params.ingredients || [],
          steps: params.steps || [],
          creatorId: params.creatorId,
          creatorName: params.creatorName || '',
          familyId: params.familyId,
          likes: 0,
          orders: 0,
          createTime: now,
          updateTime: now
        }
      })

      return _id
    } catch (error: any) {
      console.error('创建菜品DB写入失败:', error)
      return null
    }
    // #endif
    return null
  }

  /**
   * 更新菜品
   */
  static async updateDish(dishId: string, params: UpdateDishParams): Promise<boolean> {
    // #ifdef MP-WEIXIN
    const db = getDatabase()
    try {
      await db.collection(COLLECTION).doc(dishId).update({
        data: {
          ...params,
          updateTime: serverDate()
        }
      })
      return true
    } catch (error) {
      console.error('更新菜品失败:', error)
      return false
    }
    // #endif
    return false
  }

  /**
   * 删除菜品
   */
  static async deleteDish(dishId: string): Promise<boolean> {
    // #ifdef MP-WEIXIN
    const db = getDatabase()
    try {
      // 先获取菜品信息，删除关联图片
      const dish = await this.getDishById(dishId)
      if (dish?.image) {
        await deleteFile([dish.image])
      }

      await db.collection(COLLECTION).doc(dishId).remove()
      return true
    } catch (error) {
      console.error('删除菜品失败:', error)
      return false
    }
    // #endif
    return false
  }

  /**
   * 上传菜品图片
   */
  static async uploadDishImage(filePath: string): Promise<string | null> {
    const cloudPath = `dishes/${Date.now()}-${Math.random().toString(36).substr(2, 9)}.jpg`
    return await uploadFile(cloudPath, filePath)
  }

  /**
   * 增加菜品点赞数
   */
  static async incrementLikes(dishId: string): Promise<boolean> {
    // #ifdef MP-WEIXIN
    const db = getDatabase()
    try {
      await db.collection(COLLECTION).doc(dishId).update({
        data: {
          likes: db.command.inc(1)
        }
      })
      return true
    } catch (error) {
      console.error('更新点赞数失败:', error)
      return false
    }
    // #endif
    return false
  }

  /**
   * 增加菜品点单数
   */
  static async incrementOrders(dishId: string): Promise<boolean> {
    // #ifdef MP-WEIXIN
    const db = getDatabase()
    try {
      await db.collection(COLLECTION).doc(dishId).update({
        data: {
          orders: db.command.inc(1)
        }
      })
      return true
    } catch (error) {
      console.error('更新点单数失败:', error)
      return false
    }
    // #endif
    return false
  }

  /**
   * 批量更新菜品排序
   */
  static async batchUpdateSortOrder(dishes: { _id: string; sortOrder: number }[]): Promise<boolean> {
    // #ifdef MP-WEIXIN
    const db = getDatabase()
    try {
      for (const dish of dishes) {
        await db.collection(COLLECTION).doc(dish._id).update({
          data: { sortOrder: dish.sortOrder, updateTime: serverDate() }
        })
      }
      return true
    } catch (error) {
      console.error('批量更新排序失败:', error)
      return false
    }
    // #endif
    return false
  }
}
