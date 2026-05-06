// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

// 云函数入口函数
exports.main = async (event, context) => {
  const { fileIds } = event

  if (!fileIds || !Array.isArray(fileIds) || fileIds.length === 0) {
    return {
      success: true,
      data: {}
    }
  }

  try {
    const result = await cloud.getTempFileURL({
      fileList: fileIds
    })

    const urlMap = {}
    if (result.fileList) {
      for (const item of result.fileList) {
        if (item.tempFileURL) {
          urlMap[item.fileID] = item.tempFileURL
        }
      }
    }

    return {
      success: true,
      data: urlMap
    }
  } catch (err) {
    console.error('解析云存储URL失败:', err)
    return {
      success: false,
      error: err.message || '解析URL失败'
    }
  }
}