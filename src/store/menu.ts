import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { DishService } from '@/services/dish.service'
import { MealService, getTodayString, createEmptyMeals } from '@/services/meal.service'
import { useUserStore } from './user'
import type { Dish, Meal, DishCategory } from '@/types'

export const useMenuStore = defineStore('menu', () => {
  // 菜品列表
  const dishes = ref<Dish[]>([])
  // 当前分类
  const currentCategory = ref<DishCategory | 'all'>('all')
  // 筛选后的菜品
  const filteredDishes = computed(() => {
    if (currentCategory.value === 'all') {
      return dishes.value
    }
    return dishes.value.filter(d => d.category === currentCategory.value)
  })

  // 今日三餐计划
  const todayMeals = ref<Meal[]>(createEmptyMeals())
  const planId = ref('')
  const currentSelectingIndex = ref(-1)

  // 加载状态
  const isLoading = ref(false)

  /**
   * 获取菜品列表
   */
  async function fetchDishes() {
    const userStore = useUserStore()
    const familyId = userStore.userInfo?.familyId

    if (!familyId) {
      console.warn('未加入家庭，无法获取菜品')
      dishes.value = []
      return
    }

    isLoading.value = true
    try {
      dishes.value = await DishService.getDishes(familyId)
    } catch (error) {
      console.error('获取菜品失败:', error)
    } finally {
      isLoading.value = false
    }
  }

  /**
   * 获取今日三餐计划
   */
  async function fetchTodayPlan() {
    const userStore = useUserStore()
    const familyId = userStore.userInfo?.familyId

    if (!familyId) {
      console.warn('未加入家庭，无法获取计划')
      todayMeals.value = createEmptyMeals()
      return
    }

    isLoading.value = true
    try {
      const plan = await MealService.getOrCreateTodayPlan(familyId)
      if (plan) {
        todayMeals.value = plan.meals
        planId.value = plan._id
      }
    } catch (error) {
      console.error('获取今日计划失败:', error)
    } finally {
      isLoading.value = false
    }
  }

  /**
   * 选择菜品到指定餐次
   */
  async function chooseDish(dish: Dish) {
    if (currentSelectingIndex.value === -1 || !planId.value) return

    // 更新本地状态
    todayMeals.value[currentSelectingIndex.value] = {
      ...todayMeals.value[currentSelectingIndex.value],
      selectedDish: dish.name,
      dishId: dish._id,
      dishImage: dish.image
    }

    // 同步到云端
    try {
      await MealService.updateMealPlan(planId.value, todayMeals.value)
      console.log('✅ 三餐计划同步成功')
    } catch (error) {
      console.error('同步三餐计划失败:', error)
    }

    currentSelectingIndex.value = -1
  }

  /**
   * 添加新菜品
   */
  async function addNewDish(params: {
    name: string
    image?: string
    tag?: string
    category?: DishCategory
    ingredients?: string[]
    steps?: string[]
  }): Promise<boolean> {
    const userStore = useUserStore()
    const familyId = userStore.userInfo?.familyId
    const creatorId = userStore.userInfo?._id
    const creatorName = userStore.userInfo?.nickName

    if (!familyId || !creatorId) {
      console.warn('未加入家庭，无法添加菜品')
      return false
    }

    try {
      const dishId = await DishService.createDish({
        ...params,
        familyId,
        creatorId,
        creatorName
      })

      if (dishId) {
        await fetchDishes()
        return true
      }
      return false
    } catch (error) {
      console.error('添加菜品失败:', error)
      return false
    }
  }

  /**
   * 更新菜品
   */
  async function updateDish(dishId: string, params: Partial<Dish>): Promise<boolean> {
    try {
      const success = await DishService.updateDish(dishId, params)
      if (success) {
        await fetchDishes()
      }
      return success
    } catch (error) {
      console.error('更新菜品失败:', error)
      return false
    }
  }

  /**
   * 删除菜品
   */
  async function deleteDish(dishId: string): Promise<boolean> {
    try {
      const success = await DishService.deleteDish(dishId)
      if (success) {
        await fetchDishes()
      }
      return success
    } catch (error) {
      console.error('删除菜品失败:', error)
      return false
    }
  }

  /**
   * 设置当前选择的餐次索引
   */
  function setSelectingIndex(index: number) {
    currentSelectingIndex.value = index
  }

  /**
   * 切换菜品分类
   */
  function setCategory(category: DishCategory | 'all') {
    currentCategory.value = category
  }

  /**
   * 初始化数据
   */
  async function initData() {
    await Promise.all([fetchDishes(), fetchTodayPlan()])
  }

  return {
    // 状态
    dishes,
    filteredDishes,
    currentCategory,
    todayMeals,
    planId,
    currentSelectingIndex,
    isLoading,
    // 方法
    fetchDishes,
    fetchTodayPlan,
    chooseDish,
    addNewDish,
    updateDish,
    deleteDish,
    setSelectingIndex,
    setCategory,
    initData
  }
})
