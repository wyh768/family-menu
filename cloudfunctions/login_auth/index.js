// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

// 云函数入口函数
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID

  try {
    // 查找是否已存在用户
    const userResult = await db.collection('Users').where({
      openid: openid
    }).get()

    if (userResult.data.length > 0) {
      // 用户已存在，更新信息
      const user = userResult.data[0]
      if (event.nickName || event.avatarUrl) {
        await db.collection('Users').doc(user._id).update({
          data: {
            nickName: event.nickName || user.nickName,
            avatarUrl: event.avatarUrl || user.avatarUrl,
            updateTime: db.serverDate()
          }
        })
        user.nickName = event.nickName || user.nickName
        user.avatarUrl = event.avatarUrl || user.avatarUrl
      }
      return {
        success: true,
        data: user
      }
    }

    // 创建新用户
    const now = db.serverDate()
    const result = await db.collection('Users').add({
      data: {
        openid: openid,
        nickName: event.nickName || '新用户',
        avatarUrl: event.avatarUrl || '',
        familyId: null,
        role: 'chef',
        createTime: now,
        updateTime: now
      }
    })

    return {
      success: true,
      data: {
        _id: result._id,
        openid: openid,
        nickName: event.nickName || '新用户',
        avatarUrl: event.avatarUrl || '',
        familyId: null,
        role: 'chef',
        createTime: new Date()
      }
    }
  } catch (err) {
    console.error('登录失败:', err)
    return {
      success: false,
      error: err.message || '登录失败'
    }
  }
}
