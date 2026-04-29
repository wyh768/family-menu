const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID

  try {
    // 查找当前用户
    const userResult = await db.collection('Users').where({
      openid: openid
    }).get()

    if (userResult.data.length === 0) {
      return { success: false, error: '用户不存在' }
    }

    const user = userResult.data[0]
    const updateData = { updateTime: db.serverDate() }

    // 只更新传入的字段
    const allowedFields = ['nickName', 'avatarUrl', 'familyId', 'role']
    for (const field of allowedFields) {
      if (event[field] !== undefined) {
        updateData[field] = event[field]
      }
    }

    await db.collection('Users').doc(user._id).update({
      data: updateData
    })

    return {
      success: true,
      data: { ...user, ...updateData }
    }
  } catch (err) {
    console.error('更新用户失败:', err)
    return { success: false, error: err.message || '更新失败' }
  }
}