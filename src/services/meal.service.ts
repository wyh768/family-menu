import { getDatabase, serverDate } from './cloud'
import type { MealPlan, Meal, SaveMealPlanParams } from '@/types'
import { MealNameMap } from '@/types'

const COLLECTION = 'MealsPlan'

/**
 * 获取今天的日期字符串
 */
export function getTodayString(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

/**
 * 创建空的餐次数据
 */
export function createEmptyMeals(): Meal[] {
  return [
    { name: 'breakfast', displayName: MealNameMap.breakfast, selectedDish: '' },
    { name: 'lunch', displayName: MealNameMap.lunch, selectedDish: '' },
    { name: 'dinner', displayName: MealNameMap.dinner, selectedDish: '' }
  ]
}

export class MealService {
  /**
   * 获取指定日期的三餐计划
   */
  static async getMealPlan(date: string, familyId: string): Promise<MealPlan | null> {
    // #ifdef MP-WEIXIN
    const db = getDatabase()
    const { data } = await db.collection(COLLECTION)
      .where({ date, familyId })
      .get()

    return data.length > 0 ? (data[0] as MealPlan) : null
    // #endif
    return null
  }

  /**
   * 获取或创建今日三餐计划
   */
  static async getOrCreateTodayPlan(familyId: string): Promise<MealPlan> {
    const today = getTodayString()
    let plan = await this.getMealPlan(today, familyId)

    if (!plan) {
      // 创建新的计划
      // #ifdef MP-WEIXIN
      const db = getDatabase()
      const now = serverDate()
      const meals = createEmptyMeals()

      const { _id } = await db.collection(COLLECTION).add({
        data: {
          date: today,
          familyId,
          meals,
          createTime: now,
          updateTime: now
        }
      })

      plan = {
        _id,
        date: today,
        familyId,
        meals,
        createTime: new Date()
      }
      // #endif
    }

    return plan!
  }

  /**
   * 更新三餐计划
   */
  static async updateMealPlan(planId: string, meals: Meal[]): Promise<boolean> {
    // #ifdef MP-WEIXIN
    const db = getDatabase()
    try {
      await db.collection(COLLECTION).doc(planId).update({
        data: {
          meals,
          updateTime: serverDate()
        }
      })
      return true
    } catch (error) {
      console.error('更新三餐计划失败:', error)
      return false
    }
    // #endif
    return false
  }

  /**
   * 选择菜品到指定餐次
   */
  static async selectDishForMeal(
    planId: string,
    mealIndex: number,
    dishName: string,
    dishId?: string,
    dishImage?: string
  ): Promise<boolean> {
    // #ifdef MP-WEIXIN
    const db = getDatabase()

    // 先获取当前计划
    const { data: plan } = await db.collection(COLLECTION).doc(planId).get()
    if (!plan) return false

    const meals = [...plan.meals]
    meals[mealIndex] = {
      ...meals[mealIndex],
      selectedDish: dishName,
      dishId,
      dishImage
    }

    return await this.updateMealPlan(planId, meals)
    // #endif
    return false
  }

  /**
   * 获取一周的三餐计划
   */
  static async getWeeklyPlans(familyId: string, startDate?: string, endDate?: string): Promise<MealPlan[]> {
    // #ifdef MP-WEIXIN
    const db = getDatabase()
    const today = new Date()

    const start = startDate || (() => {
      const d = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    })()

    const end = endDate || (() => {
      return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
    })()

    const { data } = await db.collection(COLLECTION)
      .where({
        familyId,
        date: db.command.gte(start).and(db.command.lte(end))
      })
      .orderBy('date', 'asc')
      .get()

    return data as MealPlan[]
    // #endif
    return []
  }
}
