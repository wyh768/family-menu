import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

export const useMenuStore = defineStore('menu', () => {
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

  watch(dishes, (newVal) => {
    uni.setStorageSync('family_dishes', newVal)
  }, { deep: true })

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

  // 🌟 新增：删除菜品的动作
  function deleteDish(index: number) {
    dishes.value.splice(index, 1)
  }

  return { 
    dishes, 
    todayMeals,
    currentSelectingIndex,
    chooseDish,
    addNewDish,
    deleteDish // 🌟 别忘了暴露出去
  }
})