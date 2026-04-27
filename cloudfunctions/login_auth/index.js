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
    // 1. 按openid查找用户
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

    // 2. 兜底：查找没有openid的旧记录（客户端直接创建的用户），补上openid
    const legacyResult = await db.collection('Users').where({
      openid: db.command.eq(null).or(db.command.exists(false))
    }).limit(1).get()

    if (legacyResult.data.length > 0) {
      const legacyUser = legacyResult.data[0]
      await db.collection('Users').doc(legacyUser._id).update({
        data: {
          openid: openid,
          nickName: event.nickName || legacyUser.nickName,
          avatarUrl: event.avatarUrl || legacyUser.avatarUrl,
          updateTime: db.serverDate()
        }
      })
      legacyUser.openid = openid
      legacyUser.nickName = event.nickName || legacyUser.nickName
      legacyUser.avatarUrl = event.avatarUrl || legacyUser.avatarUrl
      return {
        success: true,
        data: legacyUser
      }
    }

    // 3. 真正的新用户，创建记录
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