import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

export const useMenuStore = defineStore('menu', () => {
  // 1. 初始化时：先去翻翻“日记本”（本地缓存），如果没有记录，再用默认的“老四样”
  const dishes = ref(uni.getStorageSync('family_dishes') || [
    { name: '西红柿炒鸡蛋', tag: '家常素菜' },
    { name: '土豆炖牛腩', tag: '招牌硬菜' },
    { name: '紫菜蛋花汤', tag: '快手汤羹' },
    { name: '清炒时蔬', tag: '健康轻食' }
  ])

  const todayMeals = ref(uni.getStorageSync('family_meals') || [
    { name: '早餐', selectedDish: '' },
    { name: '午餐', selectedDish: '' },
    { name: '晚餐', selectedDish: '' }
  ])

  // 🌟 新增魔法：监听数据变化！只要菜品库一有变动，立刻写进缓存
  watch(dishes, (newVal) => {
    uni.setStorageSync('family_dishes', newVal)
  }, { deep: true }) // deep: true 表示深度监听，连数组里面元素的细微改变都能察觉

  // 🌟 新增魔法：只要三餐安排一有变动，立刻写进缓存
  watch(todayMeals, (newVal) => {
    uni.setStorageSync('family_meals', newVal)
  }, { deep: true })

  const currentSelectingIndex = ref(-1)

  function chooseDish(dishName: string) {
    if (currentSelectingIndex.value !== -1) {
      todayMeals.value[currentSelectingIndex.value].selectedDish = dishName
      currentSelectingIndex.value = -1 
    }
  }

  function addNewDish(dishName: string) {
    dishes.value.push({
      name: dishName,
      tag: '🌟 新增美味'
    })
  }

  return { 
    dishes, 
    todayMeals,
    currentSelectingIndex,
    chooseDish,
    addNewDish
  }
})