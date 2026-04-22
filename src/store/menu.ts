import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { DishService } from '@/services/dish.service'
import { MealService, getTodayString, createEmptyMeals } from '@/services/meal.service'
import { ContentCheckService } from '@/services/content_check.service'
import { useUserStore } from './user'
import type { Dish, Meal, MealPlan, DishCategory } from '@/types'

export const useMenuStore = defineStore('menu', () => {
  // 菜品列表
  const dishes = ref<Dish[]>([])
  // 当前分类
  const currentCategory = ref<DishCategory | 'all'>('all')
  // 搜索关键词
  const searchQuery = ref('')
  // 筛选后的菜品
  const filteredDishes = computed(() => {
    const list = currentCategory.value === 'all'
      ? dishes.value
      : dishes.value.filter(d => d.category === currentCategory.value)

    if (!searchQuery.value.trim()) return list
    const query = searchQuery.value.trim().toLowerCase()
    return list.filter(d =>
      d.name.toLowerCase().includes(query) ||
      (d.tag && d.tag.toLowerCase().includes(query))
    )
  })

  // 今日三餐计划
  const todayMeals = ref<Meal[]>(createEmptyMeals())
  const planId = ref('')
  const currentSelectingIndex = ref(-1)

  // 周计划
  const weeklyPlans = ref<MealPlan[]>([])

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

    const textCheck = await ContentCheckService.checkText(params.name)
    if (!textCheck.pass) {
      uni.showToast({ title: '菜名包含不合规内容', icon: 'none' })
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
   * 获取周计划
   */
  async function fetchWeeklyPlans(startDate?: string, endDate?: string) {
    const userStore = useUserStore()
    const familyId = userStore.userInfo?.familyId
    if (!familyId) return

    isLoading.value = true
    try {
      weeklyPlans.value = await MealService.getWeeklyPlans(familyId, startDate, endDate)
    } catch (error) {
      console.error('获取周计划失败:', error)
    } finally {
      isLoading.value = false
    }
  }

  /**
   * 移动菜品排序（上移或下移）
   */
  async function moveDish(dishId: string, direction: 'up' | 'down'): Promise<boolean> {
    const list = filteredDishes.value
    const index = list.findIndex(d => d._id === dishId)
    if (index === -1) return false

    const targetIndex = direction === 'up' ? index - 1 : index + 1
    if (targetIndex < 0 || targetIndex >= list.length) return false

    // 本地交换
    const newList = [...list]
    const temp = newList[index]
    newList[index] = newList[targetIndex]
    newList[targetIndex] = temp

    // 更新 sortOrder 并同步云端
    const sortUpdates = newList.map((d, i) => ({ _id: d._id, sortOrder: i }))
    const success = await DishService.batchUpdateSortOrder(sortUpdates)
    if (success) {
      await fetchDishes()
    }
    return success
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
    searchQuery,
    todayMeals,
    planId,
    weeklyPlans,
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
    fetchWeeklyPlans,
    moveDish,
    initData
  }
})
