/** 餐次名称 */
export type MealName = 'breakfast' | 'lunch' | 'dinner'

/** 餐次显示名称映射 */
export const MealNameMap: Record<MealName, string> = {
  breakfast: '早餐',
  lunch: '午餐',
  dinner: '晚餐'
}

/** 单个餐次 */
export interface Meal {
  name: MealName
  displayName: string
  selectedDish: string
  dishId?: string
  dishImage?: string
}

/** 推荐餐次（含UI状态，不写入数据库） */
export interface RecommendMeal extends Meal {
  accepted: boolean
}

/** 一日三餐计划 */
export interface MealPlan {
  _id: string
  date: string           // YYYY-MM-DD
  familyId: string
  meals: Meal[]
  createTime: Date
  updateTime?: Date
}

/** 创建/更新三餐计划参数 */
export interface SaveMealPlanParams {
  date: string
  meals: Meal[]
}
