// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

// 云函数入口函数
exports.main = async (event, context) => {
  const { content, type = 'text' } = event

  try {
    if (type === 'text') {
      // 文本内容安全检测
      const result = await cloud.openapi.security.msgSecCheck({
        content: content,
        scene: 1, // 1=个人资料等自定义场景
        version: 2
      })

      return {
        success: true,
        pass: result.errCode === 0,
        result: result
      }
    } else if (type === 'image') {
      // 图片内容安全检测
      // 根据传入的format确定contentType，默认jpg
      const contentType = event.format === 'png' ? 'image/png'
        : event.format === 'webp' ? 'image/webp'
        : 'image/jpeg'

      const result = await cloud.openapi.security.imgSecCheck({
        media: {
          contentType: contentType,
          value: Buffer.from(content, 'base64')
        }
      })

      return {
        success: true,
        pass: result.errCode === 0,
        result: result
      }
    }

    return {
      success: false,
      error: '不支持的检测类型'
    }
  } catch (err) {
    console.error('内容检测失败:', err)
    return {
      success: false,
      error: err.message || '内容检测失败',
      pass: false
    }
  }
}
