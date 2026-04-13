import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useMenuStore = defineStore('menu', () => {
  const dishes = ref([
    { name: '西红柿炒鸡蛋', tag: '家常素菜' },
    { name: '土豆炖牛腩', tag: '招牌硬菜' },
    { name: '紫菜蛋花汤', tag: '快手汤羹' },
    { name: '清炒时蔬', tag: '健康轻食' }
  ])

  const todayMeals = ref([
    { name: '早餐', selectedDish: '' },
    { name: '午餐', selectedDish: '' },
    { name: '晚餐', selectedDish: '' }
  ])

  // 新增：记录当前正在为第几顿饭（0=早餐, 1=午餐, 2=晚餐）选菜
  // 如果是 -1，说明只是随便逛逛菜品库，不是在选菜
  const currentSelectingIndex = ref(-1)

  // 新增：选好菜后，执行这个动作把菜名填进去
  function chooseDish(dishName: string) {
    if (currentSelectingIndex.value !== -1) {
      todayMeals.value[currentSelectingIndex.value].selectedDish = dishName
      // 填完之后，把状态恢复为“未选菜”状态
      currentSelectingIndex.value = -1 
    }
  }

  return { 
    dishes, 
    todayMeals,
    currentSelectingIndex,
    chooseDish
  }
})