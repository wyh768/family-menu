/** 菜品分类 */
export type DishCategory = 'specialty' | 'wantToTry' | 'regular'

/** 菜品标签 */
export type DishTag = '新品' | '招牌' | '快手' | '硬菜' | '清淡' | ''

/** 菜品信息 */
export interface Dish {
  _id: string
  name: string
  image: string           // 云存储fileID
  tag: DishTag
  category: DishCategory
  ingredients?: string[]  // 食材列表
  steps?: string[]        // 烹饪步骤
  sortOrder?: number      // 排序权重
  creatorId: string       // 创建者ID
  creatorName?: string    // 创建者昵称
  familyId: string        // 所属家庭ID
  likes?: number          // 被点赞数
  orders?: number         // 被点单数
  createTime: Date
  updateTime?: Date
}

/** 创建菜品参数 */
export interface CreateDishParams {
  name: string
  image?: string
  tag?: DishTag
  category?: DishCategory
  ingredients?: string[]
  steps?: string[]
}

/** 更新菜品参数 */
export interface UpdateDishParams {
  name?: string
  image?: string
  tag?: DishTag
  category?: DishCategory
  ingredients?: string[]
  steps?: string[]
}
