// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

// 云函数入口函数
exports.main = async (event, context) => {
  const { familyId, date } = event

  try {
    // 获取家庭菜品库
    const dishesResult = await db.collection('Dishes')
      .where({ familyId })
      .get()

    const dishes = dishesResult.data

    if (dishes.length < 3) {
      return {
        success: false,
        error: '菜品数量不足，无法生成推荐'
      }
    }

    // 获取近7天的三餐计划，避免重复
    const today = new Date(date)
    const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)

    const startDate = formatDate(weekAgo)
    const endDate = formatDate(today)

    const plansResult = await db.collection('MealsPlan')
      .where({
        familyId,
        date: db.command.gte(startDate).and(db.command.lte(endDate))
      })
      .get()

    // 收集近期的菜品
    const recentDishes = new Set()
    plansResult.data.forEach(plan => {
      plan.meals.forEach(meal => {
        if (meal.selectedDish) {
          recentDishes.add(meal.selectedDish)
        }
      })
    })

    // 筛选出未在近期出现过的菜品
    let availableDishes = dishes.filter(d => !recentDishes.has(d.name))

    // 如果不够，就使用所有菜品
    if (availableDishes.length < 3) {
      availableDishes = dishes
    }

    // 随机打乱
    const shuffled = availableDishes.sort(() => Math.random() - 0.5)

    // 生成推荐
    const recommendations = [
      {
        name: 'breakfast',
        displayName: '早餐',
        dishId: shuffled[0]._id,
        dishName: shuffled[0].name,
        dishImage: shuffled[0].image || ''
      },
      {
        name: 'lunch',
        displayName: '午餐',
        dishId: shuffled[1]._id,
        dishName: shuffled[1].name,
        dishImage: shuffled[1].image || ''
      },
      {
        name: 'dinner',
        displayName: '晚餐',
        dishId: shuffled[2]._id,
        dishName: shuffled[2].name,
        dishImage: shuffled[2].image || ''
      }
    ]

    return {
      success: true,
      data: recommendations
    }
  } catch (err) {
    console.error('生成推荐失败:', err)
    return {
      success: false,
      error: err.message || '生成推荐失败'
    }
  }
}

function formatDate(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}
